package com.spring.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheduled_notifications")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduledNotificationEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserEntity user;
    
    @Column(nullable = false, length = 255)
    private String title;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;
    
    @Column(length = 50)
    private String type;
    
    @Column(name = "is_critical")
    private Boolean isCritical = false;
    
    @Column(columnDefinition = "json")
    private String metadata;
    
    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;
    
    @Column(length = 20)
    @Builder.Default
    private String status = "PENDING"; // PENDING, SENT, FAILED, CANCELLED
    
    @Column(name = "delivery_method", length = 20)
    @Builder.Default
    private String deliveryMethod = "BOTH"; // SYSTEM, EMAIL, BOTH
    
    @Column(name = "sent_at")
    private LocalDateTime sentAt;
    
    @Column(name = "reference_type", length = 50)
    private String referenceType;
    
    @Column(name = "reference_id")
    private Long referenceId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private UserEntity createdBy;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
 // Add these to ScheduledNotificationEntity.java

    @Column(name = "is_template")
    private Boolean isTemplate = false;

    @Column(name = "template_key", length = 50)
    private String templateKey;

    @Column(name = "days_before")
    private Integer daysBefore;

    @Column(name = "trigger_time", length = 5)
    private String triggerTime = "09:00";

    @Column(name = "is_personal")
    private Boolean isPersonal = false;  // true = user's personal schedule
}