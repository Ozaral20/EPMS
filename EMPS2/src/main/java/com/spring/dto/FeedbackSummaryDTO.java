package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackSummaryDTO {
    private Integer totalFeedbacksReceived;
    private BigDecimal averageRating;
    private List<String> recentFeedbacks;
    private String summaryText;  // For display in text report
}