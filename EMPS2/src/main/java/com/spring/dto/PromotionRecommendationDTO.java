package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromotionRecommendationDTO {
    private Long id;
    private Long appraisalCycleId;
    private String cycleName;
    private Long employeeId;
    private String employeeName;
    private String employeeNo;
    private String currentPosition;
    private String currentLevel;
    private String department;
    private String managerName;
    
    // Rating from final_performance_ratings table
    private Integer ratingValue;
    private String ratingLabel;
    
    // System calculated
    private String autoRecommendation;      // Strongly Recommended, Eligible, Possible, Not Eligible
    
    // HR can modify
    private String finalRecommendation;     // Override value
    private String overrideReason;
    
    // HR Notes
    private String hrNotes;
    
    // Recommended
    private String recommendedPosition;
    private String recommendedLevel;
    
    // Status flags
    private boolean isOverridden;
    private boolean hasNotes;
    
    // Audit
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Helper methods
    public String getDisplayRecommendation() {
        if (isOverridden && finalRecommendation != null) {
            return finalRecommendation + " (Overridden)";
        }
        return autoRecommendation != null ? autoRecommendation : "Not Eligible";
    }
    
    public String getDisplayRecommendationValue() {
        if (isOverridden && finalRecommendation != null) {
            return finalRecommendation;
        }
        return autoRecommendation != null ? autoRecommendation : "Not Eligible";
    }
}