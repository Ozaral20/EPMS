package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class KpiSummaryDashboardDTO {
    private Long employeeId;
    private String employeeName;
    private String positionName;
    private String departmentName;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private BigDecimal totalScore;
    private String performanceRating;
    private String ratingColor;  // GREEN, BLUE, YELLOW, ORANGE, RED
    private String promotionEligibility;
    private List<KpiProgressDTO> kpiProgressList;
    
    @Data
    @Builder
    public static class KpiProgressDTO {
        private String kpiName;
        private BigDecimal targetValue;
        private BigDecimal actualValue;
        private BigDecimal scorePercent;
        private Integer progressPercentage;  // 0-100 for progress bar
    }
}