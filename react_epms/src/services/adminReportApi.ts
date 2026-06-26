import { api } from './api';
import type {
    AdminReportFilterRequestDTO,
    AdminReportTableResponseDTO,
    DepartmentOptionDTO,
    PositionOptionDTO,
    EmployeeOptionDTO,
    CycleOptionDTO,
    EmployeeReportPreviewDTO,
} from '../types/adminReportTypes';

// ✅ Add base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const adminReportApiWithTags = api.enhanceEndpoints({
    addTagTypes: [
        'AdminReport',
        'Departments',
        'Positions',
        'Employees',
        'Cycles',
    ],
});

export const adminReportApi = adminReportApiWithTags.injectEndpoints({
    endpoints: (builder) => ({

        // ==================== GET DROPDOWN DATA ====================

        /**
         * Get all departments
         * (ADMIN or Reporting:CREATE_ALL only)
         */
        getSafeDepartments: builder.query<DepartmentOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/departments`,
            providesTags: ['Departments'],
            transformResponse: (response: any) => {
                if (!response) return [];
                if (Array.isArray(response)) return response;
                if (typeof response === 'object') {
                    if (response.allDepartments && Array.isArray(response.allDepartments)) {
                        return response.allDepartments;
                    }
                    if (response.departments && Array.isArray(response.departments)) {
                        return response.departments;
                    }
                }
                console.warn('Unexpected departments response format:', response);
                return [];
            },
        }),

        /**
         * Get all positions (for dropdown - no filter)
         */
        getSafeAllPositions: builder.query<PositionOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/positions`,
            providesTags: ['Positions'],
            transformResponse: (response: any) => {
                const dataArray = response?.positions ?? response;
                if (!Array.isArray(dataArray)) {
                    console.warn('getAllPositions: Response is not an array', response);
                    return [];
                }
                return dataArray.map((pos: any) => ({
                    id: pos.id,
                    name: pos.name ?? 'N/A',
                }));
            },
        }),

        /**
         * Get positions by department (for cascading filter)
         * (ADMIN or Reporting:CREATE_ALL only)
         */
        getSafePositionsByDepartment: builder.query<PositionOptionDTO[], number>({
            query: (departmentId) => `${API_BASE_URL}/reports/positions/by-department/${departmentId}`,
            providesTags: ['Positions'],
            transformResponse: (response: any) => {
                const dataArray = response?.positions ?? response;
                if (!Array.isArray(dataArray)) {
                    console.warn('getPositionsByDepartment: Response is not an array', response);
                    return [];
                }
                return dataArray.map((pos: any) => ({
                    id: pos.id,
                    name: pos.name ?? 'N/A',
                }));
            },
        }),

        /**
         * Get all employees
         * (ADMIN or Reporting:CREATE_ALL only)
         */
        getAllEmployees: builder.query<EmployeeOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/employees/all`,
            providesTags: ['Employees'],
            transformResponse: (response: any) => {
                if (!Array.isArray(response)) {
                    console.warn('getAllEmployees: Response is not an array', response);
                    return [];
                }
                return response.map((emp: any) => ({
                    id: emp.employeeId ?? emp.id,
                    employeeId: emp.employeeId ?? emp.id,
                    employeeName: emp.employeeName ?? emp.staffName ?? emp.name ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: emp.position ?? 'N/A',
                    department: emp.department ?? 'N/A',
                }));
            },
        }),

        /**
         * Get employees by department (for cascading filter)
         * (ADMIN or Reporting:CREATE_ALL only)
         */
        getEmployeesByDepartment: builder.query<EmployeeOptionDTO[], number>({
            query: (departmentId) => `${API_BASE_URL}/reports/employees/by-department/${departmentId}`,
            providesTags: ['Employees'],
            transformResponse: (response: any) => {
                if (!Array.isArray(response)) {
                    console.warn('getEmployeesByDepartment: Response is not an array', response);
                    return [];
                }
                return response.map((emp: any) => ({
                    id: emp.employeeId ?? emp.id,
                    employeeId: emp.employeeId ?? emp.id,
                    employeeName: emp.employeeName ?? emp.staffName ?? emp.name ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: emp.position ?? 'N/A',
                    department: emp.department ?? 'N/A',
                }));
            },
        }),
         
        /**
         * Get employees by position (for cascading filter)
         * (ADMIN or Reporting:CREATE_ALL only)
         */
        getEmployeesByPosition: builder.query<EmployeeOptionDTO[], number>({
            query: (positionId) => `${API_BASE_URL}/reports/employees/by-position/${positionId}`,
            providesTags: ['Employees'],
            transformResponse: (response: any) => {
                if (!Array.isArray(response)) {
                    console.warn('getEmployeesByPosition: Response is not an array', response);
                    return [];
                }
                return response.map((emp: any) => ({
                    id: emp.employeeId ?? emp.id,
                    employeeId: emp.employeeId ?? emp.id,
                    employeeName: emp.employeeName ?? emp.staffName ?? emp.name ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: emp.position ?? 'N/A',
                    department: emp.department ?? 'N/A',
                }));
            },
        }),

        /**
         * Get employees for current user based on their permission
         * Uses the logged-in user from security context (no parameter needed)
         */
        getEmployeesForCurrentUser: builder.query<EmployeeOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/employees`,
            providesTags: ['Employees'],
            transformResponse: (response: any) => {
                if (!Array.isArray(response)) {
                    console.warn('getEmployeesForCurrentUser: Response is not an array', response);
                    return [];
                }
                return response.map((emp: any) => ({
                    id: emp.employeeId ?? emp.id,
                    employeeId: emp.employeeId ?? emp.id,
                    employeeName: emp.employeeName ?? emp.staffName ?? emp.name ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: emp.position ?? 'N/A',
                    department: emp.department ?? 'N/A',
                }));
            },
        }),

        /**
         * Get manager team report
         */
        getManagerTeamMembers: builder.query<AdminReportTableResponseDTO, {
            managerId: number;
            cycleId: number;
            page?: number;
            size?: number;
        }>({
            query: ({ managerId, cycleId, page = 0, size = 10 }) => ({
                url: `${API_BASE_URL}/reports/manager-team/${managerId}/${cycleId}?page=${page}&size=${size}`,
                method: 'GET',
            }),
            providesTags: ['Employees'],
            transformResponse: (response: AdminReportTableResponseDTO) => {
                if (!response) {
                    return {
                        rows: [],
                        totalRecords: 0,
                        totalPages: 0,
                        currentPage: 0,
                        pageSize: 10,
                    };
                }
                return response;
            },
        }),

        /**
         * Get available cycles
         */
        getAvailableCycles: builder.query<CycleOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/cycles`,
            providesTags: ['Cycles'],
            transformResponse: (response: any) => {
                if (!Array.isArray(response)) {
                    console.warn('getAvailableCycles: Response is not an array', response);
                    return [];
                }
                return response.map((cycle: any) => ({
                    id: cycle.id,
                    name: cycle.name,
                    status: cycle.status,
                    startDate: cycle.startDate,
                    endDate: cycle.endDate,
                }));
            },
        }),

        // ==================== ADMIN REPORT TABLE ====================

        /**
         * Get report table with pagination
         */
        getReportTable: builder.query<AdminReportTableResponseDTO, {
            filter: AdminReportFilterRequestDTO;
            page: number;
            size: number;
        }>({
            query: ({ filter, page, size }) => ({
                url: `${API_BASE_URL}/reports/admin-table?page=${page}&size=${size}`,
                method: 'POST',
                body: filter,
            }),
            providesTags: ['AdminReport'],
            transformResponse: (response: AdminReportTableResponseDTO) => {
                if (!response) {
                    return {
                        rows: [],
                        totalRecords: 0,
                        totalPages: 0,
                        currentPage: 0,
                        pageSize: 10,
                    };
                }
                return response;
            },
        }),

        // ==================== EXPORT ====================

        /**
         * Export report to Excel
         */
        exportReportToExcel: builder.mutation<Blob, AdminReportFilterRequestDTO>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/admin-table/excel`,
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        /**
         * Export report to PDF
         */
        exportReportToPdf: builder.mutation<Blob, AdminReportFilterRequestDTO>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/admin-table/pdf`,
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        // ==================== EMPLOYEE PREVIEW ====================

        /**
         * Get employee preview
         */
        getEmployeePreview: builder.query<EmployeeReportPreviewDTO, {
            employeeId: number;
            cycleId?: number;
            startDate?: string;
            endDate?: string;
        }>({
            query: ({ employeeId, cycleId, startDate, endDate }) => {
                let url = `${API_BASE_URL}/reports/employee-preview/${employeeId}`;
                const params = new URLSearchParams();
                if (cycleId) params.append('cycleId', cycleId.toString());
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
                if (params.toString()) url += `?${params.toString()}`;
                return url;
            },
            providesTags: ['AdminReport'],
            transformResponse: (response: EmployeeReportPreviewDTO) => {
                if (!response) {
                    throw new Error('No data received from preview endpoint');
                }
                return response;
            },
        }),
    }),
});

export const {
    useGetSafeDepartmentsQuery,
    useGetSafeAllPositionsQuery,
    useGetSafePositionsByDepartmentQuery,
    useGetAllEmployeesQuery,
    useGetEmployeesByDepartmentQuery,
    useGetEmployeesByPositionQuery,
    useGetEmployeesForCurrentUserQuery,
    useGetManagerTeamMembersQuery,
    useGetAvailableCyclesQuery,
    useGetReportTableQuery,
    useExportReportToExcelMutation,
    useExportReportToPdfMutation,
    useGetEmployeePreviewQuery,
} = adminReportApi;