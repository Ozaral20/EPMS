package com.spring.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentComparisonResponseDTO {
    
    // Summary Statistics
    private BigDecimal overallAverageKpiScore;
    private BigDecimal overallAverageAppraisalScore;
    private BigDecimal overallAverageCombinedScore;
    private Integer totalDepartmentsWithKpi;
    private Integer totalDepartmentsWithAppraisal;
    private Integer totalDepartments;
    private String cycleName;
    private LocalDate cycleStartDate;
    private LocalDate cycleEndDate;
    private String cycleStatus;
    private LocalDateTime generatedAt;
    
    // Department List
    private List<DepartmentComparisonDTO> departments;
    
    // Chart Data - Simplified for frontend
    private ChartDataDTO chartData;
}