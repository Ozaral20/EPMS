package com.spring.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class KpiAssignmentRequestDTO {
    @NotNull(message = "Template ID is required")
    private Long templateId;
    
    @NotNull(message = "Assignment type is required")
    private String assignmentType;  // POSITION, DEPARTMENT, INDIVIDUAL
    
    private Long positionId;        // for POSITION type
    private Long departmentId;      // for DEPARTMENT type
    private Long employeeId;        // for INDIVIDUAL type
}