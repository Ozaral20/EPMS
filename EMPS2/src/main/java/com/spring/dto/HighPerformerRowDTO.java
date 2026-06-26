package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HighPerformerRowDTO {
    private Long employeeId;
    private String staffName;
    private String staffNo;
    private String position;
    private String positionLevel;       // L01 - L09
    private String department;
    private String managerName;
    private BigDecimal avgScore;
    private Integer ratingValue;        // 5 or 4
    private String ratingLabel;         // "Excellent" or "Good"
    private String promotionRecommendation;  // "Strongly Recommended" or "Eligible"
    
    // For display in table
    public String getAvgScoreDisplay() {
        return avgScore != null ? avgScore + " %" : "0 %";
    }
}