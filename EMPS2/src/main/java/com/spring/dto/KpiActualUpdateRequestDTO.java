package com.spring.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class KpiActualUpdateRequestDTO {
    
    
    private Long employeeId;
    private Long departmentId;
    
    @NotNull(message = "Appraisal cycle ID is required")
    private Long appraisalCycleId;
    
    // ✅ NEW: Template ID (required for multiple templates per cycle)
    @NotNull(message = "Template ID is required")
    private Long templateId;
    
    @NotEmpty(message = "At least one KPI actual value is required")
    private List<KpiActualDetailDTO> kpiActualDetails;
    
    private String notes;  // Optional notes for audit
    
    @Data
    public static class KpiActualDetailDTO {
        private Long templateDetailId;      // for template-based KPI
        private Long customDetailId;        // for custom KPI
        private BigDecimal actualValue;
        private String reason;              // Optional reason for change (for audit)
    }
}