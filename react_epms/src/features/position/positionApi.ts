// src/features/position/positionApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../app/store";
import type { 
  Position, 
  PositionRequest, 
  DeleteValidationResponse 
} from "./positionTypes";

export const positionApi = createApi({
  reducerPath: "positionApi",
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
  tagTypes: ["Position"],
  endpoints: (builder) => ({
    // Get all active positions
    getAllPositions: builder.query<Position[], void>({
      query: () => "/positions",
      transformResponse: (response: any) => {
        if (Array.isArray(response)) return response;
        return response?.data || [];
      },
      providesTags: ["Position"],
    }),

    // ✅ Get all positions including deleted (for trash tab)
    getAllPositionsIncludingDeleted: builder.query<Position[], void>({
      query: () => "/positions/all-including-deleted",
      transformResponse: (response: any) => {
        if (Array.isArray(response)) return response;
        return response?.data || [];
      },
      providesTags: ["Position"],
    }),

    // Get position by ID
    getPositionById: builder.query<Position, number>({
      query: (id) => `/positions/${id}`,
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      providesTags: (_result, _error, id) => [{ type: "Position", id }],
    }),

    // Check if position can be deleted
    checkPositionCanDelete: builder.query<DeleteValidationResponse, number>({
      query: (id) => `/positions/${id}/can-delete`,
      providesTags: (_result, _error, id) => [{ type: "Position", id }],
    }),

    // Create position
    createPosition: builder.mutation<Position, PositionRequest>({
      query: (body) => ({
        url: "/positions",
        method: "POST",
        body,
      }),
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      invalidatesTags: ["Position"],
    }),

    // Update position
    updatePosition: builder.mutation<Position, { id: number; data: PositionRequest }>({
      query: ({ id, data }) => ({
        url: `/positions/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: any) => {
        return response?.data || response;
      },
      invalidatesTags: (_result, _error, { id }) => [{ type: "Position", id }],
    }),

    // ✅ Soft delete (move to trash)
    deletePosition: builder.mutation<void, number>({
      query: (id) => ({
        url: `/positions/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Position"],
    }),

    // ✅ Restore position from trash
    restorePosition: builder.mutation<void, number>({
      query: (id) => ({
        url: `/positions/${id}/restore`,
        method: "PUT",
      }),
      invalidatesTags: ["Position"],
    }),
  }),
});

export const {
  useGetAllPositionsQuery,
  useGetAllPositionsIncludingDeletedQuery,
  useGetPositionByIdQuery,
  useCheckPositionCanDeleteQuery,
  useCreatePositionMutation,
  useUpdatePositionMutation,
  useDeletePositionMutation,
  useRestorePositionMutation,
} = positionApi;