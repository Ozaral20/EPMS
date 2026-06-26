// features/kpi/kpiSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { 
  KpiTemplate, 
  KpiDetail, 
  Category, 
  Unit, 
  Assignment,
  KpiDashboardSummary,
  KpiState,
  // ✅ NEW types
  TeamMember,
  AppraisalCycle,
  EmployeeKpiTemplateGroup  // ✅ CHANGED: Import EmployeeKpiTemplateGroup instead of EmployeeKpi
} from "../../types/kpiTypes";

// ✅ Lock/Unlock types
import type { LockStatus } from "../../types/kpiLockTypes";

const initialState: KpiState = {
  templates: [],
  currentTemplate: null,
  categories: [],
  units: [],
  assignments: [],
  dashboardSummary: null,
  isLoading: false,
  error: null,
  filterSummary: null,           // ✅ MUST HAVE
  isLoadingFilterSummary: false, // ✅ MUST HAVE
  // ✅ NEW: Actual update state
  actualUpdate: {
    teamMembers: [],
    cycles: [],
    selectedEmployeeId: null,
    selectedCycleId: null,
    employeeKpis: [] as EmployeeKpiTemplateGroup[],  // ✅ FIXED: Changed to EmployeeKpiTemplateGroup[]
    isLoading: false,
    error: null,
  },
  // ✅ NEW: Lock status state
  lockStatuses: {},
  isLoadingLock: false,
};

const kpiSlice = createSlice({
  name: "kpi",
  initialState,
  reducers: {
    // ==================== TEMPLATES ====================
    setTemplates: (state, action: PayloadAction<KpiTemplate[]>) => {
      state.templates = action.payload;
    },
    addTemplate: (state, action: PayloadAction<KpiTemplate>) => {
      state.templates.unshift(action.payload);
    },
    updateTemplate: (state, action: PayloadAction<KpiTemplate>) => {
      const index = state.templates.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.templates[index] = action.payload;
      }
      if (state.currentTemplate?.id === action.payload.id) {
        state.currentTemplate = action.payload;
      }
    },
    removeTemplate: (state, action: PayloadAction<number>) => {
      state.templates = state.templates.filter(t => t.id !== action.payload);
      if (state.currentTemplate?.id === action.payload) {
        state.currentTemplate = null;
      }
    },
    setCurrentTemplate: (state, action: PayloadAction<KpiTemplate | null>) => {
      state.currentTemplate = action.payload;
    },
    
    // ==================== CATEGORIES ====================
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    addCategory: (state, action: PayloadAction<Category>) => {
      state.categories.push(action.payload);
    },
    updateCategory: (state, action: PayloadAction<Category>) => {
      const index = state.categories.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
    },
    removeCategory: (state, action: PayloadAction<number>) => {
      state.categories = state.categories.filter(c => c.id !== action.payload);
    },
    
    // ==================== UNITS ====================
    setUnits: (state, action: PayloadAction<Unit[]>) => {
      state.units = action.payload;
    },
    addUnit: (state, action: PayloadAction<Unit>) => {
      state.units.push(action.payload);
    },
    updateUnit: (state, action: PayloadAction<Unit>) => {
      const index = state.units.findIndex(u => u.id === action.payload.id);
      if (index !== -1) {
        state.units[index] = action.payload;
      }
    },
    removeUnit: (state, action: PayloadAction<number>) => {
      state.units = state.units.filter(u => u.id !== action.payload);
    },
    
    // ==================== ASSIGNMENTS ====================
    setAssignments: (state, action: PayloadAction<Assignment[]>) => {
      state.assignments = action.payload;
    },
    addAssignment: (state, action: PayloadAction<Assignment>) => {
      state.assignments.push(action.payload);
    },
    removeAssignment: (state, action: PayloadAction<number>) => {
      state.assignments = state.assignments.filter(a => a.id !== action.payload);
    },
    
    // ==================== DASHBOARD ====================
    setDashboardSummary: (state, action: PayloadAction<KpiDashboardSummary | null>) => {
      state.dashboardSummary = action.payload;
    },
    
    // ==================== ACTUAL UPDATE ====================
    setTeamMembers: (state, action: PayloadAction<TeamMember[]>) => {
      state.actualUpdate.teamMembers = action.payload;
    },
    setAppraisalCycles: (state, action: PayloadAction<AppraisalCycle[]>) => {
      state.actualUpdate.cycles = action.payload;
    },
    setSelectedEmployee: (state, action: PayloadAction<number | null>) => {
      state.actualUpdate.selectedEmployeeId = action.payload;
    },
    setSelectedCycle: (state, action: PayloadAction<number | null>) => {
      state.actualUpdate.selectedCycleId = action.payload;
    },
    // ✅ FIXED: Changed payload type to EmployeeKpiTemplateGroup[]
    setEmployeeKpis: (state, action: PayloadAction<EmployeeKpiTemplateGroup[]>) => {
      state.actualUpdate.employeeKpis = action.payload;
    },
    setActualUpdateLoading: (state, action: PayloadAction<boolean>) => {
      state.actualUpdate.isLoading = action.payload;
    },
    setActualUpdateError: (state, action: PayloadAction<string | null>) => {
      state.actualUpdate.error = action.payload;
    },
    clearActualUpdate: (state) => {
      state.actualUpdate.teamMembers = [];
      state.actualUpdate.cycles = [];
      state.actualUpdate.selectedEmployeeId = null;
      state.actualUpdate.selectedCycleId = null;
      state.actualUpdate.employeeKpis = [];
      state.actualUpdate.error = null;
    },
    
    // ==================== ✅ LOCK STATUS ====================
    setLockStatus: (state, action: PayloadAction<{ resultId: number; status: LockStatus }>) => {
      state.lockStatuses[action.payload.resultId] = action.payload.status;
    },
    clearLockStatus: (state, action: PayloadAction<number>) => {
      delete state.lockStatuses[action.payload];
    },
    clearAllLockStatuses: (state) => {
      state.lockStatuses = {};
    },
    setLockLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoadingLock = action.payload;
    },
    
    // ==================== LOADING & ERROR ====================
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // ==================== RESET ====================
    resetKpiState: () => initialState,
  },
});

export const {
  // Templates
  setTemplates,
  addTemplate,
  updateTemplate,
  removeTemplate,
  setCurrentTemplate,
  // Categories
  setCategories,
  addCategory,
  updateCategory,
  removeCategory,
  // Units
  setUnits,
  addUnit,
  updateUnit,
  removeUnit,
  // Assignments
  setAssignments,
  addAssignment,
  removeAssignment,
  // Dashboard
  setDashboardSummary,
  // Actual Update
  setTeamMembers,
  setAppraisalCycles,
  setSelectedEmployee,
  setSelectedCycle,
  setEmployeeKpis,
  setActualUpdateLoading,
  setActualUpdateError,
  clearActualUpdate,
  // ✅ Lock Status
  setLockStatus,
  clearLockStatus,
  clearAllLockStatuses,
  setLockLoading,
  // Loading & Error
  setLoading,
  setError,
  clearError,
  // Reset
  resetKpiState,
} = kpiSlice.actions;

export default kpiSlice.reducer;