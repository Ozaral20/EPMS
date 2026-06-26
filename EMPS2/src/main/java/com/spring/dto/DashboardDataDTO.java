//package com.spring.dto;
//
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//import java.math.BigDecimal;
//import java.time.LocalDateTime;
//import java.util.List;
//
///**
// * DTOs for Dashboard data
// */
//public class DashboardDataDTO {
//
//    // ==================== Department Comparison Data ====================
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class DepartmentComparisonDTO {
//        private List<DepartmentKpiDTO> kpiData;
//        private List<Integer> availableYears;
//        private Integer selectedYear;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class DepartmentKpiDTO {
//        private Long departmentId;
//        private String departmentName;
//        private BigDecimal averageKpiScore;
//        private Integer employeeCount;
//        private Double averageScorePercent; 
//        private String kpiStatus;      // LOCKED, DRAFT, NO_DATA
//        private String kpiRating;  // 0-100 scale
//    }
//    
//    // ==================== Monthly KPI Data (for regular users) ====================
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class MonthlyKpiDTO {
//        private List<MonthlyDataPoint> monthlyData;
//        private List<Integer> availableYears;
//        private Integer selectedYear;
//        private Long departmentId;
//        private String departmentName;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class MonthlyDataPoint {
//        private String month;
//        private Integer monthNumber;
//        private BigDecimal averageScore;
//        private Double scorePercent;
//    }
//    
//    // ==================== High/Low Performers ====================
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class PerformersDTO {
//        private List<PerformerDTO> highPerformers;
//        private List<PerformerDTO> lowPerformers;
//        private List<DepartmentDTO> departments; // For filter dropdown
//        private Long selectedDepartmentId;
//        private boolean canViewAll; // Whether user can view company-wide
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class PerformerDTO {
//        private Long employeeId;
//        private String employeeName;
//        private String staffNo;
//        private String departmentName;
//        private String positionName;
//        private BigDecimal averageScore;
//        private Double scorePercent;
//        private String performanceLevel; // Outstanding, Good, Meet Requirement, etc.
//        private Long cycleId;
//        private String cycleName;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class DepartmentDTO {
//        private Long id;
//        private String name;
//    }
//    
//    // ==================== Summary Cards ====================
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SummaryCardsDTO {
//        private SummaryCardDTO kpiAverage;
//        private SummaryCardDTO appraisalAverage;
//        private SummaryCardDTO feedback360Average;
//        private List<Integer> availableYears;
//        private Integer selectedYear;
//        private List<MonthlySummaryDTO> monthlyTrend; // For chart if needed
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class SummaryCardDTO {
//        private String title;
//        private BigDecimal averageScore;
//        private Double scorePercent;
//        private String trend; // "up", "down", "stable"
//        private Double percentageChange;
//        private String ratingLabel;
//        private Integer totalRecords;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class MonthlySummaryDTO {
//        private String month;
//        private Integer monthNumber;
//        private BigDecimal kpiAverage;
//        private BigDecimal appraisalAverage;
//        private BigDecimal feedback360Average;
//    }
//    
//    // ==================== User Dashboard Response ====================
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class UserDashboardResponseDTO {
//        private boolean isAdmin;
//        private boolean hasAllReportingPermission;
//        private boolean hasTeamReportingPermission;
//        private DepartmentComparisonDTO departmentComparison; // Admin/ALL only
//        private MonthlyKpiDTO monthlyKpiData; // For regular users
//        private PerformersDTO performers;
//        private SummaryCardsDTO summaryCards;
//        private UserInfoDTO userInfo;
//        private LocalDateTime generatedAt;
//    }
//    
//    @Data
//    @Builder
//    @NoArgsConstructor
//    @AllArgsConstructor
//    public static class UserInfoDTO {
//        private Long id;
//        private String staffName;
//        private String email;
//        private Long departmentId;
//        private String departmentName;
//        private String role;
//    }
//}

package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTOs for Dashboard data
 */
public class DashboardDataDTO {

    // ==================== Department Comparison Data ====================
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DepartmentComparisonDTO {
        private List<DepartmentKpiDTO> kpiData;
        private List<Integer> availableYears;
        private Integer selectedYear;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DepartmentKpiDTO {
        private Long departmentId;
        private String departmentName;
        private BigDecimal averageKpiScore;
        private Integer employeeCount;
        private Double averageScorePercent; 
        private String kpiStatus;      // LOCKED, DRAFT, NO_DATA
        private String kpiRating;  // 0-100 scale
    }
    
    // ==================== Monthly KPI Data (for regular users) ====================
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyKpiDTO {
        private List<MonthlyDataPoint> monthlyData;
        private List<Integer> availableYears;
        private Integer selectedYear;
        private Long departmentId;
        private String departmentName;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyDataPoint {
        private String month;
        private Integer monthNumber;
        private BigDecimal averageScore;
        private Double scorePercent;
    }
    
    // ==================== High/Low Performers ====================
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PerformersDTO {
        private List<PerformerDTO> highPerformers;
        private List<PerformerDTO> lowPerformers;
        private List<DepartmentDTO> departments; // For filter dropdown
        private Long selectedDepartmentId;
        private boolean canViewAll; // Whether user can view company-wide
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PerformerDTO {
        private Long employeeId;
        private String employeeName;
        private String staffNo;
        private String departmentName;
        private Long departmentId;  // 👈 ADD THIS FIELD
        private String positionName;
        private BigDecimal averageScore;
        private Double scorePercent;
        private String performanceLevel; // Outstanding, Good, Meet Requirement, etc.
        private Long cycleId;
        private String cycleName;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DepartmentDTO {
        private Long id;
        private String name;
    }
    
    // ==================== Summary Cards ====================
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryCardsDTO {
        private SummaryCardDTO kpiAverage;
        private SummaryCardDTO appraisalAverage;
        private SummaryCardDTO feedback360Average;
        private List<Integer> availableYears;
        private Integer selectedYear;
        private List<MonthlySummaryDTO> monthlyTrend; // For chart if needed
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryCardDTO {
        private String title;
        private BigDecimal averageScore;
        private Double scorePercent;
        private String trend; // "up", "down", "stable"
        private Double percentageChange;
        private String ratingLabel;
        private Integer totalRecords;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlySummaryDTO {
        private String month;
        private Integer monthNumber;
        private BigDecimal kpiAverage;
        private BigDecimal appraisalAverage;
        private BigDecimal feedback360Average;
    }
    
    // ==================== User Dashboard Response ====================
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDashboardResponseDTO {
        private boolean isAdmin;
        private boolean hasAllReportingPermission;
        private boolean hasTeamReportingPermission;
        private DepartmentComparisonDTO departmentComparison; // Admin/ALL only
        private MonthlyKpiDTO monthlyKpiData; // For regular users
        private PerformersDTO performers;
        private SummaryCardsDTO summaryCards;
        private UserInfoDTO userInfo;
        private LocalDateTime generatedAt;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfoDTO {
        private Long id;
        private String staffName;
        private String email;
        private Long departmentId;
        private String departmentName;
        private String role;
        private List<String> permissions;  // 👈 ADD THIS FIELD by minthant
    }
}