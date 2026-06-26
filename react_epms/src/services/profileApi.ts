// import { api } from "./api";
// import type {
//   MyInfoResponse,
//   ProfileEditRequest,
//   AuditLogEntry,
//   ProfileImageUploadResponse,
// } from "../features/profile/profileTypes";

// export const profileApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     getMyInfo: builder.query<MyInfoResponse, void>({
//       query: () => "/my-info",
//       providesTags: ["Profile"],
//     }),
//     updateProfile: builder.mutation<void, ProfileEditRequest>({
//       query: (body) => ({
//         url: "/my-info",
//         method: "PUT",
//         body,
//       }),
//       invalidatesTags: ["Profile"],
//     }),
//     uploadProfileImage: builder.mutation<ProfileImageUploadResponse, File>({
//       query: (file) => {
//         const formData = new FormData();
//         formData.append("file", file);
//         return {
//           url: "/my-info/profile-image",
//           method: "POST",
//           body: formData,
//           formData: true,
//         };
//       },
//       invalidatesTags: ["Profile"],
//     }),
//     deleteProfileImage: builder.mutation<void, void>({
//       query: () => ({
//         url: "/my-info/profile-image",
//         method: "DELETE",
//       }),
//       invalidatesTags: ["Profile"],
//     }),
//     getMyAuditLogs: builder.query<AuditLogEntry[], void>({
//       query: () => "/audit/my-profile",
//       providesTags: ["AuditLog"],
//     }),
//   }),
//   overrideExisting: false,
// });

// export const {
//   useGetMyInfoQuery,
//   useUpdateProfileMutation,
//   useUploadProfileImageMutation,
//   useDeleteProfileImageMutation,
//   useGetMyAuditLogsQuery,
// } = profileApi;


import { api } from "./api";
import type {
  MyInfoResponse,
  ProfileEditRequest,
  AuditLogEntry,
  ProfileImageUploadResponse,
} from "../features/profile/profileTypes";

export const profileApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getMyInfo: builder.query<MyInfoResponse, void>({
      query: () => "/my-info",
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation<void, ProfileEditRequest>({
      query: (body) => ({
        url: "/my-info",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Profile"],
    }),
    uploadProfileImage: builder.mutation<ProfileImageUploadResponse, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/my-info/profile-image",
          method: "POST",
          body: formData,
          formData: true,
        };
      },
      invalidatesTags: ["Profile"],
    }),
    deleteProfileImage: builder.mutation<void, void>({
      query: () => ({
        url: "/my-info/profile-image",
        method: "DELETE",
      }),
      invalidatesTags: ["Profile"],
    }),
    getMyAuditLogs: builder.query<AuditLogEntry[], void>({
      query: () => "/audit/my-profile",
      providesTags: ["AuditLog"],
    }),
    getMyReportingLines: builder.query<any[], void>({
      query: () => "/reporting-lines/my",
      providesTags: ["Profile"],
    }),
    getMySubordinates: builder.query<any[], void>({
   query: () => "/reporting-lines/my-subordinates", // ✅ For manager: who are my team?
      //query: () => "/kpi-actual/team-members", // ✅ For manager: who are my team?
      providesTags: ["Profile"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetMyInfoQuery,
  useUpdateProfileMutation,
  useUploadProfileImageMutation,
  useDeleteProfileImageMutation,
  useGetMyAuditLogsQuery,
  useGetMyReportingLinesQuery,
  useGetMySubordinatesQuery,
} = profileApi;
