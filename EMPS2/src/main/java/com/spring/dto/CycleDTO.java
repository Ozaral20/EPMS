package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

/**
 * DTO for Appraisal Cycle information
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CycleDTO {
    private Long id;
    private String name;
    private String type;           // SEMI_ANNUAL, ANNUAL
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;         // ACTIVE, CLOSED, DRAFT
    
    // Helper methods
    private Boolean isActive;
    private Boolean isEditable;     // Can edit actual values?
    private Integer daysRemaining;
    
    public Boolean getIsActive() {
        if (isActive != null) return isActive;
        if (status == null) return false;
        return "ACTIVE".equals(status);
    }
    
    public Boolean getIsEditable() {
        if (isEditable != null) return isEditable;
        if (status == null) return false;
        if (!"ACTIVE".equals(status)) return false;
        LocalDate today = LocalDate.now();
        if (endDate != null && endDate.isBefore(today)) return false;
        return true;
    }
    
    public Integer getDaysRemaining() {
        if (endDate == null) return null;
        LocalDate today = LocalDate.now();
        if (endDate.isBefore(today)) return 0;
        return (int) java.time.temporal.ChronoUnit.DAYS.between(today, endDate);
    }
}