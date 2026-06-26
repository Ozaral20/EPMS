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
public class PIPSummaryDTO {
    private Boolean hasActivePIP;
    private String pipTitle;
    private String pipStatus;
    private LocalDate pipStartDate;
    private LocalDate pipEndDate;
    private Integer progress;  // 0 - 100
    private String summaryText;  // For display in text report
}