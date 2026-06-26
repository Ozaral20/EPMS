package com.spring.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;  // ← CHANGE THIS - use jakarta.persistence.Id
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "pip_meetings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PipMeetingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pip_id", nullable = false)
    private PerformanceImprovementPlanEntity pip;

    @Column(name = "meeting_date", nullable = false)
    private LocalDateTime meetingDate;

    private String location;
    
    @Column(columnDefinition = "TEXT")
    private String agenda;
    
//    @Column(name = "meeting_notes", columnDefinition = "TEXT")
//    private String meetingNotes;
    
    private String status;
    
    @Column(name = "reminder_sent_at")
    private LocalDateTime reminderSentAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @ManyToOne
    @JoinColumn(name = "created_by_id")
    private UserEntity createdBy;
}