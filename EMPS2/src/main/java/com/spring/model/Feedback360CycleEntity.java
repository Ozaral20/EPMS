//package com.spring.model;
//
//import jakarta.persistence.*;
//import lombok.AllArgsConstructor;
//import lombok.Getter;
//import lombok.NoArgsConstructor;
//import lombok.Setter;
//import org.hibernate.annotations.CreationTimestamp;
//import org.hibernate.annotations.UpdateTimestamp;
//import java.time.LocalDate;
//import java.time.LocalDateTime;
//
//@Entity
//@Table(name = "feedback_360_cycles")
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//public class Feedback360CycleEntity {
//    
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//    
//    @Column(nullable = false, length = 100)
//    private String name;
//    
//    @Column(columnDefinition = "TEXT")
//    private String description;
//    
//    @Column(name = "start_date", nullable = false)
//    private LocalDate startDate;
//    
//    @Column(name = "end_date", nullable = false)
//    private LocalDate endDate;
//    
//    @Column(length = 20)
//    private String status = "DRAFT";  // DRAFT, ACTIVE, COMPLETED, ARCHIVED
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "form_template_id")
//    private Feedback360FormEntity formTemplate;
//    
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "created_by_admin_id")
//    private UserEntity createdByAdmin;
//    
//    @CreationTimestamp
//    @Column(name = "created_at", updatable = false)
//    private LocalDateTime createdAt;
//    
//    @UpdateTimestamp
//    @Column(name = "updated_at")
//    private LocalDateTime updatedAt;
//    
//    // ========== Minimum Requirements ==========
//    @Column(name = "min_peers_required")
//    private Integer minPeersRequired = 2;
//    
//    @Column(name = "min_subordinates_required")
//    private Integer minSubordinatesRequired = 0;
//    
//    @Column(name = "require_manager")
//    private Boolean requireManager = true;
//    
//    @Column(name = "require_self")
//    private Boolean requireSelf = true;
//    
//    // ========== Provider Configuration ==========
//    @Column(name = "participant_level_from")
//    private Integer participantLevelFrom = 1;
//    
//    @Column(name = "participant_level_to")
//    private Integer participantLevelTo = 9;
//    
//    @Column(name = "number_of_peers")
//    private Integer numberOfPeers = 3;
//    
//    @Column(name = "number_of_subordinates")
//    private Integer numberOfSubordinates = 2;
//    
//    @Column(name = "peer_same_department_only")
//    private Boolean peerSameDepartmentOnly = true;
//    
// // Add to Feedback360CycleEntity.java
//
//    @Column(name = "reminder_enabled")
//    private Boolean reminderEnabled = true;
//
//    @Column(name = "reminder_date")
//    private LocalDate reminderDate;  // null = auto (1 day before end)
//
//    @Column(name = "reminder_delivery_method", length = 20)
//    private String reminderDeliveryMethod = "BOTH";  // SYSTEM, EMAIL, BOTH
//
//    @Column(name = "reminder_sent")
//    private Boolean reminderSent = false;
//}


package com.spring.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedback_360_cycles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Feedback360CycleEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;
    
    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;
    
    @Column(length = 20)
    private String status = "DRAFT";
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "form_template_id")
    private Feedback360FormEntity formTemplate;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_admin_id")
    private UserEntity createdByAdmin;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "min_peers_required")
    private Integer minPeersRequired = 2;
    
    @Column(name = "min_subordinates_required")
    private Integer minSubordinatesRequired = 0;
    
    @Column(name = "require_manager")
    private Boolean requireManager = true;
    
    @Column(name = "require_self")
    private Boolean requireSelf = true;
    
    @Column(name = "participant_level_from")
    private Integer participantLevelFrom = 1;
    
    @Column(name = "participant_level_to")
    private Integer participantLevelTo = 9;
    
    @Column(name = "number_of_peers")
    private Integer numberOfPeers = 3;
    
    @Column(name = "number_of_subordinates")
    private Integer numberOfSubordinates = 2;
    
    @Column(name = "peer_same_department_only")
    private Boolean peerSameDepartmentOnly = true;
    
    @Column(name = "reminder_enabled")
    private Boolean reminderEnabled = true;
    
    @Column(name = "reminder_date")
    private LocalDate reminderDate;
    
    @Column(name = "reminder_delivery_method", length = 20)
    private String reminderDeliveryMethod = "BOTH";
    
    @Column(name = "reminder_sent")
    private Boolean reminderSent = false;
    
    @Column(name = "reminder_days_before")
    private Integer reminderDaysBefore;  // null = use global template
}