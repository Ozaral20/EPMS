// services/kpiFilterApi.ts
import { api } from './api';
import type { Department, Position, EmployeeFilterDTO } from '../types/kpiTypes';

export const kpiFilterApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get all departments (with permission filtering on backend)
    getAllDepartments: builder.query<Department[], void>({
      query: () => '/kpi-actual/filters/departments/all',
      providesTags: ['Departments'],
    }),

    // Get positions by department ID
    getPositionsByDepartment: builder.query<Position[], { departmentId: number }>({
      query: ({ departmentId }) => `/kpi-actual/filters/positions/by-department/${departmentId}`,
      providesTags: (_result, _error, { departmentId }) => [
        { type: 'Positions', id: departmentId }
      ],
    }),

    // Get employees by position ID
    getEmployeesByPosition: builder.query<EmployeeFilterDTO[], { positionId: number }>({
      query: ({ positionId }) => `/kpi-actual/filters/employees/by-position/${positionId}`,
      providesTags: (_result, _error, { positionId }) => [
        { type: 'Employees', id: positionId }
      ],
    }),

    // Get department KPI (for department view)
    getDepartmentKpi: builder.query<any, { departmentId: number; cycleId: number }>({
      query: ({ departmentId, cycleId }) => 
        `/kpi-actual/department/${departmentId}/kpi?cycleId=${cycleId}`,
      providesTags: (_result, _error, { departmentId, cycleId }) => [
        { type: 'DepartmentKpi', id: `${departmentId}-${cycleId}` }
      ],
    }),
  }),
});

export const {
  useGetAllDepartmentsQuery,
  useGetPositionsByDepartmentQuery,
  useGetEmployeesByPositionQuery,
  useGetDepartmentKpiQuery,
} = kpiFilterApi;