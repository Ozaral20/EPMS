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
public class EmployeeReportPreviewDTO {
    private EmployeeInfoDTO employeeInfo;
    private KPISectionDTO kpiSection;
    private AppraisalSectionDTO appraisalSection;  // Total Score + Manager Comment only
    private PIPSummaryDTO pipSummary;
    private Feedback360SummaryDTO feedback360Summary;
    private LocalDateTime generatedDate;
    private String generatedDateLabel;
}