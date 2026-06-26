package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OneOnOneMeetingResponseDTO {
    private Long id;
    private Long managerId;
    private String managerName;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo; 
    // ✅ Changed from LocalDate to LocalDateTime (because meeting has time)
    private LocalDateTime meetingDate;     // Date + Time
    
    private Integer durationMinutes;
    private String location;
    private String discussionTopics;
    private String decisionsMade;
    private String actionItems;
    private String status;                  // SCHEDULED, COMPLETED, CANCELLED
    private String cancellationReason;
    private LocalDateTime cancelledAt;
    private Long cancelledBy;
    
    // ✅ Keep as LocalDate (date only for next meeting)
    private LocalDate nextMeetingDate;      // Date only
    
    private Boolean isShared;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isDeleted;
    private String personalReflection;
    private LocalDateTime reflectionUpdatedAt;
    
    
    // ✅ New fields for delete reason
    private String deletionReason;
    
    // ✅ New fields for attendance
    private String attendanceStatus;    // SCHEDULED, ATTENDED, MISSED, LATE
    
    // ✅ New fields for acknowledge
    private Boolean isAcknowledged;
    private LocalDateTime acknowledgedAt;
    
    

    private String attendanceNote;
}