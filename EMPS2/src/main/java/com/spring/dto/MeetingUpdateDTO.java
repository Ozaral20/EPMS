package com.spring.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MeetingUpdateDTO {
    
    @NotNull(message = "Meeting ID is required")
    private Long meetingId;
    
    private String decisionsMade;
    private String actionItems;
    
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "dd/MM/yyyy")
    private LocalDate nextMeetingDate;
    
    private String status;
}