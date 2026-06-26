package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformanceHistoryItemDTO {
    private Long id;
    private String type;           // "FEEDBACK" or "MEETING_NOTE"
    
    private String giverName;      // for feedback – manager name; for meeting notes – manager name
    private String title;
    private String content;
    private Integer replyCount;
    private Boolean isRead;        // for feedback/replies (optional)
    private String personalReflection;  // AC #6
    private LocalDateTime reflectionUpdatedAt;
    private LocalDate date;
}