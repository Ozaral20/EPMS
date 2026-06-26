package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RadarDataDTO {
    private String department;
    private Double kpiScore;
    private Double appraisalScore;
    private Double combinedScore;
}