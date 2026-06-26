package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReplyRequestDTO {
    @NotNull(message = "Feedback ID is required")
    private Long feedbackId;

    @NotBlank(message = "Reply content cannot be empty")
    private String content;   // matches entity field
}