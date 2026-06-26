package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;

@Data
@Builder
public class CycleStatusDTO {
    private Long cycleId;
    private String cycleName;
    private String status;
    private LocalDate startDate;
    private LocalDate endDate;
    private Boolean canEdit;
    private Boolean canUnlock;
    private Boolean isAdmin;
    private String message;
}