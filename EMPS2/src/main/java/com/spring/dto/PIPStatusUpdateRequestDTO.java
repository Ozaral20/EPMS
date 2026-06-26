package com.spring.dto;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonFormat;

import lombok.Data;

@Data
public class PIPStatusUpdateRequestDTO {
    private String status;  // ACTIVE, COMPLETED, CANCELLED
    private String reason;
    
    // For extending PIP
    @JsonFormat(pattern = "dd/MM/yy")
    private LocalDate newEndDate;
    
    // For completion outcome
    private String outcome; // SUCCESS, FAILED
}