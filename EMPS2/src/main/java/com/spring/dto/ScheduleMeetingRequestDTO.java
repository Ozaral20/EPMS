package com.spring.dto;

import lombok.Data;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class ScheduleMeetingRequestDTO {
	 @JsonFormat(pattern = "dd/MM/yy HH:mm")
	    private LocalDateTime meetingDate;
    private String location;
    private String agenda;
}