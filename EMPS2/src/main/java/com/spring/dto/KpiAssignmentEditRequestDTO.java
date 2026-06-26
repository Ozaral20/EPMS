package com.spring.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.Data;
@Data
public class KpiAssignmentEditRequestDTO {
	private Long assignmentId;
    private Boolean isActive;  // Activate/Deactivate အတွက်
    
    // Custom KPI details (ကိုယ်ပိုင် Target/Weight ထည့်ချင်ရင်)
    private List<CustomKpiDetailDTO> customDetails;
    private String templateName;
    private Long templateId;
    private Boolean hasResult;
    private Boolean canEdit;
  @Data
    public static class CustomKpiDetailDTO {
	  	private Long id;
        private String kpiName;
        private String categoryName;
        private BigDecimal targetValue;
        private String unitName;
        private BigDecimal weightPercent;
        private String priorityLevel;
        private Integer sortOrder;
        private Boolean readOnly;
    }
}
