package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CycleInfoDTO {
    private Long cycleId;
    private String cycleName;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    
    public String getCyclePeriod() {
        if (startDate == null || endDate == null) {
            return "";
        }
        return startDate + " - " + endDate;
    }
}