package com.spring.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "team_assignments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@SQLRestriction("is_deleted = false")
public class TeamAssignmentEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", nullable = false)
    private UserEntity manager;
    
    @Column(name = "team_name", nullable = false, length = 100)
    private String teamName;
    
    @Column(name = "department_name", length = 100)
    private String departmentName;
    
    @CreationTimestamp
    @Column(name = "assigned_at", updatable = false)
    private LocalDateTime assignedAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_by_id")
    private UserEntity assignedBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private TeamAssignmentStatus status = TeamAssignmentStatus.ACTIVE;
    
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
    
    @Column(name = "effective_from")
    private LocalDateTime effectiveFrom;
    
    @Column(name = "effective_to")
    private LocalDateTime effectiveTo;
    
    @Column(name = "description", length = 500)
    private String description;
    
    // ==================== SOFT DELETE FIELDS ====================
    
    @Column(name = "is_deleted", nullable = false)
    @Builder.Default
    private Boolean isDeleted = false;
    
    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
    
    @Column(name = "deleted_by_id")
    private Long deletedById;
    
    @Column(name = "deleted_reason", length = 500)
    private String deletedReason;
    
    // ==================== RELATIONSHIPS ====================
    
    @OneToMany(mappedBy = "teamAssignment", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ReportingLineEntity> reportingLines = new ArrayList<>();

    // ==================== CONVENIENCE GETTERS ====================
    
    public Long getManagerId() {
        return manager != null ? manager.getId() : null;
    }
    
    public Long getAssignedById() {
        return assignedBy != null ? assignedBy.getId() : null;
    }
    
    public int getTeamSize() {
        return reportingLines != null ? reportingLines.size() : 0;
    }

    // ==================== STATUS MANAGEMENT ====================
    
    public void setStatus(TeamAssignmentStatus status) {
        this.status = status;
        this.isActive = TeamAssignmentStatus.ACTIVE.equals(status);
    }
    
    public boolean isActive() {
        return isActive != null && isActive 
            && !Boolean.TRUE.equals(isDeleted)
            && TeamAssignmentStatus.ACTIVE.equals(status);
    }
    
    // ==================== SOFT DELETE ====================
    
    public void softDelete(Long userId, String reason) {
        this.isDeleted = true;
        this.deletedAt = LocalDateTime.now();
        this.deletedById = userId;
        this.deletedReason = reason;
        this.isActive = false;
        this.status = TeamAssignmentStatus.INACTIVE;
        this.updatedAt = LocalDateTime.now();
        
        // End all active reporting lines
        if (reportingLines != null) {
            LocalDate today = LocalDate.now();
            reportingLines.forEach(rl -> {
                if (rl.getEffectiveTo() == null || rl.getEffectiveTo().isAfter(today)) {
                    rl.setEffectiveTo(today);
                    rl.setUpdatedAt(LocalDateTime.now());
                }
            });
        }
    }
    
    public void restore() {
        this.isDeleted = false;
        this.deletedAt = null;
        this.deletedById = null;
        this.deletedReason = null;
        this.status = TeamAssignmentStatus.ACTIVE;
        this.isActive = true;
        this.updatedAt = LocalDateTime.now();
    }
    
    // ==================== HELPER METHODS ====================
    
    /**
     * Add a reporting line to this team
     */
    public void addReportingLine(ReportingLineEntity rl) {
        reportingLines.add(rl);
        rl.setTeamAssignment(this);
        if (rl.getEffectiveFrom() == null) {
            rl.setEffectiveFrom(LocalDate.now());
        }
    }
    
    /**
     * Remove a reporting line from this team
     */
    public void removeReportingLine(ReportingLineEntity rl, String reason) {
        rl.endRelationship(reason);
    }
    
    /**
     * Check if team has any active members
     */
    public boolean hasActiveMembers() {
        return reportingLines != null && reportingLines.stream().anyMatch(ReportingLineEntity::isActive);
    }
    
    /**
     * Get active reporting lines count
     */
    public long getActiveMemberCount() {
        return reportingLines != null ? reportingLines.stream().filter(ReportingLineEntity::isActive).count() : 0;
    }
}