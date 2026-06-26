
package com.spring.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAppraisalAssignmentDto {
    
    @NotNull(message = "Assignment type is required")
    private String assignmentType;
    
    @NotNull(message = "Template ID is required")
    private Long templateId;
    
    // ✅ Make cycleId optional (remove @NotNull)
    private Long cycleId;
    
    private Long positionId;
    private String formType; 
    private java.util.List<Long> positionIds;
}