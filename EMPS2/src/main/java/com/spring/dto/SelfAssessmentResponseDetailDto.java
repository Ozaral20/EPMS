package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SelfAssessmentResponseDetailDto {
    private Long id;
    private Integer questionNumber;
    private String questionText;
    private Boolean yesNoValue;
    private Integer ratingValue;
}