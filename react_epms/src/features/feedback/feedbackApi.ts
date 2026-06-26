// // // src/features/feedback/feedbackApi.ts

// import { api } from "../../services/api";

// export interface FeedbackRequest {
//   receiverId: number;
//   title: string;
//   content: string;
//   type: string;
//   isShared: boolean;
//   scheduledFor: string | null;
//   attachmentUrl: string | null;
//   templateId?: number | null;
//   templateTitle?: string | null;
// }

// export interface FeedbackResponse {
//   id: number;
//   title: string;
//   content: string;
//   type: string;
//   givenAt: string;
//   isDeleted: boolean;
//   isShared: boolean;
//   scheduledFor: string | null;
//   attachmentUrl: string | null;
//   giverId: number;
//   giverName: string;
//   giverStaffNo: string;
//   giverRole?: string; // ✅ Add this line
//   receiverId: number;
//   receiverName: string;
//   receiverStaffNo: string;
//   replyCount: number;
//   templateId?: number;
//   templateTitle?: string;
//   isRead: boolean;
// }

// export interface ReplyRequest {
//   feedbackId: number;
//   content: string;
// }

// export interface ReplyResponse {
//   id: number;
//   feedbackId: number;
//   replyById: number;
//   replyByName: string;
//   content: string;
//   repliedAt: string;
//   updatedAt?: string;
//   isDeleted: boolean;
// }

// export const feedbackApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // Create Feedback
//     createFeedback: builder.mutation<FeedbackResponse, FeedbackRequest>({
//       query: (body) => ({
//         url: "/continuous-feedback/create",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: ["Feedback"],
//     }),

//     // Get Feedback by ID
//     getFeedbackById: builder.query<FeedbackResponse, number>({
//       query: (id) => `/continuous-feedback/${id}`,
//       providesTags: (_, __, id) => [{ type: "Feedback", id }],
//     }),

//     // Get Feedbacks by Receiver
//     getFeedbacksByReceiver: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { receiverId: number; page: number; size: number }
//     >({
//       query: ({ receiverId, page, size }) =>
//         `/continuous-feedback/receiver/${receiverId}?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Get Feedbacks by Giver
//     getFeedbacksByGiver: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { giverId: number; page: number; size: number }
//     >({
//       query: ({ giverId, page, size }) =>
//         `/continuous-feedback/giver/${giverId}?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Get All Feedbacks (Admin)
//     getAllFeedbacks: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { page: number; size: number }
//     >({
//       query: ({ page, size }) =>
//         `/continuous-feedback/all?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Mark as Read
//     markAsRead: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/continuous-feedback/${id}/read`,
//         method: "PATCH",
//       }),
//       invalidatesTags: (_, __, id) => [{ type: "Feedback", id }],
//     }),

//     // Soft Delete
//     softDeleteFeedback: builder.mutation<void, { id: number; reason?: string }>(
//       {
//         query: ({ id, reason }) => ({
//           url: `/continuous-feedback/${id}?reason=${encodeURIComponent(reason || "No reason provided")}`,
//           method: "DELETE",
//         }),
//         invalidatesTags: ["Feedback"],
//       },
//     ),

//     // ✅ Update Sharing Status (Private ↔ Shared)
//     updateSharingStatus: builder.mutation<
//       FeedbackResponse,
//       { id: number; isShared: boolean }
//     >({
//       query: ({ id, isShared }) => ({
//         url: `/continuous-feedback/${id}/share-status`,
//         method: "PATCH",
//         body: { isShared },
//       }),
//       invalidatesTags: (_, __, { id }) => [{ type: "Feedback", id }],
//     }),

//     // Replies
//     addReply: builder.mutation<ReplyResponse, ReplyRequest>({
//       query: (body) => ({
//         url: "/continuous-feedback/replies",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: (_, __, { feedbackId }) => [
//         { type: "Feedback", id: feedbackId },
//       ],
//     }),

//     getReplies: builder.query<ReplyResponse[], number>({
//       query: (feedbackId) => `/continuous-feedback/replies/${feedbackId}`,
//       providesTags: (_, __, feedbackId) => [
//         { type: "Feedback", id: feedbackId },
//       ],
//     }),

//     editReply: builder.mutation<
//       ReplyResponse,
//       { replyId: number; content: string }
//     >({
//       query: ({ replyId, content }) => ({
//         url: `/continuous-feedback/replies/${replyId}`,
//         method: "PUT",
//         body: { content },
//       }),
//       invalidatesTags: (_, __, { replyId }) => [
//         { type: "Feedback", id: replyId },
//       ],
//     }),

//     deleteReply: builder.mutation<void, number>({
//       query: (replyId) => ({
//         url: `/continuous-feedback/replies/${replyId}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (_, __, replyId) => [{ type: "Feedback", id: replyId }],
//     }),
//   }),
// });

// export const {
//   useCreateFeedbackMutation,
//   useGetFeedbackByIdQuery,
//   useGetFeedbacksByReceiverQuery,
//   useGetFeedbacksByGiverQuery,
//   useGetAllFeedbacksQuery,
//   useMarkAsReadMutation,
//   useSoftDeleteFeedbackMutation,
//   useUpdateSharingStatusMutation,
//   useAddReplyMutation,
//   useGetRepliesQuery,
//   useEditReplyMutation,
//   useDeleteReplyMutation,
// } = feedbackApi;
// src/features/feedback/feedbackApi.ts

// src/features/feedback/feedbackApi.ts

// import { api } from "../../services/api";

// export interface FeedbackRequest {
//   receiverId: number;
//   title: string;
//   content: string;
//   type: string;
//   isShared: boolean;
//   scheduledFor: string | null;
//   attachmentUrl: string | null;
//   templateId?: number | null;
//   templateTitle?: string | null;
// }

// export interface FeedbackResponse {
//   id: number;
//   title: string;
//   content: string;
//   type: string;
//   givenAt: string;
//   isDeleted: boolean;
//   isShared: boolean;
//   scheduledFor: string | null;
//   attachmentUrl: string | null;
//   giverId: number;
//   giverName: string;
//   giverStaffNo: string;
//   giverRole?: string;
//   giverDepartmentId?: number;
//   giverDepartmentName?: string;
//   receiverId: number;
//   receiverName: string;
//   receiverStaffNo: string;
//   receiverDepartmentId?: number;
//   receiverDepartmentName?: string;
//   replyCount: number;
//   templateId?: number;
//   templateTitle?: string;
//   isRead: boolean;
// }

// export interface ReplyRequest {
//   feedbackId: number;
//   content: string;
// }

// export interface ReplyResponse {
//   id: number;
//   feedbackId: number;
//   replyById: number;
//   replyByName: string;
//   content: string;
//   repliedAt: string;
//   updatedAt?: string;
//   isDeleted: boolean;
// }

// export interface DepartmentFilterParams {
//   departmentId?: number;
//   page: number;
//   size: number;
// }

// export interface TeamFilterParams {
//   page: number;
//   size: number;
// }

// // ✅ NEW: Filter dropdown types
// export interface Department {
//   id: number;
//   name: string;
//   code: string;
// }

// export interface Manager {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   positionName: string;
// }

// export interface Employee {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
// }

// export const feedbackApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // Create Feedback
//     createFeedback: builder.mutation<FeedbackResponse, FeedbackRequest>({
//       query: (body) => ({
//         url: "/continuous-feedback/create",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: ["Feedback"],
//     }),

//     // Get Feedback by ID
//     getFeedbackById: builder.query<FeedbackResponse, number>({
//       query: (id) => `/continuous-feedback/${id}`,
//       providesTags: (_, __, id) => [{ type: "Feedback", id }],
//     }),

//     // Get Feedbacks by Receiver
//     getFeedbacksByReceiver: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { receiverId: number; page: number; size: number }
//     >({
//       query: ({ receiverId, page, size }) =>
//         `/continuous-feedback/receiver/${receiverId}?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Get Feedbacks by Giver
//     getFeedbacksByGiver: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { giverId: number; page: number; size: number }
//     >({
//       query: ({ giverId, page, size }) =>
//         `/continuous-feedback/giver/${giverId}?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Get All Feedbacks (Admin)
//     getAllFeedbacks: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       { page: number; size: number }
//     >({
//       query: ({ page, size }) =>
//         `/continuous-feedback/all?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Get Feedbacks by Department (For Department Head)
//     getFeedbacksByDepartment: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       DepartmentFilterParams
//     >({
//       query: ({ departmentId, page, size }) => {
//         let url = `/continuous-feedback/department?page=${page}&size=${size}`;
//         if (departmentId) {
//           url += `&departmentId=${departmentId}`;
//         }
//         return url;
//       },
//       providesTags: ["Feedback"],
//     }),

//     // Get Feedbacks by Team (For Team Manager)
//     getFeedbacksByTeam: builder.query<
//       {
//         content: FeedbackResponse[];
//         totalPages: number;
//         totalElements: number;
//       },
//       TeamFilterParams
//     >({
//       query: ({ page, size }) =>
//         `/continuous-feedback/team?page=${page}&size=${size}`,
//       providesTags: ["Feedback"],
//     }),

//     // Mark as Read
//     markAsRead: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/continuous-feedback/${id}/read`,
//         method: "PATCH",
//       }),
//       invalidatesTags: (_, __, id) => [{ type: "Feedback", id }],
//     }),

//     // Soft Delete
//     softDeleteFeedback: builder.mutation<void, { id: number; reason?: string }>(
//       {
//         query: ({ id, reason }) => ({
//           url: `/continuous-feedback/${id}?reason=${encodeURIComponent(reason || "No reason provided")}`,
//           method: "DELETE",
//         }),
//         invalidatesTags: ["Feedback"],
//       },
//     ),

//     // Update Sharing Status
//     updateSharingStatus: builder.mutation<
//       FeedbackResponse,
//       { id: number; isShared: boolean }
//     >({
//       query: ({ id, isShared }) => ({
//         url: `/continuous-feedback/${id}/share-status`,
//         method: "PATCH",
//         body: { isShared },
//       }),
//       invalidatesTags: (_, __, { id }) => [{ type: "Feedback", id }],
//     }),

//     // Replies
//     addReply: builder.mutation<ReplyResponse, ReplyRequest>({
//       query: (body) => ({
//         url: "/continuous-feedback/replies",
//         method: "POST",
//         body,
//       }),
//       invalidatesTags: (_, __, { feedbackId }) => [
//         { type: "Feedback", id: feedbackId },
//       ],
//     }),

//     getReplies: builder.query<ReplyResponse[], number>({
//       query: (feedbackId) => `/continuous-feedback/replies/${feedbackId}`,
//       providesTags: (_, __, feedbackId) => [
//         { type: "Feedback", id: feedbackId },
//       ],
//     }),

//     editReply: builder.mutation<
//       ReplyResponse,
//       { replyId: number; content: string }
//     >({
//       query: ({ replyId, content }) => ({
//         url: `/continuous-feedback/replies/${replyId}`,
//         method: "PUT",
//         body: { content },
//       }),
//       invalidatesTags: (_, __, { replyId }) => [
//         { type: "Feedback", id: replyId },
//       ],
//     }),

//     deleteReply: builder.mutation<void, number>({
//       query: (replyId) => ({
//         url: `/continuous-feedback/replies/${replyId}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: (_, __, replyId) => [{ type: "Feedback", id: replyId }],
//     }),

//     // ========== ✅ NEW: Filter Dropdown Endpoints ==========

//     getDepartmentsForFilter: builder.query<Department[], void>({
//       query: () => "/continuous-feedback/departments",
//       providesTags: ["DepartmentList"],
//     }),

//     getManagersForFilter: builder.query<Manager[], { departmentId?: number }>({
//       query: ({ departmentId }) => {
//         const params = new URLSearchParams();
//         if (departmentId)
//           params.append("departmentId", departmentId.toString());
//         const queryString = params.toString();
//         return `/continuous-feedback/managers${queryString ? `?${queryString}` : ""}`;
//       },
//       providesTags: ["ManagerList"],
//     }),

//     getSubordinatesForFilter: builder.query<Employee[], { managerId: number }>({
//       query: ({ managerId }) =>
//         `/continuous-feedback/subordinates?managerId=${managerId}`,
//       providesTags: ["EmployeeList"],
//     }),

//     getAllEmployeesForFeedback: builder.query<Employee[], void>({
//       query: () => "/continuous-feedback/employees",
//       providesTags: ["EmployeeList"],
//     }),
//   }),
// });

// export const {
//   useCreateFeedbackMutation,
//   useGetFeedbackByIdQuery,
//   useGetFeedbacksByReceiverQuery,
//   useGetFeedbacksByGiverQuery,
//   useGetAllFeedbacksQuery,
//   useGetFeedbacksByDepartmentQuery,
//   useGetFeedbacksByTeamQuery,
//   useMarkAsReadMutation,
//   useSoftDeleteFeedbackMutation,
//   useUpdateSharingStatusMutation,
//   useAddReplyMutation,
//   useGetRepliesQuery,
//   useEditReplyMutation,
//   useDeleteReplyMutation,
//   // ✅ New exports
//   useGetDepartmentsForFilterQuery,
//   useGetManagersForFilterQuery,
//   useGetSubordinatesForFilterQuery,
//   useGetAllEmployeesForFeedbackQuery,
// } = feedbackApi;

import { api } from "../../services/api";

export interface FeedbackRequest {
  receiverId: number;
  title: string;
  content: string;
  type: string;
  isShared: boolean;
  scheduledFor: string | null;
  attachmentUrl: string | null;
  templateId?: number | null;
  templateTitle?: string | null;
}

export interface FeedbackResponse {
  id: number;
  title: string;
  content: string;
  type: string;
  givenAt: string;
  isDeleted: boolean;
  isShared: boolean;
  scheduledFor: string | null;
  attachmentUrl: string | null;
  giverId: number;
  giverName: string;
  giverStaffNo: string;
  giverRole?: string;
  giverDepartmentId?: number;
  giverDepartmentName?: string;
  receiverId: number;
  receiverName: string;
  receiverStaffNo: string;
  receiverDepartmentId?: number;
  receiverDepartmentName?: string;
  replyCount: number;
  templateId?: number;
  templateTitle?: string;
  isRead: boolean;
}

export interface ReplyRequest {
  feedbackId: number;
  content: string;
}

export interface ReplyResponse {
  id: number;
  feedbackId: number;
  replyById: number;
  replyByName: string;
  content: string;
  repliedAt: string;
  updatedAt?: string;
  isDeleted: boolean;
}

export interface DepartmentFilterParams {
  departmentId?: number;
  page: number;
  size: number;
}

export interface TeamFilterParams {
  page: number;
  size: number;
}

// ✅ NEW: Filter dropdown types
export interface Department {
  id: number;
  name: string;
  code: string;
}

export interface Manager {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  positionName: string;
}

export interface Employee {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
}

export const feedbackApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Create Feedback
    createFeedback: builder.mutation<FeedbackResponse, FeedbackRequest>({
      query: (body) => ({
        url: "/continuous-feedback/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Feedback"],
    }),

    // Get Feedback by ID
    getFeedbackById: builder.query<FeedbackResponse, number>({
      query: (id) => `/continuous-feedback/${id}`,
      providesTags: (_, __, id) => [{ type: "Feedback", id }],
    }),

    // Get Feedbacks by Receiver
    // getFeedbacksByReceiver: builder.query<
    //   {
    //     content: FeedbackResponse[];
    //     totalPages: number;
    //     totalElements: number;
    //   },
    //   { receiverId: number; page: number; size: number }
    // >({
    //   query: ({ receiverId, page, size }) =>
    //     `/continuous-feedback/receiver/${receiverId}?page=${page}&size=${size}`,
    //   providesTags: ["Feedback"],
    // }),
    // getFeedbacksByReceiver
    getFeedbacksByReceiver: builder.query<
      {
        content: FeedbackResponse[];
        totalPages: number;
        totalElements: number;
      },
      { receiverId: number; page: number; size: number; _refresh?: number } // ✅ ထည့်
    >({
      query: (
        { receiverId, page, size }, // _refresh ကို ဖယ်ထုတ်
      ) =>
        `/continuous-feedback/receiver/${receiverId}?page=${page}&size=${size}`,
      providesTags: ["Feedback"],
    }),
    // Get Feedbacks by Giver
    // getFeedbacksByGiver: builder.query<
    //   {
    //     content: FeedbackResponse[];
    //     totalPages: number;
    //     totalElements: number;
    //   },
    //   { giverId: number; page: number; size: number }
    // >({
    //   query: ({ giverId, page, size }) =>
    //     `/continuous-feedback/giver/${giverId}?page=${page}&size=${size}`,
    //   providesTags: ["Feedback"],
    // }),
    getFeedbacksByGiver: builder.query<
      {
        content: FeedbackResponse[];
        totalPages: number;
        totalElements: number;
      },
      { giverId: number; page: number; size: number; _refresh?: number } // ✅ added _refresh
    >({
      query: ({ giverId, page, size }) =>
        `/continuous-feedback/giver/${giverId}?page=${page}&size=${size}`,
      providesTags: ["Feedback"],
    }),

    // Get All Feedbacks (Admin)
    // getAllFeedbacks: builder.query<
    //   {
    //     content: FeedbackResponse[];
    //     totalPages: number;
    //     totalElements: number;
    //   },
    //   { page: number; size: number }
    // >({
    //   query: ({ page, size }) =>
    //     `/continuous-feedback/all?page=${page}&size=${size}`,
    //   providesTags: ["Feedback"],
    // }),
    getAllFeedbacks: builder.query<
      {
        content: FeedbackResponse[];
        totalPages: number;
        totalElements: number;
      },
      { page: number; size: number; _refresh?: number } // ✅ added _refresh
    >({
      query: ({ page, size }) =>
        `/continuous-feedback/all?page=${page}&size=${size}`,
      providesTags: ["Feedback"],
    }),

    // Get Feedbacks by Department (For Department Head)
    getFeedbacksByDepartment: builder.query<
      {
        content: FeedbackResponse[];
        totalPages: number;
        totalElements: number;
      },
      DepartmentFilterParams
    >({
      query: ({ departmentId, page, size }) => {
        let url = `/continuous-feedback/department?page=${page}&size=${size}`;
        if (departmentId) {
          url += `&departmentId=${departmentId}`;
        }
        return url;
      },
      providesTags: ["Feedback"],
    }),

    // Get Feedbacks by Team (For Team Manager)
    getFeedbacksByTeam: builder.query<
      {
        content: FeedbackResponse[];
        totalPages: number;
        totalElements: number;
      },
      TeamFilterParams
    >({
      query: ({ page, size }) =>
        `/continuous-feedback/team?page=${page}&size=${size}`,
      providesTags: ["Feedback"],
    }),

    // Mark as Read
    markAsRead: builder.mutation<void, number>({
      query: (id) => ({
        url: `/continuous-feedback/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: (_, __, id) => [{ type: "Feedback", id }],
    }),

    // Soft Delete
    softDeleteFeedback: builder.mutation<void, { id: number; reason?: string }>(
      {
        query: ({ id, reason }) => ({
          url: `/continuous-feedback/${id}?reason=${encodeURIComponent(reason || "No reason provided")}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Feedback"],
      },
    ),

    // Update Sharing Status
    updateSharingStatus: builder.mutation<
      FeedbackResponse,
      { id: number; isShared: boolean }
    >({
      query: ({ id, isShared }) => ({
        url: `/continuous-feedback/${id}/share-status`,
        method: "PATCH",
        body: { isShared },
      }),
      invalidatesTags: (_, __, { id }) => [{ type: "Feedback", id }],
    }),

    // Replies
    addReply: builder.mutation<ReplyResponse, ReplyRequest>({
      query: (body) => ({
        url: "/continuous-feedback/replies",
        method: "POST",
        body,
      }),
      invalidatesTags: (_, __, { feedbackId }) => [
        { type: "Feedback", id: feedbackId },
      ],
    }),

    getReplies: builder.query<ReplyResponse[], number>({
      query: (feedbackId) => `/continuous-feedback/replies/${feedbackId}`,
      providesTags: (_, __, feedbackId) => [
        { type: "Feedback", id: feedbackId },
      ],
    }),

    editReply: builder.mutation<
      ReplyResponse,
      { replyId: number; content: string }
    >({
      query: ({ replyId, content }) => ({
        url: `/continuous-feedback/replies/${replyId}`,
        method: "PUT",
        body: { content },
      }),
      invalidatesTags: (_, __, { replyId }) => [
        { type: "Feedback", id: replyId },
      ],
    }),

    deleteReply: builder.mutation<void, number>({
      query: (replyId) => ({
        url: `/continuous-feedback/replies/${replyId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_, __, replyId) => [{ type: "Feedback", id: replyId }],
    }),

    // ========== ✅ NEW: Filter Dropdown Endpoints ==========

    getDepartmentsForFilter: builder.query<Department[], void>({
      query: () => "/continuous-feedback/departments",
      providesTags: ["DepartmentList"],
    }),

    getManagersForFilter: builder.query<Manager[], { departmentId?: number }>({
      query: ({ departmentId }) => {
        const params = new URLSearchParams();
        if (departmentId)
          params.append("departmentId", departmentId.toString());
        const queryString = params.toString();
        return `/continuous-feedback/managers${queryString ? `?${queryString}` : ""}`;
      },
      providesTags: ["ManagerList"],
    }),

    getSubordinatesForFilter: builder.query<Employee[], { managerId: number }>({
      query: ({ managerId }) =>
        `/continuous-feedback/subordinates?managerId=${managerId}`,
      providesTags: ["EmployeeList"],
    }),

    getAllEmployeesForFeedback: builder.query<Employee[], void>({
      query: () => "/continuous-feedback/employees",
      providesTags: ["EmployeeList"],
    }),
  }),
});

export const {
  useCreateFeedbackMutation,
  useGetFeedbackByIdQuery,
  useGetFeedbacksByReceiverQuery,
  useGetFeedbacksByGiverQuery,
  useGetAllFeedbacksQuery,
  useGetFeedbacksByDepartmentQuery,
  useGetFeedbacksByTeamQuery,
  useMarkAsReadMutation,
  useSoftDeleteFeedbackMutation,
  useUpdateSharingStatusMutation,
  useAddReplyMutation,
  useGetRepliesQuery,
  useEditReplyMutation,
  useDeleteReplyMutation,
  // ✅ New exports
  useGetDepartmentsForFilterQuery,
  useGetManagersForFilterQuery,
  useGetSubordinatesForFilterQuery,
  useGetAllEmployeesForFeedbackQuery,
} = feedbackApi;
