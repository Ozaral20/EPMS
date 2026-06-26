// src/types/departmentComparisonTypes.ts

export interface DepartmentComparisonRequest {
  cycleId: number;
  departmentId?: number | null;
  includeInactiveDepartments?: boolean;
  includeDepartmentsWithoutData?: boolean;
  sortBy?:
    | "departmentName"
    | "departmentKpiScore"
    | "averageAppraisalScore"
    | "combinedScore"
    | "appraisalCount";
  sortDirection?: "ASC" | "DESC";
  startDate?: string;
  endDate?: string;
}

export interface DepartmentComparisonDTO {
  departmentId: number;
  departmentCode: string;
  departmentName: string;
  parentDepartmentName: string | null;

  // KPI Section
  departmentKpiScore: number;
  departmentKpiRating: string;
  departmentKpiResultId: number | null;
  departmentKpiStatus: string;
  departmentKpiUpdatedAt: string | null;
  departmentKpiTemplateName: string | null;
  departmentKpiTemplateVersion: number | null;
  hasDepartmentKpiAssignment: boolean;

  // Appraisal Section
  averageAppraisalScore: number;
  averageAppraisalRating: string;
  appraisalCount: number;
  totalEmployeeCount: number;

  // Combined Score
  combinedScore: number;
  combinedRating: string;

  // Comparison vs Overall Average
  kpiVsOverallAvg?: number;
  appraisalVsOverallAvg?: number;
}

export interface RadarDataDTO {
  department: string;
  kpiScore: number;
  appraisalScore: number;
  combinedScore: number;
}

export interface ChartDataDTO {
  departmentNames: string[];
  kpiScores: number[];
  appraisalScores: number[];
  combinedScores: number[];
  radarData: RadarDataDTO[];
  highestKpiScore: number;
  highestKpiDepartment: string | null;
  highestAppraisalScore: number;
  highestAppraisalDepartment: string | null;
  highestCombinedScore: number;
  highestCombinedDepartment: string | null;
}

export interface DepartmentComparisonResponse {
  overallAverageKpiScore: number;
  overallAverageAppraisalScore: number;
  overallAverageCombinedScore: number;
  totalDepartmentsWithKpi: number;
  totalDepartmentsWithAppraisal: number;
  totalDepartments: number;
  cycleName: string;
  cycleStartDate: string;
  cycleEndDate: string;
  cycleStatus: string;
  generatedAt: string;
  departments: DepartmentComparisonDTO[];
  chartData: ChartDataDTO;
}
