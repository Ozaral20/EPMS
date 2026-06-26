package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SelfAssessmentQuestionDto {
	
    @NotNull(message = "Question number is required")
    private Integer questionNumber;
    
    @NotBlank(message = "Question text is required")
    private String questionText;
    
    private String questionType; // RATING, YES_NO, TEXT
    
    private Integer maxRating; // For rating type (default 5)
    
    @Builder.Default
    private Boolean isRequired = true;
}