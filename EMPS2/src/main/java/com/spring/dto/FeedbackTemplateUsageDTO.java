package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackTemplateUsageDTO {
    private Long templateId;
    private String templateTitle;
    private Long usageCount;
    private Double usagePercentage;
}