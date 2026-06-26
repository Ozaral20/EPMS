package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class MeetingNoteResponseDTO {
    private Long id;
    private String noteText;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long createdById;
    private String createdByName;
    private String createdByStaffNo;
    private Long parentNoteId;
    private List<MeetingNoteResponseDTO> replies;
}