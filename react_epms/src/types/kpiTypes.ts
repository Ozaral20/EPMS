// types/kpiTypes.ts

// ==================== KPI DETAIL ====================
// Add these interfaces to your existing kpiTypes.ts file

// ==================== KPI FILTER TYPES ====================

// Department for Filter (simplified version)
export interface Department {
  id: number;
  name: string;
  code?: string;
  isActive?: boolean;
}

// Position for Filter (simplified version)
export interface Position {
  id: number;
  name: string;
  levelCode?: string;
  departmentId?: number;
  isActive?: boolean;
}

// Employee Filter DTO (matching backend response)
export interface EmployeeFilter {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  gender?: string;
  positionId?: number;
  positionName?: string;
  levelCode?: string;
  departmentId?: number;
  departmentName?: string;
  isActive?: boolean;
  staffType?: string;
  // For team manager subordinate flag
  isSubordinate?: boolean;
}

// For Department KPI View
export interface DepartmentKpiDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  totalScore?: number;
  ratingLabel?: string;
  kpis: DepartmentKpiItem[];
}

export interface DepartmentKpiItem {
  detailId: number;
  kpiName: string;
  categoryName: string;
  targetValue: number;
  unitName: string;
  actualValue: number;
  weightPercent: number;
  scorePercent: number;
  weightedScore: number;
}

export interface KpiDetail {
  kpiName: string;
  categoryName: string;
  targetValue: number;
  unitName: string;
  weightPercent: number;
  priorityLevel?: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOWER';
  kpiDescription?: string;
  sortOrder?: number;
}

// ==================== KPI RESPONSE (with message) ====================
export interface KpiResponse {
  id: number;
  name: string;
  version: number;
  status: string;
  isLatest: boolean;
  createdByAdminName: string;
  createdAt: string;
  totalKpis: number;
  totalWeight?: number;
  kpiDetails?: KpiDetail[];
  message?: string;
  // ✅ NEW: Cycle info for template
  assignedCycleId?: number;
  assignedCycleName?: string;
  hasResults?: boolean;
}

// ==================== KPI TEMPLATE ====================
export interface KpiTemplate {
  id: number;
  name: string;
  version: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED';
  isLatest: boolean;
  createdByAdminName: string;
  createdAt: string;
  totalKpis: number;
  totalWeight: number;
  kpiDetails?: KpiDetail[];
  // ✅ NEW: Cycle info for template list
  assignedCycleId?: number;
  assignedCycleName?: string;
  hasResults?: boolean;
}

// ==================== CATEGORY ====================
export interface Category {
  id: number;
  name: string;
  description?: string;
  kpiCount?: number;
  createdAt?: string;
}

// ==================== UNIT ====================
export interface Unit {
  id: number;
  name: string;
  kpiCount?: number;
  createdAt?: string;
}

// ==================== ASSIGNMENT ====================
export interface Assignment {
  id: number;
  assignmentType: 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
  templateId: number;
  templateName: string;
  templateVersion: number;
  positionId?: number;
  positionName?: string;
  departmentId?: number;
  departmentName?: string;
  employeeId?: number;
  employeeName?: string;
  employeeStaffNo?: string;
  createdAt?: string;
  createdByName?: string;
    
  // ✅ NEW: For Assign Page
  isActive?: boolean;
  cycleId?: number;
  cycleName?: string;
  hasCustomDetails?: boolean;
  customKpiCount?: number;
  hasResult?: boolean; 
}

// ==================== ASSIGNMENT REQUEST ====================
export interface AssignmentRequest {
  templateId: number;
  assignmentType: 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL';
  positionId?: number;
  departmentId?: number;
  employeeId?: number;
}

// ==================== ✅ NEW: ASSIGN PAGE TYPES ====================

// Cycle Option Type
export interface CycleOption {
  id: number;
  name: string;
  status: string;
  startDate: string;
  endDate: string;
}

// Assignment Filter Request
export interface AssignmentFilterRequest {
  type?: string;
  status?: string;
  cycleId?: number;
  searchKeyword?: string;
  specificItemId?: number;
  page?: number;
  size?: number;
}

// Assignment Filter Response
export interface AssignmentFilterResponse {
  assignments: Assignment[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  filterSummary: FilterSummary;
}

// Filter Summary
export interface FilterSummary {
  typeCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  availableCycles: CycleOption[];
}

// Specific Item (for dropdown)
export interface SpecificItem {
  id: number;
  name: string;
  type: string;
  assignmentCount: number;
}

// Assignment Edit Request
export interface AssignmentEditRequest {
  assignmentId?: number;
  isActive?: boolean;
  customDetails?: CustomKpiDetail[];
  templateName?: string;    // ✅ ADD THIS
  templateId?: number; 
   hasResult?: boolean;
  canEdit?: boolean;
}

// Custom KPI Detail for Assignment Edit
export interface CustomKpiDetail {
  kpiName: string;
  categoryName: string;
  targetValue: number;
  unitName: string;
  weightPercent: number;
  priorityLevel?: string;
  sortOrder?: number;
   hasResult?: boolean;
  canEdit?: boolean;
}

// Assignment Edit Response
export interface AssignmentEditResponse {
  success: boolean;
  message: string;
  assignmentId: number;
  isActive?: boolean;
  customDetailsCount: number;
}

// ==================== KPI DASHBOARD SUMMARY ====================
export interface KpiDashboardSummary {
  employeeId: number;
  employeeName: string;
  positionName: string;
  departmentName: string;
  appraisalCycleId: number;
  appraisalCycleName: string;
  totalScore: number;
  performanceRating: 'Outstanding' | 'Good' | 'Meet Requirement' | 'Needs Improvement' | 'Unsatisfactory' | 'No Data';
  ratingColor?: string;
  promotionEligibility?: string;
  kpiProgressList: KpiProgress[];
}

export interface KpiProgress {
  kpiName: string;
  targetValue: number;
  actualValue: number;
  scorePercent: number;
  progressPercentage: number;
}

// ==================== IMPORT RESULT ====================
export interface ImportResult {
  fileName: string;
  success: boolean;
  totalRowsProcessed: number;
  successCount: number;
  failureCount: number;
  errorMessages: string[];
  generatedTemplateId?: number;
}

// ==================== TEMPLATE REQUEST ====================
export interface TemplateRequest {
  name: string;
  createdByAdminId: number;
  kpiDetails: KpiDetail[];
  positionId?: number;
  departmentId?: number;
}

// ==================== DEPARTMENT KPI COMPARISON ====================
export interface DepartmentKpiComparison {
  departmentId: number;
  departmentName: string;
  employeeCount: number;
  averageKpiScore: number;
  averagePerformanceRating: string;
  highestScore: number;
  highestScorerName: string;
  lowestScore: number;
  lowestScorerName: string;
}

// ==================== ACTUAL UPDATE TYPES ====================
export interface TeamMember {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  positionName: string;
  departmentName: string;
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

// EmployeeKpi with lock info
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
  employeeId?: number;
  employeeName?: string;
  employeePosition?: string;
  isLocked?: boolean;
  lockReason?: string | null;
}

// Template Group with resultId and lock info
export interface EmployeeKpiTemplateGroup {
  templateId: number;
  resultId: number;
  templateName: string;
  templateVersion: number;
  templateStatus: string;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  hasActualValues: boolean;
  isEditable: boolean;
  isLatestVersion: boolean;
  totalScore: number;
  ratingValue: number;
  ratingLabel: string;
  lastUpdatedDate?: string;
  totalKpiCount: number;
  totalWeight: number;
  kpis: EmployeeKpi[];
  isLocked?: boolean;
  lockReason?: string | null;
  canEdit?: boolean;
  canUnlock?: boolean;
}

export interface KpiActualUpdateRequest {
  employeeId: number;
  appraisalCycleId: number;
  templateId?: number;
  kpiActualDetails: KpiActualDetail[];
  notes?: string;
}

export interface KpiActualDetail {
  templateDetailId?: number;
  customDetailId?: number;
  actualValue: number;
  reason?: string;
}

export interface KpiActualUpdateResponse {
  success: boolean;
  message: string;
  employeeId: number;
  employeeName: string;
  appraisalCycleId: number;
  appraisalCycleName: string;
  totalScore: number;
  performanceRating: string;
  ratingValue: number;
  updatedAt: string;
  updatedDetails: UpdatedKpiDetail[];
}

export interface UpdatedKpiDetail {
  detailId: number;
  kpiName: string;
  oldActualValue: number;
  newActualValue: number;
  oldScorePercent: number;
  newScorePercent: number;
  oldWeightedScore: number;
  newWeightedScore: number;
}

// ==================== LOCK/UNLOCK TYPES ====================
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

// ==================== ADDITIONAL TYPES FOR CONTROLLER ====================

// Filter DTOs for department/position filters
export interface DepartmentDto {
  id: number;
  code: string;
  name: string;
  parentDepartmentId?: number;
  parentDepartmentName?: string;
  isActive?: boolean;
}

export interface PositionDto {
  id: number;
  name: string;
  levelCode?: string;
  description?: string;
  isSystem?: boolean;
  isActive?: boolean;
}

export interface EmployeeFilterDTO {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  gender?: string;
  positionId?: number;
  positionName?: string;
  levelCode?: string;
  departmentId?: number;
  departmentName?: string;
  isActive?: boolean;
  staffType?: string;
}

// For Department Template View
export interface DepartmentTemplateGroupDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  isEditable: boolean;
  employees: EmployeeKpiDataDTO[];
}

// For Position Template View
export interface PositionTemplateGroupDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  isEditable: boolean;
  employees: EmployeeKpiDataDTO[];
}

export interface EmployeeKpiDataDTO {
  employeeId: number;
  employeeName: string;
  positionName?: string;
  hasActualValues: boolean;
  kpis: EmployeeKpi[];
}

// Active Template Summary
export interface ActiveTemplateDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate?: string;
  effectiveEndDate?: string;
  isActive: boolean;
  isLatestVersion: boolean;
  hasResult: boolean;
  hasActualValues: boolean;
  resultId?: number;
  totalScore: number;
  totalKpiCount: number;
  completedKpiCount: number;
}

// ==================== REDUX STATE ====================
export interface KpiState {
  templates: KpiTemplate[];
  currentTemplate: KpiTemplate | null;
  categories: Category[];
  units: Unit[];
  assignments: Assignment[];
  dashboardSummary: KpiDashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  
  // Actual update state
  actualUpdate: {
    teamMembers: TeamMember[];
    cycles: AppraisalCycle[];
    selectedEmployeeId: number | null;
    selectedCycleId: number | null;
    employeeKpis: EmployeeKpiTemplateGroup[];
    isLoading: boolean;
    error: string | null;
  };
  
  // Lock status state
  lockStatuses: Record<number, LockStatus>;
  isLoadingLock: boolean;
  
  // ✅ NEW: Filter summary state
  filterSummary: FilterSummary | null;
  isLoadingFilterSummary: boolean;
}