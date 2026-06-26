package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class KpiActualUpdateResponseDTO {
    
    private boolean success;
    private String message;
    private Long employeeId;
    private String employeeName;
    private Long appraisalCycleId;
    private String appraisalCycleName;
    private BigDecimal totalScore;
    private String performanceRating;
    private int ratingValue;  // 1-5
    private LocalDateTime updatedAt;
    
    private List<UpdatedKpiDetailDTO> updatedDetails;
    
    @Data
    @Builder
    public static class UpdatedKpiDetailDTO {
        private Long detailId;
        private String kpiName;
        private BigDecimal oldActualValue;
        private BigDecimal newActualValue;
        private BigDecimal oldScorePercent;
        private BigDecimal newScorePercent;
        private BigDecimal oldWeightedScore;
        private BigDecimal newWeightedScore;
    }
}