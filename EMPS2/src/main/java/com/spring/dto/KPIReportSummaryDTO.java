package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
public class KPIReportSummaryDTO {
    
    // Overall statistics
    private Integer totalEmployees;
    private Integer totalEmployeesWithKpi;
    private BigDecimal overallAverageScore;
    
    // Rating distribution
    private Map<String, Integer> ratingDistribution;  // "Excellent": 5, "Good": 10
    private Map<String, BigDecimal> ratingPercentage;  // "Excellent": 25.5
    
    // By position
    private Map<String, PositionSummary> positionSummaries;
    
    // By department
    private Map<String, DepartmentSummary> departmentSummaries;
    
    // By level
    private Map<String, LevelSummary> levelSummaries;
    
    @Data
    @Builder
    public static class PositionSummary {
        private String positionName;
        private Integer employeeCount;
        private BigDecimal averageScore;
        private String bestRating;
    }
    
    @Data
    @Builder
    public static class DepartmentSummary {
        private String departmentName;
        private Integer employeeCount;
        private BigDecimal averageScore;
        private String bestRating;
    }
    
    @Data
    @Builder
    public static class LevelSummary {
        private String levelCode;
        private Integer employeeCount;
        private BigDecimal averageScore;
        private String bestRating;
    }
}