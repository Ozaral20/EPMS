// // src/features/user/userApi.ts
// import { api } from "../../services/api";

// // ✅ Define User type
// export interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
//   department?: string;  // ✅ Add this
//   position?: string;    // ✅ Add this
// }

// // ✅ Create new API slice with explicit reducerPath
// export const userApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // Get all users
//     getAllUsers: builder.query<User[], void>({
//       query: () => "/users",
//       providesTags: ["User"],
//     }),

//     // Unlock user by ID
//     unlockUser: builder.mutation<void, number>({
//       query: (userId) => ({
//         url: `/admin/${userId}/unlock`,
//         method: "POST",
//       }),
//       invalidatesTags: ["User"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//     }),
//   }),
//   overrideExisting: false,
// });

// // ✅ Export the api slice (it already has reducerPath)
// export const userApiSlice = userApi;

// export const {
//   useGetAllUsersQuery,
//   useUnlockUserMutation,
//   useGetUserByIdQuery,
// } = userApi;

// // src/features/user/userApi.ts
// import { api } from "../../services/api";

// export interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
//   department?: string; // ✅ Add this
//   position?: string; // ✅ Add this
// }

// export const userApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // Get all users
//     getAllUsers: builder.query<User[], void>({
//       query: () => "/users",
//       providesTags: ["User"],
//     }),

//     // ✅ Get locked users only
//     getLockedUsers: builder.query<User[], void>({
//       query: () => "/user/users/locked",
//       providesTags: ["User"],
//     }),

//     // Unlock user by ID
//     unlockUser: builder.mutation<void, number>({
//       query: (userId) => ({
//         url: `/admin/${userId}/unlock`,
//         method: "POST",
//       }),
//       invalidatesTags: ["User"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//     }),
//   }),
//   overrideExisting: false,
// });

// export const {
//   useGetAllUsersQuery,
//   useGetLockedUsersQuery, // ✅ Add this
//   useUnlockUserMutation,
//   useGetUserByIdQuery,
// } = userApi;
// src/features/user/userApi.ts
// import { api } from "../../services/api";

// export interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
//   department?: string;
//   position?: string;
// }

// export const userApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // ✅ Get locked users only
//     getLockedUsers: builder.query<User[], void>({
//       query: () => "/user/users/locked",
//       providesTags: ["User"],
//     }),

//     // ✅ Unlock user by ID (using admin endpoint)
//     unlockUser: builder.mutation<void, number>({
//       query: (userId) => ({
//         url: `/admin/${userId}/unlock`,
//         method: "POST",
//       }),
//       invalidatesTags: ["User"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//     }),
//   }),
//   overrideExisting: false,
// });

// export const {
//   useGetLockedUsersQuery,
//   useUnlockUserMutation,
//   useGetUserByIdQuery,
// } = userApi;

// src/features/user/userApi.ts
// import { api } from "../../services/api";

// export interface User {
//   id: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   isActive: boolean;
//   lockedUntil?: string;
//   failedLoginAttempts?: number;
//   department?: string;
//   position?: string;
// }

// export interface PasswordResetRequest {
//   id: number;
//   userId: number;
//   staffNo: string;
//   staffName: string;
//   email: string;
//   requestedAt: string;
//   status: string;
// }

// export const userApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // ✅ Get locked users only
//     getLockedUsers: builder.query<User[], void>({
//       query: () => "/user/users/locked",
//       providesTags: ["User"],
//     }),

//     // ✅ Unlock user by ID
//     unlockUser: builder.mutation<void, number>({
//       query: (userId) => ({
//         url: `/admin/${userId}/unlock`,
//         method: "POST",
//       }),
//       invalidatesTags: ["User"],
//     }),

//     // ✅ Forgot password - user request
//     forgotPassword: builder.mutation<{ message: string }, { email: string }>({
//       query: (data) => ({
//         url: "/auth/forgot-password",
//         method: "POST",
//         body: data,
//       }),
//     }),

//     // ✅ Get pending password reset requests (Admin only)
//     getPendingResetRequests: builder.query<PasswordResetRequest[], void>({
//       query: () => "/auth/password-reset-requests/pending",
//       providesTags: ["PasswordReset"],
//     }),

//     // ✅ Process password reset request (Admin only)
//     processResetRequest: builder.mutation<{ message: string }, number>({
//       query: (requestId) => ({
//         url: `/auth/password-reset-requests/${requestId}/process`,
//         method: "POST",
//       }),
//       invalidatesTags: ["PasswordReset", "User"],
//     }),

//     // ✅ Reject password reset request (Admin only)
//     rejectResetRequest: builder.mutation<
//       { message: string },
//       { requestId: number; reason: string }
//     >({
//       query: ({ requestId, reason }) => ({
//         url: `/password/password-reset-requests/${requestId}/reject`,
//         method: "POST",
//         body: { reason },
//       }),
//       invalidatesTags: ["PasswordReset"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//   invalidatesTags: ["PasswordReset"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//   invalidatesTags: ["PasswordReset"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//   invalidatesTags: ["PasswordReset"],
//     }),

//     // Get user by ID
//     getUserById: builder.query<User, number>({
//       query: (userId) => `/users/${userId}`,
//       providesTags: (result, error, id) => [{ type: "User", id }],
//     }),
//   }),
//   overrideExisting: false,
// });

// export const {
//   useGetLockedUsersQuery,
//   useUnlockUserMutation,
//   useForgotPasswordMutation,
//   useGetPendingResetRequestsQuery,
//   useProcessResetRequestMutation,
//   useRejectResetRequestMutation,
//   useGetUserByIdQuery,
// } = userApi;

import { api } from "../../services/api";

export interface User {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
  isActive: boolean;
  lockedUntil?: string;
  failedLoginAttempts?: number;
  department?: string;
  position?: string;
}

export interface PasswordResetRequest {
  id: number;
  userId: number;
  staffNo: string;
  staffName: string;
  email: string;
  requestedAt: string;
  status: string;
}

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ Get locked users only
    getLockedUsers: builder.query<User[], void>({
      query: () => "/user/users/locked",
      providesTags: ["User"],
    }),

    // ✅ Unlock user by ID
    unlockUser: builder.mutation<void, number>({
      query: (userId) => ({
        url: `/admin/${userId}/unlock`,
        method: "POST",
      }),
      invalidatesTags: ["User"],
    }),

    // ✅ Forgot password - user request
    forgotPassword: builder.mutation<{ message: string }, { email: string }>({
      query: (data) => ({
        url: "/password/forgot-password",
        method: "POST",
        body: data,
      }),
    }),

    // ✅ Get pending password reset requests (Admin only)
    getPendingResetRequests: builder.query<PasswordResetRequest[], void>({
      query: () => "/password/password-reset-requests/pending",
      providesTags: ["PasswordReset"],
    }),

    // ✅ Process password reset request (Admin only)
    processResetRequest: builder.mutation<{ message: string }, number>({
      query: (requestId) => ({
        url: `/password/password-reset-requests/${requestId}/process`,
        method: "POST",
      }),
      invalidatesTags: ["PasswordReset", "User"],
    }),

    // ✅ Reject password reset request (Admin only)
    rejectResetRequest: builder.mutation<
      { message: string },
      { requestId: number; reason: string }
    >({
      query: ({ requestId, reason }) => ({
        url: `/password/password-reset-requests/${requestId}/reject`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["PasswordReset"],
    }),

    // ✅ Get user by ID (Only one definition)
    getUserById: builder.query<User, number>({
      query: (userId) => `/users/${userId}`,
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetLockedUsersQuery,
  useUnlockUserMutation,
  useForgotPasswordMutation,
  useGetPendingResetRequestsQuery,
  useProcessResetRequestMutation,
  useRejectResetRequestMutation,
  useGetUserByIdQuery,
} = userApi;
