// src/features/department/departmentApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../app/store";
import type { 
  Department, 
  DepartmentRequest, 
  DeleteValidationResponse 
} from "./departmentTypes";

export const departmentApi = createApi({
  reducerPath: "departmentApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:8080/api/v1",
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  tagTypes: ["Department"],
  endpoints: (builder) => ({
    // Get all active departments
    getAllDepartments: builder.query<Department[], void>({
      query: () => "/departments",
      transformResponse: (response: any) => {
        console.log("Get all departments response:", response);
        if (Array.isArray(response)) {
          return response;
        }
        return response?.data || [];
      },
      providesTags: ["Department"],
    }),

    // ✅ Get all departments including deleted (for trash tab)
    getAllDepartmentsIncludingDeleted: builder.query<Department[], void>({
      query: () => "/departments/all-including-deleted",
      transformResponse: (response: any) => {
        console.log("Get all including deleted response:", response);
        if (Array.isArray(response)) {
          return response;
        }
        return response?.data || [];
      },
      providesTags: ["Department"],
    }),

    // ✅ Get only deleted departments
    getDeletedDepartments: builder.query<Department[], void>({
      query: () => "/departments/deleted",
      transformResponse: (response: any) => {
        if (Array.isArray(response)) {
          return response;
        }
        return response?.data || [];
      },
      providesTags: ["Department"],
    }),

    // Get department by ID
    getDepartmentById: builder.query<Department, number>({
      query: (id) => `/departments/${id}`,
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      providesTags: (_result, _error, id) => [{ type: "Department", id }],
    }),

    // Check if department can be deleted
    checkDepartmentCanDelete: builder.query<DeleteValidationResponse, number>({
      query: (id) => `/departments/${id}/can-delete`,
      providesTags: (_result, _error, id) => [{ type: "Department", id }],
    }),

    // Create department
    createDepartment: builder.mutation<Department, DepartmentRequest>({
      query: (body) => ({
        url: "/departments",
        method: "POST",
        body,
      }),
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      invalidatesTags: ["Department"],
    }),

    // Update department
    updateDepartment: builder.mutation<Department, { id: number; data: DepartmentRequest }>({
      query: ({ id, data }) => ({
        url: `/departments/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      invalidatesTags: (_result, _error, { id }) => [{ type: "Department", id }],
    }),

    // ✅ Soft delete (move to trash)
    deleteDepartment: builder.mutation<void, number>({
      query: (id) => ({
        url: `/departments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Department"],
    }),

    // ✅ Restore department from trash
    restoreDepartment: builder.mutation<void, number>({
      query: (id) => ({
        url: `/departments/${id}/restore`,
        method: "PUT",
      }),
      invalidatesTags: ["Department"],
    }),
  }),
});

export const {
  useGetAllDepartmentsQuery,
  useGetAllDepartmentsIncludingDeletedQuery,
  useGetDeletedDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useCheckDepartmentCanDeleteQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
  useRestoreDepartmentMutation,
} = departmentApi;