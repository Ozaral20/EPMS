// src/features/performance/performanceApi.ts
import { api } from "../../services/api";

export interface PerformanceHistoryItem {
  id: number;
  type: "FEEDBACK" | "MEETING_NOTE";
  date: string;
  giverName: string;
  title: string;
  content: string;
  replyCount: number;
  isRead: boolean;
  personalReflection?: string | null;
  reflectionUpdatedAt?: string | null;
}

export interface PerformanceHistoryResponse {
  content: PerformanceHistoryItem[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export const performanceApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMyPerformanceHistory: builder.query<
      PerformanceHistoryResponse,
      {
        page: number;
        size: number;
        dateFrom?: string;
        dateTo?: string;
        giverName?: string;
      }
    >({
      query: ({ page, size, dateFrom, dateTo, giverName }) => {
        const params = new URLSearchParams();
        params.append("page", page.toString());
        params.append("size", size.toString());
        if (dateFrom) params.append("dateFrom", dateFrom);
        if (dateTo) params.append("dateTo", dateTo);
        if (giverName) params.append("giverName", giverName);
        return `/performance-history?${params.toString()}`;
      },
      providesTags: ["Feedback", "MeetingNote"], // both tags
    }),
    addReflection: builder.mutation<
      void,
      { itemId: number; type: string; reflection: string }
    >({
      query: (body) => ({
        url: "/performance-history/reflect",
        method: "POST",
        body,
      }),
      invalidatesTags: (_, __, { type }) =>
        type === "FEEDBACK" ? ["Feedback"] : ["MeetingNote"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetMyPerformanceHistoryQuery, useAddReflectionMutation } =
  performanceApi;
