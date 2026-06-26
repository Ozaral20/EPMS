package com.spring.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class PIPResponseDTO {
    private Long id;
    private String title;
    private String reason;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate extendedEndDate;
    private String extensionReason;
    private Integer extensionCount;
    private String status;
    private String finalOutcome;
    private String outcome;
    private LocalDateTime terminatedAt;
    private String terminationReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime approvedAt;
    
    private Long employeeId;
    private String employeeName;
    private String employeeStaffNo;
    
    private Long managerId;
    private String managerName;
    
    private Long approvedByHrId;
    private String approvedByHrName;
    
    private List<PIPObjectiveResponseDTO> objectives;
    private List<PIPMeetingResponseDTO> meetings;
    private List<PIPHistoryResponseDTO> histories;
    private Double overallProgress;
    
    
    
    // Helper methods
    public LocalDate getEffectiveEndDate() {
        return extendedEndDate != null ? extendedEndDate : endDate;
    }
    
    public boolean isExtended() {
        return extendedEndDate != null;
    }
    
    public boolean isTerminated() {
        return "TERMINATED".equals(status);
    }
}