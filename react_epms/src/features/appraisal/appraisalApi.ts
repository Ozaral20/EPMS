// import { api } from "../../services/api";
// import type {
//   AppraisalFormTemplate,
//   CreateAppraisalFormRequest,
//   UpdateAppraisalFormRequest,
//   AppraisalCycle,
//   CreateAppraisalCycleRequest,
//   AppraisalAssignment,
//   CreateAppraisalAssignmentRequest,
//   RatingScale,
//   FormulaConfigDTO,
//   ScoreCalculationResult,
// } from "./appraisalTypes";

// export const appraisalApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // ==================== Appraisal Form Templates ====================

//     getAppraisalForms: builder.query<AppraisalFormTemplate[], void>({
//       query: () => "/appraisal/forms",
//       providesTags: ["AppraisalForm"],
//     }),

//     getAppraisalFormById: builder.query<AppraisalFormTemplate, number>({
//       query: (id) => `/appraisal/forms/${id}`,
//       providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
//     }),

//     createAppraisalForm: builder.mutation<
//       AppraisalFormTemplate,
//       CreateAppraisalFormRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/forms",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     updateAppraisalForm: builder.mutation<
//       AppraisalFormTemplate,
//       { id: number; data: UpdateAppraisalFormRequest }
//     >({
//       query: ({ id, data }) => ({
//         url: `/appraisal/forms/${id}`,
//         method: "PUT",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     deleteAppraisalForm: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/appraisal/forms/${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     getAllAppraisalFormsIncludingInactive: builder.query<
//       AppraisalFormTemplate[],
//       void
//     >({
//       query: () => "/appraisal/forms/all",
//       providesTags: ["AppraisalForm"],
//     }),

//     reactivateAppraisalForm: builder.mutation<AppraisalFormTemplate, number>({
//       query: (id) => ({
//         url: `/appraisal/forms/${id}/reactivate`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     getAppraisalFormVersions: builder.query<AppraisalFormTemplate[], number>({
//       query: (id) => `/appraisal/forms/${id}/versions`,
//       providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
//     }),

//     // ==================== Formula Integration Endpoints ====================

//     /**
//      * Get all available formulas for APPRAISAL module
//      * Used in form creation/editing dropdown
//      */
//     getAvailableFormulas: builder.query<FormulaConfigDTO[], void>({
//       query: () => "/appraisal/forms/available-formulas",
//       providesTags: ["Formula"],
//     }),

//     /**
//      * Get formula configuration for a specific form
//      * Used to display formula details on form detail page
//      */
//     getFormFormula: builder.query<FormulaConfigDTO | null, number>({
//       query: (formId) => `/appraisal/forms/${formId}/formula`,
//       providesTags: (result, error, formId) => [
//         { type: "Formula", id: formId },
//       ],
//     }),

//     /**
//      * Calculate score for an appraisal form using its configured formula
//      * Used when submitting/calculating ratings
//      */
//     calculateFormScore: builder.mutation<
//       ScoreCalculationResult,
//       { formId: number; ratings: Record<number, number> }
//     >({
//       query: ({ formId, ratings }) => ({
//         url: `/appraisal/forms/${formId}/calculate`,
//         method: "POST",
//         body: ratings,
//       }),
//     }),

//     /**
//      * Preview score calculation with sample data
//      * Used for testing formulas before finalizing
//      */
//     previewFormScore: builder.mutation<
//       ScoreCalculationResult,
//       { formId: number; sampleRatings: Record<string, any> }
//     >({
//       query: ({ formId, sampleRatings }) => ({
//         url: `/appraisal/forms/${formId}/preview`,
//         method: "POST",
//         body: sampleRatings,
//       }),
//     }),

//     // ==================== Appraisal Cycles ====================

//     getAppraisalCycles: builder.query<AppraisalCycle[], void>({
//       query: () => "/appraisal/cycles",
//       providesTags: ["AppraisalCycle"],
//     }),

//     getActiveCycles: builder.query<AppraisalCycle[], void>({
//       query: () => "/appraisal/cycles/active",
//       providesTags: ["AppraisalCycle"],
//     }),

//     getCyclesByType: builder.query<AppraisalCycle[], string>({
//       query: (type) => `/appraisal/cycles/type/${type}`,
//       providesTags: ["AppraisalCycle"],
//     }),

//     getCycleById: builder.query<AppraisalCycle, number>({
//       query: (id) => `/appraisal/cycles/${id}`,
//       providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
//     }),

//     getAppraisalCycleVersions: builder.query<AppraisalCycle[], number>({
//       query: (id) => `/appraisal/cycles/${id}/versions`,
//       providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
//     }),

//     createAppraisalCycle: builder.mutation<
//       AppraisalCycle,
//       CreateAppraisalCycleRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/cycles",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     activateCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/activate`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     closeCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/close`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     manualCloseCycle: builder.mutation<
//       AppraisalCycle,
//       { id: number; reason: string }
//     >({
//       query: ({ id, reason }) => ({
//         url: `/appraisal/cycles/${id}/manual-close?reason=${encodeURIComponent(reason)}`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     reopenCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/reopen`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     updateCycleDates: builder.mutation<
//       AppraisalCycle,
//       { id: number; startDate: string; endDate: string }
//     >({
//       query: ({ id, startDate, endDate }) => ({
//         url: `/appraisal/cycles/${id}/dates?startDate=${startDate}&endDate=${endDate}`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     // ==================== Appraisal Assignments ====================

//     getAppraisalAssignments: builder.query<AppraisalAssignment[], void>({
//       query: () => "/appraisal/assignments",
//       providesTags: ["AppraisalAssignment"],
//     }),

//     createAppraisalAssignment: builder.mutation<
//       AppraisalAssignment,
//       CreateAppraisalAssignmentRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/assignments",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalAssignment"],
//     }),

//     deleteAppraisalAssignment: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/appraisal/assignments/${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: ["AppraisalAssignment"],
//     }),

//     getAppraisalAssignmentById: builder.query<AppraisalAssignment, number>({
//       query: (id) => `/appraisal/assignments/${id}`,
//       providesTags: (result, error, id) => [
//         { type: "AppraisalAssignment", id },
//       ],
//     }),

//     // ==================== Rating Scales ====================

//     getRatingScales: builder.query<RatingScale[], string>({
//       query: (type) => `/rating-scales?type=${type}`,
//       providesTags: ["RatingScale"],
//     }),
//   }),
// });

// // Export hooks
// export const {
//   // Form hooks
//   useGetAppraisalFormsQuery,
//   useGetAllAppraisalFormsIncludingInactiveQuery,
//   useReactivateAppraisalFormMutation,
//   useGetAppraisalFormVersionsQuery,
//   useGetAppraisalFormByIdQuery,
//   useCreateAppraisalFormMutation,
//   useUpdateAppraisalFormMutation,
//   useDeleteAppraisalFormMutation,

//   // Formula hooks
//   useGetAvailableFormulasQuery,
//   useGetFormFormulaQuery,
//   useCalculateFormScoreMutation,
//   usePreviewFormScoreMutation,

//   // Cycle hooks
//   useGetAppraisalCyclesQuery,
//   useGetActiveCyclesQuery,
//   useGetCyclesByTypeQuery,
//   useGetCycleByIdQuery,
//   useGetAppraisalCycleVersionsQuery,
//   useCreateAppraisalCycleMutation,
//   useActivateCycleMutation,
//   useCloseCycleMutation,
//   useManualCloseCycleMutation,
//   useReopenCycleMutation,
//   useUpdateCycleDatesMutation,

//   // Assignment hooks
//   useGetAppraisalAssignmentsQuery,
//   useCreateAppraisalAssignmentMutation,
//   useDeleteAppraisalAssignmentMutation,
//   useGetAppraisalAssignmentByIdQuery,

//   // Rating scale hooks
//   useGetRatingScalesQuery,
// } = appraisalApi;

// src/features/appraisal/appraisalApi.ts
// Add this new import and mutation to your existing file

// import { api } from "../../services/api";
// import type {
//   AppraisalFormTemplate,
//   CreateAppraisalFormRequest,
//   UpdateAppraisalFormRequest,
//   AppraisalCycle,
//   CreateAppraisalCycleRequest,
//   AppraisalAssignment,
//   CreateAppraisalAssignmentRequest,
//   RatingScale,
//   FormulaConfigDTO,
//   ScoreCalculationResult,
//   // NEW imports
//   CreateCycleWithAssignmentsRequest,
//   CycleWithAssignmentsResponse,
// } from "./appraisalTypes";

// export const appraisalApi = api.injectEndpoints({
//   endpoints: (builder) => ({
//     // ==================== Form Templates (existing) ====================
//     getAppraisalForms: builder.query<AppraisalFormTemplate[], void>({
//       query: () => "/appraisal/forms",
//       providesTags: ["AppraisalForm"],
//     }),

//     getAppraisalFormById: builder.query<AppraisalFormTemplate, number>({
//       query: (id) => `/appraisal/forms/${id}`,
//       providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
//     }),

//     createAppraisalForm: builder.mutation<
//       AppraisalFormTemplate,
//       CreateAppraisalFormRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/forms",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     updateAppraisalForm: builder.mutation<
//       AppraisalFormTemplate,
//       { id: number; data: UpdateAppraisalFormRequest }
//     >({
//       query: ({ id, data }) => ({
//         url: `/appraisal/forms/${id}`,
//         method: "PUT",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     deleteAppraisalForm: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/appraisal/forms/${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     getAllAppraisalFormsIncludingInactive: builder.query<
//       AppraisalFormTemplate[],
//       void
//     >({
//       query: () => "/appraisal/forms/all",
//       providesTags: ["AppraisalForm"],
//     }),

//     reactivateAppraisalForm: builder.mutation<AppraisalFormTemplate, number>({
//       query: (id) => ({
//         url: `/appraisal/forms/${id}/reactivate`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalForm"],
//     }),

//     getAppraisalFormVersions: builder.query<AppraisalFormTemplate[], number>({
//       query: (id) => `/appraisal/forms/${id}/versions`,
//       providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
//     }),

//     // ==================== Formula Endpoints (existing) ====================
//     getAvailableFormulas: builder.query<FormulaConfigDTO[], void>({
//       query: () => "/appraisal/forms/available-formulas",
//       providesTags: ["Formula"],
//     }),

//     getFormulasByModule: builder.query<FormulaConfigDTO[], string>({
//       query: (moduleType) => `/formulas/module/${moduleType}`,
//       providesTags: ["Formula"],
//     }),

//     getFormFormula: builder.query<FormulaConfigDTO | null, number>({
//       query: (formId) => `/appraisal/forms/${formId}/formula`,
//       providesTags: (result, error, formId) => [
//         { type: "Formula", id: formId },
//       ],
//     }),

//     calculateFormScore: builder.mutation<
//       ScoreCalculationResult,
//       { formId: number; ratings: Record<number, number> }
//     >({
//       query: ({ formId, ratings }) => ({
//         url: `/appraisal/forms/${formId}/calculate`,
//         method: "POST",
//         body: ratings,
//       }),
//     }),

//     previewFormScore: builder.mutation<
//       ScoreCalculationResult,
//       { formId: number; sampleRatings: Record<string, any> }
//     >({
//       query: ({ formId, sampleRatings }) => ({
//         url: `/appraisal/forms/${formId}/preview`,
//         method: "POST",
//         body: sampleRatings,
//       }),
//     }),

//     // ==================== Appraisal Cycles (existing) ====================
//     getAppraisalCycles: builder.query<AppraisalCycle[], void>({
//       query: () => "/appraisal/cycles",
//       providesTags: ["AppraisalCycle"],
//     }),

//     getActiveCycles: builder.query<AppraisalCycle[], void>({
//       query: () => "/appraisal/cycles/active",
//       providesTags: ["AppraisalCycle"],
//     }),

//     getCyclesByType: builder.query<AppraisalCycle[], string>({
//       query: (type) => `/appraisal/cycles/type/${type}`,
//       providesTags: ["AppraisalCycle"],
//     }),

//     getCycleById: builder.query<AppraisalCycle, number>({
//       query: (id) => `/appraisal/cycles/${id}`,
//       providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
//     }),

//     getAppraisalCycleVersions: builder.query<AppraisalCycle[], number>({
//       query: (id) => `/appraisal/cycles/${id}/versions`,
//       providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
//     }),

//     createAppraisalCycle: builder.mutation<
//       AppraisalCycle,
//       CreateAppraisalCycleRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/cycles",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     activateCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/activate`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     closeCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/close`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     manualCloseCycle: builder.mutation<
//       AppraisalCycle,
//       { id: number; reason: string }
//     >({
//       query: ({ id, reason }) => ({
//         url: `/appraisal/cycles/${id}/manual-close?reason=${encodeURIComponent(reason)}`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     reopenCycle: builder.mutation<AppraisalCycle, number>({
//       query: (id) => ({
//         url: `/appraisal/cycles/${id}/reopen`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     updateCycleDates: builder.mutation<
//       AppraisalCycle,
//       { id: number; startDate: string; endDate: string }
//     >({
//       query: ({ id, startDate, endDate }) => ({
//         url: `/appraisal/cycles/${id}/dates?startDate=${startDate}&endDate=${endDate}`,
//         method: "PUT",
//       }),
//       invalidatesTags: ["AppraisalCycle"],
//     }),

//     // ==================== NEW: Create Cycle With Assignments ====================
//     createCycleWithAssignments: builder.mutation<
//       CycleWithAssignmentsResponse,
//       CreateCycleWithAssignmentsRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/cycles/with-assignments",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalCycle", "AppraisalAssignment"],
//     }),

//     // ==================== Appraisal Assignments (existing) ====================
//     getAppraisalAssignments: builder.query<AppraisalAssignment[], void>({
//       query: () => "/appraisal/assignments",
//       providesTags: ["AppraisalAssignment"],
//     }),

//     createAppraisalAssignment: builder.mutation<
//       AppraisalAssignment,
//       CreateAppraisalAssignmentRequest
//     >({
//       query: (data) => ({
//         url: "/appraisal/assignments",
//         method: "POST",
//         body: data,
//       }),
//       invalidatesTags: ["AppraisalAssignment"],
//     }),

//     deleteAppraisalAssignment: builder.mutation<void, number>({
//       query: (id) => ({
//         url: `/appraisal/assignments/${id}`,
//         method: "DELETE",
//       }),
//       invalidatesTags: ["AppraisalAssignment"],
//     }),

//     getAppraisalAssignmentById: builder.query<AppraisalAssignment, number>({
//       query: (id) => `/appraisal/assignments/${id}`,
//       providesTags: (result, error, id) => [
//         { type: "AppraisalAssignment", id },
//       ],
//     }),

//     // ==================== Rating Scales (existing) ====================
//     getRatingScales: builder.query<RatingScale[], string>({
//       query: (type) => `/rating-scales?type=${type}`,
//       providesTags: ["RatingScale"],
//     }),
//   }),
// });

// // Export hooks (ADD the new hook)
// export const {
//   // Form hooks
//   useGetAppraisalFormsQuery,
//   useGetAllAppraisalFormsIncludingInactiveQuery,
//   useReactivateAppraisalFormMutation,
//   useGetAppraisalFormVersionsQuery,
//   useGetAppraisalFormByIdQuery,
//   useCreateAppraisalFormMutation,
//   useUpdateAppraisalFormMutation,
//   useDeleteAppraisalFormMutation,

//   // Formula hooks
//   useGetAvailableFormulasQuery,
//   useGetFormFormulaQuery,
//   useCalculateFormScoreMutation,
//   usePreviewFormScoreMutation,
//   useGetFormulasByModuleQuery,
//   // Cycle hooks
//   useGetAppraisalCyclesQuery,
//   useGetActiveCyclesQuery,
//   useGetCyclesByTypeQuery,
//   useGetCycleByIdQuery,
//   useGetAppraisalCycleVersionsQuery,
//   useCreateAppraisalCycleMutation,
//   useActivateCycleMutation,
//   useCloseCycleMutation,
//   useManualCloseCycleMutation,
//   useReopenCycleMutation,
//   useUpdateCycleDatesMutation,

//   // NEW hook
//   useCreateCycleWithAssignmentsMutation,

//   // Assignment hooks
//   useGetAppraisalAssignmentsQuery,
//   useCreateAppraisalAssignmentMutation,
//   useDeleteAppraisalAssignmentMutation,
//   useGetAppraisalAssignmentByIdQuery,

//   // Rating scale hooks
//   useGetRatingScalesQuery,
// } = appraisalApi;

import { api } from "../../services/api";
import type {
  AppraisalFormTemplate,
  CreateAppraisalFormRequest,
  UpdateAppraisalFormRequest,
  AppraisalCycle,
  CreateAppraisalCycleRequest,
  AppraisalAssignment,
  CreateAppraisalAssignmentRequest,
  RatingScale,
  FormulaConfigDTO,
  ScoreCalculationResult,
  CycleWithAssignmentsResponse,
  CreateCycleWithAssignmentsRequest,
  CycleAssignment, // ✅ ADD THIS
  // ✅ ADD THESE  Minthant
  SaveAppraisalRequest,
  AppraisalResponse,
  AppraisalResultSummary,
  FinalPerformanceRating,
  HRReviewRequest,
  EmployeePerformanceDTO,
  PerformanceHistoryDTO,
  MyPerformanceDTO, // ✅ ADD THIS
  AllPerformanceEmployeeDTO,
  //Minthant
} from "./appraisalTypes";

export const appraisalApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ==================== Form Templates (existing) ====================
    getAppraisalForms: builder.query<AppraisalFormTemplate[], void>({
      query: () => "/appraisal/forms",
      providesTags: ["AppraisalForm"],
    }),

    getAppraisalFormById: builder.query<AppraisalFormTemplate, number>({
      query: (id) => `/appraisal/forms/${id}`,
      providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
    }),

    createAppraisalForm: builder.mutation<
      AppraisalFormTemplate,
      CreateAppraisalFormRequest
    >({
      query: (data) => ({
        url: "/appraisal/forms",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalForm"],
    }),

    updateAppraisalForm: builder.mutation<
      AppraisalFormTemplate,
      { id: number; data: UpdateAppraisalFormRequest }
    >({
      query: ({ id, data }) => ({
        url: `/appraisal/forms/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AppraisalForm"],
    }),

    deleteAppraisalForm: builder.mutation<void, number>({
      query: (id) => ({
        url: `/appraisal/forms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AppraisalForm"],
    }),

    getAllAppraisalFormsIncludingInactive: builder.query<
      AppraisalFormTemplate[],
      void
    >({
      query: () => "/appraisal/forms/all",
      providesTags: ["AppraisalForm"],
    }),

    reactivateAppraisalForm: builder.mutation<AppraisalFormTemplate, number>({
      query: (id) => ({
        url: `/appraisal/forms/${id}/reactivate`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalForm"],
    }),

    getAppraisalFormVersions: builder.query<AppraisalFormTemplate[], number>({
      query: (id) => `/appraisal/forms/${id}/versions`,
      providesTags: (result, error, id) => [{ type: "AppraisalForm", id }],
    }),

    // ==================== Formula Endpoints (existing) ====================
    getAvailableFormulas: builder.query<FormulaConfigDTO[], void>({
      query: () => "/appraisal/forms/available-formulas",
      providesTags: ["Formula"],
    }),

    getFormulasByModule: builder.query<FormulaConfigDTO[], string>({
      query: (moduleType) => `/formulas/module/${moduleType}`,
      providesTags: ["Formula"],
    }),

    getFormFormula: builder.query<FormulaConfigDTO | null, number>({
      query: (formId) => `/appraisal/forms/${formId}/formula`,
      providesTags: (result, error, formId) => [
        { type: "Formula", id: formId },
      ],
    }),

    calculateFormScore: builder.mutation<
      ScoreCalculationResult,
      { formId: number; ratings: Record<number, number> }
    >({
      query: ({ formId, ratings }) => ({
        url: `/appraisal/forms/${formId}/calculate`,
        method: "POST",
        body: ratings,
      }),
    }),

    previewFormScore: builder.mutation<
      ScoreCalculationResult,
      { formId: number; sampleRatings: Record<string, any> }
    >({
      query: ({ formId, sampleRatings }) => ({
        url: `/appraisal/forms/${formId}/preview`,
        method: "POST",
        body: sampleRatings,
      }),
    }),

    // ==================== Appraisal Cycles (existing) ====================
    getAppraisalCycles: builder.query<AppraisalCycle[], void>({
      query: () => "/appraisal/cycles",
      providesTags: ["AppraisalCycle"],
    }),

    getActiveCycles: builder.query<AppraisalCycle[], void>({
      query: () => "/appraisal/cycles/active",
      providesTags: ["AppraisalCycle"],
    }),

    getCyclesByType: builder.query<AppraisalCycle[], string>({
      query: (type) => `/appraisal/cycles/type/${type}`,
      providesTags: ["AppraisalCycle"],
    }),

    getCycleById: builder.query<AppraisalCycle, number>({
      query: (id) => `/appraisal/cycles/${id}`,
      providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
    }),

    getAppraisalCycleVersions: builder.query<AppraisalCycle[], number>({
      query: (id) => `/appraisal/cycles/${id}/versions`,
      providesTags: (result, error, id) => [{ type: "AppraisalCycle", id }],
    }),

    createAppraisalCycle: builder.mutation<
      AppraisalCycle,
      CreateAppraisalCycleRequest
    >({
      query: (data) => ({
        url: "/appraisal/cycles",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    activateCycle: builder.mutation<AppraisalCycle, number>({
      query: (id) => ({
        url: `/appraisal/cycles/${id}/activate`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    closeCycle: builder.mutation<AppraisalCycle, number>({
      query: (id) => ({
        url: `/appraisal/cycles/${id}/close`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    manualCloseCycle: builder.mutation<
      AppraisalCycle,
      { id: number; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/appraisal/cycles/${id}/manual-close?reason=${encodeURIComponent(reason)}`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    reopenCycle: builder.mutation<AppraisalCycle, number>({
      query: (id) => ({
        url: `/appraisal/cycles/${id}/reopen`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    updateCycleDates: builder.mutation<
      AppraisalCycle,
      { id: number; startDate: string; endDate: string }
    >({
      query: ({ id, startDate, endDate }) => ({
        url: `/appraisal/cycles/${id}/dates?startDate=${startDate}&endDate=${endDate}`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    // ==================== NEW: Create Cycle With Assignments ====================
    createCycleWithAssignments: builder.mutation<
      CycleWithAssignmentsResponse,
      CreateCycleWithAssignmentsRequest
    >({
      query: (data) => ({
        url: "/appraisal/cycles/with-assignments",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalCycle", "AppraisalAssignment"],
    }),

    // ==================== ✅ NEW: Get Cycle Assignments ====================
   getCycleAssignments: builder.query<CycleAssignment[], number>({
  query: (cycleId) => `/appraisal/cycles/${cycleId}/assignments`,
  providesTags: (result, error, cycleId) => [
    { type: "AppraisalAssignment", id: `cycle-${cycleId}` },
  ],
}),

   

    // ==================== Appraisal Assignments (existing) ====================
    getAppraisalAssignments: builder.query<AppraisalAssignment[], void>({
      query: () => "/appraisal/assignments",
      providesTags: ["AppraisalAssignment"],
    }),

    createAppraisalAssignment: builder.mutation<
      AppraisalAssignment,
      CreateAppraisalAssignmentRequest
    >({
      query: (data) => ({
        url: "/appraisal/assignments",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalAssignment"],
    }),

    deleteAppraisalAssignment: builder.mutation<void, number>({
      query: (id) => ({
        url: `/appraisal/assignments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AppraisalAssignment"],
    }),

    getAppraisalAssignmentById: builder.query<AppraisalAssignment, number>({
      query: (id) => `/appraisal/assignments/${id}`,
      providesTags: (result, error, id) => [
        { type: "AppraisalAssignment", id },
      ],
    }),

    // ✅ Soft Delete
    softDeleteCycle: builder.mutation<AppraisalCycle, number>({
      query: (id) => ({
        url: `/appraisal/cycles/${id}/soft-delete`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),

    // ✅ Restore
    restoreCycle: builder.mutation<AppraisalCycle, number>({
      query: (id) => ({
        url: `/appraisal/cycles/${id}/restore`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalCycle"],
    }),
    // ==================== Rating Scales (existing) ====================
    getRatingScales: builder.query<RatingScale[], string>({
      query: (type) => `/rating-scales?type=${type}`,
      providesTags: ["RatingScale"],
    }),
    //By Minthant

    // ==================== APPRAISAL RESPONSE ENDPOINTS ====================

    /**
     * Save appraisal as draft
     */
    saveAppraisalDraft: builder.mutation<
      AppraisalResponse,
      SaveAppraisalRequest
    >({
      query: (data) => ({
        url: "/appraisal/responses/draft",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalResponse"],
    }),

    /**
     * Submit appraisal (auto-locks after submission)
     */
    submitAppraisal: builder.mutation<AppraisalResponse, SaveAppraisalRequest>({
      query: (data) => ({
        url: "/appraisal/responses/submit",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppraisalResponse"],
    }),

    /**
     * Get appraisal response by ID
     */
    getAppraisalResponse: builder.query<AppraisalResponse, number>({
      query: (id) => `/appraisal/responses/${id}`,
      providesTags: (result, error, id) => [{ type: "AppraisalResponse", id }],
    }),

    /**
     * Get appraisal response by employee and cycle
     */
    // getAppraisalResponseByEmployeeAndCycle: builder.query<
    //   AppraisalResponse,
    //   { employeeId: number; cycleId: number }
    // >({
    //   query: ({ employeeId, cycleId }) =>
    //     `/appraisal/responses/employee/${employeeId}/cycle/${cycleId}`,
    //   providesTags: ["AppraisalResponse"],
    // }),
    getAppraisalResponseByEmployeeAndCycle: builder.query<
      AppraisalResponse,
      { employeeId: number; cycleId: number }
    >({
      query: ({ employeeId, cycleId }) =>
        `/appraisal/responses/employee/${employeeId}/cycle/${cycleId}`,
      // ✅ Response ရဲ့ ID ကိုသုံးပြီး tag လုပ်ပါ
      providesTags: (result) =>
        result
          ? [{ type: "AppraisalResponse", id: result.id }] // ✅ Dynamic ID
          : ["AppraisalResponse"],
    }),

    /**
     * Lock an appraisal response
     */
    lockAppraisalResponse: builder.mutation<
      AppraisalResponse,
      { id: number; reason?: string }
    >({
      query: ({ id, reason = "Manual lock" }) => ({
        url: `/appraisal/responses/${id}/lock?reason=${encodeURIComponent(reason)}`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalResponse"],
    }),

    /**
     * Unlock an appraisal response (Admin only)
     */
    unlockAppraisalResponse: builder.mutation<
      AppraisalResponse,
      { id: number; reason?: string }
    >({
      query: ({ id, reason = "Admin unlock" }) => ({
        url: `/appraisal/responses/${id}/unlock?reason=${encodeURIComponent(reason)}`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalResponse"],
    }),
    //Min Thant
    // ✅ Get result summary for locked form
    getAppraisalResultSummary: builder.query<
      AppraisalResultSummary,
      { employeeId: number; cycleId: number }
    >({
      query: ({ employeeId, cycleId }) =>
        `/appraisal/results/summary/${employeeId}/${cycleId}`,
      providesTags: ["AppraisalResponse"],
    }),

    // ✅ Get final performance rating
    getFinalPerformanceRating: builder.query<
      FinalPerformanceRating,
      { employeeId: number; cycleId: number }
    >({
      query: ({ employeeId, cycleId }) =>
        `/appraisal/results/${employeeId}/${cycleId}`,
      providesTags: ["AppraisalResponse"],
    }),
    // Add this endpoint
    submitHRReview: builder.mutation<
      AppraisalResponse,
      { responseId: number; data: HRReviewRequest }
    >({
      query: ({ responseId, data }) => ({
        url: `/appraisal/responses/${responseId}/hr-review`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { responseId }) => [
        { type: "AppraisalResponse", id: responseId },
      ],
    }),
    //mt
    // Add these to your appraisalApi.ts
    getMyPerformance: builder.query<MyPerformanceDTO, void>({
      query: () => "/performance/my",
      providesTags: ["Performance"],
    }),

    getPerformanceHistory: builder.query<PerformanceHistoryDTO[], number>({
      query: (employeeId) => `/performance/history/${employeeId}`,
      providesTags: ["Performance"],
    }),

    getTeamPerformance: builder.query<
      EmployeePerformanceDTO[],
      number | undefined
    >({
      query: (cycleId) =>
        `/performance/team${cycleId ? `?cycleId=${cycleId}` : ""}`,
      providesTags: ["Performance"],
    }),
    /**
     * Get all employees performance results (for HR/Admin)
     * Requires VIEW_RESULT permission with ALL data scope
     */
    getAllPerformance: builder.query<
      EmployeePerformanceDTO[],
      { cycleId?: number; departmentId?: number; positionId?: number }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params.cycleId)
          queryParams.append("cycleId", params.cycleId.toString());
        if (params.departmentId)
          queryParams.append("departmentId", params.departmentId.toString());
        if (params.positionId)
          queryParams.append("positionId", params.positionId.toString());
        return `/performance/all${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      },
      providesTags: ["Performance"],
    }),

    /**
     * Get single employee performance detail
     * Requires VIEW_RESULT permission
     */
    getEmployeePerformance: builder.query<
      EmployeePerformanceDTO,
      { employeeId: number; cycleId?: number }
    >({
      query: ({ employeeId, cycleId }) =>
        `/performance/employee/${employeeId}${cycleId ? `?cycleId=${cycleId}` : ""}`,
      providesTags: (result, error, { employeeId }) => [
        { type: "Performance", id: `employee-${employeeId}` },
      ],
    }),
    // Add this new query
    getCycleEmployeesForAllPerformance: builder.query<
      AllPerformanceEmployeeDTO[],
      number
    >({
      query: (cycleId) => `/all-performance/cycle/${cycleId}`,
      providesTags: (result, error, cycleId) => [
        { type: "Performance", id: `all-performance-cycle-${cycleId}` },
      ],
    }),
    //Min Thant version
    // Get all versions of a form
    // ✅ FIX: Remove /api/v1/ prefix (baseUrl will add it)
    getFormVersions: builder.query<AppraisalFormTemplate[], number>({
      query: (formId) => `/appraisal/forms/${formId}/versions`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: "AppraisalForm" as const,
                id,
              })),
              { type: "AppraisalForm", id: "VERSIONS" },
            ]
          : [{ type: "AppraisalForm", id: "VERSIONS" }],
    }),

    // ✅ Already correct
    activateVersion: builder.mutation<AppraisalFormTemplate, number>({
      query: (formId) => ({
        url: `/appraisal/forms/${formId}/activate-version`,
        method: "PUT",
      }),
      invalidatesTags: ["AppraisalForm"],
    }),
  }),
});

// Export hooks
export const {
  // Form hooks
  useGetAppraisalFormsQuery,
  useGetAllAppraisalFormsIncludingInactiveQuery,
  useReactivateAppraisalFormMutation,
  useGetAppraisalFormVersionsQuery,
  useGetAppraisalFormByIdQuery,
  useCreateAppraisalFormMutation,
  useUpdateAppraisalFormMutation,
  useDeleteAppraisalFormMutation,

  // Formula hooks
  useGetAvailableFormulasQuery,
  useGetFormFormulaQuery,
  useCalculateFormScoreMutation,
  usePreviewFormScoreMutation,
  useGetFormulasByModuleQuery,

  // Cycle hooks
  useGetAppraisalCyclesQuery,
  useGetActiveCyclesQuery,
  useGetCyclesByTypeQuery,
  useGetCycleByIdQuery,
  useGetAppraisalCycleVersionsQuery,
  useCreateAppraisalCycleMutation,
  useActivateCycleMutation,
  useCloseCycleMutation,
  useManualCloseCycleMutation,
  useReopenCycleMutation,
  useUpdateCycleDatesMutation,

  // ✅ NEW hook
  useCreateCycleWithAssignmentsMutation,
  useGetCycleAssignmentsQuery, // ✅ ADD THIS

  // Assignment hooks
  useGetAppraisalAssignmentsQuery,
  useCreateAppraisalAssignmentMutation,
  useDeleteAppraisalAssignmentMutation,
  useGetAppraisalAssignmentByIdQuery,

  // Rating scale hooks
  useGetRatingScalesQuery,
  useSoftDeleteCycleMutation,
  useRestoreCycleMutation,

  //appraisal minthant
  // ✅ NEW: Appraisal Response hooks
  useSaveAppraisalDraftMutation,
  useSubmitAppraisalMutation,
  useGetAppraisalResponseQuery,
  useGetAppraisalResponseByEmployeeAndCycleQuery,
  useLockAppraisalResponseMutation,
  useUnlockAppraisalResponseMutation,

  // ✅✅✅ ADD THESE TWO
  useGetAppraisalResultSummaryQuery,
  useGetFinalPerformanceRatingQuery,
  useSubmitHRReviewMutation, // ✅ ADD THIS
  //Minthant
  useGetMyPerformanceQuery,
  useGetPerformanceHistoryQuery,
  useGetCycleEmployeesForAllPerformanceQuery,
  //appraisal version add
  useGetFormVersionsQuery,
  useActivateVersionMutation,
} = appraisalApi;
