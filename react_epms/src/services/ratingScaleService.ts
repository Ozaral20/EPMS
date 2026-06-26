
// services/ratingScaleService.ts
import { api } from "./api";

export interface RatingScaleDTO {
    id: number;
    name: string;
    type: string;
    scaleDefinition: string;
    isDefault: boolean;
    createdByAdminId: number;
    createdByAdminName: string;
    createdAt: string;
    // ✅ Add these fields for edit/delete control
    canEdit?: boolean;
    canDelete?: boolean;
    editBlockReason?: string | null;
}

export interface DeleteStatusDTO {
    id: number;
    name: string;
    type: string;
    isDefault: boolean;
    canDelete: boolean;
    usedInTables: string[];
    usageCount: number;
}

interface CreateRatingScaleRequest {
    name: string;
    type: string;
    scaleDefinition: string;
    isDefault: boolean;
}

interface UpdateRatingScaleRequest {
    id: number;
    data: Partial<CreateRatingScaleRequest>;
}

export const ratingScaleApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // GET all rating scales
        getRatingScales: builder.query<RatingScaleDTO[], void>({
            query: () => "/rating-scales",
            providesTags: ["RatingScale"],
        }),

        // GET single default by type
        getRatingScaleByType: builder.query<RatingScaleDTO, string>({
            query: (type) => `/rating-scales/type/${type}`,
            providesTags: (_result, _error, type) => [{ type: "RatingScale", id: type }],
        }),

        // GET ALL by type (multiple versions)
        getAllRatingScalesByType: builder.query<RatingScaleDTO[], string>({
            query: (type) => `/rating-scales/type/${type}/all`,
            providesTags: (_result, _error, type) => [{ type: "RatingScale", id: `${type}-all` }],
        }),

        // GET default by type
        getDefaultRatingScaleByType: builder.query<RatingScaleDTO, string>({
            query: (type) => `/rating-scales/default/${type}`,
            providesTags: (_result, _error, type) => [{ type: "RatingScale", id: `${type}-default` }],
        }),

        // GET grouped by type
        getRatingScalesGrouped: builder.query<Record<string, RatingScaleDTO[]>, void>({
            query: () => "/rating-scales/grouped",
            providesTags: ["RatingScale"],
        }),

        // GET ranges by type
        getRangesByType: builder.query<any[], string>({
            query: (type) => `/rating-scales/ranges/${type}`,
        }),

        // GET rating by score and type (defaults to FEEDBACK_360)
        getRatingByScore: builder.query<string, { score: number; type?: string }>({
            query: ({ score, type }) => ({
                url: "/rating-scales/rating",
                params: { score, type },
            }),
        }),

        // GET promotion recommendation (from FINAL_REPORT)
        getPromotionRecommendation: builder.query<string, number>({
            query: (rating) => ({
                url: "/rating-scales/promotion",
                params: { rating },
            }),
        }),

        // CHECK delete status
        checkDeleteStatus: builder.query<DeleteStatusDTO, number>({
            query: (id) => `/rating-scales/${id}/delete-status`,
        }),

        // CREATE rating scale
        createRatingScale: builder.mutation<RatingScaleDTO, CreateRatingScaleRequest>({
            query: (body) => ({
                url: "/rating-scales",
                method: "POST",
                body,
            }),
            invalidatesTags: ["RatingScale"],
        }),

        // UPDATE rating scale
        updateRatingScale: builder.mutation<RatingScaleDTO, UpdateRatingScaleRequest>({
            query: ({ id, data }) => ({
                url: `/rating-scales/${id}`,
                method: "PUT",
                body: data,
            }),
            invalidatesTags: ["RatingScale"],
        }),

        // DELETE rating scale
        deleteRatingScale: builder.mutation<void, number>({
            query: (id) => ({
                url: `/rating-scales/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["RatingScale"],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGetRatingScalesQuery,
    useGetRatingScaleByTypeQuery,
    useGetAllRatingScalesByTypeQuery,
    useGetDefaultRatingScaleByTypeQuery,
    useGetRatingScalesGroupedQuery,
    useGetRangesByTypeQuery,
    useGetRatingByScoreQuery,
    useGetPromotionRecommendationQuery,
    useCheckDeleteStatusQuery,
    useCreateRatingScaleMutation,
    useUpdateRatingScaleMutation,
    useDeleteRatingScaleMutation,
} = ratingScaleApi;