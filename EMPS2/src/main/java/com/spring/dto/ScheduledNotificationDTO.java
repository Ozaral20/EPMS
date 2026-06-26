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
public class ScheduledNotificationDTO {
    private Long id;
    private String title;
    private String content;
    private String type;
    private LocalDateTime scheduledAt;
    private String status;
    private String deliveryMethod;
    private String userEmail;
    private String userName;
    private String referenceType;
    private Long referenceId;
    private LocalDateTime sentAt;
    private LocalDateTime createdAt;
    
    // Template fields
    private Boolean isTemplate;
    private String templateKey;
    private Integer daysBefore;
    private String triggerTime;
    
    // Personal schedule field
    private Boolean isPersonal;
}