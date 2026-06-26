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
public class FinalPerformanceRatingDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private BigDecimal selfAssessmentScore;   // Self Assessment %
    private BigDecimal appraisalScore;        // Manager Appraisal %
    private BigDecimal kpiScore;              // KPI Score %
    private BigDecimal finalScore;            // Combined Final %
    private Integer ratingValue;
    private String performanceLevel;          // Outstanding, Good, etc.
    private String promotionRecommendation;
    private LocalDateTime calculatedAt;
}