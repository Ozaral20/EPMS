package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LockRequestDTO {
    @NotBlank(message = "Reason is required")
    private String reason;
    
    private String notes;
}