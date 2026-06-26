package com.spring.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class PIPTaskResponseDTO {
    private Long id;
    private String actionItem;
    private LocalDate dueDate;
    private String status;
    private String managerNotes;
    private LocalDateTime completedAt;
    private BigDecimal progressPercentage;
}