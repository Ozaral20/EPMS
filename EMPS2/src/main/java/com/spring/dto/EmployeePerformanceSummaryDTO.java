package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class EmployeePerformanceSummaryDTO {
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String position;
    private String department;
    private Long departmentId;
    // KPI Results
    private BigDecimal latestKpiScore;
    private String kpiPerformanceLevel;
    private String kpiCycleName;
    
    // Appraisal Results
    private BigDecimal latestAppraisalScore;
    private String appraisalPerformanceLevel;
    private String appraisalCycleName;
    
    // Recent Feedback Summary
    private Integer feedbackCount;
    private String averageFeedbackRating;
    private boolean hasSelfAssessment;
   
}