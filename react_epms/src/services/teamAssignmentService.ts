
// import axios from 'axios';
// import type {
//     TeamAssignment,
//     CreateTeamAssignmentRequest,
//     UpdateTeamAssignmentRequest,
//     TeamAssignmentFilters,
//     PaginatedResponse,
//     ApiResponse,
// } from '../types/teamAssignmentTypes';

// const API_BASE_URL = 'http://localhost:8080/api/v1';

// const apiClient = axios.create({
//     baseURL: API_BASE_URL,
//     headers: {
//         'Content-Type': 'application/json',
//     },
//     withCredentials: true,
// });

// apiClient.interceptors.request.use(
//     (config) => {
//         const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
//         if (token) {
//             config.headers.Authorization = `Bearer ${token}`;
//         }
//         return config;
//     },
//     (error) => Promise.reject(error)
// );

// apiClient.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         console.error('API Error:', error.response?.status, error.response?.data);
//         return Promise.reject(error);
//     }
// );

// export const teamAssignmentService = {
//     create: async (data: CreateTeamAssignmentRequest): Promise<ApiResponse<TeamAssignment>> => {
//         const response = await apiClient.post('/team-assignments', data);
//         return response.data;
//     },

//     update: async (id: number, data: UpdateTeamAssignmentRequest): Promise<ApiResponse<TeamAssignment>> => {
//         const response = await apiClient.put(`/team-assignments/${id}`, data);
//         return response.data;
//     },

//     getById: async (id: number): Promise<ApiResponse<TeamAssignment>> => {
//         const response = await apiClient.get(`/team-assignments/${id}`);
//         return response.data;
//     },

//     getAll: async (filters: TeamAssignmentFilters): Promise<PaginatedResponse<TeamAssignment>> => {
//         const params = new URLSearchParams();
//         if (filters.teamName) params.append('teamName', filters.teamName);
//         if (filters.departmentName) params.append('departmentName', filters.departmentName);
//         if (filters.managerId) params.append('managerId', filters.managerId.toString());
//         if (filters.status) params.append('status', filters.status);
//         if (filters.page !== undefined) params.append('page', filters.page.toString());
//         if (filters.size !== undefined) params.append('size', filters.size.toString());
//         const response = await apiClient.get(`/team-assignments?${params.toString()}`);
//         return response.data;
//     },

//     getByManager: async (managerId: number): Promise<ApiResponse<TeamAssignment[]>> => {
//         const response = await apiClient.get(`/team-assignments/manager/${managerId}`);
//         return response.data;
//     },

//     getActive: async (): Promise<ApiResponse<TeamAssignment[]>> => {
//         const response = await apiClient.get('/team-assignments/active');
//         return response.data;
//     },

//     getByStatus: async (status: string): Promise<ApiResponse<TeamAssignment[]>> => {
//         const response = await apiClient.get(`/team-assignments/status/${status}`);
//         return response.data;
//     },

//     delete: async (id: number, reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.delete(`/team-assignments/${id}?reason=${encodeURIComponent(reason)}`);
//         return response.data;
//     },

//     changeStatus: async (id: number, status: string, reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.patch(
//             `/team-assignments/${id}/status?status=${status}&reason=${encodeURIComponent(reason)}`
//         );
//         return response.data;
//     },

//     activate: async (id: number, reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.post(`/team-assignments/${id}/activate?reason=${encodeURIComponent(reason)}`);
//         return response.data;
//     },

//     deactivate: async (id: number, reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.post(`/team-assignments/${id}/deactivate?reason=${encodeURIComponent(reason)}`);
//         return response.data;
//     },

//     restore: async (id: number, reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.patch(`/team-assignments/${id}/restore?reason=${encodeURIComponent(reason)}`);
//         return response.data;
//     },

//     checkExists: async (teamName: string): Promise<{ success: boolean; exists: boolean }> => {
//         const response = await apiClient.get(`/team-assignments/exists?teamName=${encodeURIComponent(teamName)}`);
//         return response.data;
//     },

//     checkPrimaryManagers: async (memberIds: number[], managerId: number): Promise<any[]> => {
//     const response = await apiClient.post('/team-assignments/check-primary-managers', { 
//         memberIds, 
//         managerId 
//     });
//     console.log("📡 Raw API response:", response.data);
//     return response.data?.membersWithPrimary || [];
// },

//     getDashboardSummary: async (): Promise<{ totalActive: number; totalInactive: number; total: number }> => {
//         const response = await apiClient.get('/team-assignments/dashboard/summary');
//         return response.data;
//     },
//     getStats: async (): Promise<{ totalActive: number; totalInactive: number; total: number }> => {
//     const response = await apiClient.get('/team-assignments/stats');
//     return response.data;
// },

//     getTrash: async (filters: {
//         teamName?: string;
//         departmentName?: string;
//         managerId?: number;
//         page?: number;
//         size?: number;
//     } = {}): Promise<PaginatedResponse<TeamAssignment>> => {
//         const params = new URLSearchParams();
//         if (filters.teamName) params.append('teamName', filters.teamName);
//         if (filters.departmentName) params.append('departmentName', filters.departmentName);
//         if (filters.managerId) params.append('managerId', filters.managerId.toString());
//         if (filters.page !== undefined) params.append('page', filters.page.toString());
//         if (filters.size !== undefined) params.append('size', filters.size.toString());
//         const response = await apiClient.get(`/team-assignments/trash?${params.toString()}`);
//         return response.data;
//     },

//     getExpiredCount: async (): Promise<{ expiredCount: number }> => {
//         const response = await apiClient.get('/team-assignments/expired-count');
//         return response.data;
//     },

//     deactivateExpired: async (): Promise<{ deactivatedCount: number }> => {
//         const response = await apiClient.post('/team-assignments/deactivate-expired');
//         return response.data;
//     },

//     getAvailableEmployees: async (): Promise<{ data: any[]; count: number }> => {
//         const response = await apiClient.get('/team-assignments/available-employees');
//         return response.data;
//     },

//     bulkActivate: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.post(`/team-assignments/bulk/activate?reason=${encodeURIComponent(reason)}`, ids);
//         return response.data;
//     },

//     bulkDeactivate: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.post(`/team-assignments/bulk/deactivate?reason=${encodeURIComponent(reason)}`, ids);
//         return response.data;
//     },

//     bulkDelete: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
//         const response = await apiClient.delete(`/team-assignments/bulk?reason=${encodeURIComponent(reason)}`, { data: ids });
//         return response.data;
//     },
// };

// export default teamAssignmentService;



import axios from 'axios';
import type {
    TeamAssignment,
    CreateTeamAssignmentRequest,
    UpdateTeamAssignmentRequest,
    TeamAssignmentFilters,
    PaginatedResponse,
    ApiResponse,
} from '../types/teamAssignmentTypes';

const API_BASE_URL = 'http://localhost:8080/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response?.status, error.response?.data);
        return Promise.reject(error);
    }
);

export const teamAssignmentService = {
    create: async (data: CreateTeamAssignmentRequest): Promise<ApiResponse<TeamAssignment>> => {
        const response = await apiClient.post('/team-assignments', data);
        return response.data;
    },

    update: async (id: number, data: UpdateTeamAssignmentRequest): Promise<ApiResponse<TeamAssignment>> => {
        const response = await apiClient.put(`/team-assignments/${id}`, data);
        return response.data;
    },

    getById: async (id: number): Promise<ApiResponse<TeamAssignment>> => {
        const response = await apiClient.get(`/team-assignments/${id}`);
        return response.data;
    },

    getAll: async (filters: TeamAssignmentFilters): Promise<PaginatedResponse<TeamAssignment>> => {
        const params = new URLSearchParams();
        if (filters.teamName) params.append('teamName', filters.teamName);
        if (filters.departmentName) params.append('departmentName', filters.departmentName);
        if (filters.managerId) params.append('managerId', filters.managerId.toString());
        if (filters.status) params.append('status', filters.status);
        if (filters.page !== undefined) params.append('page', filters.page.toString());
        if (filters.size !== undefined) params.append('size', filters.size.toString());
        const response = await apiClient.get(`/team-assignments?${params.toString()}`);
        return response.data;
    },

    getByManager: async (managerId: number): Promise<ApiResponse<TeamAssignment[]>> => {
        const response = await apiClient.get(`/team-assignments/manager/${managerId}`);
        return response.data;
    },

    getActive: async (): Promise<ApiResponse<TeamAssignment[]>> => {
        const response = await apiClient.get('/team-assignments/active');
        return response.data;
    },

    getByStatus: async (status: string): Promise<ApiResponse<TeamAssignment[]>> => {
        const response = await apiClient.get(`/team-assignments/status/${status}`);
        return response.data;
    },

    delete: async (id: number, reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(`/team-assignments/${id}?reason=${encodeURIComponent(reason)}`);
        return response.data;
    },

    changeStatus: async (id: number, status: string, reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.patch(
            `/team-assignments/${id}/status?status=${status}&reason=${encodeURIComponent(reason)}`
        );
        return response.data;
    },

    activate: async (id: number, reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(`/team-assignments/${id}/activate?reason=${encodeURIComponent(reason)}`);
        return response.data;
    },

    deactivate: async (id: number, reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(`/team-assignments/${id}/deactivate?reason=${encodeURIComponent(reason)}`);
        return response.data;
    },

    restore: async (id: number, reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.patch(`/team-assignments/${id}/restore?reason=${encodeURIComponent(reason)}`);
        return response.data;
    },

    checkExists: async (teamName: string): Promise<{ success: boolean; exists: boolean }> => {
        const response = await apiClient.get(`/team-assignments/exists?teamName=${encodeURIComponent(teamName)}`);
        return response.data;
    },

    checkPrimaryManagers: async (memberIds: number[], managerId: number): Promise<any[]> => {
    const response = await apiClient.post('/team-assignments/check-primary-managers', { 
        memberIds, 
        managerId 
    });
    console.log("📡 Raw API response:", response.data);
    return response.data?.membersWithPrimary || [];
},

    getDashboardSummary: async (): Promise<{ totalActive: number; totalInactive: number; total: number }> => {
        const response = await apiClient.get('/team-assignments/dashboard/summary');
        return response.data;
    },
    getStats: async (): Promise<{ totalActive: number; totalInactive: number; total: number }> => {
    const response = await apiClient.get('/team-assignments/stats');
    return response.data;
},

    getTrash: async (filters: {
        teamName?: string;
        departmentName?: string;
        managerId?: number;
        page?: number;
        size?: number;
    } = {}): Promise<PaginatedResponse<TeamAssignment>> => {
        const params = new URLSearchParams();
        if (filters.teamName) params.append('teamName', filters.teamName);
        if (filters.departmentName) params.append('departmentName', filters.departmentName);
        if (filters.managerId) params.append('managerId', filters.managerId.toString());
        if (filters.page !== undefined) params.append('page', filters.page.toString());
        if (filters.size !== undefined) params.append('size', filters.size.toString());
        const response = await apiClient.get(`/team-assignments/trash?${params.toString()}`);
        return response.data;
    },

    getExpiredCount: async (): Promise<{ expiredCount: number }> => {
        const response = await apiClient.get('/team-assignments/expired-count');
        return response.data;
    },

    deactivateExpired: async (): Promise<{ deactivatedCount: number }> => {
        const response = await apiClient.post('/team-assignments/deactivate-expired');
        return response.data;
    },

    getAvailableEmployees: async (): Promise<{ data: any[]; count: number }> => {
        const response = await apiClient.get('/team-assignments/available-employees');
        return response.data;
    },

    bulkActivate: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(`/team-assignments/bulk/activate?reason=${encodeURIComponent(reason)}`, ids);
        return response.data;
    },

    bulkDeactivate: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(`/team-assignments/bulk/deactivate?reason=${encodeURIComponent(reason)}`, ids);
        return response.data;
    },

    bulkDelete: async (ids: number[], reason: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(`/team-assignments/bulk?reason=${encodeURIComponent(reason)}`, { data: ids });
        return response.data;
    },

    // Add these methods to your teamAssignmentService object

// Get manager statistics
getManagerStats: async (): Promise<{ data: any[] }> => {
    const response = await apiClient.get('/team-assignments/manager-stats');
    return response.data;
},

// Search employee in teams
searchEmployeeInTeams: async (term: string): Promise<{ data: any[]; count: number }> => {
    const response = await apiClient.get(`/team-assignments/search-employee?term=${encodeURIComponent(term)}`);
    return response.data;
},

// Get filtered team assignments with date range
getFilteredTeamAssignments: async (filters: {
    teamName?: string;
    departmentName?: string;
    managerId?: number;
    status?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    size?: number;
}): Promise<PaginatedResponse<TeamAssignment>> => {
    const params = new URLSearchParams();
    if (filters.teamName) params.append('teamName', filters.teamName);
    if (filters.departmentName) params.append('departmentName', filters.departmentName);
    if (filters.managerId) params.append('managerId', filters.managerId.toString());
    if (filters.status) params.append('status', filters.status);
    if (filters.fromDate) params.append('fromDate', filters.fromDate);
    if (filters.toDate) params.append('toDate', filters.toDate);
    if (filters.page !== undefined) params.append('page', filters.page.toString());
    if (filters.size !== undefined) params.append('size', filters.size.toString());
    
    const response = await apiClient.get(`/team-assignments/filtered?${params.toString()}`);
    return response.data;
},
};

export default teamAssignmentService;