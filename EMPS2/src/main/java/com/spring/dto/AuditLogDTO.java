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
public class AuditLogDTO {
    private Long id;
    private Long userId;
    private String action;
    private String module;
    private Long recordId;
    private String oldValue;
    private String newValue;
    private String reason;
    private String userAgent;
    private LocalDateTime timestamp;
    //KKM
    private String userName;
    private String userEmail;
    private String userStaffNo;
}