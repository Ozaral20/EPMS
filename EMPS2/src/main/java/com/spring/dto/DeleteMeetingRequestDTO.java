package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DeleteMeetingRequestDTO {
    
    @NotNull(message = "Meeting ID is required")
    private Long meetingId;
    
    @NotBlank(message = "Deletion reason is required")
    private String reason;
}