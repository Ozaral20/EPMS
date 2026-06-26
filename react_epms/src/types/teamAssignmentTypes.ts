// // types/teamAssignmentTypes.ts

// // Import Department from department module
// import type { Department } from '../features/department/departmentTypes';

// // ==================== CORE TYPES ====================

// export interface TeamManager {
//     id: number;
//     staffNo: string;
//     staffName: string;
//     email: string;
// }

// export interface TeamAssignedBy {
//     id: number;
//     staffNo: string;
//     staffName: string;
//     email: string;
// }

// export interface TeamMember {
//     id: number;
//     userId: number;
//     staffName: string;
//     staffNo: string;
//     email: string;
//     joinedAt: string;
//     status: 'ACTIVE' | 'INACTIVE';
// }

// export interface UserListDTO {
//     id: number;
//     staffNo: string;
//     staffName: string;
//     email: string;
//     department: string | null;
//     position: string | null;
//     levelCode: string | null;  // ✅ Add this (L01, L02, L03, L04, L05, L06, L07, L08, L09)
//     isActive: boolean;
// }

// export interface TeamAssignment {
//     id: number;
//     teamName: string;
//     departmentName: string;
//     manager: TeamManager | null;
//     assignedBy: TeamAssignedBy | null;
//     assignedAt: string;
//     updatedAt: string;
//     status: 'ACTIVE' | 'INACTIVE';
//     isActive: boolean;
//     effectiveFrom?: string | null;
//     effectiveTo?: string | null;
//     description?: string | null;
//     members?: UserListDTO[];
//     memberCount?: number;
// }

// // ==================== REQUEST TYPES ====================

// export interface CreateTeamAssignmentRequest {
//     teamName: string;
//     departmentName?: string;
//     managerId: number;
//     status: 'ACTIVE' | 'INACTIVE';
//     effectiveFrom?: string | null;
//     effectiveTo?: string | null;
//     description?: string | null;
//     memberIds: number[];
// }

// export interface UpdateTeamAssignmentRequest {
//     teamName?: string;
//     departmentName?: string;
//     managerId?: number;
//     status?: 'ACTIVE' | 'INACTIVE';
//     effectiveFrom?: string | null;
//     effectiveTo?: string | null;
//     description?: string | null;
//     memberIds?: number[];
// }

// // ==================== API RESPONSE TYPES ====================

// export interface ApiResponse<T> {
//     success: boolean;
//     message?: string;
//     data: T;
//     currentPage?: number;
//     totalItems?: number;
//     totalPages?: number;
//     pageSize?: number;
//     count?: number;
// }

// export interface PaginatedResponse<T> {
//     success: boolean;
//     data: T[];
//     currentPage: number;
//     totalItems: number;
//     totalPages: number;
//     pageSize: number;
// }

// export interface DashboardSummary {
//     totalActive: number;
//     totalInactive: number;
//     totalDeleted: number;
//     total: number;
// }

// // ==================== FILTER TYPES ====================

// export interface TeamAssignmentFilters {
//     teamName?: string;
//     departmentName?: string;
//     managerId?: number;
//     status?: 'ACTIVE' | 'INACTIVE' | '';
//     isActive?: boolean;
//     page: number;
//     size: number;
// }

// // ==================== RE-EXPORT ====================

// export type { Department };

// types/teamAssignmentTypes.ts

export interface Department {
    id: number;
    name: string;
}

export interface Position {
    id: number;
    name: string;
    levelCode: string;
    levelNumber: number;
}

export interface UserListDTO {
    id: number;
    staffNo: string;
    staffName: string;
    email: string;
    department: Department | null;
    position: Position | null;
    levelCode: string | null;
    isActive: boolean;
}

export interface TeamMember {
    id: number;
    staffNo: string;
    staffName: string;
    email: string;
    department?: Department;
    position?: Position;
}

export interface TeamAssignment {
    id: number;
    teamName: string;
    description?: string;
    departmentId: number;
    departmentName?: string;
    department?: Department;
    managerId: number;
    manager?: TeamMember;
    assignedById: number;
    assignedBy?: TeamMember;
    assignedAt: string;
    effectiveTo?: string;
    status: 'ACTIVE' | 'INACTIVE';
    members: TeamMember[];
    isPrimaryManager?: boolean;
}

export interface CreateTeamAssignmentRequest {
    teamName: string;
    description?: string;
    departmentId: number;
    managerId: number;
    memberIds: number[];
    effectiveTo?: string;
    isPrimaryManager?: boolean;
}

export interface UpdateTeamAssignmentRequest {
    teamName?: string;
    description?: string;
    departmentId?: number;
    managerId?: number;
    memberIds?: number[];
    effectiveTo?: string;
    isPrimaryManager?: boolean;
}

export interface TeamAssignmentFilters {
    teamName?: string;
    departmentName?: string;
    managerId?: number;
    status?: string;
    page?: number;
    size?: number;
}

export interface PaginatedResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface PrimaryManagerCheckResult {
    memberId: number;
    memberName: string;
    currentManagerId: number;
    currentManagerName: string;
}


// ✅ ADD: ManagerDTO type for manager filter dropdown
export interface ManagerDTO {
    id: number;
    name: string;
    staffNo: string;
}
///TDS addedd


// ✅ ADD: TeamManagerStatsDTO type (using existing structure from backend)
export interface TeamManagerStatsDTO {
    managerId: number;
    managerName: string;
    managerStaffNo: string;
    totalTeams: number;
    totalEmployees: number;
    teams: TeamSummaryDTO[];
}

// ✅ ADD: TeamSummaryDTO type
export interface TeamSummaryDTO {
    teamId: number;
    teamName: string;
    memberCount: number;
    status: string;}