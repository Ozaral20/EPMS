
// service/DepartmentComparisonService.java
package com.spring.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.ChartDataDTO;
import com.spring.dto.DepartmentComparisonDTO;
import com.spring.dto.DepartmentComparisonRequestDTO;
import com.spring.dto.DepartmentComparisonResponseDTO;
import com.spring.dto.RadarDataDTO;
import com.spring.dto.RatingScaleDTO;
import com.spring.model.AppraisalCycleEntity;
import com.spring.model.DepartmentEntity;
import com.spring.model.KpiResultEntity;
import com.spring.model.UserEntity;
import com.spring.repository.AppraisalCycleRepository;
import com.spring.repository.AppraisalResponseRepository;
import com.spring.repository.DepartmentRepository;
import com.spring.repository.KpiResultRepository;
import com.spring.repository.UserRepository;

import com.fasterxml.jackson.core.type.TypeReference;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class DepartmentComparisonService {

    private final DepartmentRepository departmentRepository;
    private final KpiResultRepository kpiResultRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final AuditLogService auditLogService;
    private final UserRepository userRepository;
    private final RatingScaleService ratingScaleService;  // ✅ ADD THIS

    private static final int SCALE = 2;
    private static final RoundingMode ROUNDING_MODE = RoundingMode.HALF_UP;

    @Transactional(readOnly = true)
    public DepartmentComparisonResponseDTO generateDepartmentComparisonReport(
            DepartmentComparisonRequestDTO request,
            UserEntity currentUser,
            HttpServletRequest httpRequest) {
        
        log.info("=== Generating Department Comparison Report ===");
        log.info("CycleId: {}, DepartmentId: {}", request.getCycleId(), request.getDepartmentId());

        // 1. Validate and get cycle
        AppraisalCycleEntity cycle = getValidatedCycle(request);
        
        // 2. Get all departments to include
        List<DepartmentEntity> departments = getDepartmentsToInclude(request);
        
        // 3. Get department KPI scores
        Map<Long, DepartmentKpiInfo> kpiInfoMap = getDepartmentKpiScores(departments, cycle);
        
        // 4. Get department average appraisal scores
        Map<Long, DepartmentAppraisalInfo> appraisalInfoMap = getDepartmentAppraisalScores(departments, cycle);
        
        // 5. Build department comparison DTOs
        List<DepartmentComparisonDTO> departmentReports = buildDepartmentReports(
                departments, kpiInfoMap, appraisalInfoMap, request);
        
        // 6. Apply sorting
        departmentReports = sortDepartmentReports(departmentReports, request);
        
        // 7. Calculate overall statistics and build response
        DepartmentComparisonResponseDTO response = buildResponse(
                departmentReports, cycle, request);
        
        // 8. Log to audit (using direct SQL method - no read-only issue)
        logAudit(currentUser, request, departmentReports.size(), httpRequest);
        
        log.info("=== Department Comparison Report Generated: {} departments ===", departmentReports.size());
        
        return response;
    }

    private AppraisalCycleEntity getValidatedCycle(DepartmentComparisonRequestDTO request) {
        if (request.getCycleId() != null) {
            return appraisalCycleRepository.findById(request.getCycleId())
                    .orElseThrow(() -> new RuntimeException("Appraisal cycle not found with id: " + request.getCycleId()));
        }
        
        // If no cycle specified, find current ACTIVE cycle
        return appraisalCycleRepository.findActiveCycles().stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No active appraisal cycle found. Please specify a cycle."));
    }
    
    private List<DepartmentEntity> getDepartmentsToInclude(DepartmentComparisonRequestDTO request) {
        if (request.getDepartmentId() != null && request.getDepartmentId() > 0) {
            DepartmentEntity dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new RuntimeException("Department not found: " + request.getDepartmentId()));
            return Collections.singletonList(dept);
        }
        
        // ✅ Get ALL active departments (don't filter by employee count)
        List<DepartmentEntity> departments = departmentRepository.findAllActiveOrderByName();
        
        log.info("All active departments count: {}", departments.size());
        
        boolean includeNoData = request.getIncludeDepartmentsWithoutData() != null && request.getIncludeDepartmentsWithoutData();
        
        // ✅ If includeNoData is true, return all departments
        if (includeNoData) {
            return departments;
        }
        
        // Otherwise filter by KPI or Appraisal data
        return departments.stream()
                .filter(dept -> {
                    boolean hasKpi = kpiResultRepository.existsByDepartmentIdAndCycleId(
                            dept.getId(), request.getCycleId());
                    boolean hasAppraisal = hasAppraisalData(dept.getId(), request.getCycleId());
                    return hasKpi || hasAppraisal;
                })
                .collect(Collectors.toList());
    }

    private boolean hasAppraisalData(Long departmentId, Long cycleId) {
        try {
            List<Object[]> results = appraisalResponseRepository.findAverageAppraisalScoreByDepartmentForCycle(cycleId);
            if (results == null) return false;
            return results.stream().anyMatch(r -> r != null && r.length > 0 && 
                    ((Number) r[0]).longValue() == departmentId);
        } catch (Exception e) {
            log.warn("Error checking appraisal data for department {}: {}", departmentId, e.getMessage());
            return false;
        }
    }

    private Map<Long, DepartmentKpiInfo> getDepartmentKpiScores(
            List<DepartmentEntity> departments, 
            AppraisalCycleEntity cycle) {
        
        Map<Long, DepartmentKpiInfo> kpiInfoMap = new HashMap<>();
        
        // Initialize all departments with empty info
        for (DepartmentEntity dept : departments) {
            kpiInfoMap.put(dept.getId(), DepartmentKpiInfo.empty());
        }
        
        try {
            // Get all department KPI results for this cycle
            List<KpiResultEntity> deptKpiResults = kpiResultRepository.findAllByCycleIdWithDepartment(cycle.getId());
            
            if (deptKpiResults != null) {
                for (KpiResultEntity result : deptKpiResults) {
                    if (result.getDepartment() != null) {
                        BigDecimal score = result.getTotalScore() != null ? result.getTotalScore() : BigDecimal.ZERO;
                        DepartmentKpiInfo info = DepartmentKpiInfo.builder()
                                .score(score)
                                .ratingLabel(result.getRatingLabel())
                                .resultId(result.getId())
                                .status(result.isLocked() ? "LOCKED" : "DRAFT")
                                .updatedAt(result.getUpdatedAt())
                                .templateName(result.getTemplate() != null ? result.getTemplate().getName() : null)
                                .templateVersion(result.getTemplateVersion())
                                .build();
                        kpiInfoMap.put(result.getDepartment().getId(), info);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error getting department KPI scores: {}", e.getMessage(), e);
        }
        
        return kpiInfoMap;
    }
    private Map<Long, DepartmentAppraisalInfo> getDepartmentAppraisalScores(
            List<DepartmentEntity> departments,
            AppraisalCycleEntity cycle) {
        
        Map<Long, DepartmentAppraisalInfo> appraisalInfoMap = new HashMap<>();
        
        log.info("=== getDepartmentAppraisalScores ===");
        log.info("Cycle ID: {}", cycle.getId());
        
        // Initialize all departments with empty info
        for (DepartmentEntity dept : departments) {
            appraisalInfoMap.put(dept.getId(), DepartmentAppraisalInfo.empty());
        }
        
        try {
            // Get average scores by department (Using Native Query)
            List<Object[]> avgResults = appraisalResponseRepository.findAverageAppraisalScoreByDepartmentForCycleNative(cycle.getId());
            Map<Long, BigDecimal> avgScoreMap = new HashMap<>();
            
            if (avgResults != null) {
                for (Object[] row : avgResults) {
                    if (row != null && row.length >= 2 && row[0] != null) {
                        Long deptId = ((Number) row[0]).longValue();
                        BigDecimal avgScore = BigDecimal.ZERO;
                        
                        // Handle different number types
                        if (row[1] != null) {
                            if (row[1] instanceof BigDecimal) {
                                avgScore = (BigDecimal) row[1];
                            } else if (row[1] instanceof Double) {
                                avgScore = BigDecimal.valueOf((Double) row[1]);
                            } else if (row[1] instanceof Integer) {
                                avgScore = BigDecimal.valueOf((Integer) row[1]);
                            } else if (row[1] instanceof Number) {
                                avgScore = BigDecimal.valueOf(((Number) row[1]).doubleValue());
                            }
                        }
                        
                        avgScoreMap.put(deptId, avgScore);
                        log.info("Department {} - Avg Score: {}", deptId, avgScore);
                    }
                }
            }
            
            // Get count of appraisals by department
            List<Object[]> countResults = appraisalResponseRepository.countAppraisalsByDepartmentForCycle(cycle.getId());
            Map<Long, Integer> countMap = new HashMap<>();
            
            if (countResults != null) {
                for (Object[] row : countResults) {
                    if (row != null && row.length >= 2 && row[0] != null && row[1] != null) {
                        Long deptId = ((Number) row[0]).longValue();
                        Integer count = ((Number) row[1]).intValue();
                        countMap.put(deptId, count);
                        log.info("Department {} - Appraisal Count: {}", deptId, count);
                    }
                }
            }
            
            // ✅ REMOVED HARDCODE - Use repository method instead
            Map<Long, Integer> totalEmployeeCountMap = new HashMap<>();
            for (DepartmentEntity dept : departments) {
                long count = departmentRepository.countActiveEmployeesInDepartment(dept.getId());
                totalEmployeeCountMap.put(dept.getId(), (int) count);
                log.info("Department {} - Total Employees (from DB): {}", dept.getId(), count);
            }
            
            // Build info objects
            for (DepartmentEntity dept : departments) {
                Long deptId = dept.getId();
                BigDecimal avgScore = avgScoreMap.getOrDefault(deptId, BigDecimal.ZERO);
                Integer appraisalCount = countMap.getOrDefault(deptId, 0);
                Integer totalEmployees = totalEmployeeCountMap.getOrDefault(deptId, 0);
                
                String rating = getRatingFromScore(avgScore);
                
                log.info("Final: Dept {} - Score={}, Count={}, Employees={}, Rating={}", 
                         deptId, avgScore, appraisalCount, totalEmployees, rating);
                
                DepartmentAppraisalInfo info = DepartmentAppraisalInfo.builder()
                        .averageScore(avgScore)
                        .ratingLabel(rating)
                        .appraisalCount(appraisalCount)
                        .totalEmployeeCount(totalEmployees)
                        .build();
                
                appraisalInfoMap.put(deptId, info);
            }
        } catch (Exception e) {
            log.error("Error getting department appraisal scores: {}", e.getMessage(), e);
        }
        
        return appraisalInfoMap;
    }

    private List<DepartmentComparisonDTO> buildDepartmentReports(
            List<DepartmentEntity> departments,
            Map<Long, DepartmentKpiInfo> kpiInfoMap,
            Map<Long, DepartmentAppraisalInfo> appraisalInfoMap,
            DepartmentComparisonRequestDTO request) {
        
        List<DepartmentComparisonDTO> reports = new ArrayList<>();
        
        for (DepartmentEntity dept : departments) {
            Long deptId = dept.getId();
            
            DepartmentKpiInfo kpiInfo = kpiInfoMap.getOrDefault(deptId, DepartmentKpiInfo.empty());
            DepartmentAppraisalInfo appraisalInfo = appraisalInfoMap.getOrDefault(deptId, DepartmentAppraisalInfo.empty());
            
            // Calculate combined score (50% KPI + 50% Appraisal)
            BigDecimal kpiScore = kpiInfo.getScore() != null ? kpiInfo.getScore() : BigDecimal.ZERO;
            BigDecimal appraisalScore = appraisalInfo.getAverageScore() != null ? appraisalInfo.getAverageScore() : BigDecimal.ZERO;
            
            BigDecimal combinedScore = calculateCombinedScore(kpiScore, appraisalScore);
            String combinedRating = getRatingFromScore(combinedScore);
            
            DepartmentComparisonDTO dto = DepartmentComparisonDTO.builder()
                    .departmentId(deptId)
                    .departmentCode(dept.getCode())
                    .departmentName(dept.getName())
                    .parentDepartmentName(dept.getParentDepartment() != null ? dept.getParentDepartment().getName() : null)
                    
                    // KPI Section
                    .departmentKpiScore(kpiScore)
                    .departmentKpiRating(kpiInfo.getRatingLabel())
                    .departmentKpiResultId(kpiInfo.getResultId())
                    .departmentKpiStatus(kpiInfo.getStatus())
                    .departmentKpiUpdatedAt(kpiInfo.getUpdatedAt())
                    .departmentKpiTemplateName(kpiInfo.getTemplateName())
                    .departmentKpiTemplateVersion(kpiInfo.getTemplateVersion())
                    .hasDepartmentKpiAssignment(kpiInfo.getResultId() != null)
                    
                    // Appraisal Section
                    .averageAppraisalScore(appraisalScore)
                    .averageAppraisalRating(appraisalInfo.getRatingLabel())
                    .appraisalCount(appraisalInfo.getAppraisalCount())
                    .totalEmployeeCount(appraisalInfo.getTotalEmployeeCount())
                    
                    // Combined Score
                    .combinedScore(combinedScore)
                    .combinedRating(combinedRating)
                    
                    .build();
            
            reports.add(dto);
        }
        
        return reports;
    }

    private BigDecimal calculateCombinedScore(BigDecimal kpiScore, BigDecimal appraisalScore) {
        boolean hasKpi = kpiScore != null && kpiScore.compareTo(BigDecimal.ZERO) > 0;
        boolean hasAppraisal = appraisalScore != null && appraisalScore.compareTo(BigDecimal.ZERO) > 0;
        
        if (hasKpi && hasAppraisal) {
            // Both available: 50% each
            BigDecimal kpiWeighted = kpiScore.multiply(BigDecimal.valueOf(0.5));
            BigDecimal appraisalWeighted = appraisalScore.multiply(BigDecimal.valueOf(0.5));
            return kpiWeighted.add(appraisalWeighted).setScale(SCALE, ROUNDING_MODE);
        } else if (hasKpi) {
            // Only KPI available
            return kpiScore.setScale(SCALE, ROUNDING_MODE);
        } else if (hasAppraisal) {
            // Only Appraisal available
            return appraisalScore.setScale(SCALE, ROUNDING_MODE);
        } else {
            return BigDecimal.ZERO;
        }
    }

//    private String getRatingFromScore(BigDecimal score) {
//        if (score == null) return "No Data";
//        double s = score.doubleValue();
//        if (s >= 86) return "Outstanding";
//        if (s >= 71) return "Good";
//        if (s >= 60) return "Meet Requirement";
//        if (s >= 40) return "Needs Improvement";
//        return "Unsatisfactory";
//    }
    /**
     * Get rating from score using FINAL_REPORT rating scale from database
     */
//    private String getRatingFromScore(BigDecimal score) {
//        if (score == null) {
//            return "No Data";
//        }
//        
//        double scoreValue = score.doubleValue();
//        
//        try {
//            // Get default FINAL_REPORT rating scale
//            RatingScaleDTO ratingScale = ratingScaleService.getDefaultRatingScaleByType("FINAL_REPORT");
//            
//            if (ratingScale == null || ratingScale.getScaleDefinition() == null) {
//                log.warn("No FINAL_REPORT rating scale found, using fallback");
//                return getFallbackRating(scoreValue);
//            }
//            
//            // Parse scale_definition
//            String scaleDefinition = ratingScale.getScaleDefinition();
//            List<Map<String, Object>> ranges = parseRanges(scaleDefinition);
//            
//            if (ranges.isEmpty()) {
//                log.warn("No ranges found in scale definition, using fallback");
//                return getFallbackRating(scoreValue);
//            }
//            
//            // Find matching range
//            for (Map<String, Object> range : ranges) {
//                double min = 0;
//                double max = 100;
//                
//                if (range.containsKey("min")) {
//                    min = ((Number) range.get("min")).doubleValue();
//                }
//                if (range.containsKey("max")) {
//                    max = ((Number) range.get("max")).doubleValue();
//                }
//                
//                if (scoreValue >= min && scoreValue <= max) {
//                    String label = (String) range.get("label");
//                    log.debug("Score {} matched range {}-{}: {}", scoreValue, min, max, label);
//                    return label;
//                }
//            }
//            
//            return "Unknown";
//            
//        } catch (Exception e) {
//            log.error("Error getting rating from scale: {}", e.getMessage());
//            return getFallbackRating(scoreValue);
//        }
//    }
//    
//    /**
//     * Parse ranges from scale_definition JSON
//     */
//    private List<Map<String, Object>> parseRanges(String scaleDefinition) {
//        List<Map<String, Object>> ranges = new ArrayList<>();
//        
//        if (scaleDefinition == null || scaleDefinition.isEmpty()) {
//            return ranges;
//        }
//        
//        try {
//            // Try to parse as JSON
//            ObjectMapper mapper = new ObjectMapper();
//            Map<String, Object> definition = mapper.readValue(scaleDefinition, new TypeReference<Map<String, Object>>() {});
//            
//            if (definition.containsKey("ranges")) {
//                Object rangesObj = definition.get("ranges");
//                if (rangesObj instanceof List) {
//                    ranges = (List<Map<String, Object>>) rangesObj;
//                }
//            }
//        } catch (Exception e) {
//            log.error("Failed to parse scale definition: {}", e.getMessage());
//        }
//        
//        return ranges;
//    }
//    
//    /**
//     * Fallback rating logic (matches your FINAL_REPORT scale)
//     */
//    private String getFallbackRating(double score) {
//        if (score >= 86) return "Excellent";
//        if (score >= 71) return "Good";
//        if (score >= 60) return "Meet requirement";
//        if (score >= 40) return "Need Improvement";
//        return "Unsatisfactory";
//    }
    /**
     * Get rating from score using FINAL_REPORT rating scale from database
     * Returns "No Data" if scale not found or score doesn't match any range
     */
    private String getRatingFromScore(BigDecimal score) {
        if (score == null) {
            return "No Data";
        }
        
        double scoreValue = score.doubleValue();
        
        try {
            RatingScaleDTO ratingScale = ratingScaleService.getDefaultRatingScaleByType("FINAL_REPORT");
            
            if (ratingScale == null) {
                log.error("FINAL_REPORT rating scale not found in database");
                return "No Data";
            }
            
            List<Map<String, Object>> ranges = ratingScaleService.getRangesByType("FINAL_REPORT");
            
            if (ranges == null || ranges.isEmpty()) {
                log.error("No ranges found in FINAL_REPORT rating scale");
                return "No Data";
            }
            
            for (Map<String, Object> range : ranges) {
                double min = ((Number) range.get("min")).doubleValue();
                double max = ((Number) range.get("max")).doubleValue();
                
                if (scoreValue >= min && scoreValue <= max) {
                    return (String) range.get("label");
                }
            }
            
            log.warn("Score {} does not match any range", scoreValue);
            return "No Data";
            
        } catch (Exception e) {
            log.error("Error getting rating from scale: {}", e.getMessage());
            return "No Data";
        }
    }
    private List<DepartmentComparisonDTO> sortDepartmentReports(
            List<DepartmentComparisonDTO> reports,
            DepartmentComparisonRequestDTO request) {
        
        String sortBy = request.getSortBy() != null ? request.getSortBy() : "departmentName";
        boolean ascending = request.getSortDirection() == null || 
                            !request.getSortDirection().equalsIgnoreCase("DESC");
        
        Comparator<DepartmentComparisonDTO> comparator;
        
        switch (sortBy) {
            case "departmentKpiScore":
                comparator = Comparator.comparing(DepartmentComparisonDTO::getDepartmentKpiScore,
                        Comparator.nullsLast(BigDecimal::compareTo));
                break;
            case "averageAppraisalScore":
                comparator = Comparator.comparing(DepartmentComparisonDTO::getAverageAppraisalScore,
                        Comparator.nullsLast(BigDecimal::compareTo));
                break;
            case "combinedScore":
                comparator = Comparator.comparing(DepartmentComparisonDTO::getCombinedScore,
                        Comparator.nullsLast(BigDecimal::compareTo));
                break;
            case "appraisalCount":
                comparator = Comparator.comparing(DepartmentComparisonDTO::getAppraisalCount,
                        Comparator.nullsLast(Integer::compareTo));
                break;
            default:
                comparator = Comparator.comparing(DepartmentComparisonDTO::getDepartmentName,
                        Comparator.nullsLast(String::compareTo));
                break;
        }
        
        if (!ascending) {
            comparator = comparator.reversed();
        }
        
        return reports.stream()
                .sorted(comparator)
                .collect(Collectors.toList());
    }

    private DepartmentComparisonResponseDTO buildResponse(
            List<DepartmentComparisonDTO> departmentReports,
            AppraisalCycleEntity cycle,
            DepartmentComparisonRequestDTO request) {
        
        // Filter departments with data for statistics
        List<DepartmentComparisonDTO> departmentsWithKpi = departmentReports.stream()
                .filter(d -> d.getDepartmentKpiScore() != null && d.getDepartmentKpiScore().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());
        
        List<DepartmentComparisonDTO> departmentsWithAppraisal = departmentReports.stream()
                .filter(d -> d.getAverageAppraisalScore() != null && d.getAverageAppraisalScore().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());
        
        // Calculate overall averages
        BigDecimal overallAvgKpi = calculateAverage(
                departmentsWithKpi.stream()
                        .map(DepartmentComparisonDTO::getDepartmentKpiScore)
                        .collect(Collectors.toList()));
        
        BigDecimal overallAvgAppraisal = calculateAverage(
                departmentsWithAppraisal.stream()
                        .map(DepartmentComparisonDTO::getAverageAppraisalScore)
                        .collect(Collectors.toList()));
        
        BigDecimal overallAvgCombined = calculateAverage(
                departmentReports.stream()
                        .filter(d -> d.getCombinedScore() != null)
                        .map(DepartmentComparisonDTO::getCombinedScore)
                        .collect(Collectors.toList()));
        
        // Build chart data
        ChartDataDTO chartData = buildChartData(departmentReports);
        
        return DepartmentComparisonResponseDTO.builder()
                .overallAverageKpiScore(overallAvgKpi)
                .overallAverageAppraisalScore(overallAvgAppraisal)
                .overallAverageCombinedScore(overallAvgCombined)
                .totalDepartmentsWithKpi(departmentsWithKpi.size())
                .totalDepartmentsWithAppraisal(departmentsWithAppraisal.size())
                .totalDepartments(departmentReports.size())
                .cycleName(cycle.getName())
                .cycleStartDate(cycle.getStartDate())
                .cycleEndDate(cycle.getEndDate())
                .cycleStatus(cycle.getStatus())
                .generatedAt(LocalDateTime.now())
                .departments(departmentReports)
                .chartData(chartData)
                .build();
    }

    private BigDecimal calculateAverage(List<BigDecimal> values) {
        if (values == null || values.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        BigDecimal sum = values.stream()
                .filter(v -> v != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long count = values.stream().filter(v -> v != null).count();
        
        if (count == 0) {
            return BigDecimal.ZERO;
        }
        
        return sum.divide(BigDecimal.valueOf(count), SCALE, ROUNDING_MODE);
    }

    private ChartDataDTO buildChartData(List<DepartmentComparisonDTO> departments) {
        // Take top 10 departments for bar chart (or all if less)
        List<DepartmentComparisonDTO> chartDepartments = departments.stream()
                .limit(10)
                .collect(Collectors.toList());
        
        List<String> names = chartDepartments.stream()
                .map(DepartmentComparisonDTO::getDepartmentName)
                .collect(Collectors.toList());
        
        List<Double> kpiScores = chartDepartments.stream()
                .map(d -> d.getDepartmentKpiScore() != null ? d.getDepartmentKpiScore().doubleValue() : 0.0)
                .collect(Collectors.toList());
        
        List<Double> appraisalScores = chartDepartments.stream()
                .map(d -> d.getAverageAppraisalScore() != null ? d.getAverageAppraisalScore().doubleValue() : 0.0)
                .collect(Collectors.toList());
        
        List<Double> combinedScores = chartDepartments.stream()
                .map(d -> d.getCombinedScore() != null ? d.getCombinedScore().doubleValue() : 0.0)
                .collect(Collectors.toList());
        
        // Radar data for top 5 departments
        List<RadarDataDTO> radarData = departments.stream()
                .limit(5)
                .map(d -> RadarDataDTO.builder()
                        .department(d.getDepartmentName())
                        .kpiScore(d.getDepartmentKpiScore() != null ? d.getDepartmentKpiScore().doubleValue() : 0.0)
                        .appraisalScore(d.getAverageAppraisalScore() != null ? d.getAverageAppraisalScore().doubleValue() : 0.0)
                        .combinedScore(d.getCombinedScore() != null ? d.getCombinedScore().doubleValue() : 0.0)
                        .build())
                .collect(Collectors.toList());
        
        // Find highest scores
        DepartmentComparisonDTO highestKpi = departments.stream()
                .max(Comparator.comparing(d -> d.getDepartmentKpiScore() != null ? d.getDepartmentKpiScore() : BigDecimal.ZERO))
                .orElse(null);
        
        DepartmentComparisonDTO highestAppraisal = departments.stream()
                .max(Comparator.comparing(d -> d.getAverageAppraisalScore() != null ? d.getAverageAppraisalScore() : BigDecimal.ZERO))
                .orElse(null);
        
        DepartmentComparisonDTO highestCombined = departments.stream()
                .max(Comparator.comparing(d -> d.getCombinedScore() != null ? d.getCombinedScore() : BigDecimal.ZERO))
                .orElse(null);
        
        return ChartDataDTO.builder()
                .departmentNames(names)
                .kpiScores(kpiScores)
                .appraisalScores(appraisalScores)
                .combinedScores(combinedScores)
                .radarData(radarData)
                .highestKpiScore(highestKpi != null ? highestKpi.getDepartmentKpiScore() : BigDecimal.ZERO)
                .highestKpiDepartment(highestKpi != null ? highestKpi.getDepartmentName() : null)
                .highestAppraisalScore(highestAppraisal != null ? highestAppraisal.getAverageAppraisalScore() : BigDecimal.ZERO)
                .highestAppraisalDepartment(highestAppraisal != null ? highestAppraisal.getDepartmentName() : null)
                .highestCombinedScore(highestCombined != null ? highestCombined.getCombinedScore() : BigDecimal.ZERO)
                .highestCombinedDepartment(highestCombined != null ? highestCombined.getDepartmentName() : null)
                .build();
    }

    // ✅ UPDATED: Use direct SQL method to avoid read-only transaction issue
    private void logAudit(UserEntity currentUser, DepartmentComparisonRequestDTO request, 
                          int departmentCount, HttpServletRequest httpRequest) {
        if (currentUser == null) return;
        
        String details = String.format(
            "Cycle: %d, Departments: %d, IncludeInactive: %b, SortBy: %s",
            request.getCycleId(),
            departmentCount,
            request.getIncludeInactiveDepartments() != null ? request.getIncludeInactiveDepartments() : false,
            request.getSortBy() != null ? request.getSortBy() : "departmentName"
        );
        
        // ✅ Use direct SQL method (no read-only issue)
        auditLogService.logReportAudit(
                currentUser.getId(),
                "REPORT",
                "VIEW_DEPARTMENT_COMPARISON",
                details,
                httpRequest
        );
    }

    // ==================== INNER CLASSES ====================

    @lombok.Builder
    @lombok.Data
    private static class DepartmentKpiInfo {
        private BigDecimal score;
        private String ratingLabel;
        private Long resultId;
        private String status;
        private LocalDateTime updatedAt;
        private String templateName;
        private Integer templateVersion;
        
        public static DepartmentKpiInfo empty() {
            return DepartmentKpiInfo.builder()
                    .score(BigDecimal.ZERO)
                    .ratingLabel("No Data")
                    .resultId(null)
                    .status("NO_DATA")
                    .build();
        }
    }

    @lombok.Builder
    @lombok.Data
    private static class DepartmentAppraisalInfo {
        private BigDecimal averageScore;
        private String ratingLabel;
        private Integer appraisalCount;
        private Integer totalEmployeeCount;
        
        public static DepartmentAppraisalInfo empty() {
            return DepartmentAppraisalInfo.builder()
                    .averageScore(BigDecimal.ZERO)
                    .ratingLabel("No Data")
                    .appraisalCount(0)
                    .totalEmployeeCount(0)
                    .build();
        }
    }
}