package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromotionRecommendationFilterRequestDTO {
    private Long cycleId;           // Required
    private Long departmentId;      // Optional
    private Long positionId;        // Optional
    private Long managerId;         // Optional
    private Long employeeId;        // Optional
    
    // Filter by recommendation status
    private String recommendationFilter;  // ALL, STRONGLY_RECOMMENDED, ELIGIBLE, POSSIBLE, NOT_ELIGIBLE
    
    // Only show employees with HR notes
    private Boolean onlyWithNotes;
    
    // Only show overridden
    private Boolean onlyOverridden;
}