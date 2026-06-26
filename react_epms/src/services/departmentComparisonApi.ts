// src/services/departmentComparisonApi.ts
import { api } from "./api";
import type {
  DepartmentComparisonRequest,
  DepartmentComparisonResponse,
} from "../types/departmentComparisonTypes";

export const departmentComparisonApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // POST method for complex filters
    generateDepartmentComparisonReport: builder.mutation<
      DepartmentComparisonResponse,
      DepartmentComparisonRequest
    >({
      query: (data) => ({
        url: "/reports/department-comparison",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Report"],
    }),

    // GET method for simple queries
    getDepartmentComparisonByCycle: builder.query<
      DepartmentComparisonResponse,
      {
        cycleId: number;
        departmentId?: number;
        includeInactiveDepartments?: boolean;
        includeDepartmentsWithoutData?: boolean;
        sortBy?: string;
        sortDirection?: string;
      }
    >({
      query: ({
        cycleId,
        departmentId,
        includeInactiveDepartments,
        includeDepartmentsWithoutData,
        sortBy,
        sortDirection,
      }) => ({
        url: `/reports/department-comparison/cycle/${cycleId}`,
        params: {
          departmentId,
          includeInactiveDepartments: includeInactiveDepartments || false,
          includeDepartmentsWithoutData: includeDepartmentsWithoutData || false,
          sortBy: sortBy || "departmentName",
          sortDirection: sortDirection || "ASC",
        },
      }),
      providesTags: ["Report"],
    }),

    // Get available cycles for dropdown
    getAvailableCyclesForComparison: builder.query<
      Array<{ id: number; name: string; status: string }>,
      void
    >({
      query: () => "/appraisal/cycles",
      providesTags: ["AppraisalCycle"],
    }),
  }),
});

export const {
  useGenerateDepartmentComparisonReportMutation,
  useGetDepartmentComparisonByCycleQuery,
  useGetAvailableCyclesForComparisonQuery,
} = departmentComparisonApi;
