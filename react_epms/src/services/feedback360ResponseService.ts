
// services/feedback360ResponseService.ts
import { api } from "./api";

export interface SubmitFeedbackDTO {
    cycleId: number;
    providerId: number;
    token: string;
    ratings: Record<string, number>;
    comments: Record<string, string>;
    additionalComments: string;
}

// ✅ Updated TokenValidationDTO to match backend
export interface TokenValidationDTO {
    valid: boolean;
    expired: boolean;
    alreadySubmitted: boolean;
    revieweeName?: string;
    revieweeStaffNo?: string;     
    revieweePosition?: string;   
    revieweeDepartment?: string;
    cycleName?: string;
    formId?: number;
    providerRole?: string;
    metadata?: {
        providerRole?: string;
        cycleId?: number;
        providerId?: number;
        revieweeId?: number;
        revieweeName?: string;
        cycleName?: string;
        formId?: number;
    };
}

export interface FeedbackResponseDTO {
    id: number;
    providerId: number;
    submittedAt: string;
    status: string;
}

export const feedback360ResponseApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // Validate invitation token
        validateToken: builder.query<TokenValidationDTO, { providerId: number; token: string }>({
            query: ({ providerId, token }) => ({
                url: `/feedback-360/response/validate/${providerId}?token=${token}`,
                method: "GET",
            }),
        }),
        
        // Submit feedback
        submitFeedback: builder.mutation<FeedbackResponseDTO, SubmitFeedbackDTO>({
            query: (data) => ({
                url: `/feedback-360/response/submit/${data.providerId}?token=${data.token}`,
                method: "POST",
                body: {
                    ratings: data.ratings,
                    comments: data.comments,
                    additionalComments: data.additionalComments,
                },
            }),
            invalidatesTags: ["Feedback360Provider"],
        }),
        
        // Get feedback status for provider
        getFeedbackStatus: builder.query<{ submitted: boolean; submittedAt?: string }, number>({
            query: (providerId) => `/feedback-360/response/status/${providerId}`,
            providesTags: (_result, _error, providerId) => [{ type: "Feedback360Provider", id: providerId }],
        }),
    }),
    overrideExisting: false,
});

export const {
    useValidateTokenQuery,
    useSubmitFeedbackMutation,
    useGetFeedbackStatusQuery,
    useLazyValidateTokenQuery,
} = feedback360ResponseApi;