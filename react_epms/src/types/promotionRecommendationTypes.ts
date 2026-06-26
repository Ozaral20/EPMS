// frontend/src/types/promotionRecommendationTypes.ts

// ==================== FILTER REQUEST ====================

export interface PromotionRecommendationFilterRequest {
    cycleId: number;                    // Required
    departmentId?: number | null;       // Optional
    positionId?: number | null;         // Optional
    managerId?: number | null;          // Optional
    employeeId?: number | null;         // Optional
    recommendationFilter?: string;      // ALL, STRONGLY_RECOMMENDED, ELIGIBLE, POSSIBLE, NOT_ELIGIBLE
    onlyWithNotes?: boolean;
    onlyOverridden?: boolean;
}

// ==================== RECOMMENDATION DTO ====================

export interface PromotionRecommendationDTO {
    id: number;
    appraisalCycleId: number;
    cycleName: string;
    employeeId: number;
    employeeName: string;
    employeeNo: string;
    currentPosition: string;
    currentLevel: string;
    department: string;
    managerName: string;
    ratingValue: number;
    ratingLabel: string;
    autoRecommendation: string;
    finalRecommendation: string;
    overrideReason: string;
    hrNotes: string;
    recommendedPosition: string;
    recommendedLevel: string;
    isOverridden: boolean;
    hasNotes: boolean;
    createdAt: string;
    updatedAt: string;
    displayRecommendation: string;
    displayRecommendationValue: string;
}

// ==================== SUMMARY STATS ====================

export interface PromotionSummaryStats {
    totalEmployees: number;
    stronglyRecommended: number;
    eligible: number;
    possible: number;
    notEligible: number;
    withNotes: number;
    overridden: number;
}

// ==================== CYCLE OPTION ====================

export interface CycleOptionDTO {
    id: number;
    name: string;
    status: string;
    startDate: string;
    endDate: string;
}
export interface UpdateLevelRequest {
    recommendedLevel: string;
}

// ==================== UPDATE REQUESTS ====================

export interface UpdateNotesRequest {
    notes: string;
}

export interface OverrideRequest {
    finalRecommendation: string;
    reason: string;
}

export interface UpdatePositionLevelRequest {
    recommendedPosition: string;
    recommendedLevel: string;
}