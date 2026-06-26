// // services/feedback360ResultService.ts - FIXED
// import { api } from "./api";

// export interface Feedback360ResultDTO {
//     id: number;
//     employeeId: number;
//     employeeName: string;
//     employeeStaffNo: string;
//     employeeDepartment: string;
//     employeePosition: string;
//     cycleId: number;
//     cycleName: string;
//     cyclePeriod: string;
//     totalScore: number;
//     rating: string;
//     recommendation: string;
//     submittedAt: string;
//     providerCount: number;
//     submittedCount: number;
// }

// export interface Feedback360ResultDetailDTO {
//     id: number;
//     employeeId: number;
//     employeeName: string;
//     employeeStaffNo: string;
//     employeeDepartment: string;
//     employeePosition: string;
//     cycleId: number;
//     cycleName: string;
//     cyclePeriod: string;
//     totalScore: number;
//     rating: string;
//     recommendation: string;
//     submittedAt: string;
//     providerBreakdown: {
//         total: number;
//         submitted: number;
//         pending: number;
//         manager: number;
//         peers: number;
//         subordinates: number;
//         self: number;
//     };
//     criteriaScores?: Array<{
//         criteria: string;
//         averageRating: number;
//         managerRating: number | null;
//         peerRating: number | null;
//         subordinateRating: number | null;
//         selfRating: number | null;
//     }>;
//     comments?: Array<{
//         role: string;
//         comment: string;
//         criteriaName?: string;
//         commentType?: string;
//         isAnonymous: boolean;
//         providerName?: string;
//         providerStaffNo?: string;
//         providerPosition?: string;
//         providerDepartment?: string;
//         rating?: number;
//         providerScore?: number;
//     }>;
//     formTemplateId?: number;
//     formTemplateName?: string;
//     formVersion?: number;
//     ratingScaleDefinition?: string;
//     ratingScaleId?: number;
//     ratingScaleName?: string;
//     formulaId?: number;
//     formulaName?: string;
//     formulaExpression?: string;
//     formulaDescription?: string;
//     maxRating?: number;
//     minScore?: number;
//     maxScore?: number;
//     clampMin?: number;
//     clampMax?: number;
//     decimalPlaces?: number;
// }

// export const feedback360ResultApi = api.injectEndpoints({
//     endpoints: (builder) => ({

//         // ✅ FIXED: Route to correct endpoint based on scope
//         getResults: builder.query<{
//             content: Feedback360ResultDTO[];
//             totalPages: number;
//             totalElements: number;
//             number: number;
//             size: number;
//         }, {
//             page?: number;
//             size?: number;
//             search?: string;
//             cycleId?: number;
//             departmentId?: number;
//             scope?: string;
//         }>({
//             query: (params) => {
//                 const scope = params.scope || 'OWN';
                
//                 // ✅ CRITICAL FIX: Route to correct endpoint based on scope
//                 if (scope === 'OWN') {
//                     return {
//                         url: "/feedback-360/results/my/paginated",
//                         params: {
//                             page: params.page || 0,
//                             size: params.size || 10,
//                             search: params.search,
//                         },
//                     };
//                 } else if (scope === 'TEAM') {
//                     return {
//                         url: "/feedback-360/results/team",
//                         params: {
//                             page: params.page || 0,
//                             size: params.size || 10,
//                             search: params.search,
//                             cycleId: params.cycleId,
//                         },
//                     };
//                 } else {
//                     // ALL scope - admin view
//                     return {
//                         url: "/feedback-360/results",
//                         params: {
//                             page: params.page || 0,
//                             size: params.size || 10,
//                             search: params.search,
//                             cycleId: params.cycleId,
//                             departmentId: params.departmentId,
//                         },
//                     };
//                 }
//             },
//             providesTags: ["Feedback360Result"],
//         }),

//         getResultDetail: builder.query<Feedback360ResultDetailDTO, number>({
//             query: (id) => `/feedback-360/results/${id}`,
//             providesTags: (_result, _error, id) => [{ type: "Feedback360Result", id }],
//         }),

//         getResultByEmployeeAndCycle: builder.query<Feedback360ResultDetailDTO, { employeeId: number; cycleId: number }>({
//             query: ({ employeeId, cycleId }) => `/feedback-360/results/employee/${employeeId}/cycle/${cycleId}`,
//             providesTags: ["Feedback360Result"],
//         }),

//         getMyResults: builder.query<Feedback360ResultDTO[], void>({
//             query: () => "/feedback-360/results/my",
//             providesTags: ["Feedback360Result"],
//         }),

//         getTeamResults: builder.query<Feedback360ResultDTO[], { page?: number; size?: number; search?: string }>({
//             query: (params) => ({
//                 url: "/feedback-360/results/team",
//                 params: {
//                     page: params.page || 0,
//                     size: params.size || 10,
//                     search: params.search,
//                 },
//             }),
//             providesTags: ["Feedback360Result"],
//         }),

//         // ✅ FIXED: Export routes based on scope
//         exportResults: builder.query<Blob, { cycleId?: number; departmentId?: number; scope?: string }>({
//             query: (params) => ({
//                 url: "/feedback-360/results/export",
//                 params: {
//                     cycleId: params.cycleId,
//                     departmentId: params.departmentId,
//                     scope: params.scope,
//                 },
//                 responseHandler: (response: Response) => response.blob(),
//             }),
//         }),

//         getResultCycles: builder.query<Array<{ id: number; name: string; period: string }>, void>({
//             query: () => "/feedback-360/results/cycles",
//             providesTags: ["Feedback360Cycle"],
//         }),

//         getResultSummary: builder.query<{
//             totalParticipants: number;
//             averageScore: number;
//             ratingDistribution: Record<string, number>;
//         }, { cycleId?: number }>({
//             query: (params) => ({
//                 url: "/feedback-360/results/summary",
//                 params: params,
//             }),
//             providesTags: ["Feedback360Result"],
//         }),

//         generateReport: builder.mutation<Blob, { employeeId: number; cycleId: number }>({
//             query: ({ employeeId, cycleId }) => ({
//                 url: `/feedback-360/results/${employeeId}/cycle/${cycleId}/report`,
//                 method: "POST",
//                 responseHandler: (response: Response) => response.blob(),
//             }),
//         }),
//     }),
//     overrideExisting: false,
// });

// export const {
//     useGetResultsQuery,
//     useGetResultDetailQuery,
//     useGetResultByEmployeeAndCycleQuery,
//     useGetMyResultsQuery,
//     useGetTeamResultsQuery,
//     useLazyExportResultsQuery,
//     useGetResultCyclesQuery,
//     useGetResultSummaryQuery,
//     useGenerateReportMutation,
// } = feedback360ResultApi;

// services/feedback360ResultService.ts - FIXED
import { api } from "./api";

export interface Feedback360ResultDTO {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    employeeDepartment: string;
    employeePosition: string;
    cycleId: number;
    cycleName: string;
    cyclePeriod: string;
    totalScore: number;
    rating: string;
    recommendation: string;
    submittedAt: string;
    providerCount: number;
    submittedCount: number;
}

export interface Feedback360ResultDetailDTO {
    id: number;
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    employeeDepartment: string;
    employeePosition: string;
    cycleId: number;
    cycleName: string;
    cyclePeriod: string;
    totalScore: number;
    rating: string;
    recommendation: string;
    submittedAt: string;
    providerBreakdown: {
        total: number;
        submitted: number;
        pending: number;
        manager: number;
        peers: number;
        subordinates: number;
        self: number;
    };
    criteriaScores?: Array<{
        criteria: string;
        averageRating: number;
        managerRating: number | null;
        peerRating: number | null;
        subordinateRating: number | null;
        selfRating: number | null;
    }>;
    comments?: Array<{
        role: string;
        comment: string;
        criteriaName?: string;
        commentType?: string;
        isAnonymous: boolean;
        providerName?: string;
        providerStaffNo?: string;
        providerPosition?: string;
        providerDepartment?: string;
        rating?: number;
        providerScore?: number;
    }>;
    formTemplateId?: number;
    formTemplateName?: string;
    formVersion?: number;
    ratingScaleDefinition?: string;
    ratingScaleId?: number;
    ratingScaleName?: string;
    formulaId?: number;
    formulaName?: string;
    formulaExpression?: string;
    formulaDescription?: string;
    maxRating?: number;
    minScore?: number;
    maxScore?: number;
    clampMin?: number;
    clampMax?: number;
    decimalPlaces?: number;
}

export const feedback360ResultApi = api.injectEndpoints({
    endpoints: (builder) => ({

        getResults: builder.query<{
            content: Feedback360ResultDTO[];
            totalPages: number;
            totalElements: number;
            number: number;
            size: number;
        }, {
            page?: number;
            size?: number;
            search?: string;
            cycleId?: number;
            departmentId?: number;
            scope?: string;
        }>({
            query: (params) => {
                const scope = params.scope || 'OWN';
                
                if (scope === 'OWN') {
                    return {
                        url: "/feedback-360/results/my/paginated",
                        params: {
                            page: params.page || 0,
                            size: params.size || 10,
                            search: params.search,
                        },
                    };
                } else if (scope === 'TEAM') {
                    const teamParams: any = {
                        page: params.page || 0,
                        size: params.size || 10,
                        search: params.search,
                    };
                    if (params.cycleId) teamParams.cycleId = params.cycleId;
                    return {
                        url: "/feedback-360/results/team",
                        params: teamParams,
                    };
                } else {
                    const allParams: any = {
                        page: params.page || 0,
                        size: params.size || 10,
                        search: params.search,
                    };
                    if (params.cycleId) allParams.cycleId = params.cycleId;
                    if (params.departmentId) allParams.departmentId = params.departmentId;
                    return {
                        url: "/feedback-360/results",
                        params: allParams,
                    };
                }
            },
            providesTags: ["Feedback360Result"],
        }),

        getResultDetail: builder.query<Feedback360ResultDetailDTO, number>({
            query: (id) => `/feedback-360/results/${id}`,
            providesTags: (_result, _error, id) => [{ type: "Feedback360Result", id }],
        }),

        getResultByEmployeeAndCycle: builder.query<Feedback360ResultDetailDTO, { employeeId: number; cycleId: number }>({
            query: ({ employeeId, cycleId }) => `/feedback-360/results/employee/${employeeId}/cycle/${cycleId}`,
            providesTags: ["Feedback360Result"],
        }),

        getMyResults: builder.query<Feedback360ResultDTO[], void>({
            query: () => "/feedback-360/results/my",
            providesTags: ["Feedback360Result"],
        }),

        getTeamResults: builder.query<Feedback360ResultDTO[], { page?: number; size?: number; search?: string }>({
            query: (params) => ({
                url: "/feedback-360/results/team",
                params: {
                    page: params.page || 0,
                    size: params.size || 10,
                    search: params.search,
                },
            }),
            providesTags: ["Feedback360Result"],
        }),

        exportResults: builder.query<Blob, { cycleId?: number; departmentId?: number; scope?: string }>({
            query: (params) => ({
                url: "/feedback-360/results/export",
                params: {
                    cycleId: params.cycleId,
                    departmentId: params.departmentId,
                    scope: params.scope,
                },
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        // ✅ Get cycles - returns all cycles with status
        getResultCycles: builder.query<Array<{ id: number; name: string; period: string; status?: string }>, void>({
            query: () => "/feedback-360/results/cycles",
            providesTags: ["Feedback360Cycle"],
        }),

        getResultSummary: builder.query<{
            totalParticipants: number;
            averageScore: number;
            ratingDistribution: Record<string, number>;
        }, { cycleId?: number }>({
            query: (params) => ({
                url: "/feedback-360/results/summary",
                params: params,
            }),
            providesTags: ["Feedback360Result"],
        }),

        generateReport: builder.mutation<Blob, { employeeId: number; cycleId: number }>({
            query: ({ employeeId, cycleId }) => ({
                url: `/feedback-360/results/${employeeId}/cycle/${cycleId}/report`,
                method: "POST",
                responseHandler: (response: Response) => response.blob(),
            }),
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetResultsQuery,
    useGetResultDetailQuery,
    useGetResultByEmployeeAndCycleQuery,
    useGetMyResultsQuery,
    useGetTeamResultsQuery,
    useLazyExportResultsQuery,
    useGetResultCyclesQuery,
    useGetResultSummaryQuery,
    useGenerateReportMutation,
} = feedback360ResultApi;