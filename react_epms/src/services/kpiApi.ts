// services/kpiApi.ts
import { api } from './api';
import type { 
  KpiTemplate, 
  TemplateRequest, 
  ImportResult,
  AssignmentRequest,
  Assignment,
  KpiDashboardSummary,
  DepartmentKpiComparison,
  Category,
  Unit,
  KpiResponse,
  TeamMember,
  AppraisalCycle,
  EmployeeKpi,
  KpiActualUpdateRequest,
  KpiActualUpdateResponse,
  // ✅ NEW types for Assign Page
  AssignmentFilterRequest,
  AssignmentFilterResponse,
  FilterSummary,
  SpecificItem,
  AssignmentEditRequest,
  AssignmentEditResponse,
  CycleOption,
  Department,Position,EmployeeFilter,DepartmentKpiDTO,
} from '../types/kpiTypes';

// ✅ Lock/Unlock types
import type {
  LockStatus,
  LockRequest,
  LockResponse,
  BulkUnlockResponse,
  CycleStatus
} from '../types/kpiLockTypes';

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  statusCounts: {
    ACTIVE: number;
    INACTIVE: number;
    ARCHIVED: number;
    TOTAL: number;
  };
}

export interface TemplateQueryParams {
  page: number;
  size: number;
  status?: string;
  search?: string;
}

const kpiApiWithTags = api.enhanceEndpoints({
  addTagTypes: [
    'KpiTemplate', 'Category', 'Unit', 'Assignment', 'Dashboard', 'Report', 
    'TeamMembers', 'Cycles', 'EmployeeKpis',
    'LockStatus', 'CycleStatus', 'FilterSummary', 'CycleOptions',
  ],
});

export const kpiApi = kpiApiWithTags.injectEndpoints({
  endpoints: (builder) => ({
    // ==================== TEMPLATES ====================
    //AMMA
    getPaginatedTemplates: builder.query<PaginatedResponse<KpiResponse>, TemplateQueryParams>({
  query: (params) => ({
    url: '/kpis/templates/paginated',
    params: {
      page: params.page,
      size: params.size,
      status: params.status === 'ALL' ? undefined : params.status,
      search: params.search || undefined
    }
  }),
  providesTags: (result) => result?.content 
    ? [...result.content.map(({ id }) => ({ type: 'KpiTemplate' as const, id })), { type: 'KpiTemplate' as const, id: 'LIST' }]
    : [{ type: 'KpiTemplate' as const, id: 'LIST' }],
}),

    getKpiTemplates: builder.query<KpiResponse[], void>({
  query: () => {
    console.log('📡 getKpiTemplates query called - URL: /kpis/templates');
    return '/kpis/templates';
  },
  transformResponse: (response: any) => {
    console.log('✅ getKpiTemplates raw response:', response);
    console.log('✅ Response type:', typeof response);
    console.log('✅ Is array?', Array.isArray(response));
    console.log('✅ Response length:', Array.isArray(response) ? response.length : 'N/A');
    
    if (Array.isArray(response)) {
      console.log('✅ First template:', response[0]);
    }
    
    return response;
  },
  providesTags: (result) => {
    console.log('🏷️ getTemplates providesTags - result length:', result?.length);
    return result
      ? [
          ...result.map(({ id }) => ({ type: 'KpiTemplate' as const, id })),
          { type: 'KpiTemplate' as const, id: 'LIST' },
        ]
      : [{ type: 'KpiTemplate' as const, id: 'LIST' }];
  },
}),
    
    // ✅ FIXED: Changed return type from KpiResponse[] to KpiTemplate[]
    getKpiActiveTemplates: builder.query<KpiTemplate[], void>({
      query: () => '/kpis/templates/active',
      providesTags: ['KpiTemplate'],
      // ✅ Add transformResponse to convert KpiResponse[] to KpiTemplate[]
      transformResponse: (response: KpiResponse[]): KpiTemplate[] => {
        return response.map((item): KpiTemplate => ({
          id: item.id,
          name: item.name,
          version: item.version,
          status: item.status as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED',
          isLatest: item.isLatest,
          createdByAdminName: item.createdByAdminName,
          createdAt: item.createdAt,
          totalKpis: item.totalKpis,
          totalWeight: item.totalWeight || 0,
          kpiDetails: item.kpiDetails,
          assignedCycleId: item.assignedCycleId,
          assignedCycleName: item.assignedCycleName,
           hasResults: item.hasResults, 
        }));
      },
    }),
    
    // ✅ FIXED: Also fix getInactiveTemplates for consistency
    getKpiInactiveTemplates: builder.query<KpiTemplate[], void>({
      query: () => '/kpis/templates/inactive',
      providesTags: ['KpiTemplate'],
      transformResponse: (response: KpiResponse[]): KpiTemplate[] => {
        return response.map((item): KpiTemplate => ({
          id: item.id,
          name: item.name,
          version: item.version,
          status: item.status as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED',
          isLatest: item.isLatest,
          createdByAdminName: item.createdByAdminName,
          createdAt: item.createdAt,
          totalKpis: item.totalKpis,
          totalWeight: item.totalWeight || 0,
          kpiDetails: item.kpiDetails,
          assignedCycleId: item.assignedCycleId,
          assignedCycleName: item.assignedCycleName,
          hasResults: item.hasResults,
        }));
      },
    }),
     // ✅ FIXED: getTemplateById should also return KpiTemplate with hasResults
getKpiTemplateById: builder.query<KpiTemplate, number>({
  query: (id) => `/kpis/templates/${id}`,
  providesTags: (_result, _error, id) => [{ type: 'KpiTemplate' as const, id }],
  transformResponse: (response: KpiResponse): KpiTemplate => ({
    id: response.id,
    name: response.name,
    version: response.version,
    status: response.status as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED',
    isLatest: response.isLatest,
    createdByAdminName: response.createdByAdminName,
    createdAt: response.createdAt,
    totalKpis: response.totalKpis,
    totalWeight: response.totalWeight || 0,
    kpiDetails: response.kpiDetails,
    assignedCycleId: response.assignedCycleId,
    assignedCycleName: response.assignedCycleName,
    hasResults: response.hasResults, 
  }),
}),
    
    createKpiTemplate: builder.mutation<KpiResponse, TemplateRequest>({
      query: (data) => ({
        url: '/kpis/templates',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'KpiTemplate' as const, id: 'LIST' }, 'CycleOptions'],
    }),
    
    updateKpiTemplate: builder.mutation<KpiResponse, { id: number; data: TemplateRequest }>({
      query: ({ id, data }) => ({
        url: `/kpis/templates/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'KpiTemplate' as const, id },
        { type: 'KpiTemplate' as const, id: 'LIST' },
      ],
    }),
    
    updateKpiCurrentVersion: builder.mutation<KpiResponse, { id: number; data: TemplateRequest }>({
      query: ({ id, data }) => ({
        url: `/kpis/templates/${id}/current`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'KpiTemplate' as const, id },
        { type: 'KpiTemplate' as const, id: 'LIST' },
      ],
    }),
    
    cloneKpiTemplate: builder.mutation<KpiResponse, { id: number; newName?: string }>({
      query: ({ id, newName }) => ({
        url: `/kpis/templates/${id}/clone${newName ? `?newName=${encodeURIComponent(newName)}` : ''}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'KpiTemplate' as const, id: 'LIST' }, 'CycleOptions'],
    }),
    
    getKpiVersionHistory: builder.query<KpiResponse[], number>({
      query: (id) => `/kpis/templates/${id}/versions`,
      providesTags: (_result, _error, id) => [{ type: 'KpiTemplate', id }],
    }),
    
    deleteKpiTemplate: builder.mutation<void, number>({
      query: (id) => ({
        url: `/kpis/templates/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'KpiTemplate' as const, id },
        { type: 'KpiTemplate' as const, id: 'LIST' },
      ],
    }),
    
    activateKpiTemplate: builder.mutation<void, number>({
      query: (id) => ({
        url: `/kpis/templates/${id}/activate`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'KpiTemplate' as const, id },
        { type: 'KpiTemplate' as const, id: 'LIST' },
      ],
    }),
    
    deactivateKpiTemplate: builder.mutation<void, number>({
      query: (id) => ({
        url: `/kpis/templates/${id}/deactivate`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'KpiTemplate' as const, id },
        { type: 'KpiTemplate' as const, id: 'LIST' },
      ],
    }),
    //AMMA
restoreKpiTemplate: builder.mutation<void, number>({
  query: (id) => ({
    url: `/kpis/templates/${id}/restore`,
    method: 'PATCH',
  }),
  invalidatesTags: (_result, _error, id) => [
    { type: 'KpiTemplate' as const, id },
    { type: 'KpiTemplate' as const, id: 'LIST' },
  ],
}),
    
    // ==================== IMPORT/EXPORT ====================
    importKpiExcel: builder.mutation<ImportResult, FormData>({
      query: (formData) => ({
        url: '/kpis/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: [{ type: 'KpiTemplate' as const, id: 'LIST' }, 'CycleOptions'],
    }),
    
    // ==================== CATEGORIES ====================
    getCategories: builder.query<Category[], void>({
      query: () => '/kpi-categories',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Category' as const, id })),
              { type: 'Category' as const, id: 'LIST' },
            ]
          : [{ type: 'Category' as const, id: 'LIST' }],
    }),
    
    createCategory: builder.mutation<Category, { name: string; description?: string }>({
      query: (data) => ({
        url: '/kpi-categories',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'Category' as const, id: 'LIST' }],
    }),
    
    updateCategory: builder.mutation<Category, { id: number; name: string; description?: string }>({
      query: ({ id, ...data }) => ({
        url: `/kpi-categories/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Category' as const, id },
        { type: 'Category' as const, id: 'LIST' },
      ],
    }),
    
    deleteCategory: builder.mutation<void, number>({
      query: (id) => ({
        url: `/kpi-categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Category' as const, id },
        { type: 'Category' as const, id: 'LIST' },
      ],
    }),
    
    // ==================== UNITS ====================
    getUnits: builder.query<Unit[], void>({
      query: () => '/kpi-units',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Unit' as const, id })),
              { type: 'Unit' as const, id: 'LIST' },
            ]
          : [{ type: 'Unit' as const, id: 'LIST' }],
    }),
    
    createUnit: builder.mutation<Unit, { name: string }>({
      query: (data) => ({
        url: '/kpi-units',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'Unit' as const, id: 'LIST' }],
    }),
    
    updateUnit: builder.mutation<Unit, { id: number; name: string }>({
      query: ({ id, ...data }) => ({
        url: `/kpi-units/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Unit' as const, id },
        { type: 'Unit' as const, id: 'LIST' },
      ],
    }),
    
    deleteUnit: builder.mutation<void, number>({
      query: (id) => ({
        url: `/kpi-units/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Unit' as const, id },
        { type: 'Unit' as const, id: 'LIST' },
      ],
    }),
    
    // ==================== ASSIGNMENTS ====================
    assignKpiTemplate: builder.mutation<Assignment, AssignmentRequest>({
      query: (data) => ({
        url: '/kpis/assign',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'Assignment' as const, id: 'LIST' }, 'FilterSummary'],
    }),
    
    getKpiAssignmentsByEmployee: builder.query<Assignment[], number>({
      query: (employeeId) => `/kpis/assignments/employee/${employeeId}`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Assignment' as const, id })),
              { type: 'Assignment' as const, id: 'LIST' },
            ]
          : [{ type: 'Assignment' as const, id: 'LIST' }],
    }),
    
    getKpiAllAssignments: builder.query<Assignment[], void>({
      query: () => '/kpis/assignments',
      providesTags: ['Assignment'],
    }),
    
    getKpiAssignmentsByType: builder.query<Assignment[], string>({
      query: (assignmentType) => `/kpis/assignments/type/${assignmentType}`,
      providesTags: ['Assignment'],
    }),
    
    searchKpiAssignments: builder.query<Assignment[], string>({
      query: (keyword) => `/kpis/assignments/search?keyword=${keyword}`,
      providesTags: ['Assignment'],
    }),
    
    unassignKpiTemplate: builder.mutation<{ success: boolean; deactivated?: boolean; message: string }, number>({
  query: (assignmentId) => ({
    url: `/kpis/assignments/${assignmentId}`,
    method: 'DELETE', 
  }),
  invalidatesTags: ['Assignment', 'KpiTemplate', 'FilterSummary'],
}),
    
    // ==================== ✅ ASSIGN PAGE FILTER ENDPOINTS ====================
    
    getFilteredKpiAssignments: builder.query<AssignmentFilterResponse, AssignmentFilterRequest>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.type) searchParams.append('type', params.type);
        if (params.status) searchParams.append('status', params.status);
        if (params.cycleId) searchParams.append('cycleId', params.cycleId.toString());
        if (params.searchKeyword) searchParams.append('searchKeyword', params.searchKeyword);
        if (params.specificItemId) searchParams.append('specificItemId', params.specificItemId.toString());
        searchParams.append('page', params.page?.toString() || '0');
        searchParams.append('size', params.size?.toString() || '20');
        return `/kpis/assignments/filtered?${searchParams.toString()}`;
      },
      providesTags: (result) => 
        result
          ? [{ type: 'Assignment', id: 'FILTERED' }, { type: 'FilterSummary', id: 'LIST' }]
          : [{ type: 'Assignment', id: 'FILTERED' }],
    }),
    
    getKpiFilterSummary: builder.query<FilterSummary, void>({
      query: () => '/kpis/assignments/filter-summary',
      providesTags: ['FilterSummary'],
    }),
    
    getKpiSpecificItemsByType: builder.query<SpecificItem[], string>({
      query: (type) => `/kpis/assignments/specific-items?type=${type}`,
      providesTags: (_result, _error, type) => [{ type: 'FilterSummary', id: type }],
    }),
    
    // ==================== ✅ ASSIGN PAGE EDIT ENDPOINTS ====================
    
    getKpiAssignmentForEdit: builder.query<AssignmentEditRequest, number>({
      query: (assignmentId) => `/kpis/assignments/${assignmentId}/edit`,
      providesTags: (_result, _error, assignmentId) => [{ type: 'Assignment', id: assignmentId }],
    }),
    
    editKpiAssignment: builder.mutation<AssignmentEditResponse, { assignmentId: number; data: AssignmentEditRequest }>({
      query: ({ assignmentId, data }) => ({
        url: `/kpis/assignments/${assignmentId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { assignmentId }) => [
        { type: 'Assignment', id: assignmentId },
        { type: 'Assignment', id: 'FILTERED' },
        { type: 'Assignment', id: 'LIST' },
        'FilterSummary',
      ],
    }),
    
    activateKpiAssignment: builder.mutation<void, number>({
      query: (assignmentId) => ({
        url: `/kpis/assignments/${assignmentId}/activate`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, assignmentId) => [
        { type: 'Assignment', id: assignmentId },
        { type: 'Assignment', id: 'FILTERED' },
        'FilterSummary',
      ],
    }),
    
    deactivateKpiAssignment: builder.mutation<void, { assignmentId: number; reason?: string }>({
      query: ({ assignmentId, reason }) => ({
        url: `/kpis/assignments/${assignmentId}/deactivate`,
        method: 'PATCH',
        body: { reason },
      }),
      invalidatesTags: (_result, _error, { assignmentId }) => [
        { type: 'Assignment', id: assignmentId },
        { type: 'Assignment', id: 'FILTERED' },
        'FilterSummary',
      ],
    }),
    
    // ==================== CYCLE OPTIONS (for Assign Page only) ====================
    getKpiCycleOptions: builder.query<CycleOption[], void>({
      query: () => '/kpis/cycles/options',
      providesTags: ['CycleOptions'],
    }),
    
    // ==================== DASHBOARD ====================
    getKpiDashboard: builder.query<KpiDashboardSummary, { employeeId: number; cycleId: number }>({
      query: ({ employeeId, cycleId }) => `/kpis/summary/employee/${employeeId}?cycleId=${cycleId}`,
      providesTags: [{ type: 'Dashboard' as const, id: 'SUMMARY' }],
    }),
    
    getKpiDepartmentComparison: builder.query<DepartmentKpiComparison[], number>({
      query: (cycleId) => `/kpis/comparison/department?cycleId=${cycleId}`,
      providesTags: [{ type: 'Report' as const, id: 'DEPARTMENT' }],
    }),
    
    getKpiSuggestedWeight: builder.query<string, string>({
      query: (priorityLevel) => `/kpis/suggested-weight?priorityLevel=${priorityLevel}`,
    }),
    
    // ==================== ACTUAL UPDATE ENDPOINTS ====================
    getKpiTeamMembers: builder.query<TeamMember[], void>({
      query: () => '/kpi-actual/team-members',
      providesTags: ['TeamMembers'],
    }),
    
    getKpiAppraisalCycles: builder.query<AppraisalCycle[], void>({
      query: () => '/kpi-actual/cycles',
      providesTags: ['Cycles'],
    }),
    
    // ✅ FIXED: getEmployeeKpis should return EmployeeKpi[] (already correct)
    getEmployeeKpis: builder.query<EmployeeKpi[], { employeeId: number; cycleId: number }>({
      query: ({ employeeId, cycleId }) => `/kpi-actual/employee/${employeeId}/kpis/grouped?cycleId=${cycleId}`,
      providesTags: (_result, _error, { employeeId, cycleId }) => [
        { type: 'EmployeeKpis', id: `${employeeId}-${cycleId}` },
      ],
    }),
    
    updateKpiActualValues: builder.mutation<KpiActualUpdateResponse, KpiActualUpdateRequest>({
      query: (data) => ({
        url: '/kpi-actual/update',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { employeeId, appraisalCycleId }) => [
        { type: 'EmployeeKpis', id: `${employeeId}-${appraisalCycleId}` },
        'TeamMembers',
      ],
    }),

    // ==================== LOCK/UNLOCK ENDPOINTS ====================
    getKpiLockStatus: builder.query<LockStatus, number>({
      query: (resultId) => `/kpi/lock/status/${resultId}`,
      providesTags: (_result, _error, resultId) => [
        { type: 'LockStatus' as const, id: resultId },
      ],
    }),

    manualKpiLock: builder.mutation<LockResponse, { resultId: number; reason: string; notes?: string }>({
      query: ({ resultId, reason, notes }) => ({
        url: `/kpi/lock/${resultId}/lock`,
        method: 'POST',
        body: { reason, notes } as LockRequest,
      }),
      invalidatesTags: (_result, _error, { resultId }) => [
        { type: 'LockStatus' as const, id: resultId },
      ],
    }),

    manualKpiUnlock: builder.mutation<LockResponse, { resultId: number; reason: string; notes?: string }>({
      query: ({ resultId, reason, notes }) => ({
        url: `/kpi/lock/${resultId}/unlock`,
        method: 'POST',
        body: { reason, notes } as LockRequest,
      }),
      invalidatesTags: (_result, _error, { resultId }) => [
        { type: 'LockStatus' as const, id: resultId },
        { type: 'EmployeeKpis' as const },
      ],
    }),

    bulkKpiUnlockByCycle: builder.mutation<BulkUnlockResponse, { cycleId: number; reason: string }>({
      query: ({ cycleId, reason }) => ({
        url: `/kpi/lock/cycle/${cycleId}/bulk-unlock`,
        method: 'POST',
        body: { reason } as LockRequest,
      }),
      invalidatesTags: ['LockStatus', 'EmployeeKpis'],
    }),

    getKpiCycleEditStatus: builder.query<CycleStatus, number>({
      query: (cycleId) => `/kpi/lock/cycle/${cycleId}/status`,
      providesTags: (_result, _error, cycleId) => [
        { type: 'CycleStatus' as const, id: cycleId },
      ],
    }),

    // getAllDepartmentsFilter: builder.query<Department[], void>({
    //   query: () => '/kpi-actual/filters/departments/all',
    //   providesTags: ['Departments'],
    // }),

    // // ✅ NEW: Get positions by department
    // getPositionsByDepartment: builder.query<Position[], { departmentId: number }>({
    //   query: ({ departmentId }) => `/kpi-actual/filters/positions/by-department/${departmentId}`,
    //   providesTags: (_result, _error, { departmentId }) => [{ type: 'Positions', id: departmentId }],
    // }),

    // // ✅ NEW: Get employees by position
    // getEmployeesByPosition: builder.query<EmployeeFilter[], { positionId: number }>({
    //   query: ({ positionId }) => `/kpi-actual/filters/employees/by-position/${positionId}`,
    //   providesTags: (_result, _error, { positionId }) => [{ type: 'Employees', id: positionId }],
    // }),

    // // ✅ NEW: Get department KPI (for department view)
    // getDepartmentKpi: builder.query<DepartmentKpiDTO, { departmentId: number; cycleId: number }>({
    //   query: ({ departmentId, cycleId }) => `/kpi-actual/department/${departmentId}/kpi?cycleId=${cycleId}`,
    //   providesTags: (_result, _error, { departmentId, cycleId }) => [
    //     { type: 'DepartmentKpi', id: `${departmentId}-${cycleId}` }
    //   ],
    // }),
  

  }),
});

export const {
  // Templates
  useGetPaginatedTemplatesQuery,
  useGetKpiTemplatesQuery,
  useGetKpiActiveTemplatesQuery,
  useGetKpiInactiveTemplatesQuery,
  useGetKpiTemplateByIdQuery,
  useCreateKpiTemplateMutation,
  useUpdateKpiTemplateMutation,
  useUpdateKpiCurrentVersionMutation,
  useCloneKpiTemplateMutation,
  useGetKpiVersionHistoryQuery,
  useDeleteKpiTemplateMutation,
  useActivateKpiTemplateMutation,
  useDeactivateKpiTemplateMutation,
  useRestoreKpiTemplateMutation,
  // Import/Export
  useImportKpiExcelMutation,
  // Categories
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  // Units
  useGetUnitsQuery,
  useCreateUnitMutation,
  useUpdateUnitMutation,
  useDeleteUnitMutation,
  // Assignments
  useAssignKpiTemplateMutation,
  useGetKpiAssignmentsByEmployeeQuery,
  useGetKpiAllAssignmentsQuery,
  useGetKpiAssignmentsByTypeQuery,
  useSearchKpiAssignmentsQuery,
  useUnassignKpiTemplateMutation,
  // ✅ Assign Page
  useGetFilteredKpiAssignmentsQuery,
  useGetKpiFilterSummaryQuery,
  useGetKpiSpecificItemsByTypeQuery,
  useGetKpiAssignmentForEditQuery,
  useEditKpiAssignmentMutation,
  useActivateKpiAssignmentMutation,
  useDeactivateKpiAssignmentMutation,
  // Cycle Options (for Assign Page only)
  useGetKpiCycleOptionsQuery,
  // Dashboard
  useGetKpiDashboardQuery,
  useGetKpiDepartmentComparisonQuery,
  useGetKpiSuggestedWeightQuery,
  // Actual Update
  useGetKpiTeamMembersQuery,
  useGetKpiAppraisalCyclesQuery,
  useGetEmployeeKpisQuery,
  useUpdateKpiActualValuesMutation,
  // Lock/Unlock
  useGetKpiLockStatusQuery,
  useManualKpiLockMutation,
  useManualKpiUnlockMutation,
  useBulkKpiUnlockByCycleMutation,
  useGetKpiCycleEditStatusQuery,
  // useGetAllDepartmentsFilterQuery,
  // useGetPositionsByDepartmentQuery,
  // useGetEmployeesByPositionQuery,
  // useGetDepartmentKpiQuery,
} = kpiApi;