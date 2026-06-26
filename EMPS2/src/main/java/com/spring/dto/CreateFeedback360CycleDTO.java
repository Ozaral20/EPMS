// CreateFeedback360CycleDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateFeedback360CycleDTO {
    private String name;
    private String description;
    private LocalDate startDate;
    private LocalDate endDate;
    private Long formTemplateId;
    
    // Minimum Requirements
    private Integer minPeersRequired;
    private Integer minSubordinatesRequired;
    private Boolean requireManager;
    private Boolean requireSelf;
    
    // Provider Configuration
    private Integer participantLevelFrom;
    private Integer participantLevelTo;
    private Integer numberOfPeers;
    private Integer numberOfSubordinates;
    private Boolean peerSameDepartmentOnly;
    
    private Boolean reminderEnabled;
    private LocalDate reminderDate;
    private String reminderDeliveryMethod;
    private Integer reminderDaysBefore;  // NEW: override for specific cycle
}