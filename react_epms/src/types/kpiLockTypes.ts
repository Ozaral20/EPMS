// types/kpiLockTypes.ts

/**
 * Lock Status for a KPI Result
 * Used to display lock state and permissions in UI
 */
export interface LockStatus {
  /** KPI Result ID */
  resultId: number;
  /** Whether the result is locked */
  isLocked: boolean;
  /** When the result was locked */
  lockedAt: string | null;
  /** Who locked the result (username) */
  lockedBy: string | null;
  /** Reason for locking */
  lockReason: string | null;
  /** When the result was unlocked */
  unlockedAt: string | null;
  /** Who unlocked the result (username) */
  unlockedBy: string | null;
  /** Reason for unlocking */
  unlockReason: string | null;
  /** Whether current user can edit this result */
  canEdit: boolean;
  /** Whether current user (admin) can unlock this result */
  canUnlock: boolean;
  /** Whether current user (admin) can manually lock this result */
  canLock: boolean;
  /** Whether the appraisal cycle is active */
  isCycleActive: boolean;
  /** Current cycle status (ACTIVE, COMPLETED, LOCKED, etc.) */
  cycleStatus: string;
}

/**
 * Request payload for lock/unlock operations
 */
export interface LockRequest {
  /** Reason for locking or unlocking (required) */
  reason: string;
  /** Additional notes (optional) */
  notes?: string;
}

/**
 * Response from lock/unlock operations
 */
export interface LockResponse {
  /** Whether the operation was successful */
  success: boolean;
  /** KPI Result ID */
  resultId: number;
  /** Action performed (LOCK or UNLOCK) */
  action: 'LOCK' | 'UNLOCK';
  /** Response message */
  message: string;
  /** When the action was performed */
  performedAt: string;
  /** Who performed the action */
  performedBy: string;
}

/**
 * Lock/Unlock history entry
 */
export interface LockHistoryEntry {
  /** Action type (LOCK or UNLOCK) */
  action: string;
  /** When the action was performed */
  performedAt: string;
  /** Who performed the action */
  performedBy: string;
  /** Reason for the action */
  reason: string;
  /** Additional notes */
  notes?: string;
}

/**
 * Cycle status for UI display
 */
export interface CycleStatus {
  /** Cycle ID */
  cycleId: number;
  /** Cycle name */
  cycleName: string;
  /** Current cycle status */
  status: string;
  /** Cycle start date */
  startDate: string;
  /** Cycle end date */
  endDate: string;
  /** Whether current user can edit */
  canEdit: boolean;
  /** Whether current user can unlock (admin only) */
  canUnlock: boolean;
  /** Whether current user is admin */
  isAdmin: boolean;
  /** Human-readable message for UI */
  message: string;
}

/**
 * Bulk unlock response
 */
export interface BulkUnlockResponse {
  success: boolean;
  unlockedCount: number;
  message: string;
}

/**
 * Extended EmployeeKpi with lock info (for use in tables)
 */
export interface EmployeeKpiWithLock extends EmployeeKpi {
  isLocked?: boolean;
  lockReason?: string | null;
  canEdit?: boolean;
}

// Re-export from existing types to avoid circular imports
import type { EmployeeKpi } from './kpiTypes';
export type { EmployeeKpi };