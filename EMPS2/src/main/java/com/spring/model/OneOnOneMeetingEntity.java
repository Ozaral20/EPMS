package com.spring.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "one_on_one_meetings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OneOnOneMeetingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", nullable = false)
    private UserEntity manager;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private UserEntity employee;

    // date only (day, month, year) - mandatory
    @Column(name = "meeting_date", nullable = false)
    private LocalDateTime meetingDate;   // ✅ LocalDateTime ပြန်ထား

    // optional, default 30 minutes
    @Column(name = "duration_minutes")
    private Integer durationMinutes = 30;

    // mandatory
    @Column(name = "location", nullable = false, length = 255)
    private String location;

    // mandatory
    @Column(name = "discussion_topics", nullable = false, columnDefinition = "TEXT")
    private String discussionTopics;

    // optional (post-meeting)
    @Column(name = "decisions_made", columnDefinition = "TEXT")
    private String decisionsMade;

    @Column(name = "action_items", columnDefinition = "TEXT")
    private String actionItems;

    // status: SCHEDULED, COMPLETED, CANCELLED
    @Column(name = "status", nullable = false, length = 20)
    private String status = "SCHEDULED";

    // cancellation fields
    @Column(name = "cancellation_reason", columnDefinition = "TEXT")
    private String cancellationReason;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Column(name = "cancelled_by")
    private Long cancelledBy;

    // next meeting (optional, date only)
    @Column(name = "next_meeting_date")
    private LocalDate nextMeetingDate;

    // sharing & soft delete
    @Column(name = "is_shared")
    private Boolean isShared = true;

    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    // employee reflection (optional)
    @Column(name = "personal_reflection", columnDefinition = "TEXT")
    private String personalReflection;

    @Column(name = "reflection_updated_at")
    private LocalDateTime reflectionUpdatedAt;

    // timestamps
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
 // Delete Reason
    @Column(name = "deletion_reason", columnDefinition = "TEXT")
    private String deletionReason;

    // Attendance Status (SCHEDULED, ATTENDED, MISSED, LATE)
    @Column(name = "attendance_status", length = 20)
    private String attendanceStatus = "SCHEDULED";

    // Acknowledge
    @Column(name = "is_acknowledged")
    private Boolean isAcknowledged = false;

    @Column(name = "acknowledged_at")
    private LocalDateTime acknowledgedAt;
    
    
    @Column(name = "attendance_note", columnDefinition = "TEXT")
    private String attendanceNote;
    
}