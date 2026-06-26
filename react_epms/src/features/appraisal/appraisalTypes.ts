export interface Criteria {
  id?: number;
  criteriaName: string;
  description?: string;
  sortOrder?: number;
  maxRating?: number;
  weight?: number;
}
//mt version
export interface RatingScaleObject {
  maxRating?: number;
  minRating?: number;
  type?: string;
  name?: string;
  levels?: RatingLevel[];
  [key: string]: any; // for simple key-value like "5": "Excellent"
}
export interface RatingLevel {
  rating: number;
  label: string;
  minScore?: number;
  maxScore?: number;
}

export interface Section {
  id?: number;
  sectionName: string;
  criteria: Criteria[];
}

export interface SimpleScaleLevel {
  rating: number;
  label: string;
}

export interface RatingScaleConfig {
  name: string;
  type: string;
  levels: SimpleScaleLevel[];
}

// ✅ Formula Config DTO
export interface FormulaConfigDTO {
  id: number;
  moduleType: string;
  name: string;
  formula: string;
  description?: string;
  variables?: Record<string, string>;
  isDefault: boolean;
  isActive: boolean;
  maxRating: number;
  minScore: number;
  maxScore: number;
  clampMin: number;
  clampMax: number;
  decimalPlaces: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: number;
  updatedBy?: number;
  createdByName?: string;
  updatedByName?: string;
}

// ✅ AppraisalFormTemplate
export interface AppraisalFormTemplate {
  id: number;
  name: string;
  version: number;
  isActive: boolean;
  ratingScale: RatingScaleConfig | Record<string, string>;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
  createdByAdminId: number;
  createdByAdminName: string;
  formulaConfigId?: number;
  formulaConfigName?: string;
  formulaExpression?: string;
  formulaDescription?: string;
  ratingScaleId?: number;
  ratingScaleName?: string;

  // ✅ New fields for template versioning
  parentTemplateId?: number;
  parentTemplateVersion?: number;
  totalVersions?: number;
}

// ✅ CreateAppraisalFormRequest
export interface CreateAppraisalFormRequest {
  name: string;
  ratingScale: RatingScaleConfig | Record<string, string>;
  sections: Section[];
  formulaConfigId?: number;
  ratingScaleId?: number;
}

// ✅ UpdateAppraisalFormRequest
export interface UpdateAppraisalFormRequest {
  name: string;
  ratingScale: RatingScaleConfig | Record<string, string>;
  sections: Section[];
  formulaConfigId?: number;
  ratingScaleId?: number;
}

export interface AppraisalCycle {
  id: number;
  name: string;
  version: number;
  startDate: string;
  endDate: string;
  status: "DRAFT" | "ACTIVE" | "CLOSED";
  createdAt: string;
  createdByAdminId: number;
  createdByAdminName: string;
  manuallyClosed?: boolean;
  closedAt?: string;
  closeReason?: string;
  closedByAdminName?: string;
  periodDays?: number;
  isCustom?: boolean;
  periodType?: "ANNUAL" | "SEMI_ANNUAL" | "QUARTER" | "CUSTOM";
  assignmentCount?: number;
  isActive?: boolean;
}

export interface CreateAppraisalCycleRequest {
  name: string;
  startDate: string;
  endDate: string;
}

export interface AppraisalAssignment {
  id: number;
  assignmentType: "POSITION";
  templateId: number;
  templateName: string;
  templateVersion: number;
  positionId: number;
  positionName: string;
  cycleId: number;
  cycleName: string;
  cycleType: "ANNUAL" | "SEMI_ANNUAL" | "QUARTER";
  activeStatus: boolean;
  createdAt: string;
  createdById?: number;
  createdByName: string;
}

export interface CreateAppraisalAssignmentRequest {
  assignmentType: "POSITION";
  templateId: number;
  positionId: number;
  cycleId: number;
}
// ✅ Score calculation result
export interface ScoreCalculationResult {
  totalPoints: number;
  totalMaxPoints: number;
  totalQuestions: number;
  avgRating: number;
  finalScore: number;
  formulaUsed: string;
  ratingLevel?: {
    rating: number;
    label: string;
    minScore: number;
    maxScore: number;
    description?: string;
  };
  criteriaResults: Array<{
    criteriaId: number;
    criteriaName: string;
    sectionName: string;
    rating: number;
    maxRating: number;
    weight: number;
    weightedScore: number;
  }>;
}

// ==================== ✅ NEW TYPES FOR CYCLE WITH ASSIGNMENTS ====================

// ✅ Position info for assignment
export interface AssignmentPosition {
  id: number;
  name: string;
  levelCode?: string;
}

// ✅ Template info for assignment
export interface AssignmentTemplate {
  id: number;
  name: string;
  version: number;
}

export interface CycleAssignment {
  id: number;
  assignmentType: string;
  positionId: number;
  positionName: string;
  positionLevelCode?: string;
  cycleId: number;
  cycleName: string;
  cycleType: string;
  formType: string;
  templateId: number;
  templateName: string;
  templateVersion: number;
  activeStatus: boolean;
  createdAt: string;
  createdByName: string;
  // ✅ ADD THESE TWO LINES
  selfAssessmentResponseId?: number;
  selfAssessmentStatus?: string;

  // ✅✅✅ ADD THESE FIELDS
  appraisalStatus?: string; // "DRAFT", "SUBMITTED", "LOCKED", "REVIEWED"
  appraisalResponseId?: number; // Response ID
  employeeId?: number; // Employee ID
  employeeName?: string; // Employee Name
  employeeStaffNo?: string; // Employee Staff No
  departmentName?: string; // Department Name
}
// ✅ Create Cycle With Assignments Request
export interface CreateCycleWithAssignmentsRequest {
  cycle: {
    name: string;
    durationMonths?: number;
    startDate: string;
    endDate: string;
  };
  // ✅ Make both arrays optional and combine them under single 'assignments' array
  // The backend expects one array with both types
  assignments: Array<{
    positionId: number;
    templateId: number;
    cycleId: number | null;
    assignmentType: "POSITION";
    formType: "APPRAISAL" | "SELF_ASSESSMENT"; // ✅ Include both types here
  }>;
}

// ✅ Cycle With Assignments Response
export interface CycleWithAssignmentsResponse {
  cycle: AppraisalCycle;
  assignments: CycleAssignment[];
  totalAssignmentsCreated: number;
  totalAssignmentsSkipped: number;
  errors: Array<{
    positionId: number;
    positionName: string;
    errorMessage: string;
  }> | null;
}

//Minthant
// ==================== APPRAISAL RESPONSE TYPES ====================

export interface SaveAppraisalRequest {
  assignmentId: number;
  templateId: number;
  appraisalCycleId: number;
  employeeId: number;
  ratings: Record<string, number>; // key: "criteriaId"
  appraiserComment?: string;
  signatureData?: string;
  signatureType?: string;
  signatureDate?: string;
}

export interface AppraisalResponseDetail {
  id: number;
  responseId: number;
  templateDetailId: number;
  sectionName: string;
  criteriaName: string;
  ratingValue: number;
  sortOrder: number;
  criteriaId?: number; // ✅ Add this
  rating?: number; // ✅ Alternative
  score?: number; // ✅ Alternative
}

// export interface AppraisalResponse {
//   id: number;
//   assignmentId: number;
//   employeeId: number;
//   employeeName: string;
//   employeeStaffNo: string;
//   employeePositionName?: string;
//   employeeDepartmentName?: string;
//   appraiserName?: string;
//   appraiserPosition?: string;
//   managerId: number;
//   managerName: string;
//   managerPositionName: string;
//   appraisalCycleId: number;
//   appraisalCycleName: string;
//   templateVersion: number;
//   totalPoints?: number;
//   maxPoints?: number;
//   scorePercentage?: number;
//   comments?: string;
//   status: "DRAFT" | "SUBMITTED" | "LOCKED";
//   submittedAt?: string;
//   lockedAt?: string;
//   lockedById?: number;
//   lockedByName?: string;
//   createdAt: string;
//   updatedAt: string;
//   details: AppraisalResponseDetail[];
//   signatureData?: string;
//   signatureType?: string;
//   signatureDate?: string;
//   appraiseeSignatureData?: string;
//   appraiseeSignatureType?: string;
//   appraiserSignatureData?: string;
//   appraiserSignatureType?: string;
//   hrSignatureData?: string;
//   hrSignatureType?: string;
// }

// ✅ Reuse RatingScaleDTO.Range from backend
export interface RatingScaleRange {
  min: number;
  max: number;
  label: string;
  description?: string;
  promotion?: string;
}

// Update AppraisalResponse interface
export interface AppraisalResponse {
  id: number;
  assignmentId: number;
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  employeePositionName?: string;
  employeeDepartmentName?: string;
  managerId: number;
  managerName: string;
  managerPositionName?: string;
  appraisalCycleId: number;
  appraisalCycleName: string;
  templateVersion: number;
  totalPoints?: number;
  maxPoints?: number;
  scorePercentage?: number;
  comments?: string;
  status: "DRAFT" | "SUBMITTED" | "LOCKED" | "REVIEWED";
  submittedAt?: string;
  lockedAt?: string;
  lockedById?: number;
  lockedByName?: string;
  createdAt?: string;
  updatedAt?: string;
  details?: AppraisalResponseDetail[];

  // ✅✅✅ NEW FIELDS (matching backend)
  ratingScaleName?: string;
  scoreExplanations?: RatingScaleRange[]; // Reuse RatingScaleRange

  // Signature fields...
  signatureData?: string;
  signatureType?: string;
  signatureDate?: string;
  appraiserSignatureData?: string;
  appraiserSignatureType?: string;
  hrSignatureData?: string;
  hrSignatureType?: string;
  reviewBy?: string;
  reviewDate?: string;
  hrDesignation?: string;
}

//Minthant
export interface AppraisalResultSummary {
  responseId: number;
  employeeId: number;
  employeeName: string;
  cycleName: string;
  selfAssessmentScore?: number;
  appraisalScore?: number;
  totalPoints?: number;
  maxPoints?: number;
  scorePercentage?: number;
  performanceLevel?: string;
  performanceLabel?: string;
  performanceDescription?: string;
  managerComments?: string;
  lockedByName?: string;
  lockedAt?: string;
}

export interface FinalPerformanceRating {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  appraisalCycleId: number;
  appraisalCycleName: string;
  selfAssessmentScore?: number;
  appraisalScore?: number;
  kpiScore?: number;
  finalScore?: number;
  ratingValue?: number;
  performanceLevel?: string;
  promotionRecommendation?: string;
  calculatedAt?: string;
}
export interface HRReviewRequest {
  reviewBy: string;
  reviewDate: string;
  hrDesignation: string;
  hrSignatureData?: string;
  hrSignatureType?: string;
  hrSignatureDate?: string;
}
export interface AppraisalAssignment {
  id: number;
  assignmentType: "POSITION";
  templateId: number;
  templateName: string;
  templateVersion: number;
  positionId: number;
  positionName: string;
  cycleId: number;
  cycleName: string;
  cycleType: "ANNUAL" | "SEMI_ANNUAL" | "QUARTER";
  activeStatus: boolean;
  createdAt: string;
  createdById?: number;
  createdByName: string;

  // ✅✅✅ ADD THESE FIELDS FOR EMPLOYEE INFO (for both Manager and HR)
  employeeId?: number;
  employeeName?: string;
  employeeStaffNo?: string;
  employeePositionName?: string;
  employeeDepartmentName?: string;
  departmentName?: string; // Alternative field name

  // ✅ Also add for self-assessment if needed
  selfAssessmentResponseId?: number;
  selfAssessmentStatus?: string;
  appraisalStatus?: string;
  appraisalResponseId?: number;
}
//minthant
export interface MyPerformanceDTO {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  positionName: string;
  departmentName: string;
  currentCycle: {
    cycleId: number;
    cycleName: string;
    startDate: string;
    endDate: string;
    selfAssessmentScore?: number;
    appraisalScore?: number;
    performanceLevel?: string;
    // ✅ Add these missing fields
    selfAssessmentResponseId?: number | null;
    appraisalResponseId?: number | null;
    selfAssessmentTemplateId?: number | null;
  } | null;
  history: PerformanceHistoryDTO[];
}

export interface PerformanceHistoryDTO {
  cycleId: number;
  cycleName: string;
  startDate: string;
  endDate: string;
  selfAssessmentScore: number | null;
  appraisalScore: number | null;
  finalScore: number | null;
  performanceLevel: string | null;
  appraisalResponseId: number | null;
  selfAssessmentResponseId: number | null;
  selfAssessmentTemplateId: number | null;
  managerComment?: string;
}
export interface EmployeePerformanceDTO {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  positionName: string;
  departmentName: string;
  selfAssessmentScore?: number;
  appraisalScore?: number;
  finalScore?: number;
  performanceLevel?: string;
}
export interface AllPerformanceEmployeeDTO {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  positionName: string;
  positionId: number;
  departmentName: string;

  // Self Assessment
  selfAssessmentScore?: number;
  selfAssessmentResponseId?: number;
  selfAssessmentStatus?: string;
  selfAssessmentTemplateId?: number;

  // Appraisal
  appraisalScore?: number;
  appraisalResponseId?: number;
  appraisalStatus?: string;
  managerComment?: string;

  // Cycle Info
  cycleId?: number;
  cycleName?: string;

  // Assignment Info
  assignmentId?: number;
  templateId?: number;
  templateName?: string;
}
//(dynamic Minthant)
// ==================== RATING SCALE TYPES FOR REUSABLE SERVICE ====================
// ဒီအောက်က code တွေကို ခင်ဗျားရဲ့ appraisalTypes.ts ရဲ့ အောက်ဆုံးမှာ ထည့်ပါ

/**
 * Score Range for Performance Level Explanation
 * ဒါက rating_scales table ထဲက scale_definition (ranges array) ကို parse လုပ်တဲ့အခါ သုံးမယ်
 * ဥပမာ: { min: 86, max: 100, label: "Outstanding", description: "..." }
 */
export interface ScoreRange {
  min: number;
  max: number;
  label: string;
  description: string;
}

/**
 * Rating Level for Marks (Poor, Fair, Good, etc.)
 * ဒါက form template ထဲက rating_scale column ကို parse လုပ်တဲ့အခါ သုံးမယ်
 * ဥပမာ: { rating: 5, label: "Excellent" }
 */
export interface RatingLevel {
  rating: number;
  label: string;
}

/**
 * Complete Score Explanation Data from rating_scales table
 * ဒါက API ကနေ ရလာတဲ့ data ကို သိမ်းတဲ့အခါ သုံးမယ်
 */
export interface ScoreExplanationData {
  id: number;
  name: string;
  type: "APPRAISAL" | "Self Assessment";
  ranges: ScoreRange[];
}

/**
 * Rating Scale Definition from rating_scales table
 * ဒါက scale_definition column ရဲ့ structure ကို သတ်မှတ်တယ်
 */
export interface RatingScaleDefinition {
  ranges?: ScoreRange[];
  levels?: Array<{
    rating: number;
    label: string;
    minScore?: number;
    maxScore?: number;
    description?: string; 
  }>;
}

// ✅ RatingScale interface ကို update လုပ်ပါ (optional - ရှိပြီးသားဆိုရင် ထပ်မထည့်ပါနဲ့)
// ခင်ဗျားရဲ့ file မှာ RatingScale interface ရှိပြီးသားဆိုရင် ဒီအတိုင်းထားပါ
// မရှိသေးရင် ဒီအောက်က code ကို ထည့်ပါ

export interface RatingScale {
  id: number;
  name: string;
  type: string;
  scaleDefinition: RatingScaleDefinition | string;
  isDefault: boolean;
  createdAt?: string;
  createdByAdminId?: number;
  createdByAdminName?: string;
}
