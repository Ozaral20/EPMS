// features/team assignment/useTeamAssignment.ts

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAppSelector } from '../../app/hooks';
import { useGetAllDepartmentsQuery } from '../department/departmentApi';
import {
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
    useGetExpiredCountQuery,
    useGetAllManagersQuery,
    useGetManagersByDepartmentQuery,
} from './teamAssignmentApiSlice';
import type { TeamAssignment, CreateTeamAssignmentRequest, UpdateTeamAssignmentRequest } from '../../types/teamAssignmentTypes';

// ✅ ADD: Manager type definition
interface ManagerDTO {
    managerId: number;
    managerName: string;
    managerStaffNo: string;
}

interface UseTeamAssignmentProps {
    showToast?: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const useTeamAssignment = ({ showToast }: UseTeamAssignmentProps = {}) => {
    const [filters, setFilters] = useState({
        teamName: '',
        departmentName: '',
        status: '',
        fromDate: '',
        toDate: '',
        page: 0,
        size: 10,
    });

    const [showTrash, setShowTrash] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');

    // ✅ ADD: Manager filter states
    const [selectedDepartment, setSelectedDepartment] = useState<string>('');
    const [selectedManagerId, setSelectedManagerId] = useState<number | null>(null);

    const user = useAppSelector((state) => state.auth.user);
    const userRole = user?.role;
    const userPermissions = user?.permissions || [];
    const isAdmin = userRole === 'ADMIN' || userRole === 'Admin' || userRole === 'admin' || userRole === 'ROLE_ADMIN';
    
    const hasCreatePermission = isAdmin || userPermissions?.includes('TeamAssignment:CREATE');
    const hasViewPermission = isAdmin || userPermissions?.includes('TeamAssignment:VIEW');
    const hasEditPermission = isAdmin || userPermissions?.includes('TeamAssignment:EDIT');
    const hasDeletePermission = isAdmin || userPermissions?.includes('TeamAssignment:DELETE');
    
    const canCreate = hasCreatePermission;
    const canView = hasViewPermission;
    const canEdit = hasEditPermission;
    const canDelete = hasDeletePermission;
    const hasFullAccess = isAdmin || userPermissions?.includes('TeamAssignment:ADMIN');
    const canPerformAnyAction = canCreate || canEdit || canDelete || hasFullAccess;
    const canRead = canView || canCreate || canEdit || canDelete || hasFullAccess;

    // Build query params with showTrash flag and date filters
    const queryParams = {
        page: filters.page,
        size: filters.size,
        teamName: filters.teamName || undefined,
        departmentName: filters.departmentName || undefined,
        status: filters.status || undefined,
        fromDate: filters.fromDate || undefined,
        toDate: filters.toDate || undefined,
        showTrash: showTrash,
    };
    
    const result = useGetTeamAssignmentsQuery(queryParams);
    const { data: apiResponse, isLoading: loading, refetch } = result;
    
    const { data: dashboardSummaryData, refetch: refetchDashboard } = useGetDashboardSummaryQuery({});
    
    const { data: expiredCountData } = useGetExpiredCountQuery({});
    const expiredCount = expiredCountData?.expiredCount || 0;
    
    const stats = useMemo(() => {
        const summary = dashboardSummaryData?.data || dashboardSummaryData || {};
        return {
            totalActive: summary.totalActive || 0,
            totalInactive: summary.totalInactive || 0,
            total: (summary.totalActive || 0) + (summary.totalInactive || 0)
        };
    }, [dashboardSummaryData]);
    
    const { data: selectedAssignmentData } = useGetTeamAssignmentByIdQuery(selectedId || 0, { 
        skip: !selectedId 
    });
    
    const { data: teamMembersData, refetch: refetchMembers } = useGetTeamMembersQuery(selectedId || 0, { 
        skip: !selectedId 
    });
    
    const { data: departmentsData } = useGetAllDepartmentsQuery();

    // ✅ FIXED: Fetch managers from API - handle response structure correctly
    const { data: allManagersResponse } = useGetAllManagersQuery(undefined, {
        skip: !canRead || !!selectedDepartment,
    });

    const { data: managersByDeptResponse } = useGetManagersByDepartmentQuery(selectedDepartment, {
        skip: !selectedDepartment || !canRead,
    });

    // ✅ FIXED: Extract data from response (API returns { success, data })
    const allManagersData = useMemo(() => {
        if (allManagersResponse?.data && Array.isArray(allManagersResponse.data)) {
            return allManagersResponse.data;
        }
        if (Array.isArray(allManagersResponse)) {
            return allManagersResponse;
        }
        return [];
    }, [allManagersResponse]);

    const managersByDeptData = useMemo(() => {
        if (managersByDeptResponse?.data && Array.isArray(managersByDeptResponse.data)) {
            return managersByDeptResponse.data;
        }
        if (Array.isArray(managersByDeptResponse)) {
            return managersByDeptResponse;
        }
        return [];
    }, [managersByDeptResponse]);

    // ✅ FIXED: Managers to display with proper typing
    const managers: ManagerDTO[] = useMemo(() => {
        if (selectedDepartment) {
            return managersByDeptData;
        }
        return allManagersData;
    }, [selectedDepartment, managersByDeptData, allManagersData]);

    const [createAssignmentMutation, { isLoading: isCreating }] = useCreateTeamAssignmentMutation();
    const [updateAssignmentMutation, { isLoading: isUpdating }] = useUpdateTeamAssignmentMutation();
    const [softDeleteMutation, { isLoading: isDeleting }] = useSoftDeleteTeamAssignmentMutation();
    const [restoreMutation, { isLoading: isRestoring }] = useRestoreTeamAssignmentMutation();
    const [changeStatusMutation, { isLoading: isChangingStatus }] = useChangeStatusMutation();
    const [activateMutation] = useActivateTeamMutation();
    const [deactivateMutation] = useDeactivateTeamMutation();

    const assignments: TeamAssignment[] = useMemo(() => {
        if (!apiResponse) return [];
        if (apiResponse.data && Array.isArray(apiResponse.data)) return apiResponse.data;
        if (apiResponse.content && Array.isArray(apiResponse.content)) return apiResponse.content;
        if (Array.isArray(apiResponse)) return apiResponse;
        return [];
    }, [apiResponse]);

    const pagination = useMemo(() => {
        if (apiResponse && typeof apiResponse === 'object') {
            let currentPage = 0;
            if (apiResponse.currentPage !== undefined) {
                currentPage = apiResponse.currentPage;
            } else if (apiResponse.number !== undefined) {
                currentPage = apiResponse.number;
            }
            
            let totalItems = assignments.length;
            if (apiResponse.totalItems !== undefined) {
                totalItems = apiResponse.totalItems;
            } else if (apiResponse.totalElements !== undefined) {
                totalItems = apiResponse.totalElements;
            }
            
            let totalPages = 1;
            if (apiResponse.totalPages !== undefined) {
                totalPages = apiResponse.totalPages;
            } else {
                totalPages = Math.ceil(totalItems / filters.size) || 1;
            }
            
            let pageSize = filters.size;
            if (apiResponse.pageSize !== undefined) {
                pageSize = apiResponse.pageSize;
            } else if (apiResponse.size !== undefined) {
                pageSize = apiResponse.size;
            }
            
            return {
                currentPage,
                totalItems,
                totalPages,
                pageSize,
            };
        }
        return {
            currentPage: 0,
            totalItems: assignments.length,
            totalPages: 1,
            pageSize: filters.size,
        };
    }, [apiResponse, assignments.length, filters.size]);

    const selectedAssignment = useMemo(() => {
        const assignment = selectedAssignmentData?.data || selectedAssignmentData || null;
        const members = teamMembersData?.data || teamMembersData || [];
        
        if (assignment && members.length > 0) {
            return {
                ...assignment,
                members: members
            };
        }
        
        return assignment;
    }, [selectedAssignmentData, teamMembersData]);

    const departments = departmentsData || [];
    const isLoading = loading || isCreating || isUpdating || isDeleting || isRestoring || isChangingStatus;

    const refreshAll = useCallback(async () => {
        await refetch();
        await refetchDashboard();
    }, [refetch, refetchDashboard]);

    useEffect(() => {
        console.log('🔍 State Update:', { 
            showTrash, 
            assignmentsCount: assignments.length, 
            expiredCount, 
            stats 
        });
    }, [showTrash, assignments.length, expiredCount, stats]);

    const updateFilters = useCallback((newFilters: any) => {
        setFilters((prev) => ({ ...prev, ...newFilters }));
    }, []);

    const resetFilters = useCallback(() => {
        setFilters({
            teamName: '',
            departmentName: '',
            status: '',
            fromDate: '',
            toDate: '',
            page: 0,
            size: 10,
        });
        setSelectedDepartment('');
        setSelectedManagerId(null);
    }, []);

    const toggleTrashView = useCallback(() => {
        setShowTrash(prev => !prev);
        setFilters(prev => ({ ...prev, page: 0 }));
    }, []);

    const createTeamAssignment = useCallback(async (data: CreateTeamAssignmentRequest) => {
        try {
            const result = await createAssignmentMutation(data).unwrap();
            await refreshAll();
            showToast?.('Team assignment created successfully', 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to create team assignment', 'error');
            throw error;
        }
    }, [createAssignmentMutation, showToast, refreshAll]);

    const updateTeamAssignment = useCallback(async (id: number, data: UpdateTeamAssignmentRequest) => {
        try {
            const result = await updateAssignmentMutation({ id, data }).unwrap();
            await refreshAll();
            if (selectedId === id) {
                await refetchMembers();
            }
            showToast?.('Team assignment updated successfully', 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to update team assignment', 'error');
            throw error;
        }
    }, [updateAssignmentMutation, showToast, refreshAll, refetchMembers, selectedId]);

    const softDeleteTeamAssignment = useCallback(async (id: number, reason: string) => {
        try {
            const result = await softDeleteMutation({ id, reason }).unwrap();
            await refreshAll();
            showToast?.('Team assignment moved to trash successfully', 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to delete team assignment', 'error');
            throw error;
        }
    }, [softDeleteMutation, showToast, refreshAll]);

    const restoreTeamAssignment = useCallback(async (id: number, reason: string) => {
        try {
            const result = await restoreMutation({ id, reason }).unwrap();
            await refreshAll();
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to restore team assignment', 'error');
            throw error;
        }
    }, [restoreMutation, showToast, refreshAll]);

    const changeStatus = useCallback(async (id: number, status: string, reason: string) => {
        try {
            const result = await changeStatusMutation({ id, status, reason }).unwrap();
            await refreshAll();
            showToast?.(`Team assignment ${status.toLowerCase()}d successfully`, 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to change status', 'error');
            throw error;
        }
    }, [changeStatusMutation, showToast, refreshAll]);

    const activateTeam = useCallback(async (id: number, reason: string) => {
        try {
            const result = await activateMutation({ id, reason }).unwrap();
            await refreshAll();
            showToast?.('Team assignment activated successfully', 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to activate team assignment', 'error');
            throw error;
        }
    }, [activateMutation, showToast, refreshAll]);

    const deactivateTeam = useCallback(async (id: number, reason: string) => {
        try {
            const result = await deactivateMutation({ id, reason }).unwrap();
            await refreshAll();
            showToast?.('Team assignment deactivated successfully', 'success');
            return result;
        } catch (error: any) {
            showToast?.(error?.data?.message || 'Failed to deactivate team assignment', 'error');
            throw error;
        }
    }, [deactivateMutation, showToast, refreshAll]);

    const openCreateModal = useCallback(() => {
        if (!canCreate) {
            showToast?.('You do not have permission to create team assignments', 'error');
            return;
        }
        setSelectedId(null);
        setModalMode('create');
        setIsModalOpen(true);
    }, [canCreate, showToast]);

    const openEditModal = useCallback((id: number) => {
        if (!canEdit && !hasFullAccess) {
            showToast?.('You do not have permission to edit team assignments', 'error');
            return;
        }
        setSelectedId(id);
        setModalMode('edit');
        setIsModalOpen(true);
    }, [canEdit, hasFullAccess, showToast]);

    const openViewModal = useCallback((id: number) => {
        if (!canView && !hasFullAccess) {
            showToast?.('You do not have permission to view team assignments', 'error');
            return;
        }
        setSelectedId(id);
        setModalMode('view');
        setIsModalOpen(true);
    }, [canView, hasFullAccess, showToast]);

    const closeModal = useCallback(() => {
        setIsModalOpen(false);
        setSelectedId(null);
    }, []);

    return {
        assignments,
        selectedAssignment,
        teamMembers: teamMembersData?.data || teamMembersData || [],
        loading: isLoading,
        pagination,
        filters,
        departments,
        dashboardSummary: dashboardSummaryData?.data || dashboardSummaryData,
        showTrash,
        expiredCount,
        stats,
        canCreate,
        canView,
        canEdit,
        canDelete,
        hasFullAccess,
        canPerformAnyAction,
        managers,
        selectedDepartment,
        selectedManagerId,
        setSelectedDepartment,
        setSelectedManagerId,
        updateFilters,
        resetFilters,
        toggleTrashView,
        createTeamAssignment,
        updateTeamAssignment,
        softDeleteTeamAssignment,
        restoreTeamAssignment,
        changeStatus,
        activateTeam,
        deactivateTeam,
        refetch,
        refreshAll,
        isModalOpen,
        modalMode,
        selectedId,
        openCreateModal,
        openEditModal,
        openViewModal,
        closeModal,
    };
};