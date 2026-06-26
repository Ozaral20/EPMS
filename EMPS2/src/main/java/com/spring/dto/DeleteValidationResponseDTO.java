package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeleteValidationResponseDTO {
    private Boolean canDelete;
    private Integer employeeCount;
    private String message;
    private Boolean isInUse;
}