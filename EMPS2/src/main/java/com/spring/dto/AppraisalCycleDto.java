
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
public class AppraisalCycleDto {
    private Long id;
    private String name;
    private Integer version;

    private LocalDate startDate;
    private LocalDate endDate;
    private String status; // DRAFT, ACTIVE, CLOSED
    private Long createdByAdminId;
    private String createdByAdminName;
    private LocalDateTime createdAt;
    
    // Manual close fields
    private Boolean manuallyClosed;
    private LocalDateTime closedAt;
    private String closeReason;
    private String closedByAdminName;
    
    // ✅ New fields for Method 3
    private Integer periodDays;
    private Boolean isCustom;
    private String periodType; // ANNUAL, SEMI_ANNUAL, QUARTER, CUSTOM
    
    private Integer assignmentCount;
    private Boolean isActive;
}