package com.spring.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class CreateSelfAssessmentTemplateRequestDto {
    
    @NotBlank(message = "Template name is required")
    @Size(max = 100, message = "Template name must be less than 100 characters")
    private String name;
    
    private String description;
    
    private String instructions;
    
    @NotNull(message = "Questions are required")
    @Size(min = 1, message = "At least one question is required")
    @Valid
    private List<SelfAssessmentQuestionDto> questions;
    
    // ✅ NEW: ratingScale as Map (optional, can use default)
    private Map<String, Object> ratingScale;
    
    private Long ratingScaleId;
    private Long formulaConfigId;
    private Boolean includeYesNoColumn;
}