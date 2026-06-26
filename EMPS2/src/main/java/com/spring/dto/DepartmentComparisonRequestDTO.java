package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentComparisonRequestDTO {
    
    private Long cycleId; // Required - which appraisal cycle
    private Long departmentId; // Optional - specific department only
    private Boolean includeInactiveDepartments; // default false
    private Boolean includeDepartmentsWithoutData; // default false
    private String sortBy; // departmentName, departmentKpiScore, averageAppraisalScore, combinedScore
    private String sortDirection; // ASC, DESC
    
    // Optional date range (if not using cycle)
    private LocalDate startDate;
    private LocalDate endDate;
}