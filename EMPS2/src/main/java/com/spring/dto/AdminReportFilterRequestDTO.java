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
public class AdminReportFilterRequestDTO {
    private Long departmentId;      // null = All Departments
    private Long positionId;        // null = All Positions  
    private Long employeeId;        // null = All Employees
    private Long cycleId;           // null = All Cycles
    private LocalDate startDate;    // Custom date range start
    private LocalDate endDate;      // Custom date range end
    
    // For Manager (restricted view)
    private Long managerId;         // If not null, only show subordinates
}