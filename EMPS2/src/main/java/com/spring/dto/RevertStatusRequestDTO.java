package com.spring.dto;

import lombok.Data;

@Data
public class RevertStatusRequestDTO {
    private String previousStatus;  // ACTIVE, DRAFT
    private String reason;
}