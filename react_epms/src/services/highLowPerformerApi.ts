// frontend/src/services/highLowPerformerApi.ts

import { api } from './api';
import type {
    HighLowPerformerFilterRequest,
    HighLowPerformerReportDTO,
    CycleOptionDTO,
    PermissionCheckResponse,
} from '../types/highLowPerformerTypes';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const highLowPerformerApi = api.injectEndpoints({
    endpoints: (builder) => ({

        /**
         * Get High Low Performer Report Data (JSON for frontend rendering)
         */
        getHighLowPerformerReport: builder.query<HighLowPerformerReportDTO, HighLowPerformerFilterRequest>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/high-low-performer/data`,
                method: 'POST',
                body: filter,
            }),
            providesTags: ['HighLowPerformerReport'],  // ✅ Now valid
        }),

        /**
         * Export High Low Performer Report to Excel
         */
        exportHighLowPerformerToExcel: builder.mutation<Blob, HighLowPerformerFilterRequest>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/high-low-performer/export/excel`,
                method: 'POST',
                body: filter,
                responseHandler: (response: Response) => response.blob(),
            }),
        }),

        /**
         * Get available cycles for filter dropdown
         */
        getHighLowCycles: builder.query<CycleOptionDTO[], void>({
            query: () => `${API_BASE_URL}/reports/high-low-performer/cycles`,
            providesTags: ['HighLowCycles'],  // ✅ Now valid
        }),

        /**
         * Check user permission
         */
        checkHighLowPermission: builder.query<PermissionCheckResponse, void>({
            query: () => `${API_BASE_URL}/reports/high-low-performer/check-permission`,
            providesTags: ['Permissions'],  // ✅ Now valid (changed from 'Permissions')
        }),

        /**
         * Get simplified report data (lighter response)
         */
        getSimpleHighLowReport: builder.query<any, HighLowPerformerFilterRequest>({
            query: (filter) => ({
                url: `${API_BASE_URL}/reports/high-low-performer/data/simple`,
                method: 'POST',
                body: filter,
            }),
            providesTags: ['HighLowPerformerReport'],
        }),
    }),
    overrideExisting: false,  // ✅ Prevent overwriting existing endpoints
});

export const {
    useGetHighLowPerformerReportQuery,
    useExportHighLowPerformerToExcelMutation,
    useGetHighLowCyclesQuery,
    useCheckHighLowPermissionQuery,
    useGetSimpleHighLowReportQuery,
} = highLowPerformerApi;