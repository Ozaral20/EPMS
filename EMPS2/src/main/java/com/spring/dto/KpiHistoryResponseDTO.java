package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class KpiHistoryResponseDTO {
    private Long id;
    private String action;  // CREATE, UPDATE, DELETE
    private String entityType;  // TEMPLATE, DETAIL, ASSIGNMENT
    private Long entityId;
    private String fieldName;
    private String oldValue;
    private String newValue;
    private String reason;
    private Long performedBy;
    private String performedByName;
    private LocalDateTime performedAt;
}