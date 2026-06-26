package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KPISectionDTO {
    private List<KPIItemDTO> kpiItems;
    private BigDecimal totalKpiScore;
    private String totalKpiScoreLabel; 
    private List<KPITemplateGroupDTO> templateGroups;// "85.50 %"
}