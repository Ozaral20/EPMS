package com.spring.dto;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ScheduleTemplateRequestDTO {
    
    @NotBlank(message = "Template key is required")
    private String templateKey;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Content is required")
    private String content;
    
    @NotBlank(message = "Type is required")
    private String type;
    
    private String deliveryMethod = "BOTH";
    
    private String referenceType;
    
    // ✅ Support MM/dd/yyyy HH:mm format from frontend
    @JsonFormat(pattern = "MM/dd/yyyy HH:mm")
    private LocalDateTime scheduledAt;
    
    // For RELATIVE templates
    @Min(value = 1, message = "Days before must be at least 1")
    private Integer daysBefore;
    
    @Pattern(regexp = "^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$", 
             message = "Trigger time must be in HH:mm format")
    private String triggerTime = "09:00";
    
    // ✅ Fixed validation - handle both cases properly
    @AssertTrue(message = "Select either Exact Date OR Relative Days Before (not both)")
    public boolean isValidTemplateType() {
        // Case 1: Exact date template
        if (scheduledAt != null) {
            return daysBefore == null || daysBefore == 0;
        }
        // Case 2: Relative template
        return daysBefore != null && daysBefore > 0;
    }
}