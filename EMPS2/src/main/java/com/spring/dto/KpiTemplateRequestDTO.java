package com.spring.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;

@Data
public class KpiTemplateRequestDTO {

    @NotBlank(message = "Template name is required")
    private String name;

    @NotNull(message = "Admin ID is required")
    private Long createdByAdminId;

    @NotEmpty(message = "At least one KPI detail is required")
    @Valid
    private List<KpiDetailDTO> kpiDetails;
    
    // Position ဒါမှမဟုတ် Department ကို တန်းပြီး Assign လုပ်ချင်ရင် ဒီမှာ ထည့်ထားလို့ရပါတယ်
    private Long positionId;
    private Long departmentId;
   
}