package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalResultSummaryDTO {
    private Long responseId;
    private Long employeeId;
    private String employeeName;
    private String cycleName;
    private BigDecimal selfAssessmentScore;
    private BigDecimal appraisalScore;
    private BigDecimal totalPoints;
    private BigDecimal maxPoints;
    private BigDecimal scorePercentage;
    private String performanceLevel;
    private String performanceLabel;
    private String performanceDescription;
    private String managerComments;
    private String lockedByName;
    private String lockedAt;
}