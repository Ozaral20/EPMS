import { api } from "../../services/api";

export interface MeetingRequest {
  employeeId: number;
  meetingDate: string;
  durationMinutes?: number;
  location?: string;
  discussionTopics?: string;
  decisionsMade?: string;
  actionItems?: string;
  attendanceStatus?: string;
  nextMeetingDate?: string | null;
  isShared?: boolean;
  rescheduleReason?: string;
}

export interface MeetingResponse {
  id: number;
  managerId: number;
  managerName: string;
  employeeId: number;
  employeeName: string;
  employeeStaffNo?: string;
  meetingDate: string;
  durationMinutes: number;
  location: string;
  discussionTopics: string;
  decisionsMade: string;
  actionItems: string;
  status: string;
  attendanceStatus: string;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: number;
  nextMeetingDate: string | null;
  isShared: boolean;
  isDeleted: boolean;
  deletionReason?: string;
  isAcknowledged?: boolean;
  acknowledgedAt?: string;
  personalReflection?: string;
  reflectionUpdatedAt?: string;
  createdAt: string;
  updatedAt: string;

  attendanceNote?: string; // ✅ Add this
}

// ✅ NEW: Response with statistics
export interface MeetingResponseWithStats {
  content: MeetingResponse[];
  totalPages: number;
  totalElements: number;
  totalScheduled: number;
  totalCompleted: number;
  totalCancelled: number;
  totalShared: number;
}

export interface AdminMeetingQueryParams {
  page?: number;
  size?: number;
  search?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export interface EligibleEmployee {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  position?: {
    id: number;
    name: string;
  };
  department?: {
    id: number;
    name: string;
  };
}

export const meetingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createMeeting: builder.mutation<MeetingResponse, MeetingRequest>({
      query: (body) => ({
        url: "/one-on-one-meetings",
        method: "POST",
        body,
      }),
      invalidatesTags: ["MeetingNote"],
    }),

    getAllMeetingsAsAdmin: builder.query<
      MeetingResponseWithStats,
      AdminMeetingQueryParams & { _refresh?: number }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page !== undefined)
          queryParams.append("page", String(params.page));
        if (params?.size !== undefined)
          queryParams.append("size", String(params.size));
        if (params?.search) queryParams.append("search", params.search);
        if (params?.status) queryParams.append("status", params.status);
        if (params?.startDate)
          queryParams.append("startDate", params.startDate);
        if (params?.endDate) queryParams.append("endDate", params.endDate);
        return `/one-on-one-meetings/admin/all?${queryParams.toString()}`;
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({
                type: "MeetingNote" as const,
                id,
              })),
              { type: "MeetingNote", id: "LIST" },
            ]
          : [{ type: "MeetingNote", id: "LIST" }],
    }),

    getMyMeetingsAsManager: builder.query<
      MeetingResponseWithStats,
      { page: number; size: number; _refresh?: number }
    >({
      query: ({ page, size }) =>
        `/one-on-one-meetings/my-meetings?page=${page}&size=${size}`,
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({
                type: "MeetingNote" as const,
                id,
              })),
              { type: "MeetingNote", id: "LIST" },
            ]
          : [{ type: "MeetingNote", id: "LIST" }],
    }),

    getSharedMeetingsForEmployee: builder.query<
      MeetingResponseWithStats,
      { page: number; size: number; _refresh?: number }
    >({
      query: ({ page, size }) =>
        `/one-on-one-meetings/shared-with-me?page=${page}&size=${size}`,
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({
                type: "MeetingNote" as const,
                id,
              })),
              { type: "MeetingNote", id: "LIST" },
            ]
          : [{ type: "MeetingNote", id: "LIST" }],
    }),

    getMeetingById: builder.query<MeetingResponse, number>({
      query: (id) => `/one-on-one-meetings/${id}`,
      providesTags: (_, __, id) => [{ type: "MeetingNote", id }],
    }),

    updatePostMeeting: builder.mutation<
      MeetingResponse,
      {
        id: number;
        decisionsMade?: string;
        actionItems?: string;
        nextMeetingDate?: string | null;
        status?: string;
      }
    >({
      query: ({ id, decisionsMade, actionItems, nextMeetingDate, status }) => {
        const requestBody: any = {
          meetingId: id,
          decisionsMade: decisionsMade || "",
          actionItems: actionItems || "",
        };
        if (nextMeetingDate) {
          requestBody.nextMeetingDate = nextMeetingDate;
        }
        if (status) {
          requestBody.status = status;
        } else if (decisionsMade || actionItems) {
          requestBody.status = "COMPLETED";
        }
        return {
          url: `/one-on-one-meetings/${id}/post-meeting`,
          method: "PUT",
          body: requestBody,
        };
      },
      invalidatesTags: (_, __, { id }) => [{ type: "MeetingNote", id }],
    }),

    cancelMeeting: builder.mutation<
      MeetingResponse,
      { id: number; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/one-on-one-meetings/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "MeetingNote", id }],
    }),

    rescheduleMeeting: builder.mutation<
      MeetingResponse,
      { id: number; meetingDateTime: string; rescheduleReason?: string }
    >({
      query: ({ id, meetingDateTime, rescheduleReason }) => ({
        url: `/one-on-one-meetings/${id}/reschedule`,
        method: "PATCH",
        body: { meetingDateTime, rescheduleReason },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "MeetingNote", id }],
    }),

    deleteMeetingWithReason: builder.mutation<
      void,
      { id: number; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/one-on-one-meetings/${id}/with-reason?reason=${encodeURIComponent(reason)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "MeetingNote", id }],
    }),

    updateAttendance: builder.mutation<
      MeetingResponse,
      { id: number; status: string; note?: string }
    >({
      query: ({ id, status, note }) => ({
        url: `/one-on-one-meetings/${id}/attendance`,
        method: "PATCH",
        body: { meetingId: id, status, note },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "MeetingNote", id }],
    }),

    acknowledgeMeeting: builder.mutation<void, number>({
      query: (id) => ({
        url: `/one-on-one-meetings/${id}/acknowledge`,
        method: "POST",
      }),
      invalidatesTags: (_, __, id) => [{ type: "MeetingNote", id }],
    }),

    deleteMeeting: builder.mutation<void, number>({
      query: (id) => ({
        url: `/one-on-one-meetings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, id) => [{ type: "MeetingNote", id }],
    }),

    getEligibleEmployeesForMeeting: builder.query<EligibleEmployee[], void>({
      query: () => "/one-on-one-meetings/eligible-employees",
      providesTags: ["EligibleEmployees"],
    }),

    getSubordinatesForFilter: builder.query<EligibleEmployee[], void>({
      query: () => "/one-on-one-meetings/subordinates-for-filter",
      transformResponse: (response: any) => {
        console.log("✅ RTK Query subordinates response:", response);
        return response;
      },
      providesTags: ["EligibleEmployees"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateMeetingMutation,
  useGetAllMeetingsAsAdminQuery,
  useGetMyMeetingsAsManagerQuery,
  useGetSharedMeetingsForEmployeeQuery,
  useGetMeetingByIdQuery,
  useUpdatePostMeetingMutation,
  useCancelMeetingMutation,
  useRescheduleMeetingMutation,
  useGetSubordinatesForFilterQuery,

  useDeleteMeetingWithReasonMutation,
  useUpdateAttendanceMutation,
  useAcknowledgeMeetingMutation,
  useDeleteMeetingMutation,
  useGetEligibleEmployeesForMeetingQuery,
} = meetingApi;
