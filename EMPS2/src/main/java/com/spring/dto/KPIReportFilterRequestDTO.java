package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class KPIReportFilterRequestDTO {
    
    private Long cycleId;                    // Required - Appraisal cycle
    
    // Single filters
    private Long employeeId;                 // Filter by single employee
    private Long positionId;                 // Filter by position
    private Long departmentId;               // Filter by department
    private String levelCode;                // Filter by level (L01-L09)
    private String ratingFilter;  
    private Long managerId;     // Filter by rating (Excellent, Good, etc.)
    
    // Multi-select filters (for HR)
    private List<Long> employeeIds;          // Multiple employees
    private List<Long> positionIds;          // Multiple positions
    private List<Long> departmentIds;        // Multiple departments
    private List<String> levelCodes;         // Multiple levels
    
    // Pagination
    private Integer page;                    // Page number (default 0)
    private Integer size;                    // Page size (default 10)
    
    // Sorting
    private String sortBy;                   // Column name to sort by
    private String sortDirection;            // ASC or DESC
    
    // Export flag
    private Boolean export;   
    private Boolean includeAggregated;  // true for export (no pagination)
}