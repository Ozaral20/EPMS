// frontend/src/types/kpiReportTypes.ts

export interface KPIReportFilterRequest {
    // Required
    cycleId: number;
    
    // Single filters
    employeeId?: number | null;
    positionId?: number | null;
    departmentId?: number | null;
    levelCode?: string | null;        // ⚠️ DEPRECATED - will be removed
    ratingFilter?: string | null;
    managerId?: number | null;
    
    // Multi-select filters (for HR)
    employeeIds?: number[] | null;
    positionIds?: number[] | null;
    departmentIds?: number[] | null;
    levelCodes?: string[] | null;     // ⚠️ DEPRECATED - will be removed
    
    // Pagination
    page?: number;
    size?: number;
    
    // Sorting
    sortBy?: string;
    sortDirection?: 'ASC' | 'DESC';
    
    // Export flag
    export?: boolean;
    includeAggregated?: boolean;
}

export interface KPIReportRowDTO {
    // Employee Information
    employeeId: number;
    employeeName: string;
    employeeNo: string;
    positionName: string;
    levelCode: string;
    departmentName: string;
    managerName: string;
    
    // KPI Information
    kpiName: string;
    categoryName: string;
    unitName: string;
    targetValue: number;
    actualValue: number;
    scorePercent: number;
    weightPercent: number;
    weightedScore: number;
    
    // Summary (only on first row of each employee)
    totalScore?: number | null;
    ratingLabel?: string | null;
    ratingValue?: number | null;
}

export interface PositionSummary {
    positionName: string;
    employeeCount: number;
    averageScore: number;
    bestRating: string;
}

export interface DepartmentSummary {
    departmentName: string;
    employeeCount: number;
    averageScore: number;
    bestRating: string;
}

export interface LevelSummary {
    levelCode: string;
    employeeCount: number;
    averageScore: number;
    bestRating: string;
}

export interface KPIReportSummaryDTO {
    totalEmployees: number;
    totalEmployeesWithKpi: number;
    overallAverageScore: number;
    ratingDistribution: Record<string, number>;
    ratingPercentage: Record<string, number>;
    positionSummaries?: Record<string, PositionSummary>;
    departmentSummaries?: Record<string, DepartmentSummary>;
    levelSummaries?: Record<string, LevelSummary>;
}

export interface KPIReportResponseDTO {
    reportTitle: string;
    cycleName: string;
    generatedDate: string;
    generatedDateTime: string;
    appliedFilters: KPIReportFilterRequest;
    rows: KPIReportRowDTO[];
    summary: KPIReportSummaryDTO;
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
}

export interface KPIAggregatedDataDTO {
    groupBy: 'POSITION' | 'DEPARTMENT' | 'LEVEL';
    groupName: string;
    averageScore: number;
    employeeCount: number;
    maxScore?: number;
    minScore?: number;
    bestRating?: string;
    worstRating?: string;
    excellentCount?: number;
    goodCount?: number;
    meetRequirementCount?: number;
    needsImprovementCount?: number;
    unsatisfactoryCount?: number;
    employees?: KPIReportRowDTO[];
}

// ==================== FILTER DROPDOWN TYPES ====================

export interface CycleOptionDTO {
    id: number;
    name: string;
    status: string;
    startDate?: string;
    endDate?: string;
}

export interface PositionOptionDTO {
    id: number;
    name: string;
    levelCode?: string;
}

export interface DepartmentOptionDTO {
    id: number;
    name: string;
    code?: string;
}

// ✅ UPDATED: EmployeeOptionDTO with positionId and departmentId
export interface EmployeeOptionDTO {
    id: number;
    employeeId: number;
    employeeName: string;
    staffName?: string;
    staffNo: string;
    position: string;
    positionId?: number | null;      // ✅ ADD THIS
    department: string;
    departmentId?: number | null;    // ✅ ADD THIS
}

// ✅ UPDATED: EmployeeInfoDTO for cascading filter (matches backend)
export interface EmployeeInfoDTO {
    employeeId: number | null;
    staffName: string;
    staffNo: string;
    position: string;
    positionId?: number | null;      // ✅ ADD THIS
    department: string;
    departmentId?: number | null;    // ✅ ADD THIS
    managerName?: string;
    appraisalPeriod?: string;
}

export interface LevelOptionDTO {
    code: string;
    name: string;
}

// ==================== ✅ NEW: CASCADING FILTER STATE TYPE ====================

export interface CascadingFilterState {
    departments: DepartmentOptionDTO[];
    positions: PositionOptionDTO[];
    employees: EmployeeInfoDTO[];
    isLoadingDepts: boolean;
    isLoadingPositions: boolean;
    isLoadingEmployees: boolean;
}

// ==================== ✅ NEW: DEPARTMENT WITH ALL OPTION ====================

export interface DepartmentWithAllOption extends DepartmentOptionDTO {
    isAllOption?: boolean;
}

// ==================== ✅ NEW: POSITION WITH ALL OPTION ====================

export interface PositionWithAllOption extends PositionOptionDTO {
    isAllOption?: boolean;
}

// ==================== ✅ NEW: EMPLOYEE WITH ALL OPTION ====================

export interface EmployeeWithAllOption extends EmployeeInfoDTO {
    isAllOption?: boolean;
}

// ==================== RATING OPTIONS (Keep as is) ====================

export const RATING_OPTIONS = [
    { value: 'ALL', label: 'All Ratings' },
    { value: 'Excellent', label: 'Excellent (5)' },
    { value: 'Good', label: 'Good (4)' },
    { value: 'Meet requirement', label: 'Meet Requirement (3)' },
    { value: 'Needs improvement', label: 'Needs Improvement (2)' },
    { value: 'Unsatisfactory', label: 'Unsatisfactory (1)' },
];