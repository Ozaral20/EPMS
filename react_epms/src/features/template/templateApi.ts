// src/features/template/templateApi.ts
import { api } from "../../services/api";
import type {
  TemplateRequest,
  TemplateResponse,
  TemplateUsageStats,
} from "../../features/template/template.types";

export const templateApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createFeedbackTemplate: builder.mutation<TemplateResponse, TemplateRequest>({
      query: (data) => ({
        url: "/admin/templates",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["FeedbackTemplate"],
    }),

    getAllFeedbackTemplates: builder.query<
      { content: TemplateResponse[]; totalPages: number },
      { page: number; size: number; type?: string; search?: string }
    >({
      query: ({ page, size, type, search }) => {
        let url = `/admin/templates?page=${page}&size=${size}`;
        if (type) url += `&type=${type}`;
        if (search) url += `&search=${search}`;
        return url;
      },
      providesTags: ["FeedbackTemplate"],
    }),

    getActiveFeedbackTemplates: builder.query<TemplateResponse[], void>({
      query: () => "/admin/templates/active",
      providesTags: ["FeedbackTemplate"],
    }),

    getFeedbackTemplateById: builder.query<TemplateResponse, number>({
      query: (id) => `/admin/templates/${id}`,
      providesTags: (result, error, id) => [{ type: "FeedbackTemplate", id }],
    }),

    updateFeedbackTemplate: builder.mutation<
      TemplateResponse,
      { id: number; data: TemplateRequest }
    >({
      query: ({ id, data }) => ({
        url: `/admin/templates/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["FeedbackTemplate"],
    }),

    duplicateFeedbackTemplate: builder.mutation<TemplateResponse, number>({
      query: (id) => ({
        url: `/admin/templates/${id}/duplicate`,
        method: "POST",
      }),
      invalidatesTags: ["FeedbackTemplate"],
    }),

    deleteFeedbackTemplate: builder.mutation<void, number>({
      query: (id) => ({
        url: `/admin/templates/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FeedbackTemplate"],
    }),

    getTemplateUsageStats: builder.query<TemplateUsageStats[], void>({
      query: () => "/admin/templates/usage-stats",
      providesTags: ["FeedbackTemplate"],
    }),
  }),
});

export const {
  useCreateFeedbackTemplateMutation,
  useGetAllFeedbackTemplatesQuery,
  useGetActiveFeedbackTemplatesQuery,
  useGetFeedbackTemplateByIdQuery,
  useUpdateFeedbackTemplateMutation,
  useDuplicateFeedbackTemplateMutation,
  useDeleteFeedbackTemplateMutation,
  useGetTemplateUsageStatsQuery,
} = templateApi;
