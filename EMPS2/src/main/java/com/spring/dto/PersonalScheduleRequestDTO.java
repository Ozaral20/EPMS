package com.spring.dto;

import java.time.LocalDateTime;
import java.util.Map;

import com.fasterxml.jackson.annotation.JsonFormat;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PersonalScheduleRequestDTO {
	 @NotBlank(message = "Title is required")
	    private String title;
	    
	    @NotBlank(message = "Content is required")
	    private String content;
	    
	    @NotBlank(message = "Type is required")
	    private String type;
	    @NotNull(message = "Scheduled date and time is required")
	    @Future(message = "Scheduled date must be in the future")
	    @JsonFormat(pattern = "MM/dd/yyyy HH:mm")
	    private LocalDateTime scheduledAt;
	    
	    private String deliveryMethod = "BOTH";
	    
	    private String referenceType;
	    private Long referenceId;
	    
	    private Map<String, Object> metadata;
}