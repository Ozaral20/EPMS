package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class KpiUnitRequestDTO {
    private Long id;  // for update
    
    @NotBlank(message = "Unit name is required")
    private String name;
}