import { api } from "./api";
import type {
  EmployeePerformance,
  PaginatedResponse,
  PipMeetingResponse,
  PipTaskResponse,
  PipCreateRequest,
  PIPResponse,
  MeetingNoteResponse,
  PipObjectiveResponse,
} from "../features/pip/pipTypes";

export interface PipListItem extends PIPResponse {
  overallProgress?: number;
}

export interface ExtendPIPRequest {
    newEndDate: string;
    reason: string;
}

export interface TerminatePIPRequest {
    reason: string;
}

// Add these interface definitions
export interface ExtendObjectiveRequest {
    newTargetCompletionDate: string;
    reason: string;
}

export interface ExtendTaskRequest {
    newDueDate: string;
    reason: string;
}

// Add these interfaces at the top of pipApi.ts (after existing imports)

export interface DashboardEmployeePerformance {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  position: string;
  department: string;
  latestKpiScore: number | null;
  latestAppraisalScore: number | null;
  hasSelfAssessment: boolean;  // ✅ CHANGE THIS - true if submitted, false if not
  kpiPerformanceLevel: string;
  appraisalPerformanceLevel: string;
  feedbackCount: number;
}

export interface DashboardData {
  totalEmployees: number;
  averageRating: number;
  highPerformersCount: number;
  lowPerformersCount: number;
  highPerformers: DashboardEmployeePerformance[];
  lowPerformers: DashboardEmployeePerformance[];
  departmentKpis: {
    department: string;
    averageScore: number;
    employeeCount: number;
  }[];
}

export interface DepartmentKpiData {
  departmentName: string;
  averageScore: number;
  employeeCount: number;
  performanceLevel: string;
}

export interface DepartmentKpiYearData {
  year: number;
  departments: DepartmentKpiData[];
}

export const pipApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getEmployeesForPip: builder.query<EmployeePerformance[], void>({
      query: () => "/pip/employees/performance",
      providesTags: ["Employee"],
    }),
    getEmployeePerformanceDetails: builder.query<EmployeePerformance, number>({
      query: (employeeId) => `/pip/employee/${employeeId}/performance-details`,
      providesTags: ["Employee"],
    }),
    getAllPips: builder.query<PipListItem[], void>({
      query: () => "/pip/all",
      providesTags: ["Employee"],
    }),
    createPip: builder.mutation<PIPResponse, PipCreateRequest>({
      query: (body) => ({
        url: "/pip/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Employee"],
    }),
    getPipById: builder.query<PIPResponse, number>({
      query: (pipId) => `/pip/${pipId}`,
      providesTags: ["Employee"],
    }),
    
    updatePipStatus: builder.mutation<PIPResponse, { pipId: number; status: string; reason: string; newEndDate?: string; outcome?: string }>({
    query: ({ pipId, status, reason, newEndDate, outcome }) => ({
        url: `/pip/${pipId}/status`,
        method: "PUT",
        body: { status, reason, newEndDate, outcome },
    }),
    invalidatesTags: ["Employee"],
}),

updatePip: builder.mutation<PIPResponse, { pipId: number; data: PipCreateRequest }>({
    query: ({ pipId, data }) => ({
        url: `/pip/${pipId}`,
        method: "PUT",
        body: data,
    }),
    invalidatesTags: ["Employee"],
}),

    // In your pipApi.ts, the updateTaskProgress should send:
updateTaskProgress: builder.mutation<PipTaskResponse, { 
    taskId: number; 
    status: string; 
    progressPercentage: number;
    managerNotes: string 
}>({
    query: ({ taskId, status, progressPercentage, managerNotes }) => ({
        url: `/pip/tasks/${taskId}/progress`,
        method: "PUT",
        body: { status, progressPercentage, managerNotes },
    }),
    invalidatesTags: ["Employee"],
}),

    scheduleMeeting: builder.mutation<PipMeetingResponse, { pipId: number; meetingDate: string; location: string; agenda: string }>({
      query: ({ pipId, meetingDate, location, agenda }) => ({
        url: `/pip/${pipId}/meetings`,
        method: "POST",
        body: { meetingDate, location, agenda },
      }),
      invalidatesTags: ["Employee"],
    }),

    addMeetingNotes: builder.mutation<PipMeetingResponse, { meetingId: number; meetingNotes: string; status: string }>({
      query: ({ meetingId, meetingNotes, status }) => ({
        url: `/pip/meetings/${meetingId}/notes`,
        method: "POST",
        body: { meetingNotes, status },
      }),
      invalidatesTags: ["Employee"],
    }),

    getAllPipsPaginated: builder.query<PaginatedResponse<PIPResponse>, { page: number; pageSize: number; search?: string }>({
      query: ({ page, pageSize, search }) => {
        let url = `/pip/all-paginated?page=${page}&pageSize=${pageSize}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        return url;
      },
      providesTags: ["Employee"],
    }),

    addTaskToObjective: builder.mutation<PipTaskResponse, { objectiveId: number; actionItem: string; dueDate: string }>({
      query: ({ objectiveId, actionItem, dueDate }) => ({
        url: `/pip/objectives/${objectiveId}/tasks`,
        method: "POST",
        body: { actionItem, dueDate },
      }),
      invalidatesTags: ["Employee"],
    }),

    revertPipStatus: builder.mutation<PIPResponse, { pipId: number; previousStatus: string; reason: string }>({
      query: ({ pipId, previousStatus, reason }) => ({
        url: `/pip/${pipId}/revert-status`,
        method: "PUT",
        body: { previousStatus, reason },
      }),
      invalidatesTags: ["Employee"],
    }),

    addObjectiveToPip: builder.mutation<PIPResponse, { pipId: number; description: string; targetCompletionDate: string }>({
      query: ({ pipId, description, targetCompletionDate }) => ({
        url: `/pip/${pipId}/objectives`,
        method: "POST",
        body: { 
          description, 
          targetCompletionDate 
        },
      }),

      invalidatesTags: ["Employee"],
    }),
getPipsByManager: builder.query<PaginatedResponse<PIPResponse>, { managerId: number; page: number; pageSize: number }>({
    query: ({ managerId, page, pageSize }) => `/pip/manager/${managerId}?page=${page}&pageSize=${pageSize}`,
    providesTags: ["Employee"],
}),

// Add these endpoints to pipApi.ts
getUserMeetings: builder.query<any[], number | undefined>({
  query: (userId) => `/pip/user/${userId}/meetings`,
  providesTags: ["Employee"],
}),

getUpcomingMeetings: builder.query<any[], void>({
  query: () => `/pip/meetings/upcoming`,
  providesTags: ["Employee"],
}),
    
// Add to pipApi.ts endpoints
getPipsByEmployee: builder.query<PaginatedResponse<PIPResponse>, { employeeId: number; page: number; pageSize: number }>({
  query: ({ employeeId, page, pageSize }) => `/pip/employee/${employeeId}?page=${page}&pageSize=${pageSize}`,
  providesTags: ["Employee"],
}),

getPipsByEmployeeId: builder.query<PaginatedResponse<PIPResponse>, { employeeId: number; page: number; pageSize: number }>({
      query: ({ employeeId, page, pageSize }) =>
        `/pip/employee/${employeeId}?page=${page}&pageSize=${pageSize}`,
      providesTags: ["Employee"],
    }),

    getAllUserMeetings: builder.query<any[], number>({
  query: (userId) => `/pip/user/${userId}/all-meetings`,
  providesTags: ["Employee"],
}),

// Add these endpoints
addMeetingNote: builder.mutation<MeetingNoteResponse, { meetingId: number; noteText: string; parentNoteId?: number }>({
    query: ({ meetingId, noteText, parentNoteId }) => ({
        url: `/pip/meetings/${meetingId}/notes`,
        method: "POST",
        body: { noteText, parentNoteId }
    }),
    invalidatesTags: ["Employee"],
}),

getMeetingNotes: builder.query<MeetingNoteResponse[], number>({
    query: (meetingId) => `/pip/meetings/${meetingId}/notes`,
    providesTags: ["Employee"],
}),

// Add to pipApi.ts endpoints
updateMeetingStatus: builder.mutation<PipMeetingResponse, { meetingId: number; status: string }>({
    query: ({ meetingId, status }) => ({
        url: `/pip/meetings/${meetingId}/status`,
        method: "PUT",
        body: { status }
    }),
    invalidatesTags: ["Employee"],
}),

 // Delete PIP
    deletePip: builder.mutation<void, number>({
      query: (pipId) => ({
        url: `/pip/${pipId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee"],
    }),

    // Delete Objective
    deleteObjective: builder.mutation<void, number>({
      query: (objectiveId) => ({
        url: `/pip/objectives/${objectiveId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee"],
    }),

    // Delete Task
    deleteTask: builder.mutation<void, number>({
      query: (taskId) => ({
        url: `/pip/tasks/${taskId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee"],
    }),

    // Delete Meeting
    deleteMeeting: builder.mutation<void, number>({
      query: (meetingId) => ({
        url: `/pip/meetings/${meetingId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee"],
    }),

    extendObjective: builder.mutation<PipObjectiveResponse, { objectiveId: number; data: ExtendObjectiveRequest }>({
    query: ({ objectiveId, data }) => ({
        url: `/pip/objectives/${objectiveId}/extend`,
        method: "PUT",
        body: data,
    }),
    invalidatesTags: ["Employee"],
}),

extendTask: builder.mutation<PipTaskResponse, { taskId: number; data: ExtendTaskRequest }>({
    query: ({ taskId, data }) => ({
        url: `/pip/tasks/${taskId}/extend`,
        method: "PUT",
        body: data,
    }),
    invalidatesTags: ["Employee"],
}),

    extendPip: builder.mutation<PIPResponse, { pipId: number; data: ExtendPIPRequest }>({
            query: ({ pipId, data }) => ({
                url: `/pip/${pipId}/extend`,
                method: 'PUT',
                body: data,
            }),
        }),
        
        terminatePip: builder.mutation<PIPResponse, { pipId: number; data: TerminatePIPRequest }>({
            query: ({ pipId, data }) => ({
                url: `/pip/${pipId}/terminate`,
                method: 'PUT',
                body: data,
            }),
        }),
        
        getPipsNeedingAttention: builder.query<PIPResponse[], void>({
            query: () => '/pip/attention',
        }),

        // Add to pipApi.ts endpoints
getPipsByTeamMembers: builder.query<PaginatedResponse<PIPResponse>, { managerId: number; page: number; pageSize: number; search?: string }>({
    query: ({ managerId, page, pageSize, search }) => {
        let url = `/pip/team/${managerId}/pips?page=${page}&pageSize=${pageSize}`;
        if (search) url += `&search=${encodeURIComponent(search)}`;
        return url;
    },
    providesTags: ["Employee"],
}),

// Add this inside the endpoints object in pipApi.ts
getDashboardData: builder.query<DashboardData, void>({
  query: () => "/dashboard/data",
  providesTags: ["Dashboard"],
}),

getDepartmentKpisByYear: builder.query<DepartmentKpiYearData[], number>({
  query: (year) => `/dashboard/department-kpis?year=${year}`,
  providesTags: ["Dashboard"],
}),

    }),

  overrideExisting: false,
});

export const {
  useGetEmployeesForPipQuery,
  useGetEmployeePerformanceDetailsQuery,
  useGetAllPipsQuery,
  useGetAllPipsPaginatedQuery,
  useCreatePipMutation,
  useGetPipByIdQuery,
  useUpdatePipStatusMutation,
  useUpdateTaskProgressMutation,
  useScheduleMeetingMutation,
  useAddMeetingNoteMutation,
  useAddTaskToObjectiveMutation,
  useRevertPipStatusMutation,  
  useAddObjectiveToPipMutation,  
  useGetPipsByManagerQuery, 
  useGetUserMeetingsQuery,
  useGetUpcomingMeetingsQuery, 
  useGetPipsByEmployeeQuery,
  useGetPipsByEmployeeIdQuery,
  useGetAllUserMeetingsQuery,
  useUpdateMeetingStatusMutation,
  useGetMeetingNotesQuery,
  useDeletePipMutation,
  useDeleteObjectiveMutation,
  useDeleteTaskMutation,
  useDeleteMeetingMutation,
  useExtendPipMutation,
  useTerminatePipMutation,
  useGetPipsNeedingAttentionQuery, 
  useUpdatePipMutation,
  useExtendObjectiveMutation,
  useExtendTaskMutation,
  useGetPipsByTeamMembersQuery,
  useGetDashboardDataQuery,
  useGetDepartmentKpisByYearQuery,
  
} = pipApi;