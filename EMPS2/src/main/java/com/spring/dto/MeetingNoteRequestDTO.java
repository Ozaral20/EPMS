package com.spring.dto;

import lombok.Data;

@Data
public class MeetingNoteRequestDTO {
    private String meetingNotes;
    private String status;// HELD, RESCHEDULED, MISSED
    private Long parentNoteId;  
}