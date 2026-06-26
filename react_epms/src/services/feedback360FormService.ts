import { api } from "./api";

export interface Feedback360FormDTO {
    id: number;
    name: string;
    description: string;
    version: number;
    criteria: string;
    ratingScale: string;
    includeComments: boolean;
    isEditable: boolean;
    isDeleted: boolean;
    isActive: boolean;
    createdByAdminId: number;
    createdByAdminName: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string;
    deletedReason: string;
    formulaId?: number;         
    formulaName?: string;   
    formulaExpression?: string;
    ratingScaleId?: number;   
    ratingScaleName?: string;  
    ratingScaleDefinition?: string; 
    canEdit: boolean;
    usedInCycles: boolean;
    editBlockReason?: string;
}

export interface Feedback360FormVersionDTO {
    id: number;
    formId: number;
    version: number;
    name: string;
    description: string;
    criteria: string;
    ratingScale: string;
    includeComments: boolean;
    isEditable: boolean;
    changedByAdminId: number;
    changedByAdminName: string;
    changeReason: string;
    changedAt: string;
    isCurrent: boolean;
}

export interface CreateFeedback360FormDTO {
    name: string;
    description?: string;
    criteria: string;
    ratingScale?: string;
    includeComments?: boolean;
    isEditable?: boolean;
    formulaId?: number;
    ratingScaleId?: number; 
}

export interface UpdateFeedback360FormDTO {
    id: number;
    name?: string;
    description?: string;
    criteria?: string;
    ratingScale?: string;
    includeComments?: boolean;
    isEditable?: boolean;
    createNewVersion: boolean;
    changeReason?: string;
    formulaId?: number;
    ratingScaleId?: number;  
}
export const feedback360FormApi = api.injectEndpoints({
    endpoints: (builder) => ({

        createFeedback360Form: builder.mutation<Feedback360FormDTO, CreateFeedback360FormDTO>({
            query: (data) => ({
                url: "/feedback-360/forms",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Feedback360Form"],
        }),

        getFeedback360Forms: builder.query<{
            content: Feedback360FormDTO[];
            totalPages: number;
            totalElements: number;
            number: number;
            size: number;
        }, {
            page?: number;
            size?: number;
            includeDeleted?: boolean;
            search?: string;
        }>({
            query: (params) => ({
                url: "/feedback-360/forms",
                params: {
                    page: params.page || 0,
                    size: params.size || 10,
                    includeDeleted: params.includeDeleted,
                    search: params.search,
                },
            }),
            providesTags: ["Feedback360Form"],
        }),

        getAllActiveForms: builder.query<Feedback360FormDTO[], void>({
            query: () => "/feedback-360/forms/active",
            providesTags: ["Feedback360Form"],
        }),

        getDeletedForms: builder.query<Feedback360FormDTO[], void>({
            query: () => "/feedback-360/forms/deleted",
            providesTags: ["Feedback360Form"],
        }),

        getFeedback360FormById: builder.query<Feedback360FormDTO, number>({
            query: (id) => `/feedback-360/forms/${id}`,
            providesTags: (_result, _error, id) => [{ type: "Feedback360Form", id }],
        }),

        updateFeedback360Form: builder.mutation<Feedback360FormDTO, UpdateFeedback360FormDTO>({
            query: (data) => ({
                url: `/feedback-360/forms/${data.id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "Feedback360Form", id },
                "Feedback360Form",
            ],
        }),

        softDeleteFeedback360Form: builder.mutation<void, { id: number; reason?: string }>({
            query: ({ id, reason }) => ({
                url: `/feedback-360/forms/${id}${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Feedback360Form"],
        }),

        restoreFeedback360Form: builder.mutation<Feedback360FormDTO, number>({
            query: (id) => ({
                url: `/feedback-360/forms/${id}/restore`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Form"],
        }),

        getFormVersions: builder.query<Feedback360FormVersionDTO[], number>({
            query: (formId) => `/feedback-360/forms/${formId}/versions`,
            providesTags: (_result, _error, formId) => [{ type: "Feedback360FormVersion", id: formId }],
        }),

        getFormVersion: builder.query<Feedback360FormVersionDTO, { formId: number; version: number }>({
            query: ({ formId, version }) => `/feedback-360/forms/${formId}/versions/${version}`,
        }),

        restoreVersion: builder.mutation<Feedback360FormDTO, { formId: number; version: number; reason?: string }>({
            query: ({ formId, version, reason }) => ({
                url: `/feedback-360/forms/${formId}/versions/${version}/restore${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`,
                method: "POST",
            }),
            invalidatesTags: ["Feedback360Form", "Feedback360FormVersion"],
        }),

        compareVersions: builder.query<any, { formId: number; v1: number; v2: number }>({
            query: ({ formId, v1, v2 }) => `/feedback-360/forms/${formId}/versions/compare?v1=${v1}&v2=${v2}`,
        }),

        getVersionHistory: builder.query<any, number>({
            query: (formId) => `/feedback-360/forms/${formId}/versions/history`,
        }),

        // ✅ Excel Import (supports .xlsx and .xls)
        importFormFromExcel: builder.mutation<Feedback360FormDTO, FormData>({
            query: (formData) => ({
                url: "/feedback-360/forms/import/excel",
                method: "POST",
                body: formData,
                formData: true,
            }),
            invalidatesTags: ["Feedback360Form"],
        }),

        // ✅ JSON Import
        importFormFromJson: builder.mutation<Feedback360FormDTO, string>({
            query: (jsonContent) => ({
                url: "/feedback-360/forms/import",
                method: "POST",
                body: jsonContent,
                headers: { "Content-Type": "application/json" },
            }),
            invalidatesTags: ["Feedback360Form"],
        }),
    }),
    overrideExisting: false,
});

export const {
    useCreateFeedback360FormMutation,
    useGetFeedback360FormsQuery,
    useGetAllActiveFormsQuery,
    useGetDeletedFormsQuery,
    useGetFeedback360FormByIdQuery,
    useUpdateFeedback360FormMutation,
    useSoftDeleteFeedback360FormMutation,
    useRestoreFeedback360FormMutation,
    useGetFormVersionsQuery,
    useGetFormVersionQuery,
    useRestoreVersionMutation,
    useCompareVersionsQuery,
    useGetVersionHistoryQuery,
    useImportFormFromExcelMutation,
    useImportFormFromJsonMutation,
} = feedback360FormApi;