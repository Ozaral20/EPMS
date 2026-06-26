package com.spring.service;

import com.spring.dto.*;
import com.spring.model.RatingScaleEntity;
import com.spring.repository.RatingScaleRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
public class HighLowPerformerReportService {

    // Date format: MM/dd/yyyy (e.g., 05/27/2026)
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("MM/dd/yyyy HH:mm:ss");

    @Autowired
    private ReportService reportService;

    @Autowired
    private RatingScaleRepository ratingScaleRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ==================== PUBLIC METHODS ====================
    
    public List<Integer> getAvailableYears() {
        return reportService.getAvailableYears();
    }
    
    public List<CycleOptionDTO> getAvailableCycles() {
        return reportService.getAvailableCycles();
    }
    
    // ==================== MAIN REPORT METHOD ====================
    
   // @Transactional(readOnly = true)
    public HighLowPerformerReportDTO getHighLowPerformerReport(HighLowPerformerFilterRequestDTO filter) {
        log.info("=== Getting High Low Performer Report ===");
        log.info("Filter: cycleId={}, departmentId={}, positionId={}, managerId={}",
                filter.getCycleId(), filter.getDepartmentId(), filter.getPositionId(), filter.getManagerId());

        Long cycleId = filter.getCycleId();
        List<EmployeePerformanceDataDTO> allEmployees = new ArrayList<>();
        String cycleName = "All Cycles";
        String cyclePeriod = "All Cycles";
        CycleInfoDTO cycleInfo = null;
        
        // ✅ SUPPORT "ALL CYCLES" - When cycleId is null or 0
        if (cycleId == null || cycleId == 0) {
            log.info("No specific cycle selected - fetching data from ALL CYCLES");
            
            // Get all available cycles
            List<CycleOptionDTO> allCycles = reportService.getAvailableCycles();
            
            if (allCycles == null || allCycles.isEmpty()) {
                log.warn("No cycles found in system");
                return createEmptyReport("No cycles available");
            }
            
            log.info("Found {} cycles in system", allCycles.size());
            
            // Log all cycle IDs for debugging
            List<Long> cycleIds = allCycles.stream().map(CycleOptionDTO::getId).collect(Collectors.toList());
            log.info("Cycle IDs: {}", cycleIds);
            
            // ❌ REMOVED - No longer skipping problematic cycles
            // All cycles will be processed normally
            
            // Collect unique employees from all cycles
            Set<Long> uniqueEmployeeIds = new HashSet<>();
            List<EmployeePerformanceDataDTO> employeesFromAllCycles = new ArrayList<>();
            int cyclesWithData = 0;
            int totalEmployeesFromAllCycles = 0;
            
            for (CycleOptionDTO cycle : allCycles) {
                log.info("🔍 Processing cycle: {} (ID: {})", cycle.getName(), cycle.getId());
                
                try {
                    // ✅ Call with specific cycle ID
                    List<EmployeePerformanceDataDTO> cycleEmployees = reportService.getEmployeePerformanceDataByCycle(cycle.getId());
                    
                    if (cycleEmployees != null && !cycleEmployees.isEmpty()) {
                        log.info("✅ Cycle {} returned {} employees", cycle.getId(), cycleEmployees.size());
                        cyclesWithData++;
                        totalEmployeesFromAllCycles += cycleEmployees.size();
                        
                        for (EmployeePerformanceDataDTO emp : cycleEmployees) {
                            if (!uniqueEmployeeIds.contains(emp.getEmployeeId())) {
                                uniqueEmployeeIds.add(emp.getEmployeeId());
                                employeesFromAllCycles.add(emp);
                                log.debug("Added employee {} from cycle {}", emp.getEmployeeId(), cycle.getId());
                            }
                        }
                    } else {
                        log.info("⚠️ Cycle {} has no data (returned empty list)", cycle.getId());
                    }
                    
                } catch (Exception e) {
                    log.error("❌ Error fetching data for cycle {}: {}", cycle.getId(), e.getMessage(), e);
                    // Continue with next cycle - don't break
                }
            }
            
            allEmployees = employeesFromAllCycles;
            log.info("All Cycles - Summary: {} cycles with data, {} total raw employees, {} unique employees", 
                     cyclesWithData, totalEmployeesFromAllCycles, allEmployees.size());
            
            // ✅ If no cycles have data, show appropriate message
            if (allEmployees.isEmpty()) {
                log.warn("No cycles have performance data");
                return createEmptyReport("No performance data available in any cycle");
            }
            
        } else {
            // Specific cycle selected
            log.info("Specific cycle selected: {}", cycleId);
            
            // ❌ REMOVED - No longer skipping cycle ID 1
            // All cycles including ID 1 will be processed normally
            
            // Get cycle info
            cycleInfo = reportService.getCycleInfoById(cycleId);
            if (cycleInfo == null) {
                log.warn("Cycle not found for ID: {}", cycleId);
                return createEmptyReport("Cycle not found");
            }
            
            cycleName = cycleInfo.getCycleName();
            cyclePeriod = formatCyclePeriod(cycleInfo.getStartDate(), cycleInfo.getEndDate());
            
            // Get all employee performance data for the specific cycle
            allEmployees = reportService.getEmployeePerformanceDataByCycle(cycleId);
            log.info("Total employees with data for cycle {}: {}", cycleId, allEmployees.size());
            
            // Check if no data found for specific cycle
            if (allEmployees.isEmpty()) {
                log.warn("No employees found for cycle {}", cycleId);
                return createEmptyReport("No performance data available for this cycle", cycleInfo);
            }
        }
        
        // Apply additional filters (department, position, manager, employee)
        List<EmployeePerformanceDataDTO> filteredEmployees = applyFilters(allEmployees, filter);
        log.info("After filters: {} employees", filteredEmployees.size());
        
        // Get rating scale definition from database
        RatingScaleDefinitionDTO ratingScaleDefinition = getRatingScaleDefinition();
        
        // Calculate rating for each employee
        for (EmployeePerformanceDataDTO emp : filteredEmployees) {
            RatingInfo ratingInfo = calculateRatingByScore(emp.getAvgScore(), ratingScaleDefinition);
            emp.setRatingValue(ratingInfo.getRatingValue());
            emp.setRatingLabel(ratingInfo.getRatingLabel());
            emp.setPromotionRecommendation(ratingInfo.getPromotionRecommendation());
        }
        
        // Split into High Performers (Rating 5 and 4) and Low Performers (Rating 2 and 1)
        List<HighPerformerRowDTO> highPerformers = extractHighPerformers(filteredEmployees);
        List<LowPerformerRowDTO> lowPerformers = extractLowPerformers(filteredEmployees);
        
        // Calculate percentages
        int totalWithRating = highPerformers.size() + lowPerformers.size();
        BigDecimal highPercentage = calculatePercentage(highPerformers.size(), totalWithRating);
        BigDecimal lowPercentage = calculatePercentage(lowPerformers.size(), totalWithRating);
        
        // Build and return report
        return HighLowPerformerReportDTO.builder()
                .reportTitle("HIGH PERFORMER & LOW PERFORMER REPORT")
                .cycleName(cycleName)
                .cyclePeriod(cyclePeriod)
                .generatedDate(LocalDateTime.now())
                .generatedDateLabel(LocalDateTime.now().format(DATETIME_FORMATTER))
                .highPerformers(highPerformers)
                .highPerformerCount(highPerformers.size())
                .highPerformerPercentage(highPercentage)
                .lowPerformers(lowPerformers)
                .lowPerformerCount(lowPerformers.size())
                .lowPerformerPercentage(lowPercentage)
                .ratingScaleDefinition(ratingScaleDefinition)
                .totalEmployeesWithRating(totalWithRating)
                .totalEmployeesInCycle(filteredEmployees.size())
                .build();
    }
    
    // ==================== FILTER METHODS ====================
    
    /**
     * Apply department, position, manager, and employee filters to employee list
     * Supports:
     * - Admin: Can filter by departmentId, positionId, managerId, employeeId
     * - Manager: Can only filter by employeeId (from their team)
     */
    private List<EmployeePerformanceDataDTO> applyFilters(List<EmployeePerformanceDataDTO> employees, 
                                                           HighLowPerformerFilterRequestDTO filter) {
        log.info("=== applyFilters START ===");
        log.info("Total employees before filter: {}", employees.size());
        log.info("Filter: departmentId={}, positionId={}, managerId={}, employeeId={}",
                filter.getDepartmentId(), filter.getPositionId(), filter.getManagerId(), filter.getEmployeeId());
        
        Stream<EmployeePerformanceDataDTO> stream = employees.stream();
        
        // Department filter (Admin only)
        if (filter.getDepartmentId() != null && filter.getDepartmentId() > 0) {
            stream = stream.filter(emp -> emp.getDepartmentId() != null && 
                                          emp.getDepartmentId().equals(filter.getDepartmentId()));
            log.info("Department filter applied: {}", filter.getDepartmentId());
        }
        
        // Position filter (Admin only)
        if (filter.getPositionId() != null && filter.getPositionId() > 0) {
            stream = stream.filter(emp -> emp.getPositionId() != null && 
                                          emp.getPositionId().equals(filter.getPositionId()));
            log.info("Position filter applied: {}", filter.getPositionId());
        }
        
        // Manager filter (Admin can view any manager's team)
        if (filter.getManagerId() != null && filter.getManagerId() > 0) {
            stream = stream.filter(emp -> emp.getManagerId() != null && 
                                          emp.getManagerId().equals(filter.getManagerId()));
            log.info("Manager filter applied: {}", filter.getManagerId());
        }
        
        // Employee filter (single employee view)
        if (filter.getEmployeeId() != null && filter.getEmployeeId() > 0) {
            stream = stream.filter(emp -> emp.getEmployeeId().equals(filter.getEmployeeId()));
            log.info("Single employee filter applied: {}", filter.getEmployeeId());
        }
        
        List<EmployeePerformanceDataDTO> result = stream.collect(Collectors.toList());
        log.info("=== applyFilters END - Result size: {} ===", result.size());
        
        return result;
    }
    
    // ==================== EXTRACT METHODS ====================
    
    /**
     * Extract High Performers (Rating 5 - Excellent, Rating 4 - Good)
     */
    private List<HighPerformerRowDTO> extractHighPerformers(List<EmployeePerformanceDataDTO> employees) {
        return employees.stream()
                .filter(emp -> emp.getRatingValue() == 5 || emp.getRatingValue() == 4)
                .map(this::convertToHighPerformerRow)
                .sorted(Comparator.comparing(HighPerformerRowDTO::getAvgScore, 
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
    }
    
    /**
     * Extract Low Performers (Rating 2 - Needs Improvement, Rating 1 - Unsatisfactory)
     */
    private List<LowPerformerRowDTO> extractLowPerformers(List<EmployeePerformanceDataDTO> employees) {
        return employees.stream()
                .filter(emp -> emp.getRatingValue() == 2 || emp.getRatingValue() == 1)
                .map(this::convertToLowPerformerRow)
                .sorted(Comparator.comparing(LowPerformerRowDTO::getAvgScore, 
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());
    }
    
    // ==================== CONVERT METHODS ====================
    
    /**
     * Convert EmployeePerformanceDataDTO to HighPerformerRowDTO
     */
    private HighPerformerRowDTO convertToHighPerformerRow(EmployeePerformanceDataDTO emp) {
        return HighPerformerRowDTO.builder()
                .employeeId(emp.getEmployeeId())
                .staffName(emp.getStaffName())
                .staffNo(emp.getStaffNo())
                .position(emp.getPosition())
                .positionLevel(emp.getPositionLevel())
                .department(emp.getDepartment())
                .managerName(emp.getManagerName())
                .avgScore(emp.getAvgScore())
                .ratingValue(emp.getRatingValue())
                .ratingLabel(emp.getRatingLabel())
                .promotionRecommendation(emp.getPromotionRecommendation())
                .build();
    }
    
    /**
     * Convert EmployeePerformanceDataDTO to LowPerformerRowDTO
     */
    private LowPerformerRowDTO convertToLowPerformerRow(EmployeePerformanceDataDTO emp) {
        return LowPerformerRowDTO.builder()
                .employeeId(emp.getEmployeeId())
                .staffName(emp.getStaffName())
                .staffNo(emp.getStaffNo())
                .position(emp.getPosition())
                .positionLevel(emp.getPositionLevel())
                .department(emp.getDepartment())
                .managerName(emp.getManagerName())
                .avgScore(emp.getAvgScore())
                .ratingValue(emp.getRatingValue())
                .ratingLabel(emp.getRatingLabel())
                .promotionRecommendation(emp.getPromotionRecommendation())
                .build();
    }
    
    // ==================== RATING SCALE METHODS ====================
    
    /**
     * Get Rating Scale Definition from database
     * Type: FINAL_REPORT, is_default: true
     */
//    private RatingScaleDefinitionDTO getRatingScaleDefinition() {
//        try {
//            Optional<RatingScaleEntity> ratingScaleOpt = ratingScaleRepository
//                    .findByTypeAndIsDefaultTrue("FINAL_REPORT");
//            
//            if (ratingScaleOpt.isEmpty()) {
//                log.warn("No default FINAL_REPORT rating scale found - using fallback");
//                return getFallbackRatingScaleDefinition();
//            }
//            
//            RatingScaleEntity ratingScale = ratingScaleOpt.get();
//            String scaleDefinitionJson = ratingScale.getScaleDefinition();
//            
//            if (scaleDefinitionJson == null || scaleDefinitionJson.isEmpty()) {
//                log.warn("Scale definition is empty for FINAL_REPORT rating scale");
//                return getFallbackRatingScaleDefinition();
//            }
//            
//            // Parse JSON and convert to DTO
//            JsonNode rootNode = objectMapper.readTree(scaleDefinitionJson);
//            JsonNode rangesNode = rootNode.get("ranges");
//            
//            List<RatingRangeDTO> ranges = new ArrayList<>();
//            
//            if (rangesNode != null && rangesNode.isArray()) {
//                for (JsonNode rangeNode : rangesNode) {
//                    RatingRangeDTO range = RatingRangeDTO.builder()
//                            .min(BigDecimal.valueOf(rangeNode.get("min").asDouble()))
//                            .max(BigDecimal.valueOf(rangeNode.get("max").asDouble()))
//                            .label(rangeNode.get("label").asText())
//                            .promotion(rangeNode.has("promotion") ? 
//                                       rangeNode.get("promotion").asText() : "")
//                            .build();
//                    ranges.add(range);
//                }
//            }
//            
//            // Sort ranges by min value descending (highest first)
//            ranges.sort((a, b) -> b.getMin().compareTo(a.getMin()));
//            
//            return RatingScaleDefinitionDTO.builder()
//                    .name(ratingScale.getName())
//                    .type("FINAL_REPORT")
//                    .isDefault(true)
//                    .ranges(ranges)
//                    .build();
//            
//        } catch (Exception e) {
//            log.error("Error parsing rating scale definition: {}", e.getMessage(), e);
//            return getFallbackRatingScaleDefinition();
//        }
//    }
    
    /**
     * Fallback rating scale definition if database doesn't have one
     */
    private RatingScaleDefinitionDTO getFallbackRatingScaleDefinition() {
        List<RatingRangeDTO> ranges = Arrays.asList(
                RatingRangeDTO.builder().min(BigDecimal.valueOf(86)).max(BigDecimal.valueOf(100))
                        .label("Excellent").promotion("Strongly Recommended").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(71)).max(BigDecimal.valueOf(85))
                        .label("Good").promotion("Eligible").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(60)).max(BigDecimal.valueOf(70))
                        .label("Meet requirement").promotion("Possible").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(40)).max(BigDecimal.valueOf(59))
                        .label("Needs improvement").promotion("Not Eligible").build(),
                RatingRangeDTO.builder().min(BigDecimal.valueOf(0)).max(BigDecimal.valueOf(39))
                        .label("Unsatisfactory").promotion("Not Eligible").build()
        );
        
        return RatingScaleDefinitionDTO.builder()
                .name("Fallback Rating Scale")
                .type("FINAL_REPORT")
                .isDefault(true)
                .ranges(ranges)
                .build();
    }
    
    // ==================== RATING CALCULATION METHODS ====================
    
    /**
     * Calculate rating (1-5) based on average score using rating scale definition
     */
    private RatingInfo calculateRatingByScore(BigDecimal score, RatingScaleDefinitionDTO ratingScale) {
        if (score == null || ratingScale == null || ratingScale.getRanges() == null) {
            return RatingInfo.builder()
                    .ratingValue(0)
                    .ratingLabel("N/A")
                    .promotionRecommendation("N/A")
                    .build();
        }
        
        for (RatingRangeDTO range : ratingScale.getRanges()) {
            if (range.isInRange(score)) {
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
                .promotionRecommendation("N/A")
                .build();
    }
    
    /**
     * Map rating label to numeric value (1-5)
     */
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
    
    // ==================== HELPER METHODS ====================
    
    /**
     * Calculate percentage
     */
    private BigDecimal calculatePercentage(int count, int total) {
        if (total == 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(count)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
    }
    
    /**
     * Format cycle period as MM/dd/yyyy - MM/dd/yyyy
     */
    private String formatCyclePeriod(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            return "N/A";
        }
        return startDate.format(DATE_FORMATTER) + " - " + endDate.format(DATE_FORMATTER);
    }
    
    // ==================== EMPTY REPORT METHODS ====================
    
    /**
     * Create empty report when no data is available
     */
    private HighLowPerformerReportDTO createEmptyReport(String message) {
        log.warn("Creating empty report: {}", message);
        return HighLowPerformerReportDTO.builder()
                .reportTitle("HIGH PERFORMER & LOW PERFORMER REPORT")
                .cycleName("N/A")
                .cyclePeriod("N/A")
                .generatedDate(LocalDateTime.now())
                .generatedDateLabel(LocalDateTime.now().format(DATETIME_FORMATTER))
                .highPerformers(new ArrayList<>())
                .highPerformerCount(0)
                .highPerformerPercentage(BigDecimal.ZERO)
                .lowPerformers(new ArrayList<>())
                .lowPerformerCount(0)
                .lowPerformerPercentage(BigDecimal.ZERO)
                .totalEmployeesWithRating(0)
                .totalEmployeesInCycle(0)
                .build();
    }
    
    /**
     * Create empty report with cycle info
     */
    private HighLowPerformerReportDTO createEmptyReport(String message, CycleInfoDTO cycleInfo) {
        HighLowPerformerReportDTO report = createEmptyReport(message);
        if (cycleInfo != null) {
            report.setCycleName(cycleInfo.getCycleName());
            report.setCyclePeriod(formatCyclePeriod(cycleInfo.getStartDate(), cycleInfo.getEndDate()));
        }
        return report;
    }
    
    //AMMA
    /**
     * Get Rating Scale Definition from database
     * Type: FINAL_REPORT, is_default: true
     * NO HARDCODE - Only from database
     */
    private RatingScaleDefinitionDTO getRatingScaleDefinition() {
        try {
            log.info("Fetching default FINAL_REPORT rating scale from database");
            
            Optional<RatingScaleEntity> ratingScaleOpt = ratingScaleRepository
                    .findByTypeAndIsDefaultTrue("FINAL_REPORT");
            
            if (ratingScaleOpt.isEmpty()) {
                log.error("❌ No default FINAL_REPORT rating scale found!");
                return null;
            }
            
            RatingScaleEntity ratingScale = ratingScaleOpt.get();
            String scaleDefinitionJson = ratingScale.getScaleDefinition();
            
            log.info("Raw scale definition: {}", scaleDefinitionJson);
            
            if (scaleDefinitionJson == null || scaleDefinitionJson.isEmpty()) {
                return null;
            }
            
            // Parse JSON
            JsonNode rootNode = objectMapper.readTree(scaleDefinitionJson);
            JsonNode rangesNode = rootNode.get("ranges");
            
            if (rangesNode == null || !rangesNode.isArray()) {
                log.error("No ranges array found");
                return null;
            }
            
            List<RatingRangeDTO> ranges = new ArrayList<>();
            
            for (JsonNode rangeNode : rangesNode) {
                // Safe extraction with null checks
                if (rangeNode.has("min") && rangeNode.has("max") && rangeNode.has("label")) {
                    double min = rangeNode.get("min").asDouble();
                    double max = rangeNode.get("max").asDouble();
                    String label = rangeNode.get("label").asText();
                    String promotion = rangeNode.has("promotion") ? rangeNode.get("promotion").asText() : "";
                    
                    RatingRangeDTO range = RatingRangeDTO.builder()
                            .min(BigDecimal.valueOf(min))
                            .max(BigDecimal.valueOf(max))
                            .label(label)
                            .promotion(promotion)
                            .build();
                    ranges.add(range);
                    log.debug("Added range: {}-{} = {}", min, max, label);
                } else {
                    log.warn("Skipping invalid range node: {}", rangeNode);
                }
            }
            
            if (ranges.isEmpty()) {
                log.error("No valid ranges found");
                return null;
            }
            
            ranges.sort((a, b) -> b.getMin().compareTo(a.getMin()));
            
            log.info("✅ Successfully parsed {} ranges", ranges.size());
            
            return RatingScaleDefinitionDTO.builder()
                    .name(ratingScale.getName())
                    .type("FINAL_REPORT")
                    .isDefault(true)
                    .ranges(ranges)
                    .build();
            
        } catch (Exception e) {
            log.error("Error: {}", e.getMessage(), e);
            return null;
        }
    }
    
    
    // ==================== INNER CLASS ====================
    
    /**
     * Inner class for rating calculation result
     */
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