// frontend/src/services/kpiReportApi.ts

import { api } from './api';
import type {
    KPIReportFilterRequest,
    KPIReportResponseDTO,
    KPIAggregatedDataDTO,
    CycleOptionDTO,
    PositionOptionDTO,
    DepartmentOptionDTO,
    EmployeeOptionDTO,
    EmployeeInfoDTO,
} from '../types/kpiReportTypes';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const kpiReportApi = api.injectEndpoints({
    endpoints: (builder) => ({

        // ==================== MAIN REPORT ====================

        /**
         * Get KPI Report with filters
         */
        getKpiReport: builder.query<KPIReportResponseDTO, KPIReportFilterRequest>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/kpi/report`,
                method: 'POST',
                body: filter,
            }),
            providesTags: ['KPIReport'],
        }),

        // ==================== AGGREGATED REPORTS ====================

        /**
         * Get aggregated KPI data by position
         */
        getAggregatedByPosition: builder.query<KPIAggregatedDataDTO[], number>({
            query: (cycleId) => `${API_BASE_URL}/reports/kpi/aggregated/position/${cycleId}`,
            providesTags: ['KPIReport'],
        }),

        /**
         * Get aggregated KPI data by department
         */
        getAggregatedByDepartment: builder.query<KPIAggregatedDataDTO[], number>({
            query: (cycleId) => `${API_BASE_URL}/reports/kpi/aggregated/department/${cycleId}`,
            providesTags: ['KPIReport'],
        }),

        /**
         * Get aggregated KPI data by level
         */
        getAggregatedByLevel: builder.query<KPIAggregatedDataDTO[], number>({
            query: (cycleId) => `${API_BASE_URL}/reports/kpi/aggregated/level/${cycleId}`,
            providesTags: ['KPIReport'],
        }),

        // ==================== SUMMARY STATS ====================

        /**
         * Get summary statistics for a cycle
         */
        getKpiReportSummary: builder.query<{
            totalEmployees: number;
            totalEmployeesWithKpi: number;
            overallAverageScore: number;
            ratingDistribution: Record<string, number>;
            ratingPercentage: Record<string, number>;
        }, number>({
            query: (cycleId) => `${API_BASE_URL}/reports/kpi/summary/${cycleId}`,
            providesTags: ['KPIReport'],
        }),

        // ==================== EXPORT ====================

        /**
         * Export KPI Report to Excel
         */
        exportKpiReportToExcel: builder.mutation<Blob, KPIReportFilterRequest>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/kpi/export/excel`,
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        // ==================== ✅ NEW: CASCADING FILTER DROPDOWNS ====================

        /**
         * Get available cycles for filter dropdown
         */
        getAvailableCycles: builder.query<CycleOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/cycles`,
            providesTags: ['Cycles'],
            transformResponse: (response: any) => {
                console.log('Cycles raw response:', response);
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
        }),

        /**
         * Get departments for KPI report (with "All Departments" option)
         * Only departments that have employees with KPI data in the selected cycle
         */
        getDepartmentsForKpiReport: builder.query<DepartmentOptionDTO[], number | null>({
            query: (cycleId) => {
                const url = cycleId 
                    ? `${API_BASE_URL}/reports/kpi/departments/for-report?cycleId=${cycleId}`
                    : `${API_BASE_URL}/reports/kpi/departments/for-report`;
                return url;
            },
            providesTags: ['Departments'],
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
        }),

        /**
         * Get positions by department (cascading filter)
         * - If departmentId is NULL: returns positions from ALL departments
         * - If departmentId is specified: returns positions only from that department
         */
        getPositionsByDepartmentForKpi: builder.query<PositionOptionDTO[], { departmentId: number | null; cycleId: number | null }>({
            query: ({ departmentId, cycleId }) => {
                let url = `${API_BASE_URL}/reports/kpi/positions/by-department`;
                const params = new URLSearchParams();
                if (departmentId) params.append('departmentId', departmentId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                if (params.toString()) url += `?${params.toString()}`;
                return url;
            },
            providesTags: ['Positions'],
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
        }),

        /**
         * Get employees by department and position (cascading filter)
         * Rules:
         * 1. If NO department AND NO position: returns all employees
         * 2. If department ONLY: returns employees in that department
         * 3. If position ONLY: returns employees with that position (from ALL departments!)
         * 4. If BOTH department AND position: returns employees in that department with that position
         */
        getEmployeesByFiltersForKpi: builder.query<EmployeeInfoDTO[], { departmentId: number | null; positionId: number | null; cycleId: number | null }>({
            query: ({ departmentId, positionId, cycleId }) => {
                let url = `${API_BASE_URL}/reports/kpi/employees/by-filters`;
                const params = new URLSearchParams();
                if (departmentId) params.append('departmentId', departmentId.toString());
                if (positionId) params.append('positionId', positionId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                if (params.toString()) url += `?${params.toString()}`;
                return url;
            },
            providesTags: ['Employees'],
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
        }),

        // ==================== ⚠️ DEPRECATED FILTER DROPDOWNS (keep for compatibility) ====================

        /**
         * @deprecated Use getDepartmentsForKpiReport instead (cascading)
         */
        getAvailableDepartments: builder.query<DepartmentOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/departments`,
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
            providesTags: ['KPIReport'],
        }),

        /**
         * @deprecated Use getPositionsByDepartmentForKpi instead (cascading)
         */
        getAvailablePositions: builder.query<PositionOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/positions`,
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
            providesTags: ['KPIReport'],
        }),

        /**
         * @deprecated Level filter is removed from UI
         */
        getAvailableLevels: builder.query<string[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/levels`,
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    if (response.length > 0 && typeof response[0] === 'string') {
                        return response;
                    }
                    if (response.length > 0 && response[0]?.levelCode) {
                        return response.map((item: any) => item.levelCode);
                    }
                }
                return ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09'];
            },
            providesTags: ['KPIReport'],
        }),

        /**
         * Get team members for manager (data scope)
         */
        getTeamMembers: builder.query<EmployeeOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/team-members`,
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
            providesTags: ['KPIReport'],
        }),

        /**
         * Get all employees (for HR)
         */
        getAllEmployees: builder.query<EmployeeOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/kpi/employees/all`,
            transformResponse: (response: any) => {
                if (Array.isArray(response)) {
                    return response;
                }
                return [];
            },
            providesTags: ['KPIReport'],
        }),
    }),
    overrideExisting: false,
});

export const {
    // Main report
    useGetKpiReportQuery,
    useLazyGetKpiReportQuery,
    
    // Aggregated reports
    useGetAggregatedByPositionQuery,
    useGetAggregatedByDepartmentQuery,
    useGetAggregatedByLevelQuery,
    
    // Summary
    useGetKpiReportSummaryQuery,
    
    // Export
    useExportKpiReportToExcelMutation,
    
    // ✅ NEW CASCADING FILTERS
    useGetAvailableCyclesQuery,
    useGetDepartmentsForKpiReportQuery,
    useGetPositionsByDepartmentForKpiQuery,
    useGetEmployeesByFiltersForKpiQuery,
    
    // ⚠️ DEPRECATED (keep for compatibility but not recommended)
    useGetAvailableLevelsQuery,
    useGetAvailablePositionsQuery,
    useGetAvailableDepartmentsQuery,
    useGetTeamMembersQuery,
    useGetAllEmployeesQuery,
} = kpiReportApi;