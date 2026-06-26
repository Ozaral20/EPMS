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
public class Feedback360CycleDTO {
    
    private Long id;
    private String name;
    private String description;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    
    private Long formTemplateId;
    private String formTemplateName;
    
    private Long createdByAdminId;
    private String createdByAdminName;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private Integer minPeersRequired;
    private Integer minSubordinatesRequired;
    private Boolean requireManager;
    private Boolean requireSelf;
    
    private Integer participantLevelFrom;
    private Integer participantLevelTo;
    private Integer numberOfPeers;
    private Integer numberOfSubordinates;
    private Boolean peerSameDepartmentOnly;
    
    private Integer providerCount;
    
    private Boolean reminderEnabled;
    private LocalDate reminderDate;
    private String reminderDeliveryMethod;
    private Boolean reminderSent;
    private Integer reminderDaysBefore;  
    
}