// frontend/src/types/highLowPerformerTypes.ts

// ==================== FILTER REQUEST ====================

export interface HighLowPerformerFilterRequest {
    cycleId: number | null;                    // Required
    departmentId?: number | null;       // Optional - Admin only
    positionId?: number | null;         // Optional - Admin only
    managerId?: number | null;          // Optional - Admin only
    employeeId?: number | null;         // Optional
    startDate?: string | null;          // Optional
    endDate?: string | null;            // Optional
}

// ==================== RATING RANGE DTO ====================

export interface RatingRangeDTO {
    min: number;
    max: number;
    label: string;
    promotion?: string;
    getRangeDisplay: () => string;
    isInRange: (score: number) => boolean;
}

// ==================== RATING SCALE DEFINITION DTO ====================

export interface RatingScaleDefinitionDTO {
    name: string;
    type: string;
    isDefault: boolean;
    ranges: RatingRangeDTO[];
    getRatingLabelByScore: (score: number) => string;
    getRatingValueByScore: (score: number) => number;
}

// ==================== HIGH PERFORMER ROW DTO ====================

export interface HighPerformerRowDTO {
    employeeId: number;
    staffName: string;
    staffNo: string;
    position: string;
    positionLevel: string;
    department: string;
    managerName: string;
    avgScore: number;
    ratingValue: number;
    ratingLabel: string;
    promotionRecommendation: string;
    avgScoreDisplay: string;
}

// ==================== LOW PERFORMER ROW DTO ====================

export interface LowPerformerRowDTO {
    employeeId: number;
    staffName: string;
    staffNo: string;
    position: string;
    positionLevel: string;
    department: string;
    managerName: string;
    avgScore: number;
    ratingValue: number;
    ratingLabel: string;
    promotionRecommendation: string;
    avgScoreDisplay: string;
}

// ==================== MAIN REPORT DTO ====================

export interface HighLowPerformerReportDTO {
    reportTitle: string;
    cycleName: string;
    cyclePeriod: string;
    generatedDate: string;
    generatedDateLabel: string;
    highPerformers: HighPerformerRowDTO[];
    highPerformerCount: number;
    highPerformerPercentage: number;
    lowPerformers: LowPerformerRowDTO[];
    lowPerformerCount: number;
    lowPerformerPercentage: number;
    ratingScaleDefinition: RatingScaleDefinitionDTO | null;
    totalEmployeesWithRating: number;
    totalEmployeesInCycle: number;
   
}

// ==================== CYCLE OPTION DTO ====================

export interface CycleOptionDTO {
    id: number;
    name: string;
    status: string;
    startDate: string;
    endDate: string;
}

// ==================== PERMISSION CHECK RESPONSE ====================

export interface PermissionCheckResponse {
    hasAllPermission: boolean;
    hasTeamPermission: boolean;
    hasReportPermission: boolean;
    isLoggedIn: boolean;
}