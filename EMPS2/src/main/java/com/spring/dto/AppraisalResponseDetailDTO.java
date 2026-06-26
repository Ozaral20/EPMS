package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppraisalResponseDetailDTO {
    private Long id;
    private Long responseId;
    private Long templateDetailId;
    private String sectionName;
    private String criteriaName;
    private Integer ratingValue;
    private Integer sortOrder;
}