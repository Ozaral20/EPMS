package com.spring.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitSelfAssessmentRequestDto {
    
    @NotNull(message = "Template ID is required")
    private Long templateId;
    
    @NotNull(message = "Appraisal cycle ID is required")
    private Long appraisalCycleId;
    
    @Valid
    @NotNull(message = "Answers are required")
    private List<SelfAssessmentAnswerDto> answers;
    //new
    private String signatureData;
    private String signatureType;
    private String remarks;
    private Long assignmentId;
    private LocalDate signatureDate;  // ထည့်ပါ

}