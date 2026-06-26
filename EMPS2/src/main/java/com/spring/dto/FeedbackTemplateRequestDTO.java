package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackTemplateRequestDTO {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Suggested content is required")
    private String suggestedContent;

    @NotBlank(message = "Type is required")
    private String type;  // POSITIVE, CONSTRUCTIVE, COACHING, RECOGNITION

    private Boolean isActive = true;
    
}