package com.spring.dto;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChartDataDTO {
    
    // For Bar Chart
    private List<String> departmentNames;
    private List<Double> kpiScores;
    private List<Double> appraisalScores;
    private List<Double> combinedScores;
    
    // For Radar Chart (Top 5 departments)
    private List<RadarDataDTO> radarData;
    
    // Summary for metrics display
    private BigDecimal highestKpiScore;
    private String highestKpiDepartment;
    private BigDecimal highestAppraisalScore;
    private String highestAppraisalDepartment;
    private BigDecimal highestCombinedScore;
    private String highestCombinedDepartment;
}