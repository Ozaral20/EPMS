// com.spring.dto.CreateCycleWithAssignmentsRequestDto.java
package com.spring.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateCycleWithAssignmentsRequestDto {
    
    @Valid
    @NotNull(message = "Cycle information is required")
    private CreateAppraisalCycleDto cycle;
    
    @Builder.Default
    @Valid
    private List<CreateAppraisalAssignmentDto> assignments = new ArrayList<>();
}