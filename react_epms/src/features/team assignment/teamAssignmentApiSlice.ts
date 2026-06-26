// features/team assignment/teamAssignmentApiSlice.ts

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const getToken = () => localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');

export const teamAssignmentApiSlice = createApi({
    reducerPath: 'teamAssignmentApi',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:8080/api/v1',
        prepareHeaders: (headers) => {
            const token = getToken();
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            headers.set('Content-Type', 'application/json');
            return headers;
        },
    }),
    // ✅ Add separate tags for Trash
    tagTypes: ['TeamAssignment', 'Trash', 'TeamMembers', 'Managers'],
    endpoints: (builder) => ({
        getTeamAssignments: builder.query<any, any>({
            query: (params = {}) => {
                const { showTrash, ...restParams } = params;
                const url = showTrash ? '/team-assignments/trash' : '/team-assignments';
                console.log('📡 API Call:', url, 'showTrash:', showTrash);
                return {
                    url,
                    method: 'GET',
                    params: {
                        page: restParams.page || 0,
                        size: restParams.size || 10,
                        teamName: restParams.teamName,
                        departmentName: restParams.departmentName,
                        status: restParams.status,
                        fromDate: restParams.fromDate,
                        toDate: restParams.toDate,
                    },
                };
            },
            transformResponse: (response: any, meta, arg) => {
                console.log('📡 Transform Response, showTrash:', arg?.showTrash);
                
                if (response && response.data && Array.isArray(response.data)) {
                    return {
                        data: response.data,
                        currentPage: response.currentPage || 0,
                        totalItems: response.totalItems || response.data.length,
                        totalPages: response.totalPages || 1,
                        pageSize: response.pageSize || 10,
                    };
                }
                if (response && response.content && Array.isArray(response.content)) {
                    return {
                        data: response.content,
                        currentPage: response.number || 0,
                        totalItems: response.totalElements || response.content.length,
                        totalPages: response.totalPages || 1,
                        pageSize: response.size || 10,
                    };
                }
                if (Array.isArray(response)) {
                    return {
                        data: response,
                        currentPage: 0,
                        totalItems: response.length,
                        totalPages: 1,
                        pageSize: response.length,
                    };
                }
                return {
                    data: [],
                    currentPage: 0,
                    totalItems: 0,
                    totalPages: 0,
                    pageSize: 10,
                };
            },
            providesTags: (result, error, arg) => {
                const tagType = arg?.showTrash ? 'Trash' : 'TeamAssignment';
                if (result?.data && Array.isArray(result.data)) {
                    return [
                        { type: tagType, id: 'LIST' },
                        ...result.data.map((item: any) => ({ type: tagType, id: item.id }))
                    ];
                }
                return [{ type: tagType, id: 'LIST' }];
            },
        }),

        getTeamAssignmentById: builder.query({
            query: (id) => `/team-assignments/${id}`,
            providesTags: (result, error, id) => [{ type: 'TeamAssignment', id }],
        }),

        getTeamMembers: builder.query({
            query: (id) => `/team-assignments/${id}/members`,
            providesTags: (result, error, id) => [{ type: 'TeamMembers', id }],
        }),

        // ✅ ADD: Get all managers for filter dropdown
        getAllManagers: builder.query({
            query: () => '/team-assignments/managers',
            providesTags: ['Managers'],
        }),

        // ✅ ADD: Get managers by department
        getManagersByDepartment: builder.query({
            query: (departmentName) => `/team-assignments/managers/by-department?departmentName=${encodeURIComponent(departmentName || '')}`,
            providesTags: (result, error, departmentName) => [{ type: 'Managers', id: departmentName || 'ALL' }],
        }),

        createTeamAssignment: builder.mutation({
            query: (data) => ({
                url: '/team-assignments',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['TeamAssignment', 'Trash', 'Managers'],
        }),

        updateTeamAssignment: builder.mutation({
            query: ({ id, data }) => ({
                url: `/team-assignments/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'TeamAssignment', id },
                'TeamAssignment',
                'Trash',
                'Managers',
            ],
        }),

        softDeleteTeamAssignment: builder.mutation({
            query: ({ id, reason }) => ({
                url: `/team-assignments/${id}?reason=${encodeURIComponent(reason)}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['TeamAssignment', 'Trash', 'Managers'],
        }),

        restoreTeamAssignment: builder.mutation({
            query: ({ id, reason }) => ({
                url: `/team-assignments/${id}/restore?reason=${encodeURIComponent(reason)}`,
                method: 'PATCH',
            }),
            invalidatesTags: ['TeamAssignment', 'Trash', 'Managers'],
        }),

        changeStatus: builder.mutation({
            query: ({ id, status, reason }) => ({
                url: `/team-assignments/${id}/status?status=${status}&reason=${encodeURIComponent(reason)}`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'TeamAssignment', id },
                'TeamAssignment',
                'Trash',
                'Managers',
            ],
        }),

        activateTeam: builder.mutation({
            query: ({ id, reason }) => ({
                url: `/team-assignments/${id}/activate?reason=${encodeURIComponent(reason)}`,
                method: 'POST',
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'TeamAssignment', id },
                'TeamAssignment',
                'Trash',
                'Managers',
            ],
        }),

        deactivateTeam: builder.mutation({
            query: ({ id, reason }) => ({
                url: `/team-assignments/${id}/deactivate?reason=${encodeURIComponent(reason)}`,
                method: 'POST',
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'TeamAssignment', id },
                'TeamAssignment',
                'Trash',
                'Managers',
            ],
        }),

        getDashboardSummary: builder.query({
            query: () => '/team-assignments/dashboard/summary',
            providesTags: ['TeamAssignment'],
        }),

        checkTeamExists: builder.query({
            query: (teamName) => `/team-assignments/exists?teamName=${encodeURIComponent(teamName)}`,
        }),

        getExpiredCount: builder.query({
            query: () => '/team-assignments/expired-count',
            providesTags: ['TeamAssignment'],
        }),

        deactivateExpiredAssignments: builder.mutation({
            query: () => ({
                url: '/team-assignments/deactivate-expired',
                method: 'POST',
            }),
            invalidatesTags: ['TeamAssignment', 'Trash'],
        }),
    }),
});

export const {
    useGetTeamAssignmentsQuery,
    useGetTeamAssignmentByIdQuery,
    useGetTeamMembersQuery,
    useCreateTeamAssignmentMutation,
    useUpdateTeamAssignmentMutation,
    useSoftDeleteTeamAssignmentMutation,
    useRestoreTeamAssignmentMutation,
    useChangeStatusMutation,
    useActivateTeamMutation,
    useDeactivateTeamMutation,
    useGetDashboardSummaryQuery,
    useCheckTeamExistsQuery,
    useGetExpiredCountQuery,
    useDeactivateExpiredAssignmentsMutation,
    // ✅ ADD: Export new hooks
    useGetAllManagersQuery,
    useGetManagersByDepartmentQuery,
} = teamAssignmentApiSlice;