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
public class FinalPerformanceDTO {
    private BigDecimal finalScore;
    private String finalScoreLabel;  // "86.75 %"
    private String finalRating;      // "Outstanding", "Good", etc.
    private String promotionRecommendation;  // "Strongly Recommended", "Eligible", etc.
}