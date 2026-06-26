// ==================== ADMIN REPORT DTO TYPES ====================

/**
 * Admin Report Table Row Data
 */
export interface AdminReportRowDTO {
    employeeId: number;
    staffName: string;
    staffNo: string;
    department: string;
    position: string;
    kpiScore: number | null;           // KPI Total Score %
    appraisalScore: number | null;     // Appraisal Total Score %
    feedback360Score: number | null;   // 360 Feedback Score (0-100%)
    pipStatus: string;                  // "ACTIVE", "COMPLETED_SUCCESS", "COMPLETED_FAIL", "NO_ACTIVE"
    pipDisplay: string;                // "🟡 Active", "🟢 Completed", "🔴 Unsuccessful", "⚪ No Active PIP"
    avgScore: number | null;           // (kpiScore + appraisalScore + feedback360Score) / 3
}

/**
 * Admin Report Filter Request
 */
export interface AdminReportFilterRequestDTO {
    departmentId?: number | null;      // null = All Departments
    positionId?: number | null;        // null = All Positions
    employeeId?: number | null;        // null = All Employees
    cycleId?: number | null;           // null = All Cycles
    startDate?: string | null;         
    endDate?: string | null;           
    managerId?: number | null;         // For Manager (restricted view)
}

/**
 * Admin Report Table Response (with Pagination)
 */
export interface AdminReportTableResponseDTO {
    rows: AdminReportRowDTO[];
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
}

// ==================== DROPDOWN DTO TYPES ====================

/**
 * Department Option for Dropdown
 */
export interface DepartmentOptionDTO {
    id: number;
    code: string;
    name: string;
    parentDepartmentId?: number | null;
    parentDepartmentName?: string | null;
    isActive?: boolean;
}

/**
 * Position Option for Dropdown
 */
export interface PositionOptionDTO {
    id: number;
    name: string;
    levelCode?: string | null;
    description?: string | null;
    isSystem?: boolean;
    isActive?: boolean;
}

/**
 * Employee Option for Dropdown (Simplified)
 */
export interface EmployeeOptionDTO {
    id: number;
    employeeId: number;
    employeeName: string;
     staffName?: string;
    staffNo: string;
    position: string;
    department: string;
}

/**
 * Cycle Option for Dropdown
 */
export interface CycleOptionDTO {
    id: number;
    name: string;
    status: string;
    startDate: string;
    endDate: string;
}

// ==================== EMPLOYEE PREVIEW TYPES ====================

/**
 * Employee Preview Report (View Button Click)
 */
export interface EmployeeReportPreviewDTO {
    employeeInfo: EmployeeInfoDTO;
    kpiSection: KPISectionDTO;
    appraisalSection: AppraisalSectionDTO;
    pipSummary: PIPSummaryDTO;
    feedback360Summary: Feedback360SummaryDTO;
    generatedDate: string;
    generatedDateLabel: string;
}

/**
 * Employee Information
 */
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

/**
 * KPI Section
 */
export interface KPIItemDTO {
    kpiName: string;
    category: string;
    unit?: string;
    target: number | null;
    actual: number | null;
    scorePercent: number | null;
    weightPercent: number | null;
    weightedScore: number | null;
}

export interface KPISectionDTO {
    kpiItems: KPIItemDTO[];
    totalKpiScore: number;
    totalKpiScoreLabel: string;
}

/**
 * Appraisal Section
 */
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

/**
 * PIP Summary
 */
export interface PIPSummaryDTO {
    hasActivePIP: boolean;
    pipTitle?: string;
    pipStatus?: string;
    pipStartDate?: string;
    pipEndDate?: string;
    progress?: number | null;
    summaryText: string;
}

/**
 * 360 Feedback Summary
 */
export interface Feedback360SummaryDTO {
    averageRating: number;      // 1-5 scale
    averageScore: number;       // 0-100% (rating × 20)
    providerCount: number;      // Number of providers who submitted
    summaryText: string;
}

// ==================== API REQUEST/RESPONSE TYPES ====================

/**
 * Preview Report Request (Legacy)
 */
export interface ReportFilterRequest {
    employeeId: number;
    cycleId?: number;
    year?: number;
    periodType?: 'ANNUAL' | 'SEMI_ANNUAL';
    startDate?: string;
    endDate?: string;
    format?: 'PREVIEW' | 'EXCEL' | 'PDF';
}

/**
 * Employee Performance Report (Legacy)
 */
export interface EmployeePerformanceReportDTO {
    employeeInfo: EmployeeInfoDTO;
    kpiSection: KPISectionDTO;
    appraisalSection: AppraisalSectionDTO;
    finalPerformance: FinalPerformanceDTO;
    pipSummary: PIPSummaryDTO;
    feedbackSummary: FeedbackSummaryDTO;
    generatedDate: string;
    generatedDateLabel: string;
    ratingLegend: string;
}

/**
 * Final Performance (Legacy)
 */
export interface FinalPerformanceDTO {
    finalScore: number;
    finalScoreLabel: string;
    finalRating: string;
    promotionRecommendation: string;
}

/**
 * Feedback Summary (Legacy - Continuous Feedback)
 */
export interface FeedbackSummaryDTO {
    totalFeedbacksReceived: number;
    averageRating: number | null;
    recentFeedbacks: string[];
    summaryText: string;
}