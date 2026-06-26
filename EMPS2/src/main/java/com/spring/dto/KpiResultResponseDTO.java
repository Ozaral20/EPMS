package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class KpiResultResponseDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String positionName;
    private String departmentName;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private BigDecimal totalScore;
    private String performanceRating;  // Outstanding, Good, Meet Requirement, etc.
    private LocalDateTime createdAt;
    
    private List<KpiResultDetailDTO> kpiDetails;
    
    @Data
    @Builder
    public static class KpiResultDetailDTO {
        private String kpiName;
        private String categoryName;
        private BigDecimal targetValue;
        private String unitName;
        private BigDecimal actualValue;
        private BigDecimal scorePercent;
        private BigDecimal weightPercent;
        private BigDecimal weightedScore;
    }
}