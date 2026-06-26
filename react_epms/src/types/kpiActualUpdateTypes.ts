// types/kpiActualUpdateTypes.ts

export interface TeamMember {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  positionName: string | null;
  departmentName: string | null;
  lastUpdateDate?: string;
  totalScore?: number;
  ratingLabel?: string;
}

export interface AppraisalCycle {
  id: number;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
}

// ==================== NEW TYPES FOR FILTER ====================

export interface Department {
  id: number;
  code: string;
  name: string;
  parentDepartmentId: number | null;
  parentDepartmentName: string | null;
  isActive: boolean;
}

export interface Position {
  id: number;
  name: string;
  levelCode: string | null;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
}

export interface EmployeeFilter {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  gender: string | null;
  positionId: number | null;
  positionName: string | null;
  levelCode: string | null;
  departmentId: number | null;
  departmentName: string | null;
  isActive: boolean;
  staffType: string | null;
}

// ==================== NEW TYPES FOR TEMPLATE GROUP ====================

export interface EmployeeKpi {
  detailId: number;
  kpiName: string;
  categoryName: string;
  targetValue: number;
  unitName: string;
  actualValue: number;
  weightPercent: number;
  scorePercent: number;
  weightedScore: number;
  templateId?: number;
  templateVersion?: number;
  isEditable?: boolean;
  hasActualValue?: boolean;
  // For DEPARTMENT/POSITION view
  employeeId?: number;
  employeeName?: string;
  employeePosition?: string;
  
  employeeDepartment?: string;
  employeeEmail?: string;
  measurementNumber?: number;
  measurementLocked?: boolean;
  // ✅ Lock info
  isLocked?: boolean;
  lockReason?: string | null;
}

export interface EmployeeKpiTemplateGroup {
  templateId: number;
  resultId: number;                              // ✅ ADDED - for lock/unlock operations
  templateName: string;
  templateVersion: number;
  templateStatus: string;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  hasActualValues: boolean;
  isEditable: boolean;
  isLatestVersion: boolean;
  totalScore: number;
  ratingValue: number;
  ratingLabel: string;
  lastUpdatedDate: string | null;
  lastUpdatedBy?: string | null;
  totalKpiCount: number;
  totalWeight: number;
  kpis: EmployeeKpi[];
  // ✅ Lock/Unlock fields
  isLocked?: boolean;
  lockReason?: string | null;
  lockedAt?: string | null;
  lockedBy?: string | null;
  canEdit?: boolean;
  canUnlock?: boolean;
  measurementNumber?: number;
}

// ==================== NEW TYPES FOR ACTIVE TEMPLATES ====================
export interface DepartmentTemplateGroupDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  isEditable: boolean;
  kpis?: EmployeeKpi[];        // ✅ ADD THIS - KPI details for department view
  employees?: EmployeeKpiData[]; // For backward compatibility (optional)
}

export interface ActiveTemplate {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  isActive: boolean;
  isLatestVersion: boolean;
  hasResult: boolean;
  hasActualValues: boolean;
  resultId: number | null;
  totalScore: number;
  totalKpiCount: number;
  completedKpiCount: number;
}

// ==================== UPDATE REQUEST/RESPONSE TYPES ====================

export interface KpiActualDetail {
  templateDetailId: number;  // Changed from detailId
  actualValue: number;
  reason?: string;
}

export interface KpiActualUpdateRequest {
  employeeId?: number;                        // ✅ Made optional for department update
  appraisalCycleId: number;
  templateId: number;                         // ✅ NEW - required
  kpiActualDetails: KpiActualDetail[];
  notes?: string;
}

export interface KpiActualUpdateResponse {
  success: boolean;
  message: string;
  employeeId?: number;                        // ✅ Made optional
  employeeName?: string;
  appraisalCycleId?: number;
  appraisalCycleName?: string;
  totalScore?: number;
  performanceRating?: string;
  ratingValue?: number;
  updatedAt?: string;
  updatedDetails?: UpdatedKpiDetail[];
}

export interface UpdatedKpiDetail {
  detailId: number;
  kpiName: string;
  oldActualValue: number;
  newActualValue: number;
  oldScorePercent?: number;
  newScorePercent?: number;
  oldWeightedScore?: number;
  newWeightedScore?: number;
}

// ==================== DEPARTMENT/POSITION TEMPLATE TYPES ====================

export interface DepartmentTemplateResponse {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  employees: EmployeeKpiData[];
}

export interface PositionTemplateResponse {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  employees: EmployeeKpiData[];
}

export interface PositionTemplateGroupDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  isEditable: boolean;
  employees: EmployeeKpiData[];
  
  // ✅ Optional template metadata
  templateStatus?: string;
  isLatestVersion?: boolean;
  totalKpiCount?: number;
  totalWeight?: number;
}
export interface EmployeeKpiData {
  employeeId: number;
  employeeName: string;
  positionName: string | null;
  hasActualValues: boolean;
  kpis: EmployeeKpi[];

    // ✅ ADD THESE FIELDS
  employeeDepartment?: string;
  employeeEmail?: string;
  measurementNumber?: number;
  isLocked?: boolean;
  assignmentType?: string;
  totalScore?: number;
  ratingLabel?: string;
}

// ==================== ADDITIONAL TYPES ====================

export interface KpiActualUpdateState {
  selectedDepartmentId: number | null;
  selectedPositionId: number | null;
  selectedEmployeeId: number | null;
  selectedCycleId: number | null;
  templateGroups: EmployeeKpiTemplateGroup[];
  isLoading: boolean;
  error: string | null;
}

// ==================== ✅ LOCK/UNLOCK TYPES ====================

export interface LockStatus {
  resultId: number;
  isLocked: boolean;
  lockedAt: string | null;
  lockedBy: string | null;
  lockReason: string | null;
  unlockedAt: string | null;
  unlockedBy: string | null;
  unlockReason: string | null;
  canEdit: boolean;
  canUnlock: boolean;
  canLock: boolean;
  isCycleActive: boolean;
  cycleStatus: string;
}

export interface LockRequest {
  reason: string;
  notes?: string;
}

export interface LockResponse {
  success: boolean;
  resultId: number;
  action: 'LOCK' | 'UNLOCK';
  message: string;
  performedAt: string;
  performedBy: string;
}

export interface BulkUnlockResponse {
  success: boolean;
  unlockedCount: number;
  message: string;
}

export interface CycleStatus {
  cycleId: number;
  cycleName: string;
  status: string;
  startDate: string;
  endDate: string;
  canEdit: boolean;
  canUnlock: boolean;
  isAdmin: boolean;
  message: string;
}