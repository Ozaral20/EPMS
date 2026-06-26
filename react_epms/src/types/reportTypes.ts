// ==================== REPORT FILTER TYPES ====================

export interface ReportFilterRequest {
    employeeId: number;
    cycleId?: number;
    year?: number;
    periodType?: 'ANNUAL' | 'SEMI_ANNUAL';
    startDate?: string;  
    endDate?: string;    
    format?: 'PREVIEW' | 'EXCEL' | 'PDF';
}

// ==================== EMPLOYEE INFO DTO ====================

export interface EmployeeInfoDTO {
    employeeId: number;
    staffName: string;
    staffNo: string;
    email?: string;
    position: string;
    positionLevel?: string;
    department: string;
    managerName?: string;
    managerId?: number;
    cycleName?: string;
    appraisalPeriod?: string;
}

// ==================== KPI SECTION DTO ====================

export interface KPIItemDTO {
    kpiName: string;
    category: string;
    unit?: string; 
    target: number | null;
    actual: number | null;
    scorePercent: number | null;
    weightPercent: number | null;
    weightedScore: number | null;
    templateName?: string; // Optional field to identify the KPI template used
}

/**
 * KPI Template Group DTO - Groups KPI items by template name
 * Used for frontend to display each template as a separate box
 */
export interface KPITemplateGroupDTO {
    templateName: string;           // Name of the template (e.g., "SE Template", "QA Template")
    kpiItems: KPIItemDTO[];         // List of KPI items in this template
    templateTotalScore: number;     // Total score for this template only
    templateTotalScoreLabel: string; // Formatted total score (e.g., "38.75 %")
}

export interface KPISectionDTO {
    kpiItems: KPIItemDTO[];                    // Flat list (for backward compatibility)
    templateGroups?: KPITemplateGroupDTO[];    // Grouped by template (for frontend)
    totalKpiScore: number;
    totalKpiScoreLabel: string;  // e.g., "85.50 %"
}

// ==================== APPRAISAL SECTION DTO ====================

export interface AppraisalItemDTO {
    criteriaName: string;
    ratingValue: number | null;
    managerComment: string | null;
}

export interface AppraisalSectionDTO {
    appraisalItems: AppraisalItemDTO[];
    totalAppraisalScore: number;
    totalAppraisalScoreLabel: string;
}

// ==================== FINAL PERFORMANCE DTO ====================

export interface FinalPerformanceDTO {
    finalScore: number;
    finalScoreLabel: string;
    finalRating: string;        // "Outstanding", "Good", "Meet Requirement", "Needs Improvement", "Unsatisfactory"
    promotionRecommendation: string;  // "Strongly Recommended", "Eligible", "Possible", "Not Eligible"
}

// ==================== PIP SUMMARY DTO ====================

export interface PIPSummaryDTO {
    hasActivePIP: boolean;
    pipTitle?: string;
    pipStatus?: string;
    pipStartDate?: string;
    pipEndDate?: string;
    progress?: number | null;
    summaryText: string;
}

// ==================== FEEDBACK SUMMARY DTO ====================

export interface FeedbackSummaryDTO {
    totalFeedbacksReceived: number;
    averageRating: number | null;
    recentFeedbacks: string[];
    summaryText: string;
}

// ==================== EMPLOYEE PREVIEW DTO (for View Button) ====================

export interface EmployeeReportPreviewDTO {
    employeeInfo: EmployeeInfoDTO;
    kpiSection: KPISectionDTO;
    appraisalSection: AppraisalSectionDTO;
    pipSummary: PIPSummaryDTO;
    feedback360Summary: Feedback360SummaryDTO;
    generatedDate: string;
    generatedDateLabel: string;
}

export interface Feedback360SummaryDTO {
    averageRating: number;      // 1-5 scale
    averageScore: number;       // 0-100% (rating × 20)
    providerCount: number;      // Number of providers who submitted
    summaryText: string;
}

// ==================== MAIN REPORT DTO ====================

export interface EmployeePerformanceReportDTO {
    employeeInfo: EmployeeInfoDTO;
    kpiSection: KPISectionDTO;
    appraisalSection: AppraisalSectionDTO;
    finalPerformance: FinalPerformanceDTO;
    feedback360Summary?: Feedback360SummaryDTO;
    pipSummary: PIPSummaryDTO;
    feedbackSummary: FeedbackSummaryDTO;
    generatedDate: string;      // ISO datetime
    generatedDateLabel: string; // formatted: "dd/MM/yyyy HH:mm"
    ratingLegend: string;
}

// ==================== DROPDOWN TYPES ====================

export interface CycleOptionDTO {
    id: number;
    name: string;
    status: string;
    startDate: string;
    endDate: string;
}

export interface EmployeeOptionDTO {
    id: number; 
    employeeId: number;
    employeeName: string;
    staffNo: string;
    position: string;
    department: string;
    name?: string;        // ✅ Add optional
    staffName?: string;   // ✅ Add optional
}

export interface PeriodTypeOption {
    value: string;
    label: string;
}

// ==================== PREVIEW RESPONSE ====================

export interface PreviewResponseDTO {
    reportData: EmployeePerformanceReportDTO;
    pdfBase64?: string;  // for PDF preview (optional)
}

// ==================== EXPORT RESPONSE ====================

export interface ReportResponseDTO {
    fileName: string;
    fileContent: string;  // base64 encoded
    contentType: string;  // "application/pdf" or "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
}

// ==================== GROUPED REPORT RESPONSE (FOR FRONTEND) ====================

/**
 * Grouped performance report response for frontend
 * This is the response format from /api/v1/reports/performance-data/grouped endpoint
 */
export interface GroupedPerformanceReportDTO {
    employeeInfo: EmployeeInfoDTO;
    kpiTemplateGroups: KPITemplateGroupDTO[];
    totalKpiScore: string;
    appraisalSection: AppraisalSectionDTO;
    pipSummary: PIPSummaryDTO;
    feedback360Summary: Feedback360SummaryDTO;
    generatedDateLabel: string;
}