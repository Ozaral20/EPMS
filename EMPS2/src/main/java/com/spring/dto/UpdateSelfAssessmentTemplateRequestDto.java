package com.spring.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateSelfAssessmentTemplateRequestDto {
    
    @Size(max = 100, message = "Template name must be less than 100 characters")
    private String name;
    
    private String description;
    
    private String instructions;
    
    private Boolean isActive;
    
    @Valid
    private List<SelfAssessmentQuestionDto> questions;
    
    // ✅ NEW: ratingScale as Map
    private Map<String, Object> ratingScale;
    
    private Long ratingScaleId;
    private Long formulaConfigId;
    private Boolean includeYesNoColumn;
    private Boolean createNewVersion;
}