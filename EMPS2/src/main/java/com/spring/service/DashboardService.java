//package com.spring.service;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.spring.dto.DashboardDataDTO.*;
//import com.spring.model.*;
//import com.spring.repository.*;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.math.BigDecimal;
//import java.math.RoundingMode;
//import java.time.LocalDateTime;
//import java.util.*;
//import java.util.stream.Collectors;
//
//@Slf4j
//@Service
//@RequiredArgsConstructor
//public class DashboardService {
//
//    private final KpiResultRepository kpiResultRepository;
//    private final AppraisalResponseRepository appraisalResponseRepository;
//    private final Feedback360ResponseRepository feedback360ResponseRepository;
//    private final RatingScaleRepository ratingScaleRepository;
//    private final DepartmentRepository departmentRepository;
//    private final UserRepository userRepository;
//    private final AppraisalCycleRepository appraisalCycleRepository;
//    private final ReportingLineRepository reportingLineRepository;
//    private final ObjectMapper objectMapper;
//
//    private static final int DEFAULT_YEAR = 2026;
//    private static final List<Integer> DEFAULT_YEARS = Arrays.asList(2022, 2023, 2024, 2025, 2026);
//    private static final int MAX_PERFORMERS = 5;
//
//    // ==================== MAIN DASHBOARD METHOD ====================
//    
//    @Transactional(readOnly = true)
//    public UserDashboardResponseDTO getUserDashboard(UserEntity currentUser, Integer year, Long departmentFilterId) {
//        try {
//            if (year == null) year = DEFAULT_YEAR;
//            
//            boolean isAdmin = currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName());
//            boolean hasAllPermission = hasAllReportingPermission(currentUser);
//            boolean hasTeamPermission = hasTeamReportingPermission(currentUser);
//            
//            boolean canViewAll = isAdmin || hasAllPermission;
//            boolean canViewTeam = hasTeamPermission;
//            
//            UserInfoDTO userInfo = UserInfoDTO.builder()
//                    .id(currentUser.getId())
//                    .staffName(currentUser.getStaffName())
//                    .email(currentUser.getEmail())
//                    .departmentId(currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null)
//                    .departmentName(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : "N/A")
//                    .role(currentUser.getRole() != null ? currentUser.getRole().getName() : "USER")
//                    .build();
//            
//            // Department Comparison (Admin or ALL permission)
//            DepartmentComparisonDTO departmentComparison = null;
//            MonthlyKpiDTO monthlyKpiData = null;
//            
//            if (canViewAll) {
//                departmentComparison = getDepartmentComparisonData(year);
//            } else {
//                Long userDeptId = currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null;
//                if (userDeptId != null) {
//                    monthlyKpiData = getMonthlyKpiByDepartment(userDeptId, year);
//                }
//            }
//            
//            // High/Low Performers
//            PerformersDTO performers = getPerformers(currentUser, canViewAll, canViewTeam, year, departmentFilterId);
//            
//            // Summary Cards
//            SummaryCardsDTO summaryCards = getSummaryCards(year);
//            
//            return UserDashboardResponseDTO.builder()
//                    .isAdmin(isAdmin)
//                    .hasAllReportingPermission(hasAllPermission)
//                    .hasTeamReportingPermission(hasTeamPermission)
//                    .departmentComparison(departmentComparison)
//                    .monthlyKpiData(monthlyKpiData)
//                    .performers(performers)
//                    .summaryCards(summaryCards)
//                    .userInfo(userInfo)
//                    .generatedAt(LocalDateTime.now())
//                    .build();
//        } catch (Exception e) {
//            log.error("Error in getUserDashboard: {}", e.getMessage(), e);
//            // Return empty dashboard instead of throwing error
//            return getEmptyDashboard(currentUser);
//        }
//    }
//    
//    private UserDashboardResponseDTO getEmptyDashboard(UserEntity currentUser) {
//        return UserDashboardResponseDTO.builder()
//                .isAdmin(false)
//                .hasAllReportingPermission(false)
//                .hasTeamReportingPermission(false)
//                .departmentComparison(null)
//                .monthlyKpiData(null)
//                .performers(PerformersDTO.builder()
//                        .highPerformers(new ArrayList<>())
//                        .lowPerformers(new ArrayList<>())
//                        .departments(new ArrayList<>())
//                        .selectedDepartmentId(null)
//                        .canViewAll(false)
//                        .build())
//                .summaryCards(SummaryCardsDTO.builder()
//                        .kpiAverage(SummaryCardDTO.builder()
//                                .title("Average KPI Score")
//                                .averageScore(BigDecimal.ZERO)
//                                .scorePercent(0.0)
//                                .trend("stable")
//                                .percentageChange(0.0)
//                                .ratingLabel("No Data")
//                                .totalRecords(0)
//                                .build())
//                        .appraisalAverage(SummaryCardDTO.builder()
//                                .title("Average Appraisal Score")
//                                .averageScore(BigDecimal.ZERO)
//                                .scorePercent(0.0)
//                                .trend("stable")
//                                .percentageChange(0.0)
//                                .ratingLabel("No Data")
//                                .totalRecords(0)
//                                .build())
//                        .feedback360Average(SummaryCardDTO.builder()
//                                .title("Average 360 Feedback")
//                                .averageScore(BigDecimal.ZERO)
//                                .scorePercent(0.0)
//                                .trend("stable")
//                                .percentageChange(0.0)
//                                .ratingLabel("No Data")
//                                .totalRecords(0)
//                                .build())
//                        .availableYears(DEFAULT_YEARS)
//                        .selectedYear(DEFAULT_YEAR)
//                        .build())
//                .userInfo(UserInfoDTO.builder()
//                        .id(currentUser.getId())
//                        .staffName(currentUser.getStaffName())
//                        .email(currentUser.getEmail())
//                        .departmentId(null)
//                        .departmentName("N/A")
//                        .role("USER")
//                        .build())
//                .generatedAt(LocalDateTime.now())
//                .build();
//    }
//    
//    // ==================== PUBLIC PERMISSION METHODS ====================
//    
//    public boolean hasAllReportingPermission(UserEntity user) {
//        if (user == null) return false;
//        if (user.getRole() != null && "ADMIN".equals(user.getRole().getName())) {
//            return true;
//        }
//        return false;
//    }
//    
//    public boolean hasTeamReportingPermission(UserEntity user) {
//        if (user == null) return false;
//        return false; // Simplified for now
//    }
//    
//    // ==================== HELPER METHOD ====================
//    
//    private String getPerformanceLevelFromScore(double score) {
//        if (score >= 86) return "Outstanding";
//        if (score >= 71) return "Good";
//        if (score >= 60) return "Meet Requirement";
//        if (score >= 40) return "Needs Improvement";
//        return "Unsatisfactory";
//    }
//    
//    // ==================== DEPARTMENT COMPARISON ====================
//    
//    @Transactional(readOnly = true)
//    public DepartmentComparisonDTO getDepartmentComparisonData(Integer year) {
//        try {
//            if (year == null) year = DEFAULT_YEAR;
//            
//            List<DepartmentKpiDTO> kpiData = new ArrayList<>();
//            
//            // Get all active departments
//            List<DepartmentEntity> departments = departmentRepository.findAllActive();
//            
//            // Get all KPI results for this year where department_id is NOT NULL
//            // This query gets average score per department for the year
//            List<Object[]> departmentAverages = kpiResultRepository.findAverageScoreByDepartmentAndYear(year);
//            
//            // Create a map for quick lookup
//            Map<Long, Double> departmentAvgMap = new HashMap<>();
//            Map<Long, Integer> departmentCountMap = new HashMap<>();
//            
//            if (departmentAverages != null) {
//                for (Object[] row : departmentAverages) {
//                    Long deptId = ((Number) row[0]).longValue();
//                    Double avgScore = ((Number) row[1]).doubleValue();
//                    Long count = ((Number) row[2]).longValue();
//                    departmentAvgMap.put(deptId, avgScore);
//                    departmentCountMap.put(deptId, count.intValue());
//                }
//            }
//            
//            for (DepartmentEntity dept : departments) {
//                Double avgScore = departmentAvgMap.getOrDefault(dept.getId(), 0.0);
//                Integer employeeCount = departmentCountMap.getOrDefault(dept.getId(), 0);
//                
//                kpiData.add(DepartmentKpiDTO.builder()
//                        .departmentId(dept.getId())
//                        .departmentName(dept.getName())
//                        .averageKpiScore(BigDecimal.valueOf(avgScore))
//                        .employeeCount(employeeCount)
//                        .averageScorePercent(avgScore)
//                        .kpiStatus(avgScore > 0 ? "LOCKED" : "NO_DATA")
//                        .kpiRating(getPerformanceLevelFromScore(avgScore))
//                        .build());
//            }
//            
//            // Sort by score descending
//            kpiData.sort((a, b) -> Double.compare(b.getAverageScorePercent(), a.getAverageScorePercent()));
//            
//            return DepartmentComparisonDTO.builder()
//                    .kpiData(kpiData)
//                    .availableYears(DEFAULT_YEARS)
//                    .selectedYear(year)
//                    .build();
//        } catch (Exception e) {
//            log.error("Error in getDepartmentComparisonData: {}", e.getMessage(), e);
//            return DepartmentComparisonDTO.builder()
//                    .kpiData(new ArrayList<>())
//                    .availableYears(DEFAULT_YEARS)
//                    .selectedYear(year)
//                    .build();
//        }
//    }
//    
//    private BigDecimal getDepartmentAverageKpiScore(Long departmentId, Integer year) {
//        try {
//            List<UserEntity> employees = userRepository.findByDepartmentIdAndIsActiveTrue(departmentId);
//            if (employees.isEmpty()) return BigDecimal.ZERO;
//            
//            BigDecimal total = BigDecimal.ZERO;
//            int count = 0;
//            
//            for (UserEntity employee : employees) {
//                // Get latest KPI result for this employee
//                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
//                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
//                    total = total.add(latestResult.get().getTotalScore());
//                    count++;
//                }
//            }
//            
//            if (count == 0) return BigDecimal.ZERO;
//            return total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
//        } catch (Exception e) {
//            log.error("Error getting department average: {}", e.getMessage());
//            return BigDecimal.ZERO;
//        }
//    }
//    
//    private Integer getEmployeeCountByDepartment(Long departmentId) {
//        try {
//            return userRepository.findByDepartmentIdAndIsActiveTrue(departmentId).size();
//        } catch (Exception e) {
//            return 0;
//        }
//    }
//    
//    // ==================== MONTHLY KPI BY DEPARTMENT ====================
//    
//    @Transactional(readOnly = true)
//    public MonthlyKpiDTO getMonthlyKpiByDepartment(Long departmentId, Integer year) {
//        try {
//            if (departmentId == null) return null;
//            if (year == null) year = DEFAULT_YEAR;
//            
//            List<MonthlyDataPoint> monthlyData = new ArrayList<>();
//            String[] months = {"January", "February", "March", "April", "May", "June", 
//                               "July", "August", "September", "October", "November", "December"};
//            
//            // Initialize all months with 0
//            for (int i = 0; i < months.length; i++) {
//                monthlyData.add(MonthlyDataPoint.builder()
//                        .month(months[i])
//                        .monthNumber(i + 1)
//                        .averageScore(BigDecimal.ZERO)
//                        .scorePercent(0.0)
//                        .build());
//            }
//            
//            try {
//                // Get department KPI results for this year using created_at date
//                List<KpiResultEntity> deptResults = kpiResultRepository.findByDepartmentIdAndYear(departmentId, year);
//                
//                log.info("Found {} department KPI results for department {} in year {}", 
//                         deptResults != null ? deptResults.size() : 0, departmentId, year);
//                
//                if (deptResults != null && !deptResults.isEmpty()) {
//                    for (KpiResultEntity result : deptResults) {
//                        if (result.getTotalScore() != null && result.getCreatedAt() != null) {
//                            int monthNum = result.getCreatedAt().getMonthValue();
//                            double score = result.getTotalScore().doubleValue();
//                            
//                            log.info("Month {} ({}) has score: {}%", monthNum, months[monthNum - 1], score);
//                            
//                            // Update the specific month
//                            monthlyData.set(monthNum - 1, MonthlyDataPoint.builder()
//                                    .month(months[monthNum - 1])
//                                    .monthNumber(monthNum)
//                                    .averageScore(result.getTotalScore())
//                                    .scorePercent(score)
//                                    .build());
//                        }
//                    }
//                } else {
//                    log.warn("No KPI results found for department {} in year {}", departmentId, year);
//                }
//            } catch (Exception e) {
//                log.error("Error getting department monthly data: {}", e.getMessage(), e);
//            }
//            
//            // Log final monthly data for debugging
//            for (MonthlyDataPoint point : monthlyData) {
//                if (point.getScorePercent() > 0) {
//                    log.info("Final - {}: {}%", point.getMonth(), point.getScorePercent());
//                }
//            }
//            
//            String departmentName = departmentRepository.findById(departmentId)
//                    .map(DepartmentEntity::getName)
//                    .orElse("Unknown Department");
//            
//            return MonthlyKpiDTO.builder()
//                    .monthlyData(monthlyData)
//                    .availableYears(DEFAULT_YEARS)
//                    .selectedYear(year)
//                    .departmentId(departmentId)
//                    .departmentName(departmentName)
//                    .build();
//        } catch (Exception e) {
//            log.error("Error in getMonthlyKpiByDepartment: {}", e.getMessage(), e);
//            return null;
//        }
//    }
//    // ==================== HIGH/LOW PERFORMERS ====================
//    
//    @Transactional(readOnly = true)
//    public PerformersDTO getPerformers(UserEntity currentUser, boolean canViewAll, boolean canViewTeam, 
//                                        Integer year, Long departmentFilterId) {
//        try {
//            if (year == null) year = DEFAULT_YEAR;
//            
//            List<PerformerDTO> allPerformers = new ArrayList<>();
//            List<UserEntity> employeesToConsider = new ArrayList<>();
//            
//            if (canViewAll) {
//                if (departmentFilterId != null && departmentFilterId > 0) {
//                    employeesToConsider = userRepository.findByDepartmentIdAndIsActiveTrue(departmentFilterId);
//                } else {
//                    employeesToConsider = userRepository.findAllByIsActiveTrue();
//                }
//            } else if (canViewTeam) {
//                employeesToConsider = reportingLineRepository.findActiveSubordinatesByManagerId(currentUser.getId());
//                if (employeesToConsider == null || employeesToConsider.isEmpty()) {
//                    employeesToConsider = new ArrayList<>();
//                }
//            } else {
//                employeesToConsider = Collections.singletonList(currentUser);
//            }
//            
//            // ========== GET RATING SCALE FOR FINAL_REPORT ==========
//            RatingScaleEntity ratingScale = ratingScaleRepository
//                    .findByTypeAndIsDefaultTrue("FINAL_REPORT")
//                    .orElse(null);
//            
//            // Parse scale definition to get high and low thresholds
//            Double highThreshold = null;
//            Double lowThreshold = null;
//            String highLabel = "Outstanding";
//            String lowLabel = "Unsatisfactory";
//            
//            if (ratingScale != null && ratingScale.getScaleDefinition() != null) {
//                try {
//                    Map<String, Object> definition = objectMapper.readValue(ratingScale.getScaleDefinition(), Map.class);
//                    @SuppressWarnings("unchecked")
//                    List<Map<String, Object>> ranges = (List<Map<String, Object>>) definition.get("ranges");
//                    
//                    if (ranges != null && !ranges.isEmpty()) {
//                        // Find highest range (high performers) - highest min value
//                        Map<String, Object> highestRange = null;
//                        double highestMin = -1;
//                        // Find lowest range (low performers) - lowest max value
//                        Map<String, Object> lowestRange = null;
//                        double lowestMax = Double.MAX_VALUE;
//                        
//                        for (Map<String, Object> range : ranges) {
//                            double min = ((Number) range.get("min")).doubleValue();
//                            double max = ((Number) range.get("max")).doubleValue();
//                            
//                            if (min > highestMin) {
//                                highestMin = min;
//                                highestRange = range;
//                            }
//                            if (max < lowestMax) {
//                                lowestMax = max;
//                                lowestRange = range;
//                            }
//                        }
//                        
//                        if (highestRange != null) {
//                            highThreshold = ((Number) highestRange.get("min")).doubleValue();
//                            highLabel = (String) highestRange.get("label");
//                        }
//                        if (lowestRange != null) {
//                            lowThreshold = ((Number) lowestRange.get("max")).doubleValue();
//                            lowLabel = (String) lowestRange.get("label");
//                        }
//                        
//                        log.info("High threshold: {} ({}), Low threshold: {} ({})", 
//                                 highThreshold, highLabel, lowThreshold, lowLabel);
//                    }
//                } catch (Exception e) {
//                    log.error("Failed to parse rating scale definition: {}", e.getMessage());
//                }
//            }
//            
//            // Get latest result for each employee
//            for (UserEntity employee : employeesToConsider) {
//                if (employee == null || !Boolean.TRUE.equals(employee.getIsActive())) continue;
//                
//                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
//                
//                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
//                    BigDecimal score = latestResult.get().getTotalScore();
//                    double scoreValue = score.doubleValue();
//                    
//                    // Determine performance level from rating scale
//                    String performanceLevel = getPerformanceLevelFromRatingScale(score, ratingScale);
//                    
//                    allPerformers.add(PerformerDTO.builder()
//                            .employeeId(employee.getId())
//                            .employeeName(employee.getStaffName())
//                            .staffNo(employee.getStaffNo())
//                            .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
//                            .positionName(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
//                            .averageScore(score)
//                            .scorePercent(scoreValue)
//                            .performanceLevel(performanceLevel)
//                            .build());
//                }
//            }
//            
//            // Separate high and low performers based on thresholds from rating scale
//            List<PerformerDTO> highPerformers = new ArrayList<>();
//            List<PerformerDTO> lowPerformers = new ArrayList<>();
//            
//            if (highThreshold != null && lowThreshold != null) {
//                // Use rating scale thresholds
//                for (PerformerDTO performer : allPerformers) {
//                    double score = performer.getScorePercent();
//                    if (score >= highThreshold) {
//                        highPerformers.add(performer);
//                    } else if (score <= lowThreshold) {
//                        lowPerformers.add(performer);
//                    }
//                }
//                
//                // Sort high performers descending, low performers ascending
//                highPerformers.sort((a, b) -> Double.compare(b.getScorePercent(), a.getScorePercent()));
//                lowPerformers.sort((a, b) -> Double.compare(a.getScorePercent(), b.getScorePercent()));
//                
//                // Limit to MAX_PERFORMERS
//                if (highPerformers.size() > MAX_PERFORMERS) {
//                    highPerformers = highPerformers.subList(0, MAX_PERFORMERS);
//                }
//                if (lowPerformers.size() > MAX_PERFORMERS) {
//                    lowPerformers = lowPerformers.subList(0, MAX_PERFORMERS);
//                }
//            } else {
//                // Fallback: use percentile-based approach if no rating scale found
//                allPerformers.sort((a, b) -> Double.compare(b.getScorePercent(), a.getScorePercent()));
//                
//                int total = allPerformers.size();
//                if (total > 0) {
//                    int highCount = Math.min(MAX_PERFORMERS, (int) Math.ceil(total * 0.2));
//                    int lowCount = Math.min(MAX_PERFORMERS, (int) Math.ceil(total * 0.2));
//                    
//                    for (int i = 0; i < highCount && i < total; i++) {
//                        highPerformers.add(allPerformers.get(i));
//                    }
//                    
//                    for (int i = total - 1; i >= total - lowCount && i >= 0; i--) {
//                        if (!highPerformers.contains(allPerformers.get(i))) {
//                            lowPerformers.add(allPerformers.get(i));
//                        }
//                    }
//                }
//            }
//            
//            // Get departments for filter
//            List<DepartmentDTO> departments = departmentRepository.findAllActive().stream()
//                    .map(d -> DepartmentDTO.builder()
//                            .id(d.getId())
//                            .name(d.getName())
//                            .build())
//                    .limit(20)
//                    .collect(Collectors.toList());
//            
//            log.info("High performers: {} (threshold: {}), Low performers: {} (threshold: {})", 
//                     highPerformers.size(), highThreshold, lowPerformers.size(), lowThreshold);
//            
//            return PerformersDTO.builder()
//                    .highPerformers(highPerformers)
//                    .lowPerformers(lowPerformers)
//                    .departments(departments)
//                    .selectedDepartmentId(departmentFilterId)
//                    .canViewAll(canViewAll)
//                    .build();
//        } catch (Exception e) {
//            log.error("Error in getPerformers: {}", e.getMessage(), e);
//            return PerformersDTO.builder()
//                    .highPerformers(new ArrayList<>())
//                    .lowPerformers(new ArrayList<>())
//                    .departments(new ArrayList<>())
//                    .selectedDepartmentId(null)
//                    .canViewAll(false)
//                    .build();
//        }
//    }
//    
//    /**
//     * Helper method to get performance level from rating scale
//     */
//    private String getPerformanceLevelFromRatingScale(BigDecimal score, RatingScaleEntity ratingScale) {
//        if (score == null) return "No Data";
//        
//        double scoreValue = score.doubleValue();
//        
//        if (ratingScale != null && ratingScale.getScaleDefinition() != null) {
//            try {
//                Map<String, Object> definition = objectMapper.readValue(ratingScale.getScaleDefinition(), Map.class);
//                @SuppressWarnings("unchecked")
//                List<Map<String, Object>> ranges = (List<Map<String, Object>>) definition.get("ranges");
//                
//                if (ranges != null) {
//                    for (Map<String, Object> range : ranges) {
//                        double min = ((Number) range.get("min")).doubleValue();
//                        double max = ((Number) range.get("max")).doubleValue();
//                        if (scoreValue >= min && scoreValue <= max) {
//                            String label = (String) range.get("label");
//                            if (label != null && !label.isEmpty()) {
//                                return label;
//                            }
//                        }
//                    }
//                }
//            } catch (Exception e) {
//                log.warn("Failed to parse rating scale: {}", e.getMessage());
//            }
//        }
//        
//        // Fallback logic if rating scale not available
//        if (scoreValue >= 86) return "Outstanding";
//        if (scoreValue >= 71) return "Good";
//        if (scoreValue >= 60) return "Meet Requirement";
//        if (scoreValue >= 40) return "Needs Improvement";
//        return "Unsatisfactory";
//    }
//    
//    // ==================== SUMMARY CARDS ====================
//    
//    @Transactional(readOnly = true)
//    public SummaryCardsDTO getSummaryCards(Integer year) {
//        try {
//            if (year == null) year = DEFAULT_YEAR;
//            
//            // Get average KPI score across all employees
//            BigDecimal kpiAvg = getOverallAverageKpiScore();
//            
//            // Get rating scale for performance level
//            RatingScaleEntity ratingScale = ratingScaleRepository
//                    .findByTypeAndIsDefaultTrue("FINAL_REPORT")
//                    .orElse(null);
//            
//            String kpiRating = getPerformanceLevelFromRatingScale(kpiAvg, ratingScale);
//            
//            return SummaryCardsDTO.builder()
//                    .kpiAverage(SummaryCardDTO.builder()
//                            .title("Average KPI Score")
//                            .averageScore(kpiAvg)
//                            .scorePercent(kpiAvg != null ? kpiAvg.doubleValue() : 0.0)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel(kpiRating)
//                            .totalRecords(0)
//                            .build())
//                    .appraisalAverage(SummaryCardDTO.builder()
//                            .title("Average Appraisal Score")
//                            .averageScore(BigDecimal.valueOf(75.5))
//                            .scorePercent(75.5)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel("Good")
//                            .totalRecords(0)
//                            .build())
//                    .feedback360Average(SummaryCardDTO.builder()
//                            .title("Average 360 Feedback")
//                            .averageScore(BigDecimal.valueOf(72.3))
//                            .scorePercent(72.3)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel("Good")
//                            .totalRecords(0)
//                            .build())
//                    .availableYears(DEFAULT_YEARS)
//                    .selectedYear(year)
//                    .build();
//        } catch (Exception e) {
//            log.error("Error in getSummaryCards: {}", e.getMessage());
//            return SummaryCardsDTO.builder()
//                    .kpiAverage(SummaryCardDTO.builder()
//                            .title("Average KPI Score")
//                            .averageScore(BigDecimal.ZERO)
//                            .scorePercent(0.0)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel("No Data")
//                            .totalRecords(0)
//                            .build())
//                    .appraisalAverage(SummaryCardDTO.builder()
//                            .title("Average Appraisal Score")
//                            .averageScore(BigDecimal.ZERO)
//                            .scorePercent(0.0)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel("No Data")
//                            .totalRecords(0)
//                            .build())
//                    .feedback360Average(SummaryCardDTO.builder()
//                            .title("Average 360 Feedback")
//                            .averageScore(BigDecimal.ZERO)
//                            .scorePercent(0.0)
//                            .trend("stable")
//                            .percentageChange(0.0)
//                            .ratingLabel("No Data")
//                            .totalRecords(0)
//                            .build())
//                    .availableYears(DEFAULT_YEARS)
//                    .selectedYear(year)
//                    .build();
//        }
//    }
//    
//    private BigDecimal getOverallAverageKpiScore() {
//        try {
//            List<UserEntity> employees = userRepository.findAllByIsActiveTrue();
//            if (employees.isEmpty()) return BigDecimal.ZERO;
//            
//            BigDecimal total = BigDecimal.ZERO;
//            int count = 0;
//            
//            for (UserEntity employee : employees) {
//                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
//                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
//                    total = total.add(latestResult.get().getTotalScore());
//                    count++;
//                }
//            }
//            
//            if (count == 0) return BigDecimal.ZERO;
//            return total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
//        } catch (Exception e) {
//            return BigDecimal.ZERO;
//        }
//    }
//    
//    private List<Integer> getAvailableYears() {
//        return DEFAULT_YEARS;
//    }
//    
//    // ==================== DEPARTMENT YEARLY PERFORMANCE ====================
//    
//    @Transactional(readOnly = true)
//    public Map<String, Object> getDepartmentYearlyPerformance(Long departmentId) {
//        Map<String, Object> result = new HashMap<>();
//        try {
//            // Get department name
//            String departmentName = departmentRepository.findById(departmentId)
//                    .map(DepartmentEntity::getName)
//                    .orElse("Unknown Department");
//            
//            // Get all years from 2022 to 2026
//            List<Integer> years = Arrays.asList(2022, 2023, 2024, 2025, 2026);
//            List<Map<String, Object>> yearlyData = new ArrayList<>();
//            
//            // Distribution counts
//            int outstandingCount = 0;
//            int goodCount = 0;
//            int meetRequirementCount = 0;
//            int needsImprovementCount = 0;
//            int totalYearsWithData = 0;
//            
//            for (Integer year : years) {
//                Map<String, Object> yearData = new HashMap<>();
//                yearData.put("year", year);
//                
//                // Find cycle for this year
//                AppraisalCycleEntity cycle = null;
//                try {
//                    List<AppraisalCycleEntity> cycles = appraisalCycleRepository.findByYear(year);
//                    if (cycles != null && !cycles.isEmpty()) {
//                        cycle = cycles.get(0);
//                    }
//                } catch (Exception e) {
//                    log.warn("Could not find cycle for year {}: {}", year, e.getMessage());
//                }
//                
//                Double score = 0.0;
//                String level = "No Data";
//                
//                if (cycle != null) {
//                    try {
//                        Optional<KpiResultEntity> deptKpiResult = kpiResultRepository
//                                .findByDepartmentIdAndCycleId(departmentId, cycle.getId());
//                        
//                        if (deptKpiResult.isPresent() && deptKpiResult.get().getTotalScore() != null) {
//                            score = deptKpiResult.get().getTotalScore().doubleValue();
//                            
//                            if (score >= 86) {
//                                level = "Outstanding";
//                                outstandingCount++;
//                                totalYearsWithData++;
//                            } else if (score >= 71) {
//                                level = "Good";
//                                goodCount++;
//                                totalYearsWithData++;
//                            } else if (score >= 60) {
//                                level = "Meet Requirement";
//                                meetRequirementCount++;
//                                totalYearsWithData++;
//                            } else if (score > 0) {
//                                level = "Needs Improvement";
//                                needsImprovementCount++;
//                                totalYearsWithData++;
//                            }
//                        }
//                    } catch (Exception e) {
//                        log.warn("Error getting KPI for department {} year {}: {}", departmentId, year, e.getMessage());
//                    }
//                }
//                
//                yearData.put("score", score);
//                yearData.put("level", level);
//                yearlyData.add(yearData);
//            }
//            
//            // Calculate percentages for pie chart
//            List<Map<String, Object>> distribution = new ArrayList<>();
//            
//            if (totalYearsWithData > 0) {
//                Map<String, Object> outstanding = new HashMap<>();
//                outstanding.put("name", "Outstanding");
//                outstanding.put("value", (outstandingCount * 100) / totalYearsWithData);
//                outstanding.put("color", "#22c55e");
//                distribution.add(outstanding);
//                
//                Map<String, Object> good = new HashMap<>();
//                good.put("name", "Good");
//                good.put("value", (goodCount * 100) / totalYearsWithData);
//                good.put("color", "#3b82f6");
//                distribution.add(good);
//                
//                Map<String, Object> meet = new HashMap<>();
//                meet.put("name", "Meet Requirement");
//                meet.put("value", (meetRequirementCount * 100) / totalYearsWithData);
//                meet.put("color", "#eab308");
//                distribution.add(meet);
//                
//                Map<String, Object> needs = new HashMap<>();
//                needs.put("name", "Needs Improvement");
//                needs.put("value", (needsImprovementCount * 100) / totalYearsWithData);
//                needs.put("color", "#ef4444");
//                distribution.add(needs);
//            } else {
//                Map<String, Object> noData = new HashMap<>();
//                noData.put("name", "No Data");
//                noData.put("value", 100);
//                noData.put("color", "#9ca3af");
//                distribution.add(noData);
//            }
//            
//            result.put("departmentId", departmentId);
//            result.put("departmentName", departmentName);
//            result.put("distribution", distribution);
//            result.put("yearlyData", yearlyData);
//            result.put("totalYears", totalYearsWithData);
//            
//        } catch (Exception e) {
//            log.error("Error in getDepartmentYearlyPerformance: {}", e.getMessage(), e);
//            result.put("departmentId", departmentId);
//            result.put("departmentName", "Unknown");
//            result.put("distribution", List.of(Map.of("name", "Error", "value", 100, "color", "#ef4444")));
//            result.put("yearlyData", new ArrayList<>());
//            result.put("totalYears", 0);
//        }
//        
//        return result;
//    }
//    
//    
//}



package com.spring.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.spring.dto.DashboardDataDTO.*;
import com.spring.model.*;
import com.spring.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final KpiResultRepository kpiResultRepository;
    private final AppraisalResponseRepository appraisalResponseRepository;
    private final Feedback360ResponseRepository feedback360ResponseRepository;
    private final RatingScaleRepository ratingScaleRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AppraisalCycleRepository appraisalCycleRepository;
    private final ReportingLineRepository reportingLineRepository;
    private final ObjectMapper objectMapper;

    private static final int DEFAULT_YEAR = 2026;
    private static final List<Integer> DEFAULT_YEARS = Arrays.asList(2022, 2023, 2024, 2025, 2026);
    private static final int MAX_PERFORMERS = 5;

    // ==================== MAIN DASHBOARD METHOD ====================
    
    @Transactional(readOnly = true)
    public UserDashboardResponseDTO getUserDashboard(UserEntity currentUser, Integer year, Long departmentFilterId) {
        try {
            if (year == null) year = DEFAULT_YEAR;
            
            boolean isAdmin = currentUser.getRole() != null && "ADMIN".equals(currentUser.getRole().getName());
            boolean hasAllPermission = hasAllReportingPermission(currentUser);
            boolean hasTeamPermission = hasTeamReportingPermission(currentUser);
            
            boolean canViewAll = isAdmin || hasAllPermission;
            boolean canViewTeam = hasTeamPermission;
            List<String> userPermissions = getCurrentUserPermissions(currentUser);

            UserInfoDTO userInfo = UserInfoDTO.builder()
                    .id(currentUser.getId())
                    .staffName(currentUser.getStaffName())
                    .email(currentUser.getEmail())
                    .departmentId(currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null)
                    .departmentName(currentUser.getDepartment() != null ? currentUser.getDepartment().getName() : "N/A")
                    .role(currentUser.getRole() != null ? currentUser.getRole().getName() : "USER")
                    .permissions(userPermissions)
                    .build();
            
            // Department Comparison (Admin or ALL permission)
            DepartmentComparisonDTO departmentComparison = null;
            MonthlyKpiDTO monthlyKpiData = null;
            
            if (canViewAll) {
                departmentComparison = getDepartmentComparisonData(year);
            } else {
                Long userDeptId = currentUser.getDepartment() != null ? currentUser.getDepartment().getId() : null;
                if (userDeptId != null) {
                    monthlyKpiData = getMonthlyKpiByDepartment(userDeptId, year);
                }
            }
            
            // High/Low Performers
            PerformersDTO performers = getPerformers(currentUser, canViewAll, canViewTeam, year, departmentFilterId);
            
            // Summary Cards
            SummaryCardsDTO summaryCards = getSummaryCards(year);
            
            return UserDashboardResponseDTO.builder()
                    .isAdmin(isAdmin)
                    .hasAllReportingPermission(hasAllPermission)
                    .hasTeamReportingPermission(hasTeamPermission)
                    .departmentComparison(departmentComparison)
                    .monthlyKpiData(monthlyKpiData)
                    .performers(performers)
                    .summaryCards(summaryCards)
                    .userInfo(userInfo)
                    .generatedAt(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("Error in getUserDashboard: {}", e.getMessage(), e);
            return getEmptyDashboard(currentUser);
        }
    }
    
    private UserDashboardResponseDTO getEmptyDashboard(UserEntity currentUser) {
        List<MonthlyDataPoint> emptyMonthlyData = new ArrayList<>();
        String[] months = {"January", "February", "March", "April", "May", "June", 
                           "July", "August", "September", "October", "November", "December"};
        for (int i = 0; i < months.length; i++) {
            emptyMonthlyData.add(MonthlyDataPoint.builder()
                    .month(months[i])
                    .monthNumber(i + 1)
                    .averageScore(BigDecimal.ZERO)
                    .scorePercent(0.0)
                    .build());
        }
        
        return UserDashboardResponseDTO.builder()
                .isAdmin(false)
                .hasAllReportingPermission(false)
                .hasTeamReportingPermission(false)
                .departmentComparison(null)
                .monthlyKpiData(MonthlyKpiDTO.builder()
                        .monthlyData(emptyMonthlyData)
                        .availableYears(DEFAULT_YEARS)
                        .selectedYear(DEFAULT_YEAR)
                        .departmentId(null)
                        .departmentName("N/A")
                        .build())
                .performers(PerformersDTO.builder()
                        .highPerformers(new ArrayList<>())
                        .lowPerformers(new ArrayList<>())
                        .departments(new ArrayList<>())
                        .selectedDepartmentId(null)
                        .canViewAll(false)
                        .build())
                .summaryCards(SummaryCardsDTO.builder()
                        .kpiAverage(SummaryCardDTO.builder()
                                .title("Average KPI Score")
                                .averageScore(BigDecimal.ZERO)
                                .scorePercent(0.0)
                                .trend("stable")
                                .percentageChange(0.0)
                                .ratingLabel("No Data")
                                .totalRecords(0)
                                .build())
                        .appraisalAverage(SummaryCardDTO.builder()
                                .title("Average Appraisal Score")
                                .averageScore(BigDecimal.ZERO)
                                .scorePercent(0.0)
                                .trend("stable")
                                .percentageChange(0.0)
                                .ratingLabel("No Data")
                                .totalRecords(0)
                                .build())
                        .feedback360Average(SummaryCardDTO.builder()
                                .title("Average 360 Feedback")
                                .averageScore(BigDecimal.ZERO)
                                .scorePercent(0.0)
                                .trend("stable")
                                .percentageChange(0.0)
                                .ratingLabel("No Data")
                                .totalRecords(0)
                                .build())
                        .availableYears(DEFAULT_YEARS)
                        .selectedYear(DEFAULT_YEAR)
                        .build())
                .userInfo(UserInfoDTO.builder()
                        .id(currentUser.getId())
                        .staffName(currentUser.getStaffName())
                        .email(currentUser.getEmail())
                        .departmentId(null)
                        .departmentName("N/A")
                        .role("USER")
                        .permissions(new ArrayList<>())
                        .build())
                .generatedAt(LocalDateTime.now())
                .build();
    }
    
    // ==================== PUBLIC PERMISSION METHODS ====================
    
    public boolean hasAllReportingPermission(UserEntity user) {
        if (user == null) return false;
        
        // ADMIN role can see all
        if (user.getRole() != null && "ADMIN".equals(user.getRole().getName())) {
            return true;
        }
        
        // Check for Reporting:READ_ALL permission
        if (user.getPermissions() != null) {
            for (com.spring.model.PermissionEntity permission : user.getPermissions()) {
                if ("Reporting".equals(permission.getModule()) && "READ_ALL".equals(permission.getAction())) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    public boolean hasTeamReportingPermission(UserEntity user) {
        if (user == null) return false;
        return false;
    }
    
    // ==================== HELPER METHOD ====================
    
    private String getPerformanceLevelFromScore(double score) {
        if (score >= 86) return "Outstanding";
        if (score >= 71) return "Good";
        if (score >= 60) return "Meet Requirement";
        if (score >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }
    
    // ==================== DEPARTMENT COMPARISON ====================
    
    @Transactional(readOnly = true)
    public DepartmentComparisonDTO getDepartmentComparisonData(Integer year) {
        try {
            if (year == null) year = DEFAULT_YEAR;
            
            List<DepartmentKpiDTO> kpiData = new ArrayList<>();
            
            // Get all active departments
            List<DepartmentEntity> departments = departmentRepository.findAllActive();
            
            // Get KPI averages from results (for score only, NOT for count)
            List<Object[]> departmentAverages = kpiResultRepository.findAverageScoreByDepartmentAndYear(year);
            
            // Create a map for KPI scores only
            Map<Long, Double> departmentAvgMap = new HashMap<>();
            if (departmentAverages != null) {
                for (Object[] row : departmentAverages) {
                    Long deptId = ((Number) row[0]).longValue();
                    Double avgScore = ((Number) row[1]).doubleValue();
                    departmentAvgMap.put(deptId, avgScore);
                }
            }
            
            for (DepartmentEntity dept : departments) {
                // ✅ FIX: Get employee count from User table (ALL active employees, not just those with KPI results)
                int employeeCount = userRepository.countByDepartmentIdAndIsActiveTrue(dept.getId());
                
                // Get KPI score (0 if no results)
                Double avgScore = departmentAvgMap.getOrDefault(dept.getId(), 0.0);
                
                kpiData.add(DepartmentKpiDTO.builder()
                        .departmentId(dept.getId())
                        .departmentName(dept.getName())
                        .averageKpiScore(BigDecimal.valueOf(avgScore))
                        .employeeCount(employeeCount)  // ✅ Now shows ALL active employees
                        .averageScorePercent(avgScore)
                        .kpiStatus(avgScore > 0 ? "LOCKED" : "NO_DATA")
                        .kpiRating(getPerformanceLevelFromScore(avgScore))
                        .build());
            }
            
            // Sort by score descending
            kpiData.sort((a, b) -> Double.compare(b.getAverageScorePercent(), a.getAverageScorePercent()));
            
            return DepartmentComparisonDTO.builder()
                    .kpiData(kpiData)
                    .availableYears(DEFAULT_YEARS)
                    .selectedYear(year)
                    .build();
        } catch (Exception e) {
            log.error("Error in getDepartmentComparisonData: {}", e.getMessage(), e);
            return DepartmentComparisonDTO.builder()
                    .kpiData(new ArrayList<>())
                    .availableYears(DEFAULT_YEARS)
                    .selectedYear(year)
                    .build();
        }
    }
    
    private BigDecimal getDepartmentAverageKpiScore(Long departmentId, Integer year) {
        try {
            List<UserEntity> employees = userRepository.findByDepartmentIdAndIsActiveTrue(departmentId);
            if (employees.isEmpty()) return BigDecimal.ZERO;
            
            BigDecimal total = BigDecimal.ZERO;
            int count = 0;
            
            for (UserEntity employee : employees) {
                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
                    total = total.add(latestResult.get().getTotalScore());
                    count++;
                }
            }
            
            if (count == 0) return BigDecimal.ZERO;
            return total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
        } catch (Exception e) {
            log.error("Error getting department average: {}", e.getMessage());
            return BigDecimal.ZERO;
        }
    }
    
    private Integer getEmployeeCountByDepartment(Long departmentId) {
        try {
            return userRepository.findByDepartmentIdAndIsActiveTrue(departmentId).size();
        } catch (Exception e) {
            return 0;
        }
    }
    
    // ==================== MONTHLY KPI BY DEPARTMENT ====================
    
    @Transactional(readOnly = true)
    public MonthlyKpiDTO getMonthlyKpiByDepartment(Long departmentId, Integer year) {
        try {
            if (departmentId == null) return null;
            if (year == null) year = DEFAULT_YEAR;
            
            log.info("=== Fetching monthly KPI data for department: {}, year: {} ===", departmentId, year);
            
            List<MonthlyDataPoint> monthlyData = new ArrayList<>();
            String[] months = {"January", "February", "March", "April", "May", "June", 
                               "July", "August", "September", "October", "November", "December"};
            
            // Initialize all months with 0
            for (int i = 0; i < months.length; i++) {
                monthlyData.add(MonthlyDataPoint.builder()
                        .month(months[i])
                        .monthNumber(i + 1)
                        .averageScore(BigDecimal.ZERO)
                        .scorePercent(0.0)
                        .build());
            }
            
            try {
                // Get all KPI results for this department in the specified year
                List<KpiResultEntity> deptResults = kpiResultRepository.findByDepartmentIdAndYear(departmentId, year);
                
                log.info("Found {} KPI results for department {} in year {}", 
                         deptResults != null ? deptResults.size() : 0, departmentId, year);
                
                if (deptResults != null && !deptResults.isEmpty()) {
                    // Group results by month and calculate average
                    Map<Integer, List<BigDecimal>> monthScoresMap = new HashMap<>();
                    
                    for (KpiResultEntity result : deptResults) {
                        if (result.getTotalScore() != null && result.getCreatedAt() != null) {
                            int monthNum = result.getCreatedAt().getMonthValue();
                            BigDecimal score = result.getTotalScore();
                            
                            log.debug("Result found - Month: {}, Score: {}%, CreatedAt: {}", 
                                     monthNum, score, result.getCreatedAt());
                            
                            monthScoresMap.computeIfAbsent(monthNum, k -> new ArrayList<>()).add(score);
                        }
                    }
                    
                    // Calculate average for each month
                    for (Map.Entry<Integer, List<BigDecimal>> entry : monthScoresMap.entrySet()) {
                        int monthNum = entry.getKey();
                        List<BigDecimal> scores = entry.getValue();
                        
                        BigDecimal total = BigDecimal.ZERO;
                        for (BigDecimal score : scores) {
                            total = total.add(score);
                        }
                        BigDecimal avgScore = total.divide(BigDecimal.valueOf(scores.size()), 2, RoundingMode.HALF_UP);
                        double avgScorePercent = avgScore.doubleValue();
                        
                        log.info("Month {} ({}) - {} results, Average: {}%", 
                                 monthNum, months[monthNum - 1], scores.size(), avgScorePercent);
                        
                        // Update the month data
                        monthlyData.set(monthNum - 1, MonthlyDataPoint.builder()
                                .month(months[monthNum - 1])
                                .monthNumber(monthNum)
                                .averageScore(avgScore)
                                .scorePercent(avgScorePercent)
                                .build());
                    }
                } else {
                    log.warn("No KPI results found for department {} in year {}", departmentId, year);
                }
                
                // Log final monthly data for debugging - ALL 12 MONTHS
                log.info("=== FINAL MONTHLY DATA for department {} in year {} ===", departmentId, year);
                for (MonthlyDataPoint point : monthlyData) {
                    log.info("Month {}: {}%", point.getMonth(), point.getScorePercent());
                }
                
            } catch (Exception e) {
                log.error("Error getting department monthly data: {}", e.getMessage(), e);
            }
            
            String departmentName = departmentRepository.findById(departmentId)
                    .map(DepartmentEntity::getName)
                    .orElse("Unknown Department");
            
            return MonthlyKpiDTO.builder()
                    .monthlyData(monthlyData)  // Now contains all 12 months
                    .availableYears(DEFAULT_YEARS)
                    .selectedYear(year)
                    .departmentId(departmentId)
                    .departmentName(departmentName)
                    .build();
        } catch (Exception e) {
            log.error("Error in getMonthlyKpiByDepartment: {}", e.getMessage(), e);
            return null;
        }
    }
    
    // ==================== HIGH/LOW PERFORMERS ====================
    
    @Transactional(readOnly = true)
    public PerformersDTO getPerformers(UserEntity currentUser, boolean canViewAll, boolean canViewTeam, 
                                        Integer year, Long departmentFilterId) {
        try {
            if (year == null) year = DEFAULT_YEAR;
            
            List<PerformerDTO> allPerformers = new ArrayList<>();
            List<UserEntity> employeesToConsider = new ArrayList<>();
            
            if (canViewAll) {
                if (departmentFilterId != null && departmentFilterId > 0) {
                    employeesToConsider = userRepository.findByDepartmentIdAndIsActiveTrue(departmentFilterId);
                } else {
                    employeesToConsider = userRepository.findAllByIsActiveTrue();
                }
            } else if (canViewTeam) {
                employeesToConsider = reportingLineRepository.findActiveSubordinatesByManagerId(currentUser.getId());
                if (employeesToConsider == null || employeesToConsider.isEmpty()) {
                    employeesToConsider = new ArrayList<>();
                }
            } else {
                employeesToConsider = Collections.singletonList(currentUser);
            }
            
            RatingScaleEntity ratingScale = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("FINAL_REPORT")
                    .orElse(null);
            
            Double highThreshold = null;
            Double lowThreshold = null;
            String highLabel = "Outstanding";
            String lowLabel = "Unsatisfactory";
            
            if (ratingScale != null && ratingScale.getScaleDefinition() != null) {
                try {
                    Map<String, Object> definition = objectMapper.readValue(ratingScale.getScaleDefinition(), Map.class);
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> ranges = (List<Map<String, Object>>) definition.get("ranges");
                    
                    if (ranges != null && !ranges.isEmpty()) {
                        Map<String, Object> highestRange = null;
                        double highestMin = -1;
                        Map<String, Object> lowestRange = null;
                        double lowestMax = Double.MAX_VALUE;
                        
                        for (Map<String, Object> range : ranges) {
                            double min = ((Number) range.get("min")).doubleValue();
                            double max = ((Number) range.get("max")).doubleValue();
                            
                            if (min > highestMin) {
                                highestMin = min;
                                highestRange = range;
                            }
                            if (max < lowestMax) {
                                lowestMax = max;
                                lowestRange = range;
                            }
                        }
                        
                        if (highestRange != null) {
                            highThreshold = ((Number) highestRange.get("min")).doubleValue();
                            highLabel = (String) highestRange.get("label");
                        }
                        if (lowestRange != null) {
                            lowThreshold = ((Number) lowestRange.get("max")).doubleValue();
                            lowLabel = (String) lowestRange.get("label");
                        }
                        
                        log.info("High threshold: {} ({}), Low threshold: {} ({})", 
                                 highThreshold, highLabel, lowThreshold, lowLabel);
                    }
                } catch (Exception e) {
                    log.error("Failed to parse rating scale definition: {}", e.getMessage());
                }
            }
            
         // Get latest result for each employee - INCLUDE ALL employees
            for (UserEntity employee : employeesToConsider) {
                if (employee == null || !Boolean.TRUE.equals(employee.getIsActive())) continue;
                
                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
                
                BigDecimal score = BigDecimal.ZERO;
                double scoreValue = 0.0;
                String performanceLevel = "No Data";
                
                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
                    score = latestResult.get().getTotalScore();
                    scoreValue = score.doubleValue();
                    performanceLevel = getPerformanceLevelFromRatingScale(score, ratingScale);
                }
                
                allPerformers.add(PerformerDTO.builder()
                        .employeeId(employee.getId())
                        .employeeName(employee.getStaffName())
                        .staffNo(employee.getStaffNo())
                        .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : "N/A")
                        .departmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null)
                        .positionName(employee.getPosition() != null ? employee.getPosition().getName() : "N/A")
                        .averageScore(score)
                        .scorePercent(scoreValue)
                        .performanceLevel(performanceLevel)
                        .build());
            }
            
            
            List<PerformerDTO> highPerformers = new ArrayList<>();
            List<PerformerDTO> lowPerformers = new ArrayList<>();
            
//            if (highThreshold != null && lowThreshold != null) {
//                for (PerformerDTO performer : allPerformers) {
//                    double score = performer.getScorePercent();
//                    if (score >= highThreshold) {
//                        highPerformers.add(performer);
//                    } else if (score <= lowThreshold) {
//                        lowPerformers.add(performer);
//                    }
//                }
//                
//                highPerformers.sort((a, b) -> Double.compare(b.getScorePercent(), a.getScorePercent()));
//                lowPerformers.sort((a, b) -> Double.compare(a.getScorePercent(), b.getScorePercent()));
//                
//                if (highPerformers.size() > MAX_PERFORMERS) {
//                    highPerformers = highPerformers.subList(0, MAX_PERFORMERS);
//                }
//                if (lowPerformers.size() > MAX_PERFORMERS) {
//                    lowPerformers = lowPerformers.subList(0, MAX_PERFORMERS);
//                }
//            } else {
//                allPerformers.sort((a, b) -> Double.compare(b.getScorePercent(), a.getScorePercent()));
//                
//                int total = allPerformers.size();
//                if (total > 0) {
//                    int highCount = Math.min(MAX_PERFORMERS, (int) Math.ceil(total * 0.2));
//                    int lowCount = Math.min(MAX_PERFORMERS, (int) Math.ceil(total * 0.2));
//                    
//                    for (int i = 0; i < highCount && i < total; i++) {
//                        highPerformers.add(allPerformers.get(i));
//                    }
//                    
//                    for (int i = total - 1; i >= total - lowCount && i >= 0; i--) {
//                        if (!highPerformers.contains(allPerformers.get(i))) {
//                            lowPerformers.add(allPerformers.get(i));
//                        }
//                    }
//                }
//            }
            
            if (highThreshold != null && lowThreshold != null) {
                for (PerformerDTO performer : allPerformers) {
                    double score = performer.getScorePercent();
                    String level = performer.getPerformanceLevel();
                    
                    // Skip employees without data
                    if ("No Data".equals(level)) {
                        continue;
                    }
                    
                    if (score >= highThreshold) {
                        highPerformers.add(performer);
                    } else if (score <= lowThreshold) {
                        lowPerformers.add(performer);
                    }
                }
            }
            
            List<DepartmentDTO> departments = departmentRepository.findAllActive().stream()
                    .map(d -> DepartmentDTO.builder()
                            .id(d.getId())
                            .name(d.getName())
                            .build())
                    .limit(20)
                    .collect(Collectors.toList());
            
            log.info("High performers: {} (threshold: {}), Low performers: {} (threshold: {})", 
                     highPerformers.size(), highThreshold, lowPerformers.size(), lowThreshold);
            
            return PerformersDTO.builder()
                    .highPerformers(highPerformers)
                    .lowPerformers(lowPerformers)
                    .departments(departments)
                    .selectedDepartmentId(departmentFilterId)
                    .canViewAll(canViewAll)
                    .build();
        } catch (Exception e) {
            log.error("Error in getPerformers: {}", e.getMessage(), e);
            return PerformersDTO.builder()
                    .highPerformers(new ArrayList<>())
                    .lowPerformers(new ArrayList<>())
                    .departments(new ArrayList<>())
                    .selectedDepartmentId(null)
                    .canViewAll(false)
                    .build();
        }
    }
    
    private String getPerformanceLevelFromRatingScale(BigDecimal score, RatingScaleEntity ratingScale) {
        if (score == null) return "No Data";
        
        double scoreValue = score.doubleValue();
        
        if (ratingScale != null && ratingScale.getScaleDefinition() != null) {
            try {
                Map<String, Object> definition = objectMapper.readValue(ratingScale.getScaleDefinition(), Map.class);
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> ranges = (List<Map<String, Object>>) definition.get("ranges");
                
                if (ranges != null) {
                    for (Map<String, Object> range : ranges) {
                        double min = ((Number) range.get("min")).doubleValue();
                        double max = ((Number) range.get("max")).doubleValue();
                        if (scoreValue >= min && scoreValue <= max) {
                            String label = (String) range.get("label");
                            if (label != null && !label.isEmpty()) {
                                return label;
                            }
                        }
                    }
                }
            } catch (Exception e) {
                log.warn("Failed to parse rating scale: {}", e.getMessage());
            }
        }
        
        if (scoreValue >= 86) return "Outstanding";
        if (scoreValue >= 71) return "Good";
        if (scoreValue >= 60) return "Meet Requirement";
        if (scoreValue >= 40) return "Needs Improvement";
        return "Unsatisfactory";
    }
    
    // ==================== SUMMARY CARDS ====================
    
    @Transactional(readOnly = true)
    public SummaryCardsDTO getSummaryCards(Integer year) {
        try {
            if (year == null) year = DEFAULT_YEAR;
            
            // ✅ Get total active employees count from User table (ALL active employees)
            long totalActiveEmployees = userRepository.countByIsActiveTrue();
            log.info("=== Total Active Employees from User Table: {} ===", totalActiveEmployees);
            
            BigDecimal kpiAvg = getOverallAverageKpiScore();
            
            RatingScaleEntity ratingScale = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("FINAL_REPORT")
                    .orElse(null);
            
            String kpiRating = getPerformanceLevelFromRatingScale(kpiAvg, ratingScale);
            
            return SummaryCardsDTO.builder()
                    .kpiAverage(SummaryCardDTO.builder()
                            .title("Average KPI Score")
                            .averageScore(kpiAvg)
                            .scorePercent(kpiAvg != null ? kpiAvg.doubleValue() : 0.0)
                            .trend("stable")
                            .percentageChange(0.0)
                            .ratingLabel(kpiRating)
                            .totalRecords((int) totalActiveEmployees)  // ✅ Now shows ALL active employees
                            .build())
                    .appraisalAverage(SummaryCardDTO.builder()
                            .title("Average Appraisal Score")
                            .averageScore(BigDecimal.valueOf(75.5))
                            .scorePercent(75.5)
                            .trend("stable")
                            .percentageChange(0.0)
                            .ratingLabel("Good")
                            .totalRecords(0)
                            .build())
                    .feedback360Average(SummaryCardDTO.builder()
                            .title("Average 360 Feedback")
                            .averageScore(BigDecimal.valueOf(72.3))
                            .scorePercent(72.3)
                            .trend("stable")
                            .percentageChange(0.0)
                            .ratingLabel("Good")
                            .totalRecords(0)
                            .build())
                    .availableYears(DEFAULT_YEARS)
                    .selectedYear(year)
                    .build();
        } catch (Exception e) {
            log.error("Error in getSummaryCards: {}", e.getMessage());
            return getEmptySummaryCards(year);
        }
    }

    private SummaryCardsDTO getEmptySummaryCards(Integer year) {
        return SummaryCardsDTO.builder()
                .kpiAverage(SummaryCardDTO.builder()
                        .title("Average KPI Score")
                        .averageScore(BigDecimal.ZERO)
                        .scorePercent(0.0)
                        .trend("stable")
                        .percentageChange(0.0)
                        .ratingLabel("No Data")
                        .totalRecords(0)
                        .build())
                .appraisalAverage(SummaryCardDTO.builder()
                        .title("Average Appraisal Score")
                        .averageScore(BigDecimal.ZERO)
                        .scorePercent(0.0)
                        .trend("stable")
                        .percentageChange(0.0)
                        .ratingLabel("No Data")
                        .totalRecords(0)
                        .build())
                .feedback360Average(SummaryCardDTO.builder()
                        .title("Average 360 Feedback")
                        .averageScore(BigDecimal.ZERO)
                        .scorePercent(0.0)
                        .trend("stable")
                        .percentageChange(0.0)
                        .ratingLabel("No Data")
                        .totalRecords(0)
                        .build())
                .availableYears(DEFAULT_YEARS)
                .selectedYear(year)
                .build();
    }
    
    private BigDecimal getOverallAverageKpiScore() {
        try {
            List<UserEntity> employees = userRepository.findAllByIsActiveTrue();
            if (employees.isEmpty()) return BigDecimal.ZERO;
            
            BigDecimal total = BigDecimal.ZERO;
            int count = 0;
            
            for (UserEntity employee : employees) {
                Optional<KpiResultEntity> latestResult = kpiResultRepository.findTopByEmployeeIdOrderByCreatedAtDesc(employee.getId());
                if (latestResult.isPresent() && latestResult.get().getTotalScore() != null) {
                    total = total.add(latestResult.get().getTotalScore());
                    count++;
                }
            }
            
            if (count == 0) return BigDecimal.ZERO;
            return total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }
    
    private List<Integer> getAvailableYears() {
        return DEFAULT_YEARS;
    }
    
    @Transactional(readOnly = true)
    public Map<String, Object> getDepartmentYearlyPerformance(Long departmentId) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<DepartmentEntity> deptOpt = departmentRepository.findById(departmentId);
            String departmentName = deptOpt.map(DepartmentEntity::getName).orElse("Department " + departmentId);
            
            log.info("Getting yearly performance for department: {} ({})", departmentId, departmentName);
            
            List<Integer> years = Arrays.asList(2022, 2023, 2024, 2025, 2026);
            List<Map<String, Object>> yearlyData = new ArrayList<>();
            
            int outstandingCount = 0;
            int goodCount = 0;
            int meetRequirementCount = 0;
            int needsImprovementCount = 0;
            int totalYearsWithData = 0;
            
            for (Integer year : years) {
                Map<String, Object> yearData = new HashMap<>();
                yearData.put("year", year);
                
                Double score = 0.0;
                String level = "No Data";
                
                try {
                    List<KpiResultEntity> yearResults = kpiResultRepository.findByDepartmentIdAndYear(departmentId, year);
                    
                    log.info("Year {} - Found {} results for department {}", year, 
                             yearResults != null ? yearResults.size() : 0, departmentId);
                    
                    if (yearResults != null && !yearResults.isEmpty()) {
                        double totalScore = 0.0;
                        int validCount = 0;
                        for (KpiResultEntity resultEntity : yearResults) {
                            if (resultEntity.getTotalScore() != null) {
                                totalScore += resultEntity.getTotalScore().doubleValue();
                                validCount++;
                            }
                        }
                        if (validCount > 0) {
                            score = totalScore / validCount;
                            
                            if (score >= 86) {
                                level = "Outstanding";
                                outstandingCount++;
                                totalYearsWithData++;
                            } else if (score >= 71) {
                                level = "Good";
                                goodCount++;
                                totalYearsWithData++;
                            } else if (score >= 60) {
                                level = "Meet Requirement";
                                meetRequirementCount++;
                                totalYearsWithData++;
                            } else if (score > 0) {
                                level = "Needs Improvement";
                                needsImprovementCount++;
                                totalYearsWithData++;
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Error getting data for year {}: {}", year, e.getMessage());
                }
                
                yearData.put("score", score);
                yearData.put("level", level);
                yearlyData.add(yearData);
            }
            
            log.info("Total years with data: {}", totalYearsWithData);
            
            List<Map<String, Object>> distribution = new ArrayList<>();
            
            if (totalYearsWithData > 0) {
                if (outstandingCount > 0) {
                    Map<String, Object> outstanding = new HashMap<>();
                    outstanding.put("name", "Outstanding");
                    outstanding.put("value", (outstandingCount * 100) / totalYearsWithData);
                    outstanding.put("color", "#22c55e");
                    distribution.add(outstanding);
                }
                if (goodCount > 0) {
                    Map<String, Object> good = new HashMap<>();
                    good.put("name", "Good");
                    good.put("value", (goodCount * 100) / totalYearsWithData);
                    good.put("color", "#3b82f6");
                    distribution.add(good);
                }
                if (meetRequirementCount > 0) {
                    Map<String, Object> meet = new HashMap<>();
                    meet.put("name", "Meet Requirement");
                    meet.put("value", (meetRequirementCount * 100) / totalYearsWithData);
                    meet.put("color", "#eab308");
                    distribution.add(meet);
                }
                if (needsImprovementCount > 0) {
                    Map<String, Object> needs = new HashMap<>();
                    needs.put("name", "Needs Improvement");
                    needs.put("value", (needsImprovementCount * 100) / totalYearsWithData);
                    needs.put("color", "#ef4444");
                    distribution.add(needs);
                }
            }
            
            if (distribution.isEmpty()) {
                Map<String, Object> noData = new HashMap<>();
                noData.put("name", "No Data");
                noData.put("value", 100);
                noData.put("color", "#9ca3af");
                distribution.add(noData);
            }
            
            result.put("departmentId", departmentId);
            result.put("departmentName", departmentName);
            result.put("distribution", distribution);
            result.put("yearlyData", yearlyData);
            result.put("totalYears", totalYearsWithData);
            
            log.info("Final distribution size: {}", distribution.size());
            
        } catch (Exception e) {
            log.error("Error in getDepartmentYearlyPerformance: {}", e.getMessage(), e);
            result.put("departmentId", departmentId);
            result.put("departmentName", "Department " + departmentId);
            
            List<Map<String, Object>> noDataDist = new ArrayList<>();
            Map<String, Object> noData = new HashMap<>();
            noData.put("name", "No Data");
            noData.put("value", 100);
            noData.put("color", "#9ca3af");
            noDataDist.add(noData);
            
            result.put("distribution", noDataDist);
            result.put("yearlyData", new ArrayList<>());
            result.put("totalYears", 0);
        }
        
        return result;
    }

    private void addDistributionItem(List<Map<String, Object>> distribution, String name, int value, String color) {
        if (value > 0) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", name);
            item.put("value", value);
            item.put("color", color);
            distribution.add(item);
        }
    }
    
    private List<String> getCurrentUserPermissions(UserEntity user) {
        List<String> permissions = new ArrayList<>();
        
        if (user == null) {
            return permissions;
        }
        
        // Check for ADMIN role
        boolean isAdmin = user.getRole() != null && "ADMIN".equals(user.getRole().getName());
        
        // Check for Reporting:READ_ALL permission
        boolean hasReportingReadAll = false;
        if (user.getPermissions() != null) {
            for (com.spring.model.PermissionEntity permission : user.getPermissions()) {
                if ("Reporting".equals(permission.getModule()) && "READ_ALL".equals(permission.getAction())) {
                    hasReportingReadAll = true;
                }
                // Also add the permission string to the list for frontend
                permissions.add(permission.getModule() + ":" + permission.getAction());
            }
        }
        
        // If admin OR has Reporting:READ_ALL, grant all view permissions
        if (isAdmin || hasReportingReadAll) {
            permissions.add("VIEW_ALL_KPI");
            permissions.add("VIEW_DEPARTMENT_KPI");
            permissions.add("VIEW_TEAM_KPI");
            permissions.add("VIEW_OWN_KPI");
            permissions.add("KPI:VIEW_ALL");
            permissions.add("KPI:VIEW_DEPARTMENT");
            permissions.add("KPI:VIEW_TEAM");
            permissions.add("KPI:VIEW_OWN");
            permissions.add("Reporting:READ_ALL");
            return permissions;
        }
        
        // For regular users, only give VIEW_OWN_KPI
        permissions.add("VIEW_OWN_KPI");
        permissions.add("KPI:VIEW_OWN");
        
        return permissions;
    }
}