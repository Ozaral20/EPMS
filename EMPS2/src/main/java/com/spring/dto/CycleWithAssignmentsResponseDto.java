// com.spring.dto.CycleWithAssignmentsResponseDto.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CycleWithAssignmentsResponseDto {
    
    private AppraisalCycleDto cycle;
    private List<AppraisalAssignmentDto> assignments;
    private Integer totalAssignmentsCreated;
    private Integer totalAssignmentsSkipped;
    private List<AssignmentError> errors;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignmentError {
        private Long positionId;
        private String positionName;
        private String errorMessage;
    }
}