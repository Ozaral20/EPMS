// services/accessControlApi.ts

import { api } from "./api";

export interface Permission {
    id: number;
    module: string;
    action: string;
    dataScope: string;
    description: string;
}

export interface Position {
    id: number;
    name: string;
    levelCode: string;
    description: string;
    isSystem: boolean;
}
export interface Department {
    id: number;
    code: string;
    name: string;
    parentDepartmentId?: number;
    parentDepartmentName?: string;
    isActive?: boolean;
}
export interface PermissionAssignment {
    permissionId: number;
    module: string;
    action: string;
    dataScope: string;
    isGranted: boolean;
}

export interface PositionWithPermissions extends Position {
    permissions: PermissionAssignment[];
}

export interface Employee {
    id: number;
    staffNo: string;
    staffName: string;
    isActive: boolean;
    email: string;
    position?: {
        id: number;
        name: string;
    };
    department?: {
        id: number;
        name: string;
    };
}

export interface EmployeePermissionAssignment {
    permissionId: number;
    module: string;
    action: string;
    dataScope: string;
    description: string;
    isGranted: boolean;
}

export interface EmployeeWithPermissions {
    id: number;
    staffNo: string;
    staffName: string;
    email: string;
    positionName: string;
    departmentName: string;
    permissions: EmployeePermissionAssignment[];
}

export interface PaginationMetadata {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

export interface PaginatedResponse<T> {
    items: T[];
    pagination: PaginationMetadata;
}

export const accessControlApi = api.injectEndpoints({
    endpoints: (builder) => ({
        // Get all permissions
        getAllPermissions: builder.query<Permission[], void>({
            query: () => "/permissions",
            providesTags: ["Permissions"],
        }),

        // Get all positions (no pagination - for Show More UI)
        getAllPositions: builder.query<Position[], void>({
            query: () => "/positions",
            providesTags: ["Positions"],
        }),
        //THH
        getAllDepartments: builder.query<Department[], void>({
                    query: () => "/departments",
                }),
        // Get position with its permissions
        getPositionPermissions: builder.query<PositionWithPermissions, number>({
            query: (positionId) => `/permissions/position/${positionId}`,
            providesTags: (_result, _error, positionId) => [
                { type: "PositionPermissions", id: positionId },
            ],
        }),

        // Update position permissions
        updatePositionPermissions: builder.mutation<void, { positionId: number; permissionIds: number[] }>({
            query: ({ positionId, permissionIds }) => ({
                url: `/permissions/position/${positionId}`,
                method: "PUT",
                body: { permissionIds },
            }),
            invalidatesTags: (_result, _error, { positionId }) => [
                { type: "PositionPermissions", id: positionId },
            ],
        }),

        // Get paginated employees with search (NEW ENDPOINT)
        getEmployeesPaginated: builder.query<PaginatedResponse<Employee>, { 
            page: number; 
            pageSize: number; 
            search: string 
        }>({
            query: (params) => ({
                url: "/permissions/employees/paginated",
                params: {
                    page: params.page,
                    pageSize: params.pageSize,
                    search: params.search,
                },
            }),
            providesTags: ["Employees"],
        }),

        // Get all employees (OLD ENDPOINT - kept for backward compatibility)
        getAllEmployees: builder.query<Employee[], void>({
            query: () => "/permissions/employees",
            providesTags: ["Employees"],
        }),

        // Get employee with permissions
        getEmployeePermissions: builder.query<EmployeeWithPermissions, number>({
            query: (employeeId) => `/permissions/employee/${employeeId}`,
            providesTags: (_result, _error, employeeId) => [
                { type: "EmployeePermissions", id: employeeId },
            ],
        }),

        // Update employee permissions
        updateEmployeePermissions: builder.mutation<void, { 
            employeeId: number; 
            grantedPermissionIds: number[]; 
            deniedPermissionIds: number[] 
        }>({
            query: ({ employeeId, grantedPermissionIds, deniedPermissionIds }) => ({
                url: `/permissions/employee/${employeeId}`,
                method: "PUT",
                body: { 
                    grantedPermissionIds,
                    deniedPermissionIds 
                },
            }),
            invalidatesTags: (_result, _error, { employeeId }) => [
                { type: "EmployeePermissions", id: employeeId },
            ],
        }),

        // Get effective permissions for employee
        getEffectivePermissions: builder.query<Permission[], number>({
            query: (employeeId) => `/permissions/employee/${employeeId}/effective`,
        }),

        //THH
        getTeamMembersForAssignment: builder.query<Employee[], void>({
                    query: () => "/kpi-actual/team-members/assignment",
                    providesTags: ["TeamMembers"],
                }),
    }),
});

export const {
    useGetAllPermissionsQuery,
    useGetAllPositionsQuery,
    useGetAllDepartmentsQuery,
    useGetPositionPermissionsQuery,
    useUpdatePositionPermissionsMutation,
    useGetEmployeesPaginatedQuery,
    useGetAllEmployeesQuery,
    useGetEmployeePermissionsQuery,
    useUpdateEmployeePermissionsMutation,
    useGetEffectivePermissionsQuery,
    useGetTeamMembersForAssignmentQuery,
} = accessControlApi;