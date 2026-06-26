package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentComparisonDTO {
    
    // Department Information
    private Long departmentId;
    private String departmentCode;
    private String departmentName;
    private String parentDepartmentName;
    
    // KPI Section (Department Level KPI)
    private BigDecimal departmentKpiScore;
    private String departmentKpiRating;
    private Long departmentKpiResultId;
    private String departmentKpiStatus; // LOCKED, DRAFT, etc.
    private LocalDateTime departmentKpiUpdatedAt;
    private String departmentKpiTemplateName;
    private Integer departmentKpiTemplateVersion;
    private Boolean hasDepartmentKpiAssignment;
    
    // Appraisal Section (Average of Employee Appraisals)
    private BigDecimal averageAppraisalScore;
    private String averageAppraisalRating;
    private Integer appraisalCount; // Number of employees with appraisal
    private Integer totalEmployeeCount; // Total employees in department
    
    // Combined Score Section
    private BigDecimal combinedScore; // Weighted average (50% KPI + 50% Appraisal)
    private String combinedRating;
    
    // Comparison vs Department Average (if calculating across all departments)
    private BigDecimal kpiVsOverallAvg; // KPI score - overall average KPI score
    private BigDecimal appraisalVsOverallAvg; // Appraisal score - overall average appraisal score
    
 // ✅ ADD THESE FIELDS for Excel export
    private String coverageRate;      // e.g., "80.0%"
    private String vsAverage;          // e.g., "▲ +5.2%"
    
    // Getters and Setters
    public String getCoverageRate() {
        if (coverageRate != null) return coverageRate;
        if (totalEmployeeCount != null && totalEmployeeCount > 0 && appraisalCount != null) {
            double rate = (appraisalCount.doubleValue() / totalEmployeeCount.doubleValue()) * 100;
            return String.format("%.1f%%", rate);
        }
        return "0%";
    }
    
    public String getVsAverage() {
        return vsAverage != null ? vsAverage : "-";
    }
}