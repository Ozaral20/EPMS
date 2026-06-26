package com.spring.dto;

import com.spring.model.KpiTemplateDetailEntity;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class KpiResponseDTO {
    private Long id;
    private String name;
    private Integer version;
    private String status;
    private Boolean isLatest;
    private String createdByAdminName;
    private LocalDateTime createdAt;
    private int totalKpis;
    private BigDecimal totalWeight;
    private List<KpiTemplateDetailEntity> kpiDetails;
    private String message; 
    private Long assignedCycleId;
    private String assignedCycleName;
    private Boolean hasResults;
    
}