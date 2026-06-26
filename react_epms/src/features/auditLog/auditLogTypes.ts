// features/auditLog/auditLogTypes.ts
export interface AuditLog {
  id: number;
  userId: number;
  action: string;
  module: string;
  recordId: number | null;
  oldValue: string | null;
  newValue: string | null;
  reason: string | null;
  userAgent: string | null;
  timestamp: string;
  userName: string;
  userEmail: string;
  userStaffNo: string;
}

export interface AuditLogResponse {
  content: AuditLog[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface AuditLogFilters {
  userId?: number;
  module?: string;
  action?: string;
  dateRangeType?: string;
  startDate?: string;
  endDate?: string;
  year?: number;
  month?: number;
  search?: string;
  page?: number;
  size?: number;
}

export interface UserOption {
  id: number;
  staffNo: string;
  staffName: string;
  email: string;
}