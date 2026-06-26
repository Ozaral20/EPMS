

// // services/feedback360CycleService.ts
// import { api } from "./api";

// export interface Feedback360CycleDTO {
//     id: number;
//     name: string;
//     description: string;
//     startDate: string;
//     endDate: string;
//     status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
//     formTemplateId: number;
//     formTemplateName: string;
//     createdByAdminId: number;
//     createdByAdminName: string;
//     createdAt: string;
//     updatedAt: string;
//     participantLevelFrom: number;
//     participantLevelTo: number;
//     numberOfPeers: number;
//     numberOfSubordinates: number;
//     peerSameDepartmentOnly: boolean;
//     minPeersRequired: number;
//     minSubordinatesRequired: number;
//     requireManager: boolean;
//     requireSelf: boolean;
//     providerCount: number;
//     reminderEnabled: boolean;
//     reminderDate: string | null;
//     reminderDeliveryMethod: string;
//     reminderSent: boolean;
// }

// export interface CreateFeedback360CycleDTO {
//     name: string;
//     description?: string;
//     startDate: string;
//     endDate: string;
//     formTemplateId: number;
//     participantLevelFrom?: number;
//     participantLevelTo?: number;
//     numberOfPeers?: number;
//     numberOfSubordinates?: number;
//     peerSameDepartmentOnly?: boolean;
//     minPeersRequired?: number;
//     minSubordinatesRequired?: number;
//     requireManager?: boolean;
//     requireSelf?: boolean;
//     reminderEnabled?: boolean;
//     reminderDate?: string | null;
//     reminderDeliveryMethod?: string;
// }

// export interface Feedback360ProviderDTO {
//     id: number;
//     cycleId: number;
//     revieweeId: number;
//     revieweeName: string;
//     revieweeStaffNo?: string;
//     revieweeDepartment?: string;
//     providerId: number;
//     providerName: string;
//     providerStaffNo?: string;
//     providerDepartment?: string;
//     providerRole: string;
//     isAnonymous: boolean;
//     status: string;
//     invitationSentAt?: string;
//     submittedAt?: string;
//     revieweeLevel?: number;
//     providerLevel?: number;
// }

// export interface SubmissionStatusDTO {
//     totalProviders: number;
//     submittedCount: number;
//     invitedCount: number;
//     generatedCount: number;
//     pendingCount: number;
//     completionPercentage: number;
//     cycleId: number;
// }

// export const feedback360CycleApi = api.injectEndpoints({
//     endpoints: (builder) => ({
//         getFeedback360Cycles: builder.query<any, { page?: number; size?: number; search?: string; status?: string }>({
//             query: (params) => ({
//                 url: "/feedback-360/cycles",
//                 params: {
//                     page: params?.page || 0,
//                     size: params?.size || 10,
//                     search: params?.search,
//                     status: params?.status,
//                 },
//             }),
//             providesTags: ["Feedback360Cycle"],
//         }),

//         createCycle: builder.mutation<Feedback360CycleDTO, CreateFeedback360CycleDTO>({
//             query: (data) => ({
//                 url: "/feedback-360/cycles",
//                 method: "POST",
//                 body: data,
//             }),
//             invalidatesTags: ["Feedback360Cycle"],
//         }),

//         getCycles: builder.query<{
//             content: Feedback360CycleDTO[];
//             totalPages: number;
//             totalElements: number;
//             number: number;
//             size: number;
//         }, {
//             page?: number;
//             size?: number;
//             search?: string;
//             status?: string;
//         }>({
//             query: (params) => ({
//                 url: "/feedback-360/cycles",
//                 params: {
//                     page: params.page || 0,
//                     size: params.size || 10,
//                     search: params.search,
//                     status: params.status,
//                 },
//             }),
//             providesTags: ["Feedback360Cycle"],
//         }),

//         getCycleById: builder.query<Feedback360CycleDTO, number>({
//             query: (id) => `/feedback-360/cycles/${id}`,
//             providesTags: (_result, _error, id) => [{ type: "Feedback360Cycle", id }],
//         }),

//         updateCycle: builder.mutation<Feedback360CycleDTO, { id: number; data: CreateFeedback360CycleDTO }>({
//             query: ({ id, data }) => ({
//                 url: `/feedback-360/cycles/${id}`,
//                 method: "PUT",
//                 body: data,
//             }),
//             invalidatesTags: ["Feedback360Cycle", "Feedback360Provider"],
//         }),

//         deleteCycle: builder.mutation<void, { id: number; reason?: string }>({
//             query: ({ id, reason }) => ({
//                 url: `/feedback-360/cycles/${id}${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
//                 method: "DELETE",
//             }),
//             invalidatesTags: ["Feedback360Cycle"],
//         }),

//         activateCycle: builder.mutation<void, { id: number; forceEarlyStart?: boolean }>({
//             query: ({ id, forceEarlyStart }) => {
//                 const params = forceEarlyStart ? '?forceEarlyStart=true' : '';
//                 return {
//                     url: `/feedback-360/cycles/${id}/activate${params}`,
//                     method: "POST",
//                 };
//             },
//             invalidatesTags: ["Feedback360Cycle", "Feedback360Provider"],
//         }),

//         cancelActivation: builder.mutation<void, number>({
//             query: (id) => ({
//                 url: `/feedback-360/cycles/${id}/activate/cancel`,
//                 method: "POST",
//             }),
//         }),

//         completeCycle: builder.mutation<void, number>({
//             query: (id) => ({
//                 url: `/feedback-360/cycles/${id}/complete`,
//                 method: "POST",
//             }),
//             invalidatesTags: ["Feedback360Cycle"],
//         }),

//         archiveCycle: builder.mutation<void, number>({
//             query: (id) => ({
//                 url: `/feedback-360/cycles/${id}/archive`,
//                 method: "POST",
//             }),
//             invalidatesTags: ["Feedback360Cycle"],
//         }),

//         generateProviders: builder.mutation<void, number>({
//             query: (id) => ({
//                 url: `/feedback-360/cycles/${id}/generate-providers`,
//                 method: "POST",
//             }),
//             invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
//         }),

//         sendInvitations: builder.mutation<void, number>({
//             query: (id) => ({
//                 url: `/feedback-360/cycles/${id}/send-invitations`,
//                 method: "POST",
//             }),
//             invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
//         }),

//         // ✅ FIXED: Use Feedback360ProviderDTO instead of ProviderDTO
//         getProviders: builder.query<Feedback360ProviderDTO[], number>({
//             query: (cycleId) => `/feedback-360/cycles/${cycleId}/providers`,
//             providesTags: ["Feedback360Provider"],
//         }),

//         getSubmissionStatus: builder.query<SubmissionStatusDTO, number>({
//             query: (cycleId) => `/feedback-360/cycles/${cycleId}/providers/count`,
//             providesTags: ["Feedback360Provider"],
//         }),

//         resendInvitation: builder.mutation<void, { cycleId: number; providerId: number }>({
//             query: ({ cycleId, providerId }) => ({
//                 url: `/feedback-360/cycles/${cycleId}/providers/${providerId}/resend`,
//                 method: "POST",
//             }),
//             invalidatesTags: ["Feedback360Provider"],
//         }),

//         removeProvider: builder.mutation<void, { providerId: number; reason?: string }>({
//             query: ({ providerId, reason }) => ({
//                 url: `/feedback-360/providers/${providerId}${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
//                 method: "DELETE",
//             }),
//             invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
//         }),

//         checkActiveCycle: builder.query<{ hasActiveCycle: boolean; activeCycleName?: string; activeCycleId?: number }, void>({
//             query: () => "/feedback-360/cycles/active",
//             providesTags: ["Feedback360Cycle"],
//         }),
//     }),
//     overrideExisting: false,
// });

// export const {
//     useGetFeedback360CyclesQuery,
//     useCreateCycleMutation,
//     useGetCyclesQuery,
//     useGetCycleByIdQuery,
//     useUpdateCycleMutation,
//     useDeleteCycleMutation,
//     useActivateCycleMutation,
//     useCompleteCycleMutation,
//     useArchiveCycleMutation,
//     useGenerateProvidersMutation,
//     useSendInvitationsMutation,
//     useGetProvidersQuery,
//     useGetSubmissionStatusQuery,
//     useResendInvitationMutation,
//     useRemoveProviderMutation,
//     useLazyCheckActiveCycleQuery,
//     useCancelActivationMutation,
// } = feedback360CycleApi;


// services/feedback360CycleService.ts
import { api } from "./api";

export interface Feedback360CycleDTO {
    id: number;
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
    formTemplateId: number;
    formTemplateName: string;
    createdByAdminId: number;
    createdByAdminName: string;
    createdAt: string;
    updatedAt: string;
    participantLevelFrom: number;
    participantLevelTo: number;
    numberOfPeers: number;
    numberOfSubordinates: number;
    peerSameDepartmentOnly: boolean;
    minPeersRequired: number;
    minSubordinatesRequired: number;
    requireManager: boolean;
    requireSelf: boolean;
    providerCount: number;
    reminderEnabled: boolean;
    reminderDate: string | null;
    reminderDeliveryMethod: string;
    reminderSent: boolean;
    reminderDaysBefore: number | null;  // ✅ NEW
}

export interface CreateFeedback360CycleDTO {
    name: string;
    description?: string;
    startDate: string;
    endDate: string;
    formTemplateId: number;
    participantLevelFrom?: number;
    participantLevelTo?: number;
    numberOfPeers?: number;
    numberOfSubordinates?: number;
    peerSameDepartmentOnly?: boolean;
    minPeersRequired?: number;
    minSubordinatesRequired?: number;
    requireManager?: boolean;
    requireSelf?: boolean;
    reminderEnabled?: boolean;
    reminderDate?: string | null;
    reminderDeliveryMethod?: string;
    reminderDaysBefore?: number | null;  // ✅ NEW
}

export interface Feedback360ProviderDTO {
    id: number;
    cycleId: number;
    revieweeId: number;
    revieweeName: string;
    revieweeStaffNo?: string;
    revieweeDepartment?: string;
    providerId: number;
    providerName: string;
    providerStaffNo?: string;
    providerDepartment?: string;
    providerRole: string;
    isAnonymous: boolean;
    status: string;
    invitationSentAt?: string;
    submittedAt?: string;
    revieweeLevel?: number;
    providerLevel?: number;
}

export interface SubmissionStatusDTO {
    totalProviders: number;
    submittedCount: number;
    invitedCount: number;
    generatedCount: number;
    pendingCount: number;
    completionPercentage: number;
    cycleId: number;
}

export interface DefaultReminderSettings {
    reminderEnabled: boolean;
    reminderDeliveryMethod: string;
    daysBefore: number;
    triggerTime: string;
    hasTemplate: boolean;
}

export const feedback360CycleApi = api.injectEndpoints({
    endpoints: (builder) => ({
        getFeedback360Cycles: builder.query<any, { page?: number; size?: number; search?: string; status?: string }>({
            query: (params) => ({
                url: "/feedback-360/cycles",
                params: {
                    page: params?.page || 0,
                    size: params?.size || 10,
                    search: params?.search,
                    status: params?.status,
                },
            }),
            providesTags: ["Feedback360Cycle"],
        }),

        createCycle: builder.mutation<Feedback360CycleDTO, CreateFeedback360CycleDTO>({
            query: (data) => ({
                url: "/feedback-360/cycles",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Feedback360Cycle"],
        }),

        getCycles: builder.query<{
            content: Feedback360CycleDTO[];
            totalPages: number;
            totalElements: number;
            number: number;
            size: number;
        }, {
            page?: number;
            size?: number;
            search?: string;
            status?: string;
        }>({
            query: (params) => ({
                url: "/feedback-360/cycles",
                params: {
                    page: params.page || 0,
                    size: params.size || 10,
                    search: params.search,
                    status: params.status,
                },
            }),
            providesTags: ["Feedback360Cycle"],
        }),

       getFeedback360CycleById: builder.query<Feedback360CycleDTO, number>({
    query: (id) => `/feedback-360/cycles/${id}`,
    providesTags: (_result, _error, id) => [{ type: "Feedback360Cycle", id }],
}),

        updateCycle: builder.mutation<Feedback360CycleDTO, { id: number; data: CreateFeedback360CycleDTO }>({
            query: ({ id, data }) => ({
                url: `/feedback-360/cycles/${id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["Feedback360Cycle", "Feedback360Provider"],
        }),

        deleteCycle: builder.mutation<void, { id: number; reason?: string }>({
            query: ({ id, reason }) => ({
                url: `/feedback-360/cycles/${id}${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Feedback360Cycle"],
        }),

        activateFeedback360Cycle: builder.mutation<void, { id: number; forceEarlyStart?: boolean }>({
            query: ({ id, forceEarlyStart }) => {
                const params = forceEarlyStart ? '?forceEarlyStart=true' : '';
                return {
                    url: `/feedback-360/cycles/${id}/activate${params}`,
                    method: "POST",
                };
            },
            invalidatesTags: ["Feedback360Cycle", "Feedback360Provider"],
        }),

        cancelActivation: builder.mutation<void, number>({
            query: (id) => ({
                url: `/feedback-360/cycles/${id}/activate/cancel`,
                method: "POST",
            }),
        }),

        completeCycle: builder.mutation<void, number>({
            query: (id) => ({
                url: `/feedback-360/cycles/${id}/complete`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Cycle"],
        }),

        archiveCycle: builder.mutation<void, number>({
            query: (id) => ({
                url: `/feedback-360/cycles/${id}/archive`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Cycle"],
        }),

        generateProviders: builder.mutation<void, number>({
            query: (id) => ({
                url: `/feedback-360/cycles/${id}/generate-providers`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
        }),

        sendInvitations: builder.mutation<void, number>({
            query: (id) => ({
                url: `/feedback-360/cycles/${id}/send-invitations`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
        }),

        getProviders: builder.query<Feedback360ProviderDTO[], number>({
            query: (cycleId) => `/feedback-360/cycles/${cycleId}/providers`,
            providesTags: ["Feedback360Provider"],
        }),

        getSubmissionStatus: builder.query<SubmissionStatusDTO, number>({
            query: (cycleId) => `/feedback-360/cycles/${cycleId}/providers/count`,
            providesTags: ["Feedback360Provider"],
        }),

        resendInvitation: builder.mutation<void, { cycleId: number; providerId: number }>({
            query: ({ cycleId, providerId }) => ({
                url: `/feedback-360/cycles/${cycleId}/providers/${providerId}/resend`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Provider"],
        }),

        removeProvider: builder.mutation<void, { providerId: number; reason?: string }>({
            query: ({ providerId, reason }) => ({
                url: `/feedback-360/providers/${providerId}${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Feedback360Provider", "Feedback360Cycle"],
        }),

       checkActiveCycle: builder.query<{ 
    hasActiveCycle: boolean; 
    activeCycleName?: string; 
    activeCycleId?: number;
    endDate?: string;  // ← ADD THIS
}, void>({
    query: () => "/feedback-360/cycles/active",
    providesTags: ["Feedback360Cycle"],
}),

        // ✅ NEW: Get default reminder settings from global template
        getDefaultReminderSettings: builder.query<DefaultReminderSettings, void>({
            query: () => "/feedback-360/cycles/default-reminder-settings",
            providesTags: ["DefaultReminderSettings"],
        }),
        getActiveCycle: builder.query<{ id: number; name: string; endDate: string } | null, void>({
    query: () => "/feedback-360/cycles/active",
    providesTags: ["Feedback360Cycle"],
}),
// Add this new query to get full active cycle details
getActiveCycleDetail: builder.query<{ id: number; name: string; endDate: string } | null, void>({
    query: () => "/feedback-360/cycles/active",
    transformResponse: (response: { hasActiveCycle: boolean; activeCycleName?: string; activeCycleId?: number; endDate?: string }) => {
        if (response.hasActiveCycle && response.activeCycleId) {
            return {
                id: response.activeCycleId,
                name: response.activeCycleName || "",
                endDate: response.endDate || "",
            };
        }
        return null;
    },
    providesTags: ["Feedback360Cycle"],
}), 
    }),
    overrideExisting: false,
});

export const {
    useGetFeedback360CyclesQuery,
    useCreateCycleMutation,
    useGetCyclesQuery,
    useGetFeedback360CycleByIdQuery,
    useUpdateCycleMutation,
    useDeleteCycleMutation,
    useActivateFeedback360CycleMutation,
    useCompleteCycleMutation,
    useArchiveCycleMutation,
    useGenerateProvidersMutation,
    useSendInvitationsMutation,
    useGetProvidersQuery,
    useGetSubmissionStatusQuery,
    useResendInvitationMutation,
    useRemoveProviderMutation,
    useLazyCheckActiveCycleQuery,
    useCancelActivationMutation,
    useGetDefaultReminderSettingsQuery,  // ✅ NEW
    useGetActiveCycleQuery,  // ✅ NEW
    
} = feedback360CycleApi;