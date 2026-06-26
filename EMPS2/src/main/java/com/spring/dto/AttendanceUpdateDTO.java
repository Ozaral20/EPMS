package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceUpdateDTO {
    
    @NotNull(message = "Meeting ID is required")
    private Long meetingId;
    
    @NotBlank(message = "Attendance status is required")
    private String status;  // SCHEDULED, ATTENDED, MISSED, LATE
    
    private String note;    // optional note/reason for absence
}