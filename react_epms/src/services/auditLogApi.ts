// services/auditLogApi.ts
import { api } from "./api";
import type { AuditLogResponse, AuditLogFilters, AuditLog, UserOption } from "../features/auditLog/auditLogTypes";

export const auditLogApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get audit logs with filters
    getAuditLogs: builder.query<AuditLogResponse, AuditLogFilters>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters.userId) params.append("userId", filters.userId.toString());
        if (filters.module) params.append("module", filters.module);
        if (filters.action) params.append("action", filters.action);
        if (filters.dateRangeType) params.append("dateRangeType", filters.dateRangeType);
        if (filters.startDate) params.append("startDate", filters.startDate);
        if (filters.endDate) params.append("endDate", filters.endDate);
        if (filters.year) params.append("year", filters.year.toString());
        if (filters.month) params.append("month", filters.month.toString());
        if (filters.search) params.append("search", filters.search);
        if (filters.page !== undefined) params.append("page", filters.page.toString());
        if (filters.size !== undefined) params.append("size", filters.size.toString());
        return `/audit-logs?${params.toString()}`;
      },
      providesTags: ["AuditLog"],
    }),
    
    // Get all modules
    getModules: builder.query<string[], void>({
      query: () => "/audit-logs/modules",
      providesTags: ["Module"],
    }),
    
    // Get modules with info (count, last used)
    getModulesWithInfo: builder.query<any[], void>({
      query: () => "/audit-logs/modules-with-info",
      providesTags: ["Module"],
    }),
    
    // Get all actions
    getActions: builder.query<string[], void>({
      query: () => "/audit-logs/actions",
      providesTags: ["Action"],
    }),
    
    // Get actions by module
    getActionsByModule: builder.query<string[], string>({
      query: (module) => `/audit-logs/modules/${module}/actions`,
      providesTags: ["Action"],
    }),
    
    // Get all users for dropdown
    getUsers: builder.query<UserOption[], void>({
      query: () => "/audit-logs/users",
      providesTags: ["User"],
    }),
    
    // Add new module
    addTestLog: builder.mutation<void, { moduleName: string; action: string; reason: string }>({
      query: (body) => ({
        url: "/audit-logs/test-log",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Module", "AuditLog"],
    }),
    
    // Delete module logs
    deleteModuleLogs: builder.mutation<void, string>({
      query: (moduleName) => ({
        url: `/audit-logs/modules/${moduleName}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Module", "AuditLog"],
    }),
    
    // Add action to module
    addActionToModule: builder.mutation<void, { module: string; action: string; reason: string }>({
      query: ({ module, action, reason }) => ({
        url: `/audit-logs/modules/${module}/actions`,
        method: "POST",
        body: { action, reason },
      }),
      invalidatesTags: ["Action", "AuditLog"],
    }),
    
    // Delete action logs
    deleteActionLogs: builder.mutation<void, { module: string; action: string }>({
      query: ({ module, action }) => ({
        url: `/audit-logs/modules/${module}/actions/${action}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Action", "AuditLog"],
    }),
  }),
});

export const {
  useGetAuditLogsQuery,
  useGetModulesQuery,
  useGetModulesWithInfoQuery,
  useGetActionsQuery,
  useGetActionsByModuleQuery,
  useGetUsersQuery,
  useAddTestLogMutation,
  useDeleteModuleLogsMutation,
  useAddActionToModuleMutation,
  useDeleteActionLogsMutation,
} = auditLogApi;