package com.spring.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reporting_lines", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"subordinate_id", "manager_id", "team_assignment_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportingLineEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subordinate_id", nullable = false)
    private UserEntity subordinate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", nullable = false)
    private UserEntity manager;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_assignment_id")
    private TeamAssignmentEntity teamAssignment;

    @Column(name = "effective_from")
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(name = "is_primary")
    @Builder.Default
    private Boolean isPrimary = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ==================== CONVENIENCE GETTERS ====================
    
    public Long getSubordinateId() {
        return subordinate != null ? subordinate.getId() : null;
    }

    public Long getManagerId() {
        return manager != null ? manager.getId() : null;
    }

    public Long getTeamAssignmentId() {
        return teamAssignment != null ? teamAssignment.getId() : null;
    }

    // ==================== STATUS CHECKS ====================
    
//    public boolean isActive() {
//        // Check individual effective dates first
//        if (effectiveTo != null && effectiveTo.isBefore(LocalDate.now())) {
//            return false;
//        }
//        if (effectiveFrom != null && effectiveFrom.isAfter(LocalDate.now())) {
//            return false;
//        }
//        // Fall back to team assignment status
//        if (teamAssignment != null) {
//            return TeamAssignmentStatus.ACTIVE.equals(teamAssignment.getStatus())
//                && !Boolean.TRUE.equals(teamAssignment.getIsDeleted());
//        }
//        return true;
//    }
    
    //AMMA
    public boolean isActive() {
        LocalDate today = LocalDate.now();
        
        // FIRST: Check if team assignment is active (if exists)
        // If team is inactive/deleted, the whole reporting line is invalid
        if (teamAssignment != null && !teamAssignment.isActive()) {
            return false;
        }
        
        // SECOND: Check individual effective dates
        // Only proceed if team is active (or no team assignment)
        if (effectiveTo != null && effectiveTo.isBefore(today)) {
            return false;
        }
        if (effectiveFrom != null && effectiveFrom.isAfter(today)) {
            return false;
        }
        
        return true;
    }

    // ==================== HELPER METHODS ====================
    
    public void endRelationship(String reason) {
        this.effectiveTo = LocalDate.now();
        this.updatedAt = LocalDateTime.now();
    }

    public void extendRelationship(LocalDate newEndDate) {
        this.effectiveTo = newEndDate;
        this.updatedAt = LocalDateTime.now();
    }
}