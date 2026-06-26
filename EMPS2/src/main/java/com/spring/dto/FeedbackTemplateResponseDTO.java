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
public class FeedbackTemplateResponseDTO {
    private Long id;
    private String title;
    private String suggestedContent;
    private String type;
    private Integer usageCount;
    private Long createdByAdminId;
    private String createdByAdminName;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}