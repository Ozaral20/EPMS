package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for showing active KPI templates for an employee
 * Used when selecting an employee to see what templates are available
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActiveTemplateDTO {
    
    // Template basic info
    private Long templateId;
    private String templateName;
    private Integer templateVersion;
    private String category;
    
    // Date range
    private LocalDate effectiveStartDate;
    private LocalDate effectiveEndDate;
    private Integer daysRemaining;
    private Integer daysActive;
    
    // Status
    private Boolean isActive;
    private Boolean isLatestVersion;
    private Boolean hasResult;           // result record ရှိပြီးသားလား
    private Boolean hasActualValues;     // actual values ထည့်ပြီးသားလား
    private Boolean isEditable;          // ပြင်လို့ရလား (cycle not closed)
    
    // Scores (if exists)
    private Long resultId;
    private BigDecimal totalScore;
    private Integer ratingValue;
    private String ratingLabel;
    private LocalDateTime lastUpdatedAt;
    
    // Counts
    private Integer totalKpiCount;
    private Integer completedKpiCount;    // actual value ထည့်ပြီးသား KPI အရေအတွက်
    private BigDecimal completionPercentage;
    
    // Assignment info
    private String assignedVia;           // POSITION, DEPARTMENT, INDIVIDUAL
    private String assignedByName;
    private LocalDate assignedDate;
    
    // Helper method to calculate days remaining
    public Integer getDaysRemaining() {
        if (effectiveEndDate == null) return null;
        LocalDate today = LocalDate.now();
        if (effectiveEndDate.isBefore(today)) return 0;
        return (int) java.time.temporal.ChronoUnit.DAYS.between(today, effectiveEndDate);
    }
    
    // Helper method to calculate days active
    public Integer getDaysActive() {
        if (effectiveStartDate == null) return null;
        LocalDate today = LocalDate.now();
        if (effectiveStartDate.isAfter(today)) return 0;
        return (int) java.time.temporal.ChronoUnit.DAYS.between(effectiveStartDate, today);
    }
    
    // Helper method to get completion percentage
    public BigDecimal getCompletionPercentage() {
        if (completionPercentage != null) return completionPercentage;
        if (totalKpiCount == null || totalKpiCount == 0) return BigDecimal.ZERO;
        if (completedKpiCount == null) return BigDecimal.ZERO;
        return BigDecimal.valueOf(completedKpiCount)
                .divide(BigDecimal.valueOf(totalKpiCount), 2, java.math.RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));
    }
    
    // Helper to check if fully completed
    public boolean isFullyCompleted() {
        if (totalKpiCount == null || completedKpiCount == null) return false;
        return completedKpiCount >= totalKpiCount && totalKpiCount > 0;
    }
}