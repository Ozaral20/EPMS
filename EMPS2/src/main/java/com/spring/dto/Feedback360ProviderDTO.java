// dto/Feedback360ProviderDTO.java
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
public class Feedback360ProviderDTO {
    private Long id;
    private Long cycleId;
    private Long revieweeId;
    private String revieweeName;
    private String revieweeStaffNo;      
    private String revieweeDepartment;  
    private Long providerId;
    private String providerName;
    private String providerStaffNo;    
    private String providerDepartment;    
    private String providerRole;  
        private Boolean isAnonymous;
    private String status;  // GENERATED, INVITED, SUBMITTED
    private LocalDateTime invitationSentAt;
    private LocalDateTime submittedAt;
    private Integer revieweeLevel;
    private Integer providerLevel;
}