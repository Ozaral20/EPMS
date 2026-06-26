package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SelfAssessmentTemplateDto {
    private Long id;
    private String name;
    private String description;
    private String instructions;
    private Integer version;
    private Boolean isActive;
    private List<SelfAssessmentQuestionDto> questions;
    private Map<String, Object> ratingScale;
    private Long ratingScaleId;
    private String ratingScaleName;
    private Boolean includeYesNoColumn;

    // ✅ NEW: Formula fields
    private Long formulaConfigId;
    private String formulaConfigName;
    private String formulaExpression;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long createdByAdminId;
    private String createdByAdminName;
}