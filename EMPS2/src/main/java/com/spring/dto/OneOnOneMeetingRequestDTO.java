package com.spring.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OneOnOneMeetingRequestDTO {

    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @NotNull(message = "Meeting date and time is required")
    private LocalDateTime meetingDate;   // ✅ LocalDateTime// only day, month, year

    private Integer durationMinutes = 30;   // optional

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Discussion topics are required")
    private String discussionTopics;

    // post-meeting fields are NOT used in create (kept here only for possible reuse)
    private String decisionsMade;
    private String actionItems;
    private LocalDate nextMeetingDate;
    private Boolean isShared = true;
}