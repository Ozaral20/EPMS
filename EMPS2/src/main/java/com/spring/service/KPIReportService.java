package com.spring.service;

import com.spring.dto.*;
import com.spring.model.*;
import com.spring.repository.*;
import com.spring.utils.KPIReportExcelUtil;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class KPIReportService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    private final KpiResultRepository kpiResultRepository;
    private final KpiResultDetailRepository kpiResultDetailRepository;
    private final KpiTemplateDetailRepository kpiTemplateDetailRepository;
    private final UserRepository userRepository;
    private final PositionRepository positionRepository;
    private final DepartmentRepository departmentRepository;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final RatingScaleRepository ratingScaleRepository;
    private final KPIReportExcelUtil kpiReportExcelUtil;

    // ==================== MAIN METHOD ====================

    @Transactional(readOnly = true)
    public KPIReportResponseDTO getKpiReport(KPIReportFilterRequestDTO filter, Long currentUserId) {
        log.info("=== Getting KPI Report ===");
        log.info("Filter: cycleId={}, employeeId={}, positionId={}, departmentId={}",
                filter.getCycleId(), filter.getEmployeeId(), filter.getPositionId(), filter.getDepartmentId());

        AppraisalCycleEntity cycle = appraisalCycleRepository.findById(filter.getCycleId())
                .orElseThrow(() -> new RuntimeException("Appraisal cycle not found: " + filter.getCycleId()));

        KPIReportFilterRequestDTO effectiveFilter = applyDataScope(filter, currentUserId);
        RatingScaleDefinitionDTO ratingScale = getKPIRatingScale();
        List<KpiResultEntity> kpiResults = queryKpiResults(effectiveFilter);

        log.info("Found {} KPI results for cycle: {}", kpiResults.size(), cycle.getName());

        List<KPIReportRowDTO> rows = buildRows(kpiResults, ratingScale);

        if (effectiveFilter.getRatingFilter() != null && !"ALL".equals(effectiveFilter.getRatingFilter())) {
            rows = filterByRating(rows, effectiveFilter.getRatingFilter());
        }

        rows = applySorting(rows, effectiveFilter);
        KPIReportSummaryDTO summary = buildSummary(rows, effectiveFilter);

        int totalRecords = rows.size();
        int page = effectiveFilter.getPage() != null ? effectiveFilter.getPage() : 0;
        int size = effectiveFilter.getSize() != null ? effectiveFilter.getSize() : 1000;
        
        List<KPIReportRowDTO> paginatedRows = rows;
        if (effectiveFilter.getExport() == null || !effectiveFilter.getExport()) {
            int start = page * size;
            int end = Math.min(start + size, rows.size());
            if (start < rows.size()) {
                paginatedRows = rows.subList(start, end);
            } else {
                paginatedRows = new ArrayList<>();
            }
        }

        int totalPages = totalRecords > 0 ? (int) Math.ceil((double) totalRecords / size) : 0;

        return KPIReportResponseDTO.builder()
                .reportTitle("KPI Performance Report")
                .cycleName(cycle.getName())
                .generatedDate(LocalDateTime.now().format(DATE_FORMATTER))
                .generatedDateTime(LocalDateTime.now())
                .appliedFilters(effectiveFilter)
                .rows(paginatedRows)
                .summary(summary)
                .totalRecords(totalRecords)
                .totalPages(totalPages)
                .currentPage(page)
                .pageSize(size)
                .build();
    }

    @Transactional(readOnly = true)
    public List<CycleOptionDTO> getAvailableCycles() {
        return appraisalCycleRepository.findAllCycleOptions();
    }

    // ==================== DATA SCOPE ====================

    private KPIReportFilterRequestDTO applyDataScope(KPIReportFilterRequestDTO filter, Long currentUserId) {
        UserEntity currentUser = userRepository.findById(currentUserId).orElse(null);
        if (currentUser == null) {
            log.warn("Current user not found: {}", currentUserId);
            return filter;
        }

        String role = currentUser.getRole() != null ? currentUser.getRole().getName() : "USER";
        Set<String> permissions = getPermissions(currentUser);

        log.info("User role: {}, Permissions: {}", role, permissions);

        if ("ADMIN".equals(role) || permissions.contains("Reporting:CREATE_ALL")) {
            log.info("User has full access to all KPI data");
            return filter;
        }

        if (permissions.contains("Reporting:CREATE_TEAM")) {
            log.info("User has team access - filtering by managerId: {}", currentUserId);
            return KPIReportFilterRequestDTO.builder()
                    .cycleId(filter.getCycleId())
                    .managerId(currentUserId)
                    .ratingFilter(filter.getRatingFilter())
                    .page(filter.getPage())
                    .size(filter.getSize())
                    .sortBy(filter.getSortBy())
                    .sortDirection(filter.getSortDirection())
                    .export(filter.getExport())
                    .includeAggregated(filter.getIncludeAggregated())
                    .build();
        }

        if (permissions.contains("Reporting:READ_ALL")) {
            log.info("User has read-only access to all KPI data");
            return filter;
        }

        log.warn("User has no permission to view KPI report");
        return KPIReportFilterRequestDTO.builder()
                .cycleId(filter.getCycleId())
                .build();
    }

    private Set<String> getPermissions(UserEntity user) {
        Set<String> permissions = new HashSet<>();
        if (user.getEmployeePermissions() != null) {
            for (EmployeePermissionEntity perm : user.getEmployeePermissions()) {
                if (perm.getPermission() != null && "GRANT".equals(perm.getAction())) {
                    String module = perm.getPermission().getModule();
                    String action = perm.getPermission().getAction();
                    if (module != null && action != null) {
                        permissions.add(module + ":" + action);
                    }
                }
            }
        }
        return permissions;
    }

    // ==================== RATING SCALE ====================

    private RatingScaleDefinitionDTO getKPIRatingScale() {
        try {
            Optional<RatingScaleEntity> ratingScaleOpt = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("KPI");

            if (ratingScaleOpt.isEmpty()) {
                log.warn("No default KPI rating scale found - using fallback");
                return getFallbackRatingScale();
            }

            RatingScaleEntity ratingScale = ratingScaleOpt.get();
            String scaleDefinitionJson = ratingScale.getScaleDefinition();
            
            if (scaleDefinitionJson == null || scaleDefinitionJson.isEmpty()) {
                log.warn("Scale definition is empty - using fallback");
                return getFallbackRatingScale();
            }

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode rootNode = mapper.readTree(scaleDefinitionJson);
            com.fasterxml.jackson.databind.JsonNode rangesNode = rootNode.get("ranges");

            List<RatingRangeDTO> ranges = new ArrayList<>();
            
            if (rangesNode != null && rangesNode.isArray()) {
                for (com.fasterxml.jackson.databind.JsonNode rangeNode : rangesNode) {
                    RatingRangeDTO range = RatingRangeDTO.builder()
                            .min(BigDecimal.valueOf(rangeNode.get("min").asDouble()))
                            .max(BigDecimal.valueOf(rangeNode.get("max").asDouble()))
                            .label(rangeNode.get("label").asText())
                            .promotion(rangeNode.has("promotion") ? rangeNode.get("promotion").asText() : "")
                            .build();
                    ranges.add(range);
                }
            }

            ranges.sort((a, b) -> b.getMin().compareTo(a.getMin()));

            return RatingScaleDefinitionDTO.builder()
                    .name(ratingScale.getName())
                    .type("KPI")
                    .isDefault(true)
                    .ranges(ranges)
                    .build();

        } catch (Exception e) {
            log.error("Error parsing rating scale: {}", e.getMessage(), e);
            return getFallbackRatingScale();
        }
    }

    private RatingScaleDefinitionDTO getFallbackRatingScale() {
        List<RatingRangeDTO> ranges = Arrays.asList(
                RatingRangeDTO.builder().min(BigDecimal.valueOf(86)).max(BigDecimal.valueOf(100))
                        .label("Excellent").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(71)).max(BigDecimal.valueOf(85))
                        .label("Good").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(60)).max(BigDecimal.valueOf(70))
                        .label("Meet requirement").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(40)).max(BigDecimal.valueOf(59))
                        .label("Needs improvement").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(0)).max(BigDecimal.valueOf(39))
                        .label("Unsatisfactory").build()
        );
        return RatingScaleDefinitionDTO.builder()
                .name("Fallback KPI Rating Scale")
                .type("KPI")
                .isDefault(true)
                .ranges(ranges)
                .build();
    }

    private RatingInfo calculateRating(BigDecimal totalScore, RatingScaleDefinitionDTO ratingScale) {
        if (totalScore == null || ratingScale == null || ratingScale.getRanges() == null) {
            return RatingInfo.builder()
                    .ratingValue(0)
                    .ratingLabel("N/A")
                    .build();
        }

        for (RatingRangeDTO range : ratingScale.getRanges()) {
            if (range.isInRange(totalScore)) {
                int ratingValue = mapLabelToRatingValue(range.getLabel());
                return RatingInfo.builder()
                        .ratingValue(ratingValue)
                        .ratingLabel(range.getLabel())
                        .promotionRecommendation(range.getPromotion())
                        .build();
            }
        }

        return RatingInfo.builder()
                .ratingValue(0)
                .ratingLabel("Unknown")
                .build();
    }

    private int mapLabelToRatingValue(String label) {
        if (label == null) return 0;
        switch (label.toLowerCase()) {
            case "excellent":
            case "outstanding":
                return 5;
            case "good":
                return 4;
            case "meet requirement":
                return 3;
            case "needs improvement":
                return 2;
            case "unsatisfactory":
                return 1;
            default:
                return 0;
        }
    }

    // ==================== QUERY METHODS ====================

    private List<KpiResultEntity> queryKpiResults(KPIReportFilterRequestDTO filter) {
        Long cycleId = filter.getCycleId();

        // PRIORITY 1: Single Employee Filter
        if (filter.getEmployeeId() != null && filter.getEmployeeId() > 0) {
            log.info("Querying by single employeeId: {}", filter.getEmployeeId());
            return kpiResultRepository.findAllByCycleIdAndEmployeeId(cycleId, filter.getEmployeeId());
        }

        // PRIORITY 2: Manager team (data scope)
        if (filter.getManagerId() != null) {
            log.info("Querying by managerId: {}", filter.getManagerId());
            return kpiResultRepository.findAllByCycleIdAndManagerId(cycleId, filter.getManagerId());
        }

        // PRIORITY 3: Multi-select filters (HR)
        if (filter.getEmployeeIds() != null && !filter.getEmployeeIds().isEmpty()) {
            log.info("Querying by employeeIds: {}", filter.getEmployeeIds());
            return kpiResultRepository.findAllByCycleIdAndEmployeeIds(cycleId, filter.getEmployeeIds());
        }

        if (filter.getPositionIds() != null && !filter.getPositionIds().isEmpty()) {
            log.info("Querying by positionIds: {}", filter.getPositionIds());
            return kpiResultRepository.findAllByCycleIdAndPositionIds(cycleId, filter.getPositionIds());
        }

        if (filter.getDepartmentIds() != null && !filter.getDepartmentIds().isEmpty()) {
            log.info("Querying by departmentIds: {}", filter.getDepartmentIds());
            return kpiResultRepository.findAllByCycleIdAndDepartmentIds(cycleId, filter.getDepartmentIds());
        }

        // PRIORITY 4: Single filters
        return kpiResultRepository.findAllByCycleIdWithFilters(
                cycleId,
                filter.getEmployeeId(),
                filter.getPositionId(),
                filter.getDepartmentId(),
                null  // levelCode removed
        );
    }

    // ==================== BUILD ROWS ====================

    private List<KPIReportRowDTO> buildRows(List<KpiResultEntity> kpiResults, RatingScaleDefinitionDTO ratingScale) {
        List<KPIReportRowDTO> rows = new ArrayList<>();

        for (KpiResultEntity result : kpiResults) {
            UserEntity employee = result.getEmployee();
            if (employee == null) continue;

            String managerName = reportingLineRepository.findActiveManagerNameByEmployeeId(employee.getId())
                    .orElse("N/A");

            List<KpiResultDetailEntity> details = result.getResultDetails();
            if (details == null || details.isEmpty()) {
                RatingInfo rating = calculateRating(result.getTotalScore(), ratingScale);
                rows.add(createSummaryRow(result, employee, managerName, rating));
                continue;
            }

            boolean isFirstRowForEmployee = true;
            for (KpiResultDetailEntity detail : details) {
                KPIReportRowDTO row = buildRowFromDetail(result, employee, managerName, detail, ratingScale);
                
                if (isFirstRowForEmployee) {
                    RatingInfo rating = calculateRating(result.getTotalScore(), ratingScale);
                    row.setTotalScore(result.getTotalScore());
                    row.setRatingLabel(rating.getRatingLabel());
                    row.setRatingValue(rating.getRatingValue());
                    isFirstRowForEmployee = false;
                }
                
                rows.add(row);
            }
        }

        return rows;
    }

    private KPIReportRowDTO buildRowFromDetail(KpiResultEntity result, UserEntity employee, 
                                                String managerName, KpiResultDetailEntity detail,
                                                RatingScaleDefinitionDTO ratingScale) {
        KpiTemplateDetailEntity templateDetail = detail.getTemplateDetail();
        
        String kpiName = "N/A";
        String categoryName = "N/A";
        String unitName = "N/A";
        BigDecimal targetValue = BigDecimal.ZERO;
        BigDecimal weightPercent = BigDecimal.ZERO;

        if (templateDetail != null) {
            kpiName = templateDetail.getKpiName() != null ? templateDetail.getKpiName() : "N/A";
            targetValue = templateDetail.getTargetValue() != null ? templateDetail.getTargetValue() : BigDecimal.ZERO;
            weightPercent = templateDetail.getWeightPercent() != null ? templateDetail.getWeightPercent() : BigDecimal.ZERO;
            
            if (templateDetail.getCategory() != null) {
                categoryName = templateDetail.getCategory().getName() != null ? templateDetail.getCategory().getName() : "N/A";
            }
            if (templateDetail.getUnit() != null) {
                unitName = templateDetail.getUnit().getName() != null ? templateDetail.getUnit().getName() : "N/A";
            }
        }

        return KPIReportRowDTO.builder()
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeeNo(employee.getStaffNo())
                .positionName(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                .levelCode(employee.getPosition() != null && employee.getPosition().getLevelCode() != null ? 
                           employee.getPosition().getLevelCode().toString() : "N/A")
                .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                .managerName(managerName)
                .kpiName(kpiName)
                .categoryName(categoryName)
                .unitName(unitName)
                .targetValue(targetValue)
                .actualValue(detail.getActualValue())
                .scorePercent(detail.getScorePercent())
                .weightPercent(weightPercent)
                .weightedScore(detail.getWeightedScore())
                .build();
    }

    private KPIReportRowDTO createSummaryRow(KpiResultEntity result, UserEntity employee, 
                                              String managerName, RatingInfo rating) {
        return KPIReportRowDTO.builder()
                .employeeId(employee.getId())
                .employeeName(employee.getStaffName())
                .employeeNo(employee.getStaffNo())
                .positionName(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                .levelCode(employee.getPosition() != null && employee.getPosition().getLevelCode() != null ? 
                           employee.getPosition().getLevelCode().toString() : "N/A")
                .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                .managerName(managerName)
                .kpiName("No KPI Data")
                .categoryName("N/A")
                .unitName("N/A")
                .targetValue(BigDecimal.ZERO)
                .actualValue(BigDecimal.ZERO)
                .scorePercent(BigDecimal.ZERO)
                .weightPercent(BigDecimal.ZERO)
                .weightedScore(BigDecimal.ZERO)
                .totalScore(result.getTotalScore())
                .ratingLabel(rating.getRatingLabel())
                .ratingValue(rating.getRatingValue())
                .build();
    }

    // ==================== FILTERING & SORTING ====================

    private List<KPIReportRowDTO> filterByRating(List<KPIReportRowDTO> rows, String ratingFilter) {
        return rows.stream()
                .filter(row -> row.getRatingLabel() != null && row.getRatingLabel().equalsIgnoreCase(ratingFilter))
                .collect(Collectors.toList());
    }

    private List<KPIReportRowDTO> applySorting(List<KPIReportRowDTO> rows, KPIReportFilterRequestDTO filter) {
        String sortBy = filter.getSortBy();
        String sortDirection = filter.getSortDirection();
        
        if (sortBy == null || sortBy.isEmpty()) {
            sortBy = "employeeName";
        }
        
        boolean ascending = "ASC".equalsIgnoreCase(sortDirection);

        Comparator<KPIReportRowDTO> comparator = getComparator(sortBy);
        if (comparator == null) {
            comparator = Comparator.comparing(KPIReportRowDTO::getEmployeeName, Comparator.nullsLast(String::compareTo));
        }

        if (ascending) {
            rows.sort(comparator);
        } else {
            rows.sort(comparator.reversed());
        }

        return rows;
    }

    private Comparator<KPIReportRowDTO> getComparator(String sortBy) {
        switch (sortBy.toLowerCase()) {
            case "employeename":
                return Comparator.comparing(KPIReportRowDTO::getEmployeeName, Comparator.nullsLast(String::compareTo));
            case "employeeno":
                return Comparator.comparing(KPIReportRowDTO::getEmployeeNo, Comparator.nullsLast(String::compareTo));
            case "positionname":
                return Comparator.comparing(KPIReportRowDTO::getPositionName, Comparator.nullsLast(String::compareTo));
            case "departmentname":
                return Comparator.comparing(KPIReportRowDTO::getDepartmentName, Comparator.nullsLast(String::compareTo));
            case "levelcode":
                return Comparator.comparing(KPIReportRowDTO::getLevelCode, Comparator.nullsLast(String::compareTo));
            case "totalscore":
                return Comparator.comparing(KPIReportRowDTO::getTotalScore, Comparator.nullsLast(BigDecimal::compareTo));
            case "ratinglabel":
                return Comparator.comparing(KPIReportRowDTO::getRatingLabel, Comparator.nullsLast(String::compareTo));
            default:
                return null;
        }
    }

    // ==================== SUMMARY ====================

    private KPIReportSummaryDTO buildSummary(List<KPIReportRowDTO> rows, KPIReportFilterRequestDTO filter) {
        Set<Long> uniqueEmployeeIds = rows.stream()
                .map(KPIReportRowDTO::getEmployeeId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        double totalScoreSum = rows.stream()
                .filter(row -> row.getTotalScore() != null)
                .mapToDouble(row -> row.getTotalScore().doubleValue())
                .sum();
        
        long rowsWithScore = rows.stream().filter(row -> row.getTotalScore() != null).count();
        BigDecimal overallAverageScore = rowsWithScore > 0 
                ? BigDecimal.valueOf(totalScoreSum / rowsWithScore).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        Map<String, Integer> ratingDistribution = new LinkedHashMap<>();
        Map<String, BigDecimal> ratingPercentage = new LinkedHashMap<>();
        
        List<KPIReportRowDTO> distinctEmployeesByRating = getDistinctEmployeesByRating(rows);
        long totalEmployees = distinctEmployeesByRating.size();
        
        for (KPIReportRowDTO row : distinctEmployeesByRating) {
            String rating = row.getRatingLabel() != null ? row.getRatingLabel() : "Unknown";
            ratingDistribution.merge(rating, 1, Integer::sum);
        }
        
        for (Map.Entry<String, Integer> entry : ratingDistribution.entrySet()) {
            BigDecimal percentage = totalEmployees > 0 
                    ? BigDecimal.valueOf(entry.getValue() * 100.0 / totalEmployees).setScale(1, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            ratingPercentage.put(entry.getKey(), percentage);
        }

        KPIReportSummaryDTO.KPIReportSummaryDTOBuilder builder = KPIReportSummaryDTO.builder()
                .totalEmployees((int) uniqueEmployeeIds.size())
                .totalEmployeesWithKpi((int) rowsWithScore)
                .overallAverageScore(overallAverageScore)
                .ratingDistribution(ratingDistribution)
                .ratingPercentage(ratingPercentage);

        if (filter.getIncludeAggregated() != null && filter.getIncludeAggregated()) {
            builder.positionSummaries(buildPositionSummaries(rows))
                   .departmentSummaries(buildDepartmentSummaries(rows))
                   .levelSummaries(buildLevelSummaries(rows));
        }

        return builder.build();
    }

    private List<KPIReportRowDTO> getDistinctEmployeesByRating(List<KPIReportRowDTO> rows) {
        Map<Long, KPIReportRowDTO> distinctMap = new LinkedHashMap<>();
        for (KPIReportRowDTO row : rows) {
            if (!distinctMap.containsKey(row.getEmployeeId()) && row.getTotalScore() != null) {
                distinctMap.put(row.getEmployeeId(), row);
            }
        }
        return new ArrayList<>(distinctMap.values());
    }

    private Map<String, KPIReportSummaryDTO.PositionSummary> buildPositionSummaries(List<KPIReportRowDTO> rows) {
        Map<String, List<KPIReportRowDTO>> groupByPosition = rows.stream()
                .filter(row -> row.getPositionName() != null && row.getTotalScore() != null)
                .collect(Collectors.groupingBy(KPIReportRowDTO::getPositionName));

        Map<String, KPIReportSummaryDTO.PositionSummary> summaries = new LinkedHashMap<>();
        
        for (Map.Entry<String, List<KPIReportRowDTO>> entry : groupByPosition.entrySet()) {
            String positionName = entry.getKey();
            List<KPIReportRowDTO> positionRows = entry.getValue();
            
            Set<Long> employeeIds = positionRows.stream()
                    .map(KPIReportRowDTO::getEmployeeId)
                    .collect(Collectors.toSet());
            
            double avgScore = positionRows.stream()
                    .mapToDouble(row -> row.getTotalScore().doubleValue())
                    .average()
                    .orElse(0);
            
            String bestRating = positionRows.stream()
                    .filter(row -> row.getRatingLabel() != null)
                    .max(Comparator.comparing(KPIReportRowDTO::getRatingValue))
                    .map(KPIReportRowDTO::getRatingLabel)
                    .orElse("N/A");
            
            summaries.put(positionName, KPIReportSummaryDTO.PositionSummary.builder()
                    .positionName(positionName)
                    .employeeCount(employeeIds.size())
                    .averageScore(BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))
                    .bestRating(bestRating)
                    .build());
        }
        
        return summaries;
    }

    private Map<String, KPIReportSummaryDTO.DepartmentSummary> buildDepartmentSummaries(List<KPIReportRowDTO> rows) {
        Map<String, List<KPIReportRowDTO>> groupByDepartment = rows.stream()
                .filter(row -> row.getDepartmentName() != null && row.getTotalScore() != null)
                .collect(Collectors.groupingBy(KPIReportRowDTO::getDepartmentName));

        Map<String, KPIReportSummaryDTO.DepartmentSummary> summaries = new LinkedHashMap<>();
        
        for (Map.Entry<String, List<KPIReportRowDTO>> entry : groupByDepartment.entrySet()) {
            String departmentName = entry.getKey();
            List<KPIReportRowDTO> departmentRows = entry.getValue();
            
            Set<Long> employeeIds = departmentRows.stream()
                    .map(KPIReportRowDTO::getEmployeeId)
                    .collect(Collectors.toSet());
            
            double avgScore = departmentRows.stream()
                    .mapToDouble(row -> row.getTotalScore().doubleValue())
                    .average()
                    .orElse(0);
            
            String bestRating = departmentRows.stream()
                    .filter(row -> row.getRatingLabel() != null)
                    .max(Comparator.comparing(KPIReportRowDTO::getRatingValue))
                    .map(KPIReportRowDTO::getRatingLabel)
                    .orElse("N/A");
            
            summaries.put(departmentName, KPIReportSummaryDTO.DepartmentSummary.builder()
                    .departmentName(departmentName)
                    .employeeCount(employeeIds.size())
                    .averageScore(BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))
                    .bestRating(bestRating)
                    .build());
        }
        
        return summaries;
    }

    private Map<String, KPIReportSummaryDTO.LevelSummary> buildLevelSummaries(List<KPIReportRowDTO> rows) {
        Map<String, List<KPIReportRowDTO>> groupByLevel = rows.stream()
                .filter(row -> row.getLevelCode() != null && row.getTotalScore() != null)
                .collect(Collectors.groupingBy(KPIReportRowDTO::getLevelCode));

        Map<String, KPIReportSummaryDTO.LevelSummary> summaries = new LinkedHashMap<>();
        
        for (Map.Entry<String, List<KPIReportRowDTO>> entry : groupByLevel.entrySet()) {
            String levelCode = entry.getKey();
            List<KPIReportRowDTO> levelRows = entry.getValue();
            
            Set<Long> employeeIds = levelRows.stream()
                    .map(KPIReportRowDTO::getEmployeeId)
                    .collect(Collectors.toSet());
            
            double avgScore = levelRows.stream()
                    .mapToDouble(row -> row.getTotalScore().doubleValue())
                    .average()
                    .orElse(0);
            
            String bestRating = levelRows.stream()
                    .filter(row -> row.getRatingLabel() != null)
                    .max(Comparator.comparing(KPIReportRowDTO::getRatingValue))
                    .map(KPIReportRowDTO::getRatingLabel)
                    .orElse("N/A");
            
            summaries.put(levelCode, KPIReportSummaryDTO.LevelSummary.builder()
                    .levelCode(levelCode)
                    .employeeCount(employeeIds.size())
                    .averageScore(BigDecimal.valueOf(avgScore).setScale(2, RoundingMode.HALF_UP))
                    .bestRating(bestRating)
                    .build());
        }
        
        return summaries;
    }

    // ==================== AGGREGATED DATA ====================

    @Transactional(readOnly = true)
    public List<KPIAggregatedDataDTO> getAggregatedByPosition(Long cycleId) {
        log.info("Getting aggregated KPI data by position for cycle: {}", cycleId);
        
        List<Object[]> results = kpiResultRepository.findAggregatedByPosition(cycleId);
        List<KPIAggregatedDataDTO> aggregatedData = new ArrayList<>();
        
        for (Object[] row : results) {
            Long positionId = (Long) row[0];
            String positionName = (String) row[1];
            BigDecimal avgScore = (BigDecimal) row[2];
            Long employeeCount = (Long) row[3];
            
            aggregatedData.add(KPIAggregatedDataDTO.builder()
                    .groupBy("POSITION")
                    .groupName(positionName)
                    .averageScore(avgScore != null ? avgScore.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO)
                    .employeeCount(employeeCount != null ? employeeCount.intValue() : 0)
                    .build());
        }
        
        return aggregatedData;
    }

    @Transactional(readOnly = true)
    public List<KPIAggregatedDataDTO> getAggregatedByDepartment(Long cycleId) {
        log.info("Getting aggregated KPI data by department for cycle: {}", cycleId);
        
        List<Object[]> results = kpiResultRepository.findAggregatedByDepartment(cycleId);
        List<KPIAggregatedDataDTO> aggregatedData = new ArrayList<>();
        
        for (Object[] row : results) {
            Long departmentId = (Long) row[0];
            String departmentName = (String) row[1];
            BigDecimal avgScore = (BigDecimal) row[2];
            Long employeeCount = (Long) row[3];
            
            aggregatedData.add(KPIAggregatedDataDTO.builder()
                    .groupBy("DEPARTMENT")
                    .groupName(departmentName)
                    .averageScore(avgScore != null ? avgScore.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO)
                    .employeeCount(employeeCount != null ? employeeCount.intValue() : 0)
                    .build());
        }
        
        return aggregatedData;
    }

    @Transactional(readOnly = true)
    public List<KPIAggregatedDataDTO> getAggregatedByLevel(Long cycleId) {
        log.info("Getting aggregated KPI data by level for cycle: {}", cycleId);
        
        List<Object[]> results = kpiResultRepository.findAggregatedByLevel(cycleId);
        List<KPIAggregatedDataDTO> aggregatedData = new ArrayList<>();
        
        for (Object[] row : results) {
            String levelCode = (String) row[0];
            BigDecimal avgScore = (BigDecimal) row[1];
            Long employeeCount = (Long) row[2];
            
            aggregatedData.add(KPIAggregatedDataDTO.builder()
                    .groupBy("LEVEL")
                    .groupName(levelCode)
                    .averageScore(avgScore != null ? avgScore.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO)
                    .employeeCount(employeeCount != null ? employeeCount.intValue() : 0)
                    .build());
        }
        
        return aggregatedData;
    }

    // ==================== CASCADING FILTER METHODS (NEW) ====================

    /**
     * Get departments for KPI Report filter
     * - If cycleId is NULL: return ALL departments (for dropdown)
     * - If cycleId is specified: return only departments with employees having KPI data
     */
    @Transactional(readOnly = true)
    public List<DepartmentDto> getDepartmentsForKpiReport(Long cycleId) {
        log.info("Getting departments for KPI report with cycle: {}", cycleId);
        
        List<DepartmentEntity> allDepartments = departmentRepository.findAllActive();
        List<DepartmentDto> result = new ArrayList<>();
        
        // ✅ Case 1: NO cycle selected - return ALL departments
        if (cycleId == null || cycleId == 0) {
            log.info("No cycle filter - returning ALL {} departments", allDepartments.size());
            
            for (DepartmentEntity dept : allDepartments) {
                result.add(DepartmentDto.builder()
                        .id(dept.getId())
                        .name(dept.getName())
                        .code(dept.getCode())
                        .build());
            }
            
            result.sort(Comparator.comparing(DepartmentDto::getName));
            log.info("Returning {} departments (no cycle filter)", result.size());
            return result;
        }
        
        // ✅ Case 2: Cycle selected - return only departments with KPI data
        log.info("Cycle {} selected - filtering departments with KPI data", cycleId);
        
        Set<Long> employeeIdsWithKpi = getEmployeeIdsWithKpiForCycle(cycleId);
        
        for (DepartmentEntity dept : allDepartments) {
            long employeeCount;
            if (!employeeIdsWithKpi.isEmpty()) {
                employeeCount = userRepository.countByDepartmentIdAndEmployeeIdSet(dept.getId(), employeeIdsWithKpi);
            } else {
                employeeCount = userRepository.countActiveByDepartmentId(dept.getId());
            }
            
            if (employeeCount > 0) {
                result.add(DepartmentDto.builder()
                        .id(dept.getId())
                        .name(dept.getName())
                        .code(dept.getCode())
                        .build());
            }
        }
        
        result.sort(Comparator.comparing(DepartmentDto::getName));
        log.info("Returning {} departments with KPI data for cycle {}", result.size(), cycleId);
        return result;
    }

    /**
     * Get positions based on department selection (cascading)
     * - If departmentId is NULL: return positions from ALL departments
     * - If departmentId is specified: return positions only from that department
     */
    @Transactional(readOnly = true)
    public List<PositionDto> getPositionsByDepartmentForKpi(Long departmentId, Long cycleId) {
        log.info("Getting positions for department: {} (cycle: {})", departmentId, cycleId);
        
        Set<Long> employeeIdsWithKpi = getEmployeeIdsWithKpiForCycle(cycleId);
        List<UserEntity> filteredEmployees;
        
        if (departmentId == null || departmentId == 0) {
            // No department filter - get all employees
            if (employeeIdsWithKpi.isEmpty()) {
                filteredEmployees = userRepository.findAllActiveEmployeesForReport();
            } else {
                // ✅ FIXED: Use new method name
                filteredEmployees = userRepository.findAllByIdSet(employeeIdsWithKpi);
            }
            log.info("No department filter - processing all {} employees", filteredEmployees.size());
        } else {
            // Department selected - get employees from this department
            if (employeeIdsWithKpi.isEmpty()) {
                filteredEmployees = userRepository.findByDepartmentId(departmentId);
            } else {
                // ✅ FIXED: Use new method name
                filteredEmployees = userRepository.findByDepartmentIdAndEmployeeIdSet(departmentId, employeeIdsWithKpi);
            }
            log.info("Department filter (ID: {}) - found {} employees", departmentId, filteredEmployees.size());
        }
        
        // Extract unique positions
        Set<Long> positionIds = filteredEmployees.stream()
                .filter(emp -> emp.getPosition() != null && emp.getPosition().getId() != null)
                .map(emp -> emp.getPosition().getId())
                .collect(Collectors.toSet());
        
        List<PositionDto> positions = new ArrayList<>();
        
        // Add "All Positions" option
        positions.add(PositionDto.builder()
                .id(null)
                .name("-- All Positions --")
                .levelCode(null)
                .build());
        
        for (Long positionId : positionIds) {
            positionRepository.findById(positionId).ifPresent(pos -> {
                positions.add(PositionDto.builder()
                        .id(pos.getId())
                        .name(pos.getName())
                        .levelCode(pos.getLevelCode() != null ? pos.getLevelCode().toString() : null)
                        .build());
            });
        }
        
        positions.sort(Comparator.comparing(PositionDto::getName,
                (a, b) -> {
                    if (a.equals("-- All Positions --")) return -1;
                    if (b.equals("-- All Positions --")) return 1;
                    return a.compareTo(b);
                }));
        
        log.info("Found {} positions (including ALL option)", positions.size());
        return positions;
    }

    /**
     * Get employees based on department and position selection (cascading)
     * Rules:
     * 1. If NO department AND NO position: return all employees
     * 2. If department ONLY: return employees in that department
     * 3. If position ONLY: return employees with that position (from ALL departments!)
     * 4. If BOTH department AND position: return employees in that department with that position
     */
    @Transactional(readOnly = true)
    public List<EmployeeInfoDTO> getEmployeesByDepartmentAndPositionForKpi(
            Long departmentId, Long positionId, Long cycleId) {
        
        log.info("Getting employees - dept: {}, pos: {}, cycle: {}", departmentId, positionId, cycleId);
        
        Set<Long> employeeIdsWithKpi = getEmployeeIdsWithKpiForCycle(cycleId);
        List<UserEntity> employees;
        
        // Apply filters based on what's selected
        if (departmentId != null && departmentId > 0 && positionId != null && positionId > 0) {
            // Case 4: BOTH department AND position selected
            employees = userRepository.findByDepartmentIdAndPositionId(departmentId, positionId);
            log.info("Filter: department {} AND position {}", departmentId, positionId);
        } else if (departmentId != null && departmentId > 0) {
            // Case 2: department ONLY selected
            employees = userRepository.findByDepartmentId(departmentId);
            log.info("Filter: department ONLY {}", departmentId);
        } else if (positionId != null && positionId > 0) {
            // Case 3: position ONLY selected (from ALL departments!)
            employees = userRepository.findByPositionId(positionId);
            log.info("Filter: position ONLY {} (from ALL departments)", positionId);
        } else {
            // Case 1: NO filters
            employees = userRepository.findAllActiveEmployeesForReport();
            log.info("Filter: NO department/position filters");
        }
        
        // Apply cycle filter (only employees with KPI data)
        if (!employeeIdsWithKpi.isEmpty()) {
            employees = employees.stream()
                    .filter(emp -> employeeIdsWithKpi.contains(emp.getId()))
                    .collect(Collectors.toList());
            log.info("After cycle filter: {} employees have KPI data", employees.size());
        }
        
        // Add "All Employees" option at the beginning
        List<EmployeeInfoDTO> result = new ArrayList<>();
        
        // Add "All Employees" option only if no specific employee is being searched
        result.add(EmployeeInfoDTO.builder()
                .employeeId(null)
                .staffName("-- All Employees --")
                .staffNo("")
                .position("")
                .positionId(null)
                .department("")
                .departmentId(null)
                .build());
        
        // Convert to DTO
        for (UserEntity emp : employees) {
            if (emp.getIsActive() != null && emp.getIsActive()) {
                result.add(EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .positionId(emp.getPosition() != null ? emp.getPosition().getId() : null)
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .departmentId(emp.getDepartment() != null ? emp.getDepartment().getId() : null)
                        .build());
            }
        }
        
        log.info("Returning {} employees (including ALL option)", result.size());
        return result;
    }

    /**
     * Helper: Get employee IDs with KPI data for a cycle
     */
    private Set<Long> getEmployeeIdsWithKpiForCycle(Long cycleId) {
        Set<Long> employeeIdsWithKpi = new HashSet<>();
        if (cycleId != null && cycleId > 0) {
            List<Long> ids = kpiResultRepository.findEmployeeIdsByCycleId(cycleId);
            if (ids != null) {
                employeeIdsWithKpi.addAll(ids);
                log.info("Cycle {} has {} employees with KPI data", cycleId, employeeIdsWithKpi.size());
            }
        }
        return employeeIdsWithKpi;
    }

    // ==================== ORIGINAL HELPER METHODS ====================

    @Transactional(readOnly = true)
    public List<String> getAvailableLevels() {
        return positionRepository.findDistinctLevelCodes();
    }

    @Transactional(readOnly = true)
    public List<PositionDto> getAvailablePositions() {
        List<PositionEntity> positions = positionRepository.findAllActive();
        return positions.stream()
                .map(pos -> PositionDto.builder()
                        .id(pos.getId())
                        .name(pos.getName())
                        .levelCode(pos.getLevelCode() != null ? pos.getLevelCode().toString() : null)
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<DepartmentDto> getAvailableDepartments() {
        List<DepartmentEntity> departments = departmentRepository.findAllActive();
        return departments.stream()
                .map(dept -> DepartmentDto.builder()
                        .id(dept.getId())
                        .name(dept.getName())
                        .code(dept.getCode())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<EmployeeInfoDTO> getTeamMembers(Long managerId) {
        List<UserEntity> teamMembers = reportingLineRepository.findActiveSubordinatesByManagerId(managerId);
        return teamMembers.stream()
                .map(emp -> EmployeeInfoDTO.builder()
                        .employeeId(emp.getId())
                        .staffName(emp.getStaffName())
                        .staffNo(emp.getStaffNo())
                        .position(emp.getPosition() != null ? emp.getPosition().getName() : "N/A")
                        .department(emp.getDepartment() != null ? emp.getDepartment().getName() : "N/A")
                        .build())
                .collect(Collectors.toList());
    }

    // ==================== INNER CLASS ====================

    @lombok.Builder
    @lombok.Data
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    private static class RatingInfo {
        private int ratingValue;
        private String ratingLabel;
        private String promotionRecommendation;
    }
}