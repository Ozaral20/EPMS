// Feedback360ResultDTO.java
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
public class Feedback360ResultDTO {
    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    private String employeeDepartment;
    private String employeePosition;
    private Long cycleId;
    private String cycleName;
    private String cyclePeriod;
    private Double totalScore;
    private String rating;
    private String recommendation;
    private LocalDateTime submittedAt;
    private Integer providerCount;
    private Integer submittedCount;
}