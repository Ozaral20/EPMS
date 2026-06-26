import { api } from './api';
import type {
    ReportFilterRequest,
    EmployeePerformanceReportDTO,
    EmployeeReportPreviewDTO,
    CycleOptionDTO,
    EmployeeOptionDTO,
    
} from '../types/reportTypes';

const reportApiWithTags = api.enhanceEndpoints({
    addTagTypes: ['Report', 'CycleOptions', 'Employees'],
});

export const reportApi = reportApiWithTags.injectEndpoints({
    endpoints: (builder) => ({
        // ==================== GET DROPDOWN DATA ====================
        
        /**
         * Get employees for current manager (dropdown)
         */
        getEmployeesForManager: builder.query<EmployeeOptionDTO[], number>({
            query: (managerId) => `/reports/employees?managerId=${managerId}`,
            providesTags: ['Employees'],
            transformResponse: (response: any[]) => {
                if (!Array.isArray(response)) return [];
                return response.map(emp => ({
                    id: emp.employeeId ?? emp.id,
                    employeeId: emp.employeeId ?? emp.id,
                    employeeName: emp.employeeName ?? emp.staffName ?? emp.name ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: typeof emp.position === 'string' ? emp.position : (emp.position?.name ?? 'N/A'),
                    department: typeof emp.department === 'string' ? emp.department : (emp.department?.name ?? 'N/A'),
                }));
            },
            transformErrorResponse: (error: any) => {
                console.warn('Error fetching employees for manager:', error);
                return [];
            },
        }),
        
        /**
         * Get all employees (ADMIN only)
         */
        getAllEmployees: builder.query<EmployeeOptionDTO[], void>({
            query: () => '/reports/employees/all',
            providesTags: ['Employees'],
            transformResponse: (response: any[]) => {
                if (!Array.isArray(response)) return [];
                return response.map(emp => ({
                    id: emp.employeeId,
                    employeeId: emp.employeeId,
                    employeeName: emp.employeeName ?? emp.staffName ?? 'N/A',
                    staffNo: emp.staffNo ?? 'N/A',
                    position: emp.position ?? 'N/A',
                    department: emp.department ?? 'N/A',
                }));
            },
            transformErrorResponse: (error: any) => {
                console.warn('Error fetching all employees:', error);
                return [];
            },
        }),
        
        /**
         * Get available cycles (dropdown)
         */
        getAvailableCycles: builder.query<CycleOptionDTO[], void>({
            query: () => '/reports/cycles',
            providesTags: ['CycleOptions'],
            transformResponse: (response: any[]) => {
                if (!Array.isArray(response)) return [];
                return response.map(cycle => ({
                    id: cycle.id,
                    name: cycle.name,
                    status: cycle.status,
                    startDate: cycle.startDate,
                    endDate: cycle.endDate,
                }));
            },
        }),
        
        /**
         * Get available years (dropdown)
         */
        getAvailableYears: builder.query<number[], void>({
            query: () => '/reports/years',
            providesTags: ['CycleOptions'],
            transformResponse: (response: number[]) => {
                if (!Array.isArray(response)) return [];
                return response;
            },
        }),
        
        /**
         * Get period types (dropdown)
         */
        getPeriodTypes: builder.query<string[], void>({
            query: () => '/reports/period-types',
            transformResponse: (response: string[]) => {
                if (!Array.isArray(response)) return ['ANNUAL', 'SEMI_ANNUAL'];
                return response;
            },
        }),
        
        // ==================== PREVIEW REPORT ====================
        
        /**
         * Preview report (returns JSON data)
         */
        previewReport: builder.mutation<EmployeePerformanceReportDTO, ReportFilterRequest>({
            query: (filter) => ({
                url: '/reports/performance-summary/preview',
                method: 'POST',
                body: filter,
            }),
            invalidatesTags: ['Report'],
            transformErrorResponse: (error: any) => {
                console.error('Preview report error:', error);
                return error;
            },
        }),
        
        /**
         * Preview report by cycle ID (GET version)
         */
        previewReportByCycle: builder.query<EmployeePerformanceReportDTO, { employeeId: number; cycleId: number }>({
            query: ({ employeeId, cycleId }) => 
                `/reports/performance-summary/preview/${employeeId}/${cycleId}`,
            providesTags: ['Report'],
            transformErrorResponse: (error: any) => {
                console.error('Preview report by cycle error:', error);
                return error;
            },
        }),
        
        /**
         * Get employee preview for View button (from Admin Report)
         */
        getEmployeePreview: builder.query<EmployeeReportPreviewDTO, { employeeId: number; cycleId?: number; startDate?: string; endDate?: string }>({
            query: ({ employeeId, cycleId, startDate, endDate }) => {
                let url = `/reports/employee-preview/${employeeId}`;
                const params = new URLSearchParams();
                if (cycleId) params.append('cycleId', cycleId.toString());
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
                if (params.toString()) url += `?${params.toString()}`;
                return url;
            },
            providesTags: ['Report'],
            transformErrorResponse: (error: any) => {
                console.error('Get employee preview error:', error);
                return error;
            },
        }),
        
        // ==================== EXPORT TO EXCEL ====================
        
        /**
         * Export report to Excel (POST)
         */
        exportToExcel: builder.mutation<Blob, ReportFilterRequest>({
            query: (filter) => ({
                url: '/reports/performance-summary/excel',
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export to Excel error:', error);
                return error;
            },
        }),
        
        /**
         * Export report to Excel by cycle ID (GET)
         */
        exportToExcelByCycle: builder.query<Blob, { employeeId: number; cycleId: number }>({
            query: ({ employeeId, cycleId }) => ({
                url: `/reports/performance-summary/excel/${employeeId}/${cycleId}`,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export to Excel by cycle error:', error);
                return error;
            },
        }),
        
        // ==================== EXPORT TO PDF ====================
        
        /**
         * Export report to PDF (POST)
         */
        exportToPdf: builder.mutation<Blob, ReportFilterRequest>({
            query: (filter) => ({
                url: '/reports/performance-summary/pdf',
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export to PDF error:', error);
                return error;
            },
        }),
        
        /**
         * Export report to PDF by cycle ID (GET)
         */
        exportToPdfByCycle: builder.query<Blob, { employeeId: number; cycleId: number }>({
            query: ({ employeeId, cycleId }) => ({
                url: `/reports/performance-summary/pdf/${employeeId}/${cycleId}`,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export to PDF by cycle error:', error);
                return error;
            },
        }),
        
        // ==================== BULK EXPORTS (TEAM) ====================
        
        /**
         * Export entire team to Excel (Bulk)
         */
        exportTeamToExcel: builder.query<Blob, { managerId: number; cycleId: number }>({
            query: ({ managerId, cycleId }) => ({
                url: `/reports/team-excel/${managerId}/${cycleId}`,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export team to Excel error:', error);
                return error;
            },
        }),
        
        /**
         * Export entire team to PDF (Bulk)
         */
        exportTeamToPdf: builder.query<Blob, { managerId: number; cycleId: number }>({
            query: ({ managerId, cycleId }) => ({
                url: `/reports/team-pdf/${managerId}/${cycleId}`,
                responseHandler: (response: Response) => response.blob(),
            }),
            transformErrorResponse: (error: any) => {
                console.error('Export team to PDF error:', error);
                return error;
            },
        }),
        
        // ==================== FRONTEND JSON DATA APIs (FOR TSX) ====================
        
        /**
         * Get performance report as JSON for frontend (full data)
         */
        getPerformanceReportJson: builder.query<EmployeePerformanceReportDTO, {
            employeeId: number;
            cycleId?: number;
        }>({
            query: ({ employeeId, cycleId }) => {
                const params = new URLSearchParams();
                params.append('employeeId', employeeId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                return `/reports/performance-data?${params.toString()}`;
            },
            providesTags: ['Report'],
            transformErrorResponse: (error: any) => {
                console.error('Get performance report JSON error:', error);
                return error;
            },
        }),
        
        /**
         * Get performance report as JSON with date range
         */
        getPerformanceReportJsonWithDateRange: builder.query<EmployeePerformanceReportDTO, {
            employeeId: number;
            cycleId?: number;
            startDate?: string;
            endDate?: string;
        }>({
            query: ({ employeeId, cycleId, startDate, endDate }) => {
                const params = new URLSearchParams();
                params.append('employeeId', employeeId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
                return `/reports/performance-data/range?${params.toString()}`;
            },
            providesTags: ['Report'],
            transformErrorResponse: (error: any) => {
                console.error('Get performance report JSON with date range error:', error);
                return error;
            },
        }),
        
        /**
         * Get simplified performance report data (faster, less data)
         */
        getSimplePerformanceReport: builder.query<any, {
            employeeId: number;
            cycleId?: number;
        }>({
            query: ({ employeeId, cycleId }) => {
                const params = new URLSearchParams();
                params.append('employeeId', employeeId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                return `/reports/performance-data/simple?${params.toString()}`;
            },
            providesTags: ['Report'],
            transformResponse: (response: any) => {
                return response;
            },
            transformErrorResponse: (error: any) => {
                console.error('Get simple performance report error:', error);
                return error;
            },
        }),
        
        /**
         * Get grouped performance report (KPI grouped by template)
         */
        getGroupedPerformanceReport: builder.query<any, {
            employeeId: number;
            cycleId?: number;
        }>({
            query: ({ employeeId, cycleId }) => {
                const params = new URLSearchParams();
                params.append('employeeId', employeeId.toString());
                if (cycleId) params.append('cycleId', cycleId.toString());
                return `/reports/performance-data/grouped?${params.toString()}`;
            },
            providesTags: ['Report'],
            transformResponse: (response: any) => {
                return response;
            },
            transformErrorResponse: (error: any) => {
                console.error('Get grouped performance report error:', error);
                return error;
            },
        }),
    }),
});

// ==================== EXPORT HOOKS ====================

export const {
    // Dropdown data
    useGetEmployeesForManagerQuery,
    useGetAllEmployeesQuery,
    useGetAvailableCyclesQuery,
    useGetAvailableYearsQuery,
    useGetPeriodTypesQuery,
    
    // Preview
    usePreviewReportMutation,
    usePreviewReportByCycleQuery,
    useGetEmployeePreviewQuery,
    
    // Export Excel
    useExportToExcelMutation,
    useExportToExcelByCycleQuery,
    
    // Export PDF
    useExportToPdfMutation,
    useExportToPdfByCycleQuery,
    
    // Bulk exports
    useExportTeamToExcelQuery,
    useExportTeamToPdfQuery,
    
    // Frontend JSON APIs (NEW)
    useGetPerformanceReportJsonQuery,
    useGetPerformanceReportJsonWithDateRangeQuery,
    useGetSimplePerformanceReportQuery,
    useGetGroupedPerformanceReportQuery,
} = reportApi;