//package com.spring.dto;
//
//import lombok.Builder;
//import lombok.Data;
//import java.time.LocalDateTime;
//
//@Data
//@Builder
//public class LockStatusDTO {
//    private Long resultId;
//    private Boolean isLocked;
//    private LocalDateTime lockedAt;
//    private String lockedBy;
//    private String lockReason;
//    private LocalDateTime unlockedAt;
//    private String unlockedBy;
//    private String unlockReason;
//    private Boolean canEdit;
//    private Boolean canUnlock;
//    private Boolean canLock; 
//    private Boolean isCycleActive;
//    private String cycleStatus;
//}


package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LockStatusDTO {
    
    // ==================== RESULT IDENTIFICATION ====================
    private Long resultId;
    private Long employeeId;
    private Long cycleId;
    private Long assignmentId;
    private Long templateId;
    private String templateName;
    
    // ==================== LOCK STATUS ====================
    private Boolean isLocked;
    
    // ==================== LOCK INFORMATION ====================
    private LocalDateTime lockedAt;
    private String lockedBy;
    private String lockReason;
    
    // ==================== UNLOCK INFORMATION ====================
    private LocalDateTime unlockedAt;
    private String unlockedBy;
    private String unlockReason;
    
    // ==================== PERMISSIONS ====================
    private Boolean canEdit;      // Can current user edit this result
    private Boolean canUnlock;    // Can current user unlock (admin only)
    private Boolean canLock;      // Can current user manually lock (admin only)
    
    // ==================== CYCLE INFORMATION ====================
    private Boolean isCycleActive;
    private String cycleStatus;    // ACTIVE, COMPLETED, LOCKED, PENDING, ARCHIVED
    private String cycleName;
    private LocalDateTime cycleStartDate;
    private LocalDateTime cycleEndDate;
    
    // ==================== MEASUREMENT INFORMATION ====================
    private Integer measurementNumber;
    private Integer totalMeasurements;
    private Boolean isLatestMeasurement;
    
    // ==================== USER INFORMATION ====================
    private String currentUserRole;
    private Boolean isAdmin;
    
    // ==================== HELPER METHODS ====================
    
    /**
     * Check if result is locked
     */
    public boolean isLocked() {
        return isLocked != null && isLocked;
    }
    
    /**
     * Check if user can edit
     */
    public boolean canEdit() {
        return canEdit != null && canEdit && !isLocked();
    }
    
    /**
     * Check if user can unlock (admin only)
     */
    public boolean canUnlock() {
        return canUnlock != null && canUnlock && isLocked();
    }
    
    /**
     * Check if user can lock (admin only)
     */
    public boolean canLock() {
        return canLock != null && canLock && !isLocked();
    }
    
    /**
     * Check if cycle is active
     */
    public boolean isCycleActive() {
        return isCycleActive != null && isCycleActive;
    }
    
    /**
     * Get formatted lock date
     */
    public String getFormattedLockedAt() {
        if (lockedAt == null) return "Not locked";
        return lockedAt.toString();
    }
    
    /**
     * Get formatted unlock date
     */
    public String getFormattedUnlockedAt() {
        if (unlockedAt == null) return "Not unlocked";
        return unlockedAt.toString();
    }
    
    /**
     * Get lock status display text
     */
    public String getLockStatusDisplay() {
        if (isLocked()) {
            return "Locked";
        }
        return "Unlocked";
    }
    
    /**
     * Get lock status color for UI
     */
    public String getLockStatusColor() {
        if (isLocked()) {
            return "red";
        }
        return "green";
    }
    
    /**
     * Get lock badge class for UI
     */
    public String getLockBadgeClass() {
        if (isLocked()) {
            return "bg-red-100 text-red-800";
        }
        return "bg-green-100 text-green-800";
    }
    
    /**
     * Check if result was ever locked
     */
    public boolean wasEverLocked() {
        return lockedAt != null;
    }
    
    /**
     * Get lock duration (if locked)
     */
    public String getLockDuration() {
        if (lockedAt == null) return null;
        LocalDateTime endTime = unlockedAt != null ? unlockedAt : LocalDateTime.now();
        long hours = java.time.Duration.between(lockedAt, endTime).toHours();
        if (hours < 1) {
            long minutes = java.time.Duration.between(lockedAt, endTime).toMinutes();
            return minutes + " minutes";
        }
        return hours + " hours";
    }
    
    /**
     * Get summary message for UI
     */
    public String getSummaryMessage() {
        if (isLocked()) {
            StringBuilder sb = new StringBuilder("This KPI result is locked");
            if (lockReason != null && !lockReason.isEmpty()) {
                sb.append(": ").append(lockReason);
            }
            if (lockedBy != null) {
                sb.append(" (by ").append(lockedBy).append(")");
            }
            if (lockedAt != null) {
                sb.append(" on ").append(lockedAt.toLocalDate());
            }
            return sb.toString();
        } else {
            return "This KPI result is unlocked and can be edited";
        }
    }
    
    /**
     * Get warning message for UI
     */
    public String getWarningMessage() {
        if (!isCycleActive()) {
            return "This cycle is " + cycleStatus + ". KPI values cannot be edited.";
        }
        if (isLocked()) {
            return "This result is locked. Contact admin to unlock if you need to make changes.";
        }
        return null;
    }
    
    /**
     * Create builder with defaults
     */
    public static LockStatusDTOBuilder builderWithDefaults() {
        return LockStatusDTO.builder()
            .isLocked(false)
            .canEdit(true)
            .canUnlock(false)
            .canLock(false)
            .isCycleActive(true)
            .cycleStatus("ACTIVE");
    }
}