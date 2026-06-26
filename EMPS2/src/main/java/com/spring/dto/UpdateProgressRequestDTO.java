package com.spring.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class UpdateProgressRequestDTO {
    private String status;  // NOT_STARTED, IN_PROGRESS, COMPLETED, DELAYED, AT_RISK
    private BigDecimal progressPercentage;
    private String managerNotes;
}