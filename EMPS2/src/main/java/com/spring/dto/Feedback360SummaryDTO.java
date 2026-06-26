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
public class Feedback360SummaryDTO {
    private BigDecimal averageRating;      // 1-5 scale
    private BigDecimal averageScore;       // 0-100% (rating × 20)
    private Integer providerCount;         // Number of providers who submitted
    private String summaryText;            // For display
}