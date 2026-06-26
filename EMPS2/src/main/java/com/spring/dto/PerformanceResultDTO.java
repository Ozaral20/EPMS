package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceResultDTO {
    private Long responseId;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String employeePositionName;
    private String employeeDepartmentName;
    private Long cycleId;
    private String cycleName;
    private BigDecimal selfAssessmentScore;
    private BigDecimal appraisalScore;
    private BigDecimal scorePercentage;
    private BigDecimal totalPoints;
    private BigDecimal maxPoints;
    private String performanceLevel;
    private String performanceLabel;
    private String performanceDescription;
    private String managerComment;
    private String status;
    private LocalDate submittedDate;
    private String reviewedBy;
}