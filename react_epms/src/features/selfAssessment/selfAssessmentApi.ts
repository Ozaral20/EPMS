// src/features/selfAssessment/selfAssessmentApi.ts
import { api } from "../../services/api";
import type {
  SelfAssessmentTemplate,
  CreateSelfAssessmentTemplateRequest,
  UpdateSelfAssessmentTemplateRequest,
  SelfAssessmentResponse,
  SubmitSelfAssessmentRequest,
  SelfAssessmentQuestion,
} from "./selfAssessmentTypes";

export const selfAssessmentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ✅ NEW: Get access type for a response
    getAccessType: builder.query<{ accessType: string }, number>({
      query: (responseId) =>
        `/self-assessment/responses/${responseId}/access-type`,
    }),
    // ==================== TEMPLATE ENDPOINTS ====================
    getSelfAssessmentAssignmentById: builder.query({
      query: (id: number) => `/appraisal/assignments/${id}`,
      transformResponse: (response: any) => response,
    }),

    getSelfAssessmentTemplates: builder.query<SelfAssessmentTemplate[], void>({
      query: () => "/self-assessment/templates",
      providesTags: ["SelfAssessmentTemplate"],
    }),

    getActiveSelfAssessmentTemplates: builder.query<
      SelfAssessmentTemplate[],
      void
    >({
      query: () => "/self-assessment/templates/active",
      providesTags: ["SelfAssessmentTemplate"],
    }),

    getSelfAssessmentTemplateById: builder.query<
      SelfAssessmentTemplate,
      number
    >({
      query: (id) => `/self-assessment/templates/${id}`,
      providesTags: (result, error, id) => [
        { type: "SelfAssessmentTemplate", id },
      ],
    }),

    getTemplateQuestions: builder.query<SelfAssessmentQuestion[], number>({
      query: (id) => `/self-assessment/templates/${id}/questions`,
      providesTags: (result, error, id) => [
        { type: "SelfAssessmentTemplate", id },
      ],
    }),

    createSelfAssessmentTemplate: builder.mutation<
      SelfAssessmentTemplate,
      CreateSelfAssessmentTemplateRequest
    >({
      query: (data) => ({
        url: "/self-assessment/templates",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SelfAssessmentTemplate"],
    }),

    updateSelfAssessmentTemplate: builder.mutation<
      SelfAssessmentTemplate,
      { id: number; data: UpdateSelfAssessmentTemplateRequest }
    >({
      query: ({ id, data }) => ({
        url: `/self-assessment/templates/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["SelfAssessmentTemplate"],
    }),

    toggleTemplateStatus: builder.mutation<SelfAssessmentTemplate, number>({
      query: (id) => ({
        url: `/self-assessment/templates/${id}/toggle-status`,
        method: "PATCH",
      }),
      invalidatesTags: ["SelfAssessmentTemplate"],
    }),

    // ==================== RESPONSE ENDPOINTS ====================

    saveSelfAssessmentDraft: builder.mutation<
      SelfAssessmentResponse,
      {
        templateId: number;
        appraisalCycleId: number;
        answers: any[];
        remarks?: string; // ✅ Add this
        signatureData?: string;
        signatureType?: string;
        assignmentId?: number; // ✅ ADD THIS
        signatureDate?: string; // ✅ ဒီတစ်ကြောင်း ထည့်ပါ
      }
    >({
      query: (data) => ({
        url: "/self-assessment/responses/draft",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SelfAssessmentResponse"],
    }),

    submitSelfAssessment: builder.mutation<
      SelfAssessmentResponse,
      {
        templateId: number;
        appraisalCycleId: number;
        answers: any[];
        remarks?: string; // ✅ Add this
        signatureData?: string;
        signatureType?: string;
        assignmentId?: number; // ✅ ADD THIS
        signatureDate?: string; // ✅ ဒီတစ်ကြောင်း ထည့်ပါ
      }
    >({
      query: (data) => ({
        url: "/self-assessment/responses/submit",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["SelfAssessmentResponse"],
    }),

    addManagerComments: builder.mutation<
      SelfAssessmentResponse,
      { responseId: number; comments: string }
    >({
      query: ({ responseId, comments }) => ({
        url: `/self-assessment/responses/${responseId}/comments?comments=${encodeURIComponent(comments)}`,
        method: "POST",
      }),
      invalidatesTags: ["SelfAssessmentResponse"],
    }),

    getMyCurrentSelfAssessment: builder.query<
      SelfAssessmentResponse | null,
      number
    >({
      query: (cycleId) =>
        `/self-assessment/responses/me/current?cycleId=${cycleId}`,
      providesTags: ["SelfAssessmentResponse"],
    }),

    getMySelfAssessments: builder.query<SelfAssessmentResponse[], void>({
      query: () => "/self-assessment/responses/me",
      providesTags: ["SelfAssessmentResponse"],
    }),

    getSelfAssessmentsByCycle: builder.query<SelfAssessmentResponse[], number>({
      query: (cycleId) => `/self-assessment/responses/cycle/${cycleId}`,
      providesTags: ["SelfAssessmentResponse"],
    }),

    importSelfAssessmentTemplate: builder.mutation<
      SelfAssessmentTemplate,
      FormData
    >({
      query: (formData) => ({
        url: "/self-assessment/templates/import",
        method: "POST",
        body: formData,
        formData: true,
      }),
      invalidatesTags: ["SelfAssessmentTemplate"],
    }),
    // ==================== ✅ NEW: MANAGER REVIEW ENDPOINTS ====================

    /**
     * Get self assessment response by ID (for manager review)
     * Fetches employee's submitted self assessment with all answers
     */
    getSelfAssessmentResponseById: builder.query<
      SelfAssessmentResponse,
      number
    >({
      query: (responseId) => `/self-assessment/responses/${responseId}`,
      providesTags: (result, error, id) => [
        { type: "SelfAssessmentResponse", id },
      ],
    }),

    /**
     * Submit manager review for a self assessment response
     * Saves manager's comment, signature, and updates status to REVIEWED
     */
    submitManagerReview: builder.mutation<
      SelfAssessmentResponse,
      {
        responseId: number;
        managerComment: string;
        managerSignature: string;
        managerSignatureType: string;
        managerSignatureDate: string;
      }
    >({
      query: ({
        responseId,
        managerComment,
        managerSignature,
        managerSignatureType,
        managerSignatureDate,
      }) => ({
        url: `/self-assessment/responses/${responseId}/manager-review`,
        method: "POST",
        body: {
          managerComment,
          managerSignature,
          managerSignatureType,
          managerSignatureDate,
        },
      }),
      invalidatesTags: ["SelfAssessmentResponse"],
    }),
    // version
    getTemplateVersions: builder.query<SelfAssessmentTemplate[], number>({
      query: (id) => `/self-assessment/templates/${id}/versions`,
      providesTags: ["SelfAssessmentTemplate"],
    }),

    activateTemplateVersion: builder.mutation<SelfAssessmentTemplate, number>({
      query: (id) => ({
        url: `/self-assessment/templates/${id}/activate-version`,
        method: "PUT",
      }),
      invalidatesTags: ["SelfAssessmentTemplate"],
    }),
  }),
});

export const {
  useGetSelfAssessmentTemplatesQuery,
  useGetActiveSelfAssessmentTemplatesQuery,
  useGetSelfAssessmentTemplateByIdQuery,
  useGetTemplateQuestionsQuery,
  useCreateSelfAssessmentTemplateMutation,
  useUpdateSelfAssessmentTemplateMutation,
  useToggleTemplateStatusMutation,
  useImportSelfAssessmentTemplateMutation,
  useSaveSelfAssessmentDraftMutation,
  useSubmitSelfAssessmentMutation,
  useAddManagerCommentsMutation,
  useGetMyCurrentSelfAssessmentQuery,
  useGetMySelfAssessmentsQuery,
  useGetSelfAssessmentsByCycleQuery,
  useGetSelfAssessmentAssignmentByIdQuery,
  // ✅ NEW EXPORTS
  useGetSelfAssessmentResponseByIdQuery,
  useSubmitManagerReviewMutation,
  useGetAccessTypeQuery, //here
} = selfAssessmentApi;
