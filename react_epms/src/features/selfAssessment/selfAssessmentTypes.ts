// ==================== SELF ASSESSMENT TYPES ====================

export interface SelfAssessmentQuestion {
  questionNumber: number;
  questionText: string;
  questionType: "RATING" | "YES_NO" | "TEXT";
  maxRating?: number;
  isRequired: boolean;
}

// export interface SelfAssessmentTemplate {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   version: number;
//   isActive: boolean;
//   questions: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   ratingScaleName?: string;
//   // Formula fields
//   formulaConfigId?: number;
//   formulaConfigName?: string;
//   formulaExpression?: string;
//   createdAt: string;
//   updatedAt: string;
//   createdByAdminId: number;
//   createdByAdminName: string;
//   includeYesNoColumn: boolean;
// }

// export interface SelfAssessmentTemplate {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   version?: number;  // Made optional
//   isActive?: boolean;  // Made optional
//   questions: SelfAssessmentQuestion[];
//   ratingScale: Record<string, any>;  // Changed from Record<string, string>
//   ratingScaleId?: number;
//   ratingScaleName?: string;
//   includeYesNoColumn?: boolean;  // Made optional
//   // Formula fields
//   formulaConfigId?: number;
//   formulaConfigName?: string;
//   formulaExpression?: string;
//   createdAt: string;
//   updatedAt: string;
//   createdByAdminId: number;
//   createdByAdminName: string;
// }

export interface SelfAssessmentTemplate {
  id: number;
  name: string;
  description?: string;
  instructions?: string;
  version?: number;
  isActive?: boolean;
  questions: SelfAssessmentQuestion[];
  ratingScale: RatingScaleDefinition;  // ✅ Changed from Record<string, any>
  ratingScaleId?: number;
  ratingScaleName?: string;
  includeYesNoColumn?: boolean;
  formulaConfigId?: number;
  formulaConfigName?: string;
  formulaExpression?: string;
  createdAt: string;
  updatedAt: string;
  createdByAdminId: number;
  createdByAdminName: string;
}

//AMMA
// ✅ Add this interface for rating scale ranges
export interface RatingScaleRange {
  min: number;
  max: number;
  label: string;
  description?: string;
  promotion?: string;
}

export interface RatingScaleDefinition {
  ranges?: RatingScaleRange[];
  name?: string;
  type?: string;
  id?: number;
}
export interface CreateSelfAssessmentTemplateRequest {
  name: string;
  description?: string;
  instructions?: string;
  questions: SelfAssessmentQuestion[];
  ratingScale?: RatingScaleDefinition;
  ratingScaleId?: number;
  formulaConfigId?: number;
}

export interface UpdateSelfAssessmentTemplateRequest {
  name?: string;
  description?: string;
  instructions?: string;
  isActive?: boolean;
  questions?: SelfAssessmentQuestion[];
  ratingScale?: Record<string, string>;
  ratingScaleId?: number;
  formulaConfigId?: number;
}

export interface SelfAssessmentAnswer {
  questionNumber: number;
  yesNoValue?: boolean;
  ratingValue?: number;
  textValue?: string;
  isRequired?: boolean;
}

export interface SubmitSelfAssessmentRequest {
  templateId: number;
  appraisalCycleId: number;
  answers: SelfAssessmentAnswer[];
  remarks?: string;
  signatureData?: string;
  signatureType?: string;
  assignmentId?: number; // ✅ ရှိပြီးသား
  signatureDate?: string; // ✅ ဒီတစ်ကြောင်း ထည့်ပါ
}

export interface SelfAssessmentResponseDetail {
  id: number;
  questionNumber: number;
  questionText: string;
  yesNoValue?: boolean;
  ratingValue?: number;
  textValue?: string;
}

// ✅ UPDATED: Complete SelfAssessmentResponse with all needed fields
export interface SelfAssessmentResponse {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;

  // ✅ NEW: Position and Department fields
  positionName?: string;
  departmentName?: string;

  templateId: number;
  templateName: string;
  templateVersion: number;
  appraisalCycleId: number;
  appraisalCycleName: string;

  totalPoints?: number;
  maxPoints?: number;
  scorePercentage?: number;

  status: "DRAFT" | "SUBMITTED" | "REVIEWED";

  // Employee fields
  employeeRemarks?: string;

  // ✅ NEW: Employee Signature fields
  signatureData?: string;
  signatureType?: string;
  signatureDate?: string;

  // ✅ NEW: Manager Review fields
  managerComment?: string;
  managerSignature?: string;
  managerSignatureType?: string;
  managerSignatureDate?: string;

  // Legacy field (for backward compatibility)
  managerComments?: string;

  submittedAt?: string;
  createdAt: string;
  updatedAt: string;

  // Review tracking
  reviewedAt?: string;
  reviewedBy?: string;
  reviewedById?: number;
  details: SelfAssessmentResponseDetail[];
}

// ✅ NEW: Manager Review Request Type
export interface ManagerReviewRequest {
  responseId: number;
  managerComment: string;
  managerSignature: string;
  managerSignatureType: string;
  managerSignatureDate: string;
}
