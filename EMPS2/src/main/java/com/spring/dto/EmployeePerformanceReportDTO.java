package com.spring.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeePerformanceReportDTO {
    private EmployeeInfoDTO employeeInfo;
    private KPISectionDTO kpiSection;
    private List<KPITemplateGroupDTO> kpiTemplateGroups;  // အသစ်ထည့်တာ
    private AppraisalSectionDTO appraisalSection;
    private FinalPerformanceDTO finalPerformance;
    private PIPSummaryDTO pipSummary;
 // EmployeePerformanceReportDTO.java
    private Feedback360SummaryDTO feedback360Summary;
    private FeedbackSummaryDTO feedbackSummary;
    private LocalDateTime generatedDate;
    private String generatedDateLabel;
    private String ratingLegend;
}