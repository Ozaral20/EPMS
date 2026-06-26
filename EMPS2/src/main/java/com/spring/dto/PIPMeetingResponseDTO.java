package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PIPMeetingResponseDTO {
	private Long id;
    private LocalDateTime meetingDate;
    private String location;
    private String agenda;
    private String status;  // Keep status separate
    private LocalDateTime reminderSentAt;
    private Long pipId;
    private Long createdById;
    private String createdByName;
    private String createdByStaffNo;
    private List<MeetingNoteResponseDTO> meetingNotes;
}