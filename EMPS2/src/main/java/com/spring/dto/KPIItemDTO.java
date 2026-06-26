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
public class KPIItemDTO {
    private String kpiName;
    private String category;
    private String unit;
    private BigDecimal target;
    private BigDecimal actual;
    private BigDecimal scorePercent;
    private BigDecimal weightPercent;
    private BigDecimal weightedScore;
    private String templateName;
}