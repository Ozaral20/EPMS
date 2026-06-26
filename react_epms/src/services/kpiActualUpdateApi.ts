
import { api } from './api';
import type {
  TeamMember,
  AppraisalCycle,
  EmployeeKpiTemplateGroup,
  EmployeeKpi,
  ActiveTemplate,
  KpiActualUpdateRequest,
  KpiActualUpdateResponse,
  Department,
  Position,
  EmployeeFilter,
  PositionTemplateGroupDTO,
} from '../types/kpiActualUpdateTypes';

const kpiActualUpdateApiWithTags = api.enhanceEndpoints({
  addTagTypes: ['Departments', 'EmployeesFilter', 'Positions', 'Cycles', 'TeamMembers', 'EmployeeKpis'],
});

export interface DepartmentKpiUpdateRequest {
  departmentId: number;
  appraisalCycleId: number;
  templateId: number;
  kpiActualDetails: Array<{
    customDetailId?: number;
    actualValue: number;
  }>;
  notes?: string;
}

export const kpiActualUpdateApi = kpiActualUpdateApiWithTags.injectEndpoints({
  endpoints: (builder) => ({
    // ==================== BASIC ====================
    getTeamMembers: builder.query<TeamMember[], void>({
      query: () => '/kpi-actual/team-members',
      providesTags: ['TeamMembers'],
    }),

    getAppraisalCycles: builder.query<AppraisalCycle[], void>({
      query: () => '/kpi-actual/cycles',
      providesTags: ['Cycles'],
    }),

    // ==================== FILTER ENDPOINTS ====================
    getDepartments: builder.query<Department[], void>({
      query: () => '/kpi-actual/filters/departments',
      providesTags: ['Departments'],
    }),

    getPositions: builder.query<Position[], { departmentId?: number }>({
      query: ({ departmentId }) => ({
        url: '/kpi-actual/filters/positions',
        params: departmentId ? { departmentId } : undefined,
      }),
      providesTags: ['Positions'],
    }),

    getEmployeesForFilter: builder.query<EmployeeFilter[], { positionId?: number }>({
      query: ({ positionId }) => ({
        url: '/kpi-actual/filters/employees',
        params: positionId ? { positionId } : undefined,
      }),
      providesTags: ['EmployeesFilter'],
    }),

    getAllPositions: builder.query<Position[], void>({
      query: () => '/kpi-actual/filters/positions/all',
      providesTags: ['Positions'],
    }),

    getAllEmployees: builder.query<EmployeeFilter[], void>({
      query: () => '/kpi-actual/filters/employees/all',
      providesTags: ['EmployeesFilter'],
    }),

    // ==================== TEMPLATE GROUP ENDPOINTS ====================
    getEmployeeKpisGrouped: builder.query<EmployeeKpiTemplateGroup[], { employeeId: number; cycleId: number }>({
      query: ({ employeeId, cycleId }) => ({
        url: `/kpi-actual/employee/${employeeId}/kpis/grouped`,
        params: { cycleId },
      }),
      providesTags: (_result, _error, { employeeId, cycleId }) => [
        { type: 'EmployeeKpis', id: `${employeeId}-${cycleId}` },
      ],
    }),

    // ==================== DEPARTMENT ENDPOINT ====================
    getTemplatesByDepartment: builder.query<EmployeeKpiTemplateGroup[], { departmentId: number; cycleId: number }>({
      query: ({ departmentId, cycleId }) => ({
        url: `/kpi-actual/department/${departmentId}/templates`,
        params: { cycleId },
      }),
      transformResponse: (response: any[]): EmployeeKpiTemplateGroup[] => {
        console.log('Raw department response:', JSON.stringify(response, null, 2));
        
        if (!response || !Array.isArray(response)) {
          return [];
        }
        
        return response.map((template): EmployeeKpiTemplateGroup => {
          const kpis = template.kpis || [];
          
          const totalScore = kpis.reduce((sum: number, kpi: any) => {
            const score = kpi.targetValue > 0 
              ? Math.min(100, (kpi.actualValue / kpi.targetValue) * 100)
              : 0;
            return sum + (score * kpi.weightPercent) / 100;
          }, 0);
          
          const hasActualValues = kpis.some((k: any) => (k.actualValue || 0) > 0);
          const totalWeight = kpis.reduce((sum: number, k: any) => sum + (k.weightPercent || 0), 0);
          
          return {
            templateId: template.templateId,
            resultId: template.resultId || 0,
            templateName: template.templateName,
            templateVersion: template.templateVersion,
            templateStatus: 'ACTIVE',
            effectiveStartDate: template.effectiveStartDate || null,
            effectiveEndDate: template.effectiveEndDate || null,
            hasActualValues: hasActualValues,
            isEditable: template.isEditable === true,
            isLatestVersion: true,
            totalScore: totalScore,
            ratingValue: totalScore >= 86 ? 5 : totalScore >= 71 ? 4 : totalScore >= 60 ? 3 : totalScore >= 40 ? 2 : 1,
            ratingLabel: totalScore >= 86 ? 'Outstanding' : totalScore >= 71 ? 'Good' : totalScore >= 60 ? 'Meet Requirement' : totalScore >= 40 ? 'Needs Improvement' : 'Unsatisfactory',
            lastUpdatedDate: null,
            lastUpdatedBy: null,
            totalKpiCount: kpis.length,
            totalWeight: totalWeight,
            kpis: kpis.map((kpi: any) => ({
              detailId: kpi.detailId,
              kpiName: kpi.kpiName,
              categoryName: kpi.categoryName || '',
              targetValue: kpi.targetValue,
              unitName: kpi.unitName || '',
              actualValue: kpi.actualValue || 0,
              weightPercent: kpi.weightPercent,
              scorePercent: kpi.scorePercent || 0,
              weightedScore: kpi.weightedScore || 0,
              templateId: template.templateId,
              templateVersion: template.templateVersion,
              isEditable: true,
              hasActualValue: (kpi.actualValue || 0) > 0,
            })),
            isLocked: false,
            lockReason: null,
            lockedAt: null,
            lockedBy: null,
            canEdit: true,
            canUnlock: false,
          };
        });
      },
      providesTags: (_result, _error, { departmentId, cycleId }) => [
        { type: 'EmployeeKpis', id: `dept-${departmentId}-${cycleId}` },
      ],
    }),

    // ==================== POSITION ENDPOINT ====================
    getTemplatesByPosition: builder.query<PositionTemplateGroupDTO[], { positionId: number; cycleId: number }>({
      query: ({ positionId, cycleId }) => ({
        url: `/kpi-actual/position/${positionId}/templates`,
        params: { cycleId },
      }),
      transformResponse: (response: any[]): PositionTemplateGroupDTO[] => {
        console.log('Raw position response:', JSON.stringify(response, null, 2));
        
        if (!response || !Array.isArray(response)) {
          return [];
        }
        
        return response.map((group): PositionTemplateGroupDTO => ({
          templateId: group.templateId,
          templateName: group.templateName,
          templateVersion: group.templateVersion,
          effectiveStartDate: group.effectiveStartDate || null,
          effectiveEndDate: group.effectiveEndDate || null,
          isEditable: group.isEditable || false,
          templateStatus: group.templateStatus,
          isLatestVersion: group.isLatestVersion,
          totalKpiCount: group.totalKpiCount,
          totalWeight: group.totalWeight,
          employees: (group.employees || []).map((emp: any) => ({
            employeeId: emp.employeeId,
            employeeName: emp.employeeName,
            positionName: emp.positionName,
            hasActualValues: emp.hasActualValues || false,
            employeeDepartment: emp.employeeDepartment,
            employeeEmail: emp.employeeEmail,
            measurementNumber: emp.measurementNumber,
            isLocked: emp.isLocked,
            assignmentType: emp.assignmentType,
            totalScore: emp.totalScore,
            ratingLabel: emp.ratingLabel,
            kpis: (emp.kpis || []).map((kpi: any) => ({
              detailId: kpi.detailId,
              kpiName: kpi.kpiName,
              categoryName: kpi.categoryName,
              targetValue: kpi.targetValue,
              unitName: kpi.unitName,
              actualValue: kpi.actualValue || 0,
              weightPercent: kpi.weightPercent,
              scorePercent: kpi.scorePercent || 0,
              weightedScore: kpi.weightedScore || 0,
              templateId: kpi.templateId,
              templateVersion: kpi.templateVersion,
              isEditable: false,
              hasActualValue: (kpi.actualValue || 0) > 0,
              employeeId: emp.employeeId,
              employeeName: emp.employeeName,
              employeePosition: emp.positionName,
              employeeDepartment: emp.employeeDepartment,
              employeeEmail: emp.employeeEmail,
              measurementNumber: emp.measurementNumber,
            })),
          })),
        }));
      },
      providesTags: (_result, _error, { positionId, cycleId }) => [
        { type: 'EmployeeKpis', id: `pos-${positionId}-${cycleId}` },
      ],
    }),

    // ==================== ACTIVE TEMPLATES ====================
    getActiveTemplates: builder.query<ActiveTemplate[], { employeeId: number; cycleId: number }>({
      query: ({ employeeId, cycleId }) => ({
        url: `/kpi-actual/employee/${employeeId}/active-templates`,
        params: { cycleId },
      }),
    }),

    // ==================== UPDATE ENDPOINTS ====================
    updateActualValues: builder.mutation<KpiActualUpdateResponse, KpiActualUpdateRequest>({
      query: (data) => {
        console.log('=== UPDATE API CALL ===');
        console.log('Request Body:', JSON.stringify(data, null, 2));
        return {
          url: '/kpi-actual/update',
          method: 'PUT',
          body: data,
        };
      },
      transformResponse: (response: any) => {
        console.log('Update response:', response);
        return response;
      },
      invalidatesTags: (_result, _error, { employeeId, appraisalCycleId }) => [
        { type: 'EmployeeKpis', id: `${employeeId}-${appraisalCycleId}` },
        { type: 'EmployeeKpis', id: `dept-*-${appraisalCycleId}` },
        { type: 'EmployeeKpis', id: `pos-*-${appraisalCycleId}` },
        'TeamMembers',
      ],
    }),

    // updateDepartmentActualValues: builder.mutation<KpiActualUpdateResponse, DepartmentKpiUpdateRequest>({
    //   query: (data) => {
    //     console.log('=== DEPARTMENT UPDATE API CALL ===');
    //     console.log('Request Body:', JSON.stringify(data, null, 2));
    //     return {
    //       url: '/kpi-actual/department/update',
    //       method: 'PUT',
    //       body: data,
    //     };
    //   },
    //   transformResponse: (response: any) => {
    //     console.log('Department update response:', response);
    //     return response;
    //   },
    //   invalidatesTags: (_result, _error, { departmentId, appraisalCycleId }) => [
    //     { type: 'EmployeeKpis', id: `dept-${departmentId}-${appraisalCycleId}` },
    //   ],
    // }),
    updateDepartmentActualValues: builder.mutation<KpiActualUpdateResponse, { 
  departmentId: number; 
  appraisalCycleId: number; 
  templateId: number; 
  kpiActualDetails: Array<{ customDetailId: number; actualValue: number }>;
  notes?: string;
}>({
  query: (data) => {
    const payload = {
      departmentId: data.departmentId,
      appraisalCycleId: data.appraisalCycleId,
      templateId: data.templateId,
      kpiActualDetails: data.kpiActualDetails.map(d => ({
        customDetailId: d.customDetailId,
        actualValue: d.actualValue
      })),
      notes: data.notes
    };
    console.log('=== DEPARTMENT UPDATE API CALL ===');
    console.log('Request Body:', JSON.stringify(payload, null, 2));
    return {
      url: '/kpi-actual/department/update',
      method: 'PUT',
      body: payload,
    };
  },
  transformResponse: (response: any) => {
    console.log('Department update response:', response);
    return response;
  },
  invalidatesTags: (_result, _error, { departmentId, appraisalCycleId }) => [
    { type: 'EmployeeKpis', id: `dept-${departmentId}-${appraisalCycleId}` },
  ],
}),

    bulkUpdateActualValues: builder.mutation<KpiActualUpdateResponse[], KpiActualUpdateRequest[]>({
      query: (data) => ({
        url: '/kpi-actual/bulk-update',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['EmployeeKpis', 'TeamMembers'],
    }),
  }),
});

// Export all hooks
export const {
  useGetTeamMembersQuery,
  useGetAppraisalCyclesQuery,
  useGetDepartmentsQuery,
  useGetPositionsQuery,
  useGetEmployeesForFilterQuery,
  useGetAllPositionsQuery,
  useGetAllEmployeesQuery,
  useGetEmployeeKpisGroupedQuery,
  useGetTemplatesByDepartmentQuery,
  useGetTemplatesByPositionQuery,
  useGetActiveTemplatesQuery,
  useUpdateActualValuesMutation,
  useUpdateDepartmentActualValuesMutation,
  useBulkUpdateActualValuesMutation,
} = kpiActualUpdateApi;