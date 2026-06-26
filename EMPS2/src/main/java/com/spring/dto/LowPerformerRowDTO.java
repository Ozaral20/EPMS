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
public class LowPerformerRowDTO {
    private Long employeeId;
    private String staffName;
    private String staffNo;
    private String position;
    private String positionLevel;       // L01 - L09
    private String department;
    private String managerName;
    private BigDecimal avgScore;
    private Integer ratingValue;        // 2 or 1
    private String ratingLabel;         // "Needs improvement" or "Unsatisfactory"
    private String promotionRecommendation;  // "Not Eligible"
    
    // For display in table
    public String getAvgScoreDisplay() {
        return avgScore != null ? avgScore + " %" : "0 %";
    }
}