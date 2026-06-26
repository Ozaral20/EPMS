package com.spring.dto;

import lombok.Data;

@Data
public class AddMeetingNoteRequestDTO {
    private String noteText;
    private Long parentNoteId;
}