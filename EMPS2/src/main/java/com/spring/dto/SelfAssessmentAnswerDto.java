package com.spring.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SelfAssessmentAnswerDto {
    @NotNull(message = "Question number is required")
    private Integer questionNumber;
    
    private Boolean yesNoValue;
    
    private Integer ratingValue;
    
    private String textValue;
    
    private Boolean isRequired;
}