package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class PIPHistoryResponseDTO {
    private Long id;
    private String action;
    private String details;
    private LocalDateTime performedAt;
    private String performedBy;
}