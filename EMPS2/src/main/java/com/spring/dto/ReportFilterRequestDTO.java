package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

import jakarta.validation.constraints.AssertTrue;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportFilterRequestDTO {
    private Long employeeId;
    private Long cycleId;
    private Integer year;
    private String periodType;  // ANNUAL, SEMI_ANNUAL
    private LocalDate startDate;
    private LocalDate endDate;
    private String format;  // PREVIEW, EXCEL, PDF
    
    @AssertTrue(message = "End date must be after or equal to start date")
    public boolean isDateRangeValid() {
        if (startDate == null || endDate == null) {
            return true; // No validation if either is null
        }
        return !endDate.isBefore(startDate);
    }
    
    // ✅ Optional: Check if start date is not in future
    @AssertTrue(message = "Start date cannot be in the future")
    public boolean isStartDateNotFuture() {
        if (startDate == null) return true;
        return !startDate.isAfter(LocalDate.now());
    }
}