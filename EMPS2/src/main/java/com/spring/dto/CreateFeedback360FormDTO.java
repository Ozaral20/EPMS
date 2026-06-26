package com.spring.dto;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateFeedback360FormDTO {
    private String name;
    private String description;
    private String criteria;
    private String ratingScale;
    private Boolean includeComments;
    private Boolean isEditable;
    private Long formulaId;
    private Long ratingScaleId; 
    
}