package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PasswordResetRequestDto {
    private Long id;
    private Long userId;
    private String staffNo;
    private String staffName;
    private String email;
    private LocalDateTime requestedAt;
    private String status;
}