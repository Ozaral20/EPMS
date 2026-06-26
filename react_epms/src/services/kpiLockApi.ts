// services/kpiLockApi.ts
import { api } from './api';
import type {
  LockStatus,
  LockRequest,
  LockResponse,
  LockHistoryEntry,
  CycleStatus,
  BulkUnlockResponse,
} from '../types/kpiLockTypes';

/**
 * Enhanced API with lock-related tags for cache invalidation
 */
const kpiLockApiWithTags = api.enhanceEndpoints({
  addTagTypes: ['LockStatus', 'LockHistory', 'CycleStatus'],
});

export const kpiLockApi = kpiLockApiWithTags.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get lock status for a specific KPI result
     * Used to determine if edit is allowed and show lock banner
     */
    getLockStatus: builder.query<LockStatus, number>({
      query: (resultId) => `/kpi/lock/status/${resultId}`,
      providesTags: (_result, _error, resultId) => [
        { type: 'LockStatus', id: resultId },
      ],
    }),

    /**
     * Get lock/unlock history for a specific KPI result
     * Used in History modal to show audit trail
     */
    getLockHistory: builder.query<LockHistoryEntry[], number>({
      query: (resultId) => `/kpi/lock/${resultId}/history`,
      providesTags: (_result, _error, resultId) => [
        { type: 'LockHistory', id: resultId },
      ],
    }),

    /**
     * Admin manual lock a KPI result
     * Can be used even when cycle is active
     */
    manualLock: builder.mutation<LockResponse, { resultId: number; reason: string; notes?: string }>({
      query: ({ resultId, reason, notes }) => ({
        url: `/kpi/lock/${resultId}/lock`,
        method: 'POST',
        body: { reason, notes } as LockRequest,
      }),
      invalidatesTags: (_result, _error, { resultId }) => [
        { type: 'LockStatus', id: resultId },
        { type: 'LockHistory', id: resultId },
      ],
    }),

    /**
     * Admin manual unlock a KPI result
     * Used to override cycle-end lock or manual lock
     */
    manualUnlock: builder.mutation<LockResponse, { resultId: number; reason: string; notes?: string }>({
      query: ({ resultId, reason, notes }) => ({
        url: `/kpi/lock/${resultId}/unlock`,
        method: 'POST',
        body: { reason, notes } as LockRequest,
      }),
      invalidatesTags: (_result, _error, { resultId }) => [
        { type: 'LockStatus', id: resultId },
        { type: 'LockHistory', id: resultId },
      ],
    }),

    /**
     * Admin bulk unlock all results in a cycle
     * Useful when cycle needs to be reopened for adjustments
     */
    bulkUnlockByCycle: builder.mutation<BulkUnlockResponse, { cycleId: number; reason: string }>({
      query: ({ cycleId, reason }) => ({
        url: `/kpi/lock/cycle/${cycleId}/bulk-unlock`,
        method: 'POST',
        body: { reason, notes: 'Bulk unlock by admin' } as LockRequest,
      }),
      invalidatesTags: ['LockStatus', 'LockHistory'],
    }),

    /**
     * Get cycle edit status for UI
     * Shows whether current user can edit based on cycle state and role
     */
    getCycleStatus: builder.query<CycleStatus, number>({
      query: (cycleId) => `/kpi/lock/cycle/${cycleId}/status`,
      providesTags: (_result, _error, cycleId) => [
        { type: 'CycleStatus', id: cycleId },
      ],
    }),
  }),
});

// Export hooks for use in components
export const {
  useGetLockStatusQuery,
  useGetLockHistoryQuery,
  useManualLockMutation,
  useManualUnlockMutation,
  useBulkUnlockByCycleMutation,
  useGetCycleStatusQuery,
} = kpiLockApi;