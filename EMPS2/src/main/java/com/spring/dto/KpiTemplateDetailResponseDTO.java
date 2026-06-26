package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class KpiTemplateDetailResponseDTO {
    private Long id;
    private String kpiName;
    private BigDecimal weightPercent;
    private BigDecimal targetValue;
    private Long categoryId;
    private String categoryName;
    private Long unitId;
    private String unitName;
    private String calculationFormula;
    private String kpiDescription;
    private String priorityLevel;  // CRITICAL, HIGH, MEDIUM, LOWER
    private Integer sortOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}