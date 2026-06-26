package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class LockResponseDTO {
    private Boolean success;
    private Long resultId;
    private String action;  // LOCK / UNLOCK
    private String message;
    private LocalDateTime performedAt;
    private String performedBy;
}