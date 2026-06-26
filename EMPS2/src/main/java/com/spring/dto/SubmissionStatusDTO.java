// dto/SubmissionStatusDTO.java
package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionStatusDTO {
    private int totalProviders;
    private int submittedCount;
    private int invitedCount;
    private int generatedCount;
    private int pendingCount;
    private long completionPercentage;
    private Long cycleId;
}