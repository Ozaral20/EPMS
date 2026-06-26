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
public class HighLowPerformerFilterRequestDTO {
    private Long cycleId;           // Required - which appraisal cycle
    private Long departmentId;      // Optional - filter by department
    private Long positionId;        // Optional - filter by position
    private Long managerId;         // Optional - filter by manager (for team view)
    private Long employeeId;        // Optional - single employee view
    private LocalDate startDate;    // Optional - custom date range start
    private LocalDate endDate;      // Optional - custom date range end
}