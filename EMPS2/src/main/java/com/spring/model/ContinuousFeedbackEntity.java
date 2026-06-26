package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "continuous_feedback")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

@Builder

public class ContinuousFeedbackEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "giver_id", nullable = false)
    private UserEntity giver;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id", nullable = false)
    private UserEntity receiver;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(length = 20)
    private String type;

    // Use Integer for database mapping (compatible with TINYINT)
    @Column(name = "is_shared")
    private Integer isSharedDb = 1;   // 1 = Shared, 0 = Private

    @Column(name = "scheduled_for")
    private LocalDateTime scheduledFor;

    @Column(name = "attachment_url", columnDefinition = "TEXT")
    private String attachmentUrl;

    @CreationTimestamp
    @Column(name = "given_at", updatable = false)
    private LocalDateTime givenAt;
    // ✅ Add this field
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;


    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(name = "deleted_reason", columnDefinition = "TEXT")
    private String deletedReason;

    // Public Boolean getter/setter for other layers to use
    public Boolean getIsShared() {
        return isSharedDb != null && isSharedDb == 1;
    }

    public void setIsShared(Boolean isShared) {
        this.isSharedDb = (isShared != null && isShared) ? 1 : 0;
    }
    @Column(name = "personal_reflection", columnDefinition = "TEXT")
    private String personalReflection;

    @Column(name = "reflection_updated_at")
    private LocalDateTime reflectionUpdatedAt;
    
    @Column(name = "template_id")
    private Long templateId;

    @Column(name = "template_title")
    private String templateTitle;
    @Column(name = "is_read")
    private Boolean isRead = false;
// ==================== HELPER GETTERS/SETTERS FOR UI ====================
    
    public Boolean isShared() {
        return isSharedDb != null && isSharedDb == 1;
    }

    public void setShared(Boolean shared) {
        this.isSharedDb = (shared != null && shared) ? 1 : 0;
    }
    
    public Boolean isDeleted() {
        return isDeleted != null && isDeleted;
    }
    
    public void setDeleted(Boolean deleted) {
        this.isDeleted = deleted;
    }
    
    public Boolean isRead() {
        return isRead != null && isRead;
    }
    
    public void setRead(Boolean read) {
        this.isRead = read;
    }
}