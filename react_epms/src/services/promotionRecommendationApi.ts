// frontend/src/services/promotionRecommendationApi.ts

import { api } from './api';
import type {
    PromotionRecommendationFilterRequest,
    PromotionRecommendationDTO,
    PromotionSummaryStats,
    CycleOptionDTO,
    UpdateNotesRequest,
    OverrideRequest,
    UpdatePositionLevelRequest,
    UpdateLevelRequest,
} from '../types/promotionRecommendationTypes';

// ✅ Use relative path - baseQuery will handle the base URL
// No need for API_BASE_URL here since baseQuery already has it
export const promotionRecommendationApi = api.injectEndpoints({
    endpoints: (builder) => ({

        // ==================== GENERATE RECOMMENDATIONS ====================
        
        generateRecommendations: builder.mutation<PromotionRecommendationDTO[], number>({
            query: (cycleId) => ({
                url: `/reports/promotion-recommendation/generate/${cycleId}`,
                method: 'POST',
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        // ==================== GET RECOMMENDATIONS ====================
        
        getRecommendations: builder.query<PromotionRecommendationDTO[], PromotionRecommendationFilterRequest>({
            query: (filter) => ({
                url: `/reports/promotion-recommendation/list`,
                method: 'POST',
                body: filter,
            }),
            providesTags: ['PromotionRecommendations'],
        }),

        // ==================== UPDATE OPERATIONS ====================
        
        updateHrNotes: builder.mutation<PromotionRecommendationDTO, { id: number; notes: string }>({
            query: ({ id, notes }) => ({
                url: `/reports/promotion-recommendation/${id}/notes`,
                method: 'PUT',
                body: { notes } as UpdateNotesRequest,
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        overrideRecommendation: builder.mutation<PromotionRecommendationDTO, { id: number; finalRecommendation: string; reason: string }>({
            query: ({ id, finalRecommendation, reason }) => ({
                url: `/reports/promotion-recommendation/${id}/override`,
                method: 'PUT',
                body: { finalRecommendation, reason } as OverrideRequest,
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        // ✅ NEW: Update level only (recommended)
        updateLevel: builder.mutation<PromotionRecommendationDTO, { id: number; recommendedLevel: string }>({
            query: ({ id, recommendedLevel }) => ({
                url: `/reports/promotion-recommendation/${id}/level`,
                method: 'PUT',
                body: { recommendedLevel } as UpdateLevelRequest,
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        // ⚠️ DEPRECATED: Update position and level (kept for backward compatibility)
        updatePositionLevel: builder.mutation<PromotionRecommendationDTO, { id: number; recommendedPosition: string; recommendedLevel: string }>({
            query: ({ id, recommendedPosition, recommendedLevel }) => ({
                url: `/reports/promotion-recommendation/${id}/position-level`,
                method: 'PUT',
                body: { recommendedPosition, recommendedLevel } as UpdatePositionLevelRequest,
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        batchUpdateNotes: builder.mutation<PromotionRecommendationDTO[], Record<number, string>>({
            query: (notesMap) => ({
                url: `/reports/promotion-recommendation/batch-notes`,
                method: 'PUT',
                body: notesMap,
            }),
            invalidatesTags: ['PromotionRecommendations'],
        }),

        // ==================== EXPORT ====================
        
        exportPromotionExcel: builder.mutation<Blob, PromotionRecommendationFilterRequest>({
            query: (filter) => ({
                url: `/reports/promotion-recommendation/export/excel`,
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        // ==================== SUMMARY STATS ====================
        
        getSummaryStats: builder.query<PromotionSummaryStats, number>({
            query: (cycleId) => `/reports/promotion-recommendation/summary/${cycleId}`,
            providesTags: ['PromotionRecommendations'],
        }),

        // ==================== CYCLES ====================
        
        // ✅ FIXED: Use relative path (baseQuery will add base URL)
        getAvailableCycles: builder.query<CycleOptionDTO[], void>({
            query: () => `/reports/promotion-recommendation/cycles`,
            providesTags: ['Cycles'],
        }),
    }),
    overrideExisting: false,
});

export const {
    useGenerateRecommendationsMutation,
    useGetRecommendationsQuery,
    useUpdateHrNotesMutation,
    useOverrideRecommendationMutation,
    useUpdateLevelMutation,
    useUpdatePositionLevelMutation,
    useBatchUpdateNotesMutation,
    useExportPromotionExcelMutation,
    useGetSummaryStatsQuery,
    useGetAvailableCyclesQuery,
} = promotionRecommendationApi;