// features/pip/pipTypes.ts
export interface PipObjective {
    description: string;
    targetCompletionDate: string;
    orderIndex: number;
    tasks: PipTask[];
}

export interface PipTask {
    actionItem: string;
    dueDate: string;
}

export interface PipCreateRequest {
    employeeId: number;
    title: string;
    reason: string;
    startDate: string;
    endDate: string;
    objectives: PipObjective[];
}

// In pipTypes.ts - make sure this is exported
export interface PipCreateRequestDTO {
    employeeId: number;
    title: string;
    reason: string;
    startDate: string;
    endDate: string;
    objectives: PipObjectiveDTO[];
}

export interface PipObjectiveDTO {
    description: string;
    targetCompletionDate: string;
    tasks: PipTaskDTO[];
}

export interface PipTaskDTO {
    actionItem: string;
    dueDate: string;
}

export interface EmployeePerformance {
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    position: string;
    department: string;
    latestKpiScore: number | null;
    kpiPerformanceLevel: string | null;
    kpiCycleName: string | null;
    latestAppraisalScore: number | null;
    appraisalPerformanceLevel: string | null;
    appraisalCycleName: string | null;
    feedbackCount: number;
}

// features/pip/pipTypes.ts
export interface PIPResponse {
    id: number;
    title: string;
    reason: string;
    startDate: string;
    endDate: string;
    extendedEndDate: string | null;
    extensionReason: string | null;
    extensionCount: number;
    status: string;  // DRAFT, ACTIVE, COMPLETED, CANCELLED, EXTENDED, TERMINATED
    finalOutcome: string | null;  // SUCCESS, FAILED, CANCELLED
    outcome: string | null;  // SUCCESS, FAILED
    terminatedAt: string | null;
    terminationReason: string | null;
    createdAt: string;
    updatedAt: string;
    approvedAt: string | null;
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    managerId: number;
    managerName: string;
    overallProgress?: number;
    objectives?: PipObjectiveResponse[];
    meetings?: PipMeetingResponse[];
    histories?: PipHistoryResponse[];
}

export interface ExtendPIPRequest {
    newEndDate: string;  // dd/MM/yy format
    reason: string;
}

export interface TerminatePIPRequest {
    reason: string;
}

export interface PIPStatusUpdateRequest {
    status: string;
    reason?: string;
    newEndDate?: string;  // for EXTEND
    outcome?: string;     // SUCCESS, FAILED for COMPLETED
}

// Helper: Get effective end date (extended if exists)
export const getEffectiveEndDate = (pip: PIPResponse): string => {
    return pip.extendedEndDate || pip.endDate;
};

// Helper: Check if PIP is extended
export const isExtended = (pip: PIPResponse): boolean => {
    return pip.extendedEndDate !== null;
};

// Helper: Get days remaining
export const getDaysRemaining = (pip: PIPResponse): number | null => {
    const effectiveEnd = getEffectiveEndDate(pip);
    const today = new Date();
    const endDate = new Date(effectiveEnd);
    endDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return pip.status === 'ACTIVE' || pip.status === 'EXTENDED' ? diffDays : null;
};

// Helper: Get status color class
export const getStatusColorClass = (status: string): string => {
    const colors: Record<string, string> = {
        'DRAFT': 'bg-white text-gray-700 border border-gray-300',
        'ACTIVE': 'bg-white text-gray-700 border border-gray-300',
        'COMPLETED': 'bg-white text-gray-700 border border-gray-300',
        'CANCELLED': 'bg-white text-gray-700 border border-gray-300',
        'EXTENDED': 'bg-white text-gray-700 border border-gray-300',
        'TERMINATED': 'bg-white text-gray-700 border border-gray-300'
    };
    return colors[status] || 'bg-white text-gray-700 border border-gray-300';
};

export interface PipObjectiveResponse {
    id: number;
    description: string;
    targetCompletionDate: string;
    extendedTargetCompletionDate?: string | null;
    originalTargetCompletionDate?: string | null;
    extensionCount?: number;
    extensionReason?: string | null;
    status: string;
    progressPercentage: number | string | { value: number } | null;
    orderIndex: number;
    tasks: PipTaskResponse[];
}


// features/pip/pipTypes.ts

export interface PipTaskResponse {
    id: number;
    actionItem: string;
    dueDate: string;
    extendedDueDate?: string | null;
    originalDueDate?: string | null;
    extensionCount?: number;
    extensionReason?: string | null;
    status: string;
    managerNotes: string | null;
    completedAt: string | null;
    progressPercentage: number | string | { value: number } | null;
}

export interface ExtendObjectiveRequest {
    newTargetCompletionDate: string;
    reason: string;
}

export interface ExtendTaskRequest {
    newDueDate: string;
    reason: string;
}

export interface PipMeetingResponse {
    id: number;
    meetingDate: string;
    location: string;
    agenda: string;
    status: string;
    reminderSentAt: string;
    pipId?: number;
    createdById?: number;
    createdByName?: string;
    createdByStaffNo?: string;
    meetingNotes?: MeetingNoteResponse[];
}

export interface MeetingNoteResponse {
    id: number;
    noteText: string;
    createdAt: string;
    updatedAt?: string;
    createdById: number;
    createdByName: string;
    createdByStaffNo: string;
    parentNoteId?: number;
    replies?: MeetingNoteResponse[];
}

export interface PipHistoryResponse {
    id: number;
    action: string;
    details: string;
    performedAt: string;
    performedBy: string;
}

// features/pip/pipTypes.ts - Add this
export interface PaginatedResponse<T> {
    items: T[];
    pagination: {
        currentPage: number;
        pageSize: number;
        totalItems: number;
        totalPages: number;
        hasNext: boolean;
        hasPrevious: boolean;
    };
}
