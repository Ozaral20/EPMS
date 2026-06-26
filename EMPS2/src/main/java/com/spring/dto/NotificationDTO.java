// dto/NotificationDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {
    private Long id;
    private Long userId;
    private String userName;
    private String title;
    private String content;
    private String type;
    private String actionUrl;
    private String priority;
    private Boolean isRead;
    private LocalDateTime sentAt;
    private LocalDateTime readAt;
    private Map<String, Object> metadata;  
}