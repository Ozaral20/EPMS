// TeamAssignmentPage.tsx
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTeamAssignment } from '../features/team assignment/useTeamAssignment';
import { useAutoDeactivateExpired } from '../features/team assignment/useAutoDeactivateExpired';
import Toast from '../components/Toast';
import TeamAssignmentFilters from '../components/TeamAssignmentFilters';
import TeamAssignmentForm from '../components/TeamAssignmentForm';
import type { TeamAssignment, UserListDTO } from '../types/teamAssignmentTypes';
import {formatDate} from '../utils/dateUtils';
interface ToastMessage {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info';
}

// Manager type definition for internal use
interface ManagerType {
    managerId: number;
    managerName: string;
    managerStaffNo: string;
}

// Filter component expected type
interface FilterManagerType {
    id: number;
    name: string;
    staffNo: string;
}

// Employee search result type
interface EmployeeSearchResult {
    employeeId: number;
    employeeName: string;
    employeeStaffNo: string;
    managerId: number;
    managerName: string;
    managerStaffNo: string;
    teamId: number;
    teamName: string;
    teamStatus: string;
    departmentName: string;
}

// Date formatting function - defined outside component for reuse
const formatDisplayDate = (dateString: string | undefined): string => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
    });
};

const TeamAssignmentPage: React.FC = () => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'EXPIRING'>('ALL');
    const [availableUsers, setAvailableUsers] = useState<UserListDTO[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);
    const [pageSize, setPageSize] = useState<number>(10);

    // ==================== Subordinates States ====================
    const [showSubordinates, setShowSubordinates] = useState(false);
    const [subordinates, setSubordinates] = useState<UserListDTO[]>([]);
    const [loadingSubordinates, setLoadingSubordinates] = useState(false);

    // ==================== Employee Search States ====================
    const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
    const [employeeSearchResults, setEmployeeSearchResults] = useState<EmployeeSearchResult[]>([]);
    const [searchingEmployee, setSearchingEmployee] = useState(false);
    const [showEmployeeTeamModal, setShowEmployeeTeamModal] = useState(false);
    const [selectedEmployeeForModal, setSelectedEmployeeForModal] = useState<EmployeeSearchResult | null>(null);

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
        const id = Date.now().toString();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const {
        assignments,
        loading,
        pagination,
        filters,
        departments,
        canCreate,
        canView,
        canEdit,
        canDelete,
        hasFullAccess,
        createTeamAssignment,
        updateTeamAssignment,
        softDeleteTeamAssignment,
        restoreTeamAssignment,
        changeStatus,
        activateTeam,
        deactivateTeam,
        updateFilters,
        resetFilters,
        showTrash,
        toggleTrashView,
        isModalOpen,
        modalMode,
        selectedAssignment,
        openCreateModal,
        openEditModal,
        openViewModal,
        closeModal,
        refetch,
        stats,
        refreshAll,
        managers,
        selectedDepartment,
        selectedManagerId,
        setSelectedDepartment,
        setSelectedManagerId,
    } = useTeamAssignment({ showToast });

    // Cast managers to correct type
    const typedManagers = managers as ManagerType[];

    // Format managers for TeamAssignmentFilters component
    const formattedManagers: FilterManagerType[] = useMemo(() => {
        return typedManagers.map((m) => ({
            id: m.managerId,
            name: m.managerName,
            staffNo: m.managerStaffNo
        }));
    }, [typedManagers]);

    const [trashAssignments, setTrashAssignments] = useState<TeamAssignment[]>([]);
    const [trashLoading, setTrashLoading] = useState(false);
    const [trashPagination, setTrashPagination] = useState({
        currentPage: 0,
        totalItems: 0,
        totalPages: 0,
        pageSize: 10
    });

    const {
        checkAndDeactivateExpired,
        isChecking,
        lastCheckTime,
        expiredCount: autoExpiredCount,
        expiringSoonCount,
        isExpired,
        isExpiringSoon,
    } = useAutoDeactivateExpired({
        assignments,
        onDeactivate: deactivateTeam,
        showToast,
        enabled: !showTrash,
        checkIntervalMs: 60000,
    });

    const getDaysRemaining = useCallback((effectiveTo: string | undefined): number | null => {
        if (!effectiveTo) return null;
        const endDateObj = new Date(effectiveTo);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        endDateObj.setHours(0, 0, 0, 0);
        const diffTime = endDateObj.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }, []);

    const handleManualDeactivateExpired = useCallback(async () => {
        const count = await checkAndDeactivateExpired(true);
        if (count === 0 && autoExpiredCount === 0) {
            if (expiringSoonCount > 0) {
                showToast(`⚠️ ${expiringSoonCount} team(s) will expire within 7 days`, 'info');
            }
        }
    }, [checkAndDeactivateExpired, showToast, autoExpiredCount, expiringSoonCount]);

    const refreshStats = useCallback(async () => {
        await refreshAll();
    }, [refreshAll]);

    const fetchTrashData = useCallback(async (page: number = 0) => {
        setTrashLoading(true);
        try {
            const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
            if (!token) return;
            
            const response = await fetch(`http://localhost:8080/api/v1/team-assignments/trash?page=${page}&size=${pageSize}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setTrashAssignments(data.data || data.content || []);
                setTrashPagination({
                    currentPage: data.currentPage || data.number || 0,
                    totalItems: data.totalItems || data.totalElements || 0,
                    totalPages: data.totalPages || 1,
                    pageSize: data.pageSize || data.size || pageSize
                });
            }
        } catch (error) {
            console.error('Failed to fetch trash:', error);
        } finally {
            setTrashLoading(false);
        }
    }, [pageSize]);

    useEffect(() => {
        if (showTrash) {
            fetchTrashData(0);
        }
    }, [showTrash, fetchTrashData]);

    // Fetch employees for team assignment
    useEffect(() => {
        const fetchEmployees = async () => {
            setIsLoadingUsers(true);
            try {
                const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
                if (!token) {
                    setIsLoadingUsers(false);
                    return;
                }
                
                const response = await fetch('http://localhost:8080/api/v1/team-assignments/available-employees', {
                    headers: { 
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                
                const data = await response.json();
                let employees = data.data || data.content || data || [];
                
                if (employees.length === 0) {
                    setAvailableUsers([]);
                    return;
                }
                
                const formattedUsers: UserListDTO[] = employees
                    .filter((emp: any) => emp.isActive !== false)
                    .map((emp: any) => ({
                        id: emp.id,
                        staffNo: emp.staffNo || '',
                        staffName: emp.staffName || '',
                        email: emp.email || '',
                        department: emp.department || null,
                        position: emp.position || null,
                        levelCode: emp.levelCode || null,
                        isActive: true,
                    }));
                
                setAvailableUsers(formattedUsers);
            } catch (error) {
                console.error('Failed to fetch employees:', error);
                showToast('Failed to load employees.', 'error');
            } finally {
                setIsLoadingUsers(false);
            }
        };
        fetchEmployees();
    }, [showToast]);

    // ==================== Fetch Subordinates by Manager ====================
    const fetchSubordinatesByManager = useCallback(async (managerId: number) => {
        if (!managerId) {
            setSubordinates([]);
            return;
        }
        
        setLoadingSubordinates(true);
        try {
            const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:8080/api/v1/team-assignments/subordinates/${managerId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setSubordinates(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch subordinates:', error);
        } finally {
            setLoadingSubordinates(false);
        }
    }, []);

    // ==================== Search Employee Function ====================
    const searchEmployeeInTeams = useCallback(async (term: string) => {
        if (!term.trim() || term.length < 2) {
            setEmployeeSearchResults([]);
            return;
        }
        
        setSearchingEmployee(true);
        try {
            const token = localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:8080/api/v1/team-assignments/search-employee?term=${encodeURIComponent(term)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                setEmployeeSearchResults(data.data || []);
            }
        } catch (error) {
            console.error('Failed to search employee:', error);
        } finally {
            setSearchingEmployee(false);
        }
    }, []);

    // ==================== Open Employee Modal ====================
    const openEmployeeTeamModal = (employee: EmployeeSearchResult) => {
        setSelectedEmployeeForModal(employee);
        setShowEmployeeTeamModal(true);
    };

    // ==================== Manager changed -> fetch subordinates ====================
    useEffect(() => {
        if (selectedManagerId) {
            fetchSubordinatesByManager(selectedManagerId);
        } else {
            setSubordinates([]);
        }
    }, [selectedManagerId, fetchSubordinatesByManager]);

    // ==================== Debounced employee search ====================
    useEffect(() => {
        const timer = setTimeout(() => {
            if (employeeSearchTerm.length >= 2) {
                searchEmployeeInTeams(employeeSearchTerm);
            } else {
                setEmployeeSearchResults([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [employeeSearchTerm, searchEmployeeInTeams]);

    const handlePageSizeChange = (newSize: number) => {
        setPageSize(newSize);
        if (showTrash) {
            fetchTrashData(0);
        } else {
            updateFilters({ size: newSize, page: 0 });
        }
    };

    const handleCardClick = (statusType: 'all' | 'active' | 'inactive' | 'expiring') => {
        if (statusType === 'all') {
            updateFilters({ status: undefined, page: 0 });
            setStatusFilter('ALL');
        } else if (statusType === 'active') {
            updateFilters({ status: 'ACTIVE', page: 0 });
            setStatusFilter('ACTIVE');
        } else if (statusType === 'inactive') {
            updateFilters({ status: 'INACTIVE', page: 0 });
            setStatusFilter('INACTIVE');
        } else if (statusType === 'expiring') {
            updateFilters({ status: 'ACTIVE', page: 0 });
            setStatusFilter('EXPIRING');
        }
    };

    const handleDepartmentChange = useCallback((dept: string | null) => {
        setSelectedDepartment(dept || '');
        setSelectedManagerId(null);
        if (dept) {
            updateFilters({ departmentName: dept, managerId: undefined, page: 0 });
        } else {
            updateFilters({ departmentName: undefined, managerId: undefined, page: 0 });
        }
    }, [updateFilters, setSelectedDepartment, setSelectedManagerId]);

    const handleManagerChange = useCallback((managerId: number | null) => {
        setSelectedManagerId(managerId);
        if (managerId) {
            updateFilters({ managerId: managerId, page: 0 });
        } else {
            updateFilters({ managerId: undefined, page: 0 });
        }
    }, [updateFilters, setSelectedManagerId]);

    const handleCreateSubmit = async (data: any) => {
        try {
            await createTeamAssignment(data);
            showToast('Team assignment created successfully!', 'success');
            closeModal();
            refetch();
            refreshStats();
        } catch (error: any) {
            console.error("Create error:", error);
            showToast(error?.message || 'Failed to create team assignment', 'error');
        }
    };

    const handleEditSubmit = async (data: any) => {
        if (!selectedAssignment?.id) return;
        try {
            await updateTeamAssignment(selectedAssignment.id, data);
            showToast('Team assignment updated successfully!', 'success');
            closeModal();
            refetch();
            refreshStats();
        } catch (error: any) {
            console.error("Update error:", error);
            showToast(error?.message || 'Failed to update team assignment', 'error');
        }
    };

    const [reason, setReason] = useState('');
    const [showReasonModal, setShowReasonModal] = useState(false);
    const [actionType, setActionType] = useState<'delete' | 'restore' | 'toggle' | 'activate' | 'deactivate' | null>(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>('');
    const [isActionLoading, setIsActionLoading] = useState(false);

    const effectiveViewPermission = canView || canCreate || canEdit || canDelete || hasFullAccess;
    const effectiveEditPermission = canEdit || canCreate || hasFullAccess;
    const effectiveDeletePermission = canDelete || hasFullAccess;
    const effectiveCreatePermission = canCreate || hasFullAccess;
    
    const canShowStatusToggleButton = effectiveEditPermission;

    const totalTeamsCount = stats.total;
    const activeTeamsCount = stats.totalActive;
    const inactiveTeamsCount = stats.totalInactive || (stats.total - stats.totalActive);

    const displayAssignments = showTrash ? trashAssignments : assignments;

    // Apply all filters to assignments
    const filteredAssignments = useMemo(() => {
        let result = displayAssignments;
        
        if (!showTrash) {
            if (statusFilter === 'EXPIRING') {
                result = result.filter((assignment: TeamAssignment) => 
                    assignment.status === 'ACTIVE' && isExpiringSoon(assignment)
                );
            } else if (statusFilter !== 'ALL') {
                result = result.filter((assignment: TeamAssignment) => 
                    assignment.status === statusFilter
                );
            }
            
            if (selectedDepartment) {
                result = result.filter((assignment: TeamAssignment) => 
                    assignment.departmentName?.toLowerCase() === selectedDepartment.toLowerCase()
                );
            }
            
            if (selectedManagerId) {
                result = result.filter((assignment: TeamAssignment) => 
                    assignment.manager?.id === selectedManagerId
                );
            }
            
            // Apply date range filters - filter by effectiveTo date
            if (filters.fromDate) {
                const fromDate = new Date(filters.fromDate);
                fromDate.setHours(0, 0, 0, 0);
                result = result.filter((assignment: TeamAssignment) => {
                    if (!assignment.effectiveTo) return false;
                    const effectiveTo = new Date(assignment.effectiveTo);
                    effectiveTo.setHours(0, 0, 0, 0);
                    return effectiveTo >= fromDate;
                });
            }

            if (filters.toDate) {
                const toDate = new Date(filters.toDate);
                toDate.setHours(23, 59, 59, 999);
                result = result.filter((assignment: TeamAssignment) => {
                    if (!assignment.effectiveTo) return false;
                    const effectiveTo = new Date(assignment.effectiveTo);
                    effectiveTo.setHours(0, 0, 0, 0);
                    return effectiveTo <= toDate;
                });
            }
        }
        
        return result;
    }, [displayAssignments, statusFilter, showTrash, isExpiringSoon, selectedDepartment, selectedManagerId, filters.fromDate, filters.toDate]);

    const getStatusText = useCallback((assignment: TeamAssignment) => {
        if (isExpired(assignment)) return 'Expired';
        if (isExpiringSoon(assignment)) return 'Expiring Soon';
        return assignment.status.charAt(0) + assignment.status.slice(1).toLowerCase();
    }, [isExpired, isExpiringSoon]);

    const openActionModal = (id: number, type: typeof actionType, status: string = '') => {
        setSelectedId(id);
        setActionType(type);
        setSelectedStatus(status);
        setShowReasonModal(true);
    };

    const handleConfirmAction = useCallback(async () => {
        if (!selectedId || !reason.trim() || isActionLoading) return;
        setIsActionLoading(true);
        try {
            if (actionType === 'delete') await softDeleteTeamAssignment(selectedId, reason);
            else if (actionType === 'restore') {
                await restoreTeamAssignment(selectedId, reason);
            }
            else if (actionType === 'activate') await activateTeam(selectedId, reason);
            else if (actionType === 'deactivate') await deactivateTeam(selectedId, reason);
            else if (actionType === 'toggle') {
                const newStatus = selectedStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                await changeStatus(selectedId, newStatus, reason);
            }
            showToast('Action completed successfully', 'success');
            setShowReasonModal(false);
            setReason('');
            setSelectedId(null);
            setActionType(null);
            setSelectedStatus('');
            
            await refetch();
            await refreshStats();
            if (showTrash) {
                await fetchTrashData(trashPagination.currentPage);
            }
        } catch (error: any) {
            showToast(error?.message || 'Action failed', 'error');
        } finally {
            setIsActionLoading(false);
        }
    }, [selectedId, reason, actionType, selectedStatus, isActionLoading, 
        softDeleteTeamAssignment, restoreTeamAssignment, changeStatus, activateTeam, 
        deactivateTeam, refetch, showToast, refreshStats, showTrash, fetchTrashData, trashPagination.currentPage]);
    
    const getInitials = (name: string) => name ? name.charAt(0).toUpperCase() : '?';

    // Permission check
    if (!effectiveViewPermission && !effectiveCreatePermission) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center p-8">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-700 mb-2">Access Denied</h2>
                    <p className="text-gray-500">You don't have permission to access Team Assignments</p>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Toast Notifications */}
            <div className="fixed top-4 right-4 z-[9999] space-y-2">
                {toasts.map((toast) => (
                    <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => removeToast(toast.id)} />
                ))}
            </div>

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 p-6">
                {/* Header Section */}
                <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                                    Team Assignments
                                </h1>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    {showTrash ? 'Manage deleted team assignments' : 'Organize and manage your team structures'}
                                </p>
                            </div>
                        </div>
                        {lastCheckTime && !showTrash && (
                            <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                                <div className={`w-1.5 h-1.5 rounded-full ${isChecking ? 'bg-indigo-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                                <span>Last check: {lastCheckTime.toLocaleTimeString()}</span>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex gap-3">
                        {!showTrash && canShowStatusToggleButton && (
                            <button
                                onClick={handleManualDeactivateExpired}
                                disabled={isChecking}
                                className={`px-4 py-2 rounded-xl font-medium text-sm transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm ${
                                    autoExpiredCount > 0 ? 'bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700' : 
                                    expiringSoonCount > 0 ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700' : 
                                    'bg-gradient-to-r from-slate-500 to-slate-600 text-white hover:from-slate-600 hover:to-slate-700'
                                }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {isChecking ? 'Checking...' : (
                                    autoExpiredCount > 0 ? `Deactivate (${autoExpiredCount})` :
                                    expiringSoonCount > 0 ? `${expiringSoonCount} Expiring` : 'Check Status'
                                )}
                            </button>
                        )}
                        <button 
                            onClick={toggleTrashView} 
                            className="px-4 py-2 rounded-xl font-medium text-sm transition-all flex items-center gap-2 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-sm"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            {showTrash ? 'Back to Active' : 'Trash'}
                        </button>
                        {effectiveCreatePermission && !showTrash && (
                            <button 
                                onClick={openCreateModal} 
                                className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all flex items-center gap-2 shadow-md"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                                </svg>
                                New Assignment
                            </button>
                        )}
                    </div>
                </div>

                {/* Statistics Cards */}
                {!showTrash && effectiveViewPermission && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                        <div 
                            onClick={() => handleCardClick('all')}
                            className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:scale-105 duration-200 cursor-pointer group ${
                               statusFilter === 'ALL' ? 'ring-2 from-indigo-500 bg-pink-50' : ''
                          }`}>
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl group-hover:scale-110 transition-transform">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <span className="text-4xl font-bold text-slate-800">{totalTeamsCount}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Total Teams</h3>
                            <p className="text-xs text-slate-400 mt-1">All teams in system</p>
                        </div>

                        <div 
                            onClick={() => handleCardClick('active')}
                            className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:scale-105 duration-200 cursor-pointer group ${
                                statusFilter === 'ACTIVE' ? 'ring-2 ring-emerald-500 bg-emerald-50' : ''
                            }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <span className="text-4xl font-bold text-slate-800">{activeTeamsCount}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Active Teams</h3>
                            <p className="text-xs text-slate-400 mt-1">Currently active teams</p>
                        </div>

                        <div 
                            onClick={() => handleCardClick('inactive')}
                            className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:scale-105 duration-200 cursor-pointer group ${
                                statusFilter === 'INACTIVE' ? 'ring-2 ring-slate-500 bg-slate-50' : ''
                            }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-gradient-to-r from-slate-500 to-slate-600 rounded-xl group-hover:scale-110 transition-transform">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                    </svg>
                                </div>
                                <span className="text-4xl font-bold text-slate-800">{inactiveTeamsCount}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Inactive Teams</h3>
                            <p className="text-xs text-slate-400 mt-1">Currently inactive teams</p>
                        </div>

                        <div 
                            onClick={() => handleCardClick('expiring')}
                              className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:scale-105 duration-200 cursor-pointer group ${
                                statusFilter === 'EXPIRING' ? 'ring-2 ring-amber-500 bg-amber-50' : ''
                            }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl group-hover:scale-110 transition-transform">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <span className="text-4xl font-bold text-slate-800">{expiringSoonCount}</span>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-700">Expiring Soon</h3>
                            <p className="text-xs text-slate-400 mt-1">Within next 7 days</p>
                        </div>
                    </div>
                )}

                {/* ==================== EMPLOYEE SEARCH SECTION ==================== */}
                {!showTrash && effectiveViewPermission && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
                        <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            Search Employee to View Manager & Teams
                        </h3>
                        
                        <div className="relative">
                            <input
                                type="text"
                                value={employeeSearchTerm}
                                onChange={(e) => setEmployeeSearchTerm(e.target.value)}
                                placeholder="Search by name or staff number..."
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                            {searchingEmployee && (
                                <div className="absolute right-3 top-3">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
                                </div>
                            )}
                        </div>
                        
                        {/* Search Results */}
                        {employeeSearchResults.length > 0 && (
                            <div className="mt-3 space-y-2 max-h-80 overflow-y-auto">
                                {employeeSearchResults.map((result, idx) => (
                                    <div 
                                        key={idx}
                                        onClick={() => openEmployeeTeamModal(result)}
                                        className="p-3 bg-slate-50 rounded-lg hover:bg-indigo-50 cursor-pointer transition-colors"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="font-medium text-slate-800">
                                                    {result.employeeName} 
                                                    <span className="text-xs text-slate-500 ml-2">({result.employeeStaffNo})</span>
                                                </div>
                                                <div className="text-sm text-slate-600 mt-1">
                                                    👨‍💼 Manager: <span className="font-medium">{result.managerName}</span>
                                                    <span className="text-xs text-slate-400 ml-1">({result.managerStaffNo})</span>
                                                </div>
                                                <div className="text-xs text-slate-500 mt-1">
                                                    🏢 {result.departmentName || 'No Department'} • 
                                                    📋 Team: <span className="font-medium">{result.teamName}</span>
                                                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                                                        result.teamStatus === 'ACTIVE' 
                                                            ? 'bg-emerald-100 text-emerald-700' 
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}>
                                                        {result.teamStatus}
                                                    </span>
                                                </div>
                                            </div>
                                            <svg className="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        {employeeSearchTerm.length >= 2 && employeeSearchResults.length === 0 && !searchingEmployee && (
                            <div className="mt-3 text-center text-slate-500 text-sm py-4">
                                No employees found matching "{employeeSearchTerm}"
                            </div>
                        )}
                    </div>
                )}

                {/* ==================== SUBORDINATES SECTION ==================== */}
                {!showTrash && selectedManagerId && subordinates.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Direct Subordinates (Primary Reportees)
                                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                                    {subordinates.length}
                                </span>
                            </h4>
                            <button 
                                onClick={() => setShowSubordinates(!showSubordinates)}
                                className="text-xs text-indigo-600 hover:text-indigo-800"
                            >
                                {showSubordinates ? 'Collapse' : 'Expand'}
                            </button>
                        </div>
                        
                        {showSubordinates && (
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {loadingSubordinates ? (
                                    <div className="text-center py-4">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600 mx-auto"></div>
                                    </div>
                                ) : (
                                    subordinates.map((sub) => (
                                        <div key={sub.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-emerald-50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                                    <span className="text-emerald-700 text-xs font-semibold">
                                                        {sub.staffName?.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-slate-800">{sub.staffName}</div>
                                                    <div className="text-xs text-slate-500">{sub.staffNo}</div>
                                                </div>
                                            </div>
                                            <div className="text-xs text-slate-400">
                                                {sub.department ? (typeof sub.department === 'object' ? (sub.department as any).name : sub.department) : '-'}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Filters */}
                {!showTrash && effectiveViewPermission && (
                    <div className="mb-6">
                        <TeamAssignmentFilters
                            filters={filters}
                            onFilterChange={updateFilters}
                            onReset={resetFilters}
                            departments={departments}
                            managers={formattedManagers}
                            selectedDepartment={selectedDepartment}
                            selectedManagerId={selectedManagerId}
                            onDepartmentChange={handleDepartmentChange}
                            onManagerChange={handleManagerChange}
                        />
                    </div>
                )}

                {/* Active Filters Display */}
                {(selectedDepartment || selectedManagerId || statusFilter !== 'ALL' || filters.fromDate || filters.toDate) && !showTrash && (
                    <div className="mb-4 flex flex-wrap gap-2">
                        <span className="text-xs text-slate-500">Active Filters:</span>
                        
                        {selectedDepartment && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Department: {selectedDepartment}
                                <button onClick={() => handleDepartmentChange(null)} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        
                        {selectedManagerId && typedManagers.find((m) => m.managerId === selectedManagerId) && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Manager: {typedManagers.find((m) => m.managerId === selectedManagerId)?.managerName}
                                <button onClick={() => handleManagerChange(null)} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        
                        {statusFilter !== 'ALL' && statusFilter !== 'EXPIRING' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Status: {statusFilter}
                                <button onClick={() => handleCardClick('all')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        
                        {statusFilter === 'EXPIRING' && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-full text-xs">
                                Status: Expiring Soon
                                <button onClick={() => handleCardClick('all')} className="ml-1 hover:text-amber-900">×</button>
                            </span>
                        )}
                        
                        {filters.fromDate && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                From: {formatDisplayDate(filters.fromDate)}
                                <button onClick={() => updateFilters({ fromDate: undefined })} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        
                        {filters.toDate && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                To: {formatDisplayDate(filters.toDate)}
                                <button onClick={() => updateFilters({ toDate: undefined })} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                    </div>
                )}

                {/* Main Table */}
                {effectiveViewPermission ? (
                    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-slate-600">Show</span>
                                <select
                                    value={pageSize}
                                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                                    className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                                <span className="text-sm text-slate-600">entries</span>
                            </div>
                            <div className="text-sm text-slate-500">
                                {showTrash ? 
                                    `Showing ${trashPagination.currentPage * pageSize + 1} to ${Math.min((trashPagination.currentPage + 1) * pageSize, trashPagination.totalItems)} of ${trashPagination.totalItems} entries` :
                                    `Showing ${pagination.currentPage * pageSize + 1} to ${Math.min((pagination.currentPage + 1) * pageSize, pagination.totalItems)} of ${pagination.totalItems} entries`
                                }
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Team</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Department</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Manager</th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Start Date</th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">End Date</th>
                                        {!showTrash && (
                                            <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                        )}
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">Members</th>
                                        <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-100">
                                    {(loading || trashLoading) ? (
                                        <tr>
                                            <td colSpan={8} className="px-6 py-12 text-center">
                                                <div className="flex justify-center">
                                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                                                </div>
                                                <p className="mt-3 text-sm text-slate-500">Loading assignments...</p>
                                            </td>
                                        </tr>
                                    ) : filteredAssignments.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-20 h-20 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    <p className="text-slate-500 font-medium">
                                                        {showTrash ? 'No deleted team assignments found' : 'No team assignments found matching the filters'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredAssignments.map((assignment) => {
                                            const daysRemaining = getDaysRemaining(assignment.effectiveTo);
                                            return (
                                                <tr key={assignment.id} className="hover:bg-slate-50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gradient-to-r from-indigo-100 to-indigo-200 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                                                                <span className="text-indigo-700 text-sm font-bold">
                                                                    {assignment.teamName?.charAt(0).toUpperCase() || 'T'}
                                                                </span>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="text-sm font-semibold text-slate-900 truncate">{assignment.teamName}</div>
                                                                {assignment.description && (
                                                                    <div className="text-xs text-slate-500 truncate mt-0.5">{assignment.description}</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-indigo-50 text-indigo-700">
                                                            {assignment.departmentName || '-'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <div className="w-8 h-8 bg-gradient-to-r from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center flex-shrink-0">
                                                                <span className="text-emerald-700 text-xs font-semibold">
                                                                    {getInitials(assignment.manager?.staffName || 'N/A')}
                                                                </span>
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <div className="text-sm font-medium text-slate-900 truncate" title={assignment.manager?.staffName}>
                                                                        {assignment.manager?.staffName || 'N/A'}
                                                                    </div>
                                                                    {assignment.isPrimaryManager === true && (
                                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-indigo-100 text-indigo-700 whitespace-nowrap">
                                                                            Primary
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-xs text-slate-500 truncate">{assignment.manager?.staffNo || ''}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="text-sm text-slate-600 whitespace-nowrap">{formatDate(assignment.assignedAt)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="text-sm text-slate-600">
                                                            {assignment.effectiveTo ? (
                                                                <>
                                                                    <div className="whitespace-nowrap">{formatDate(assignment.effectiveTo)}</div>
                                                                    {!isExpired(assignment) && daysRemaining !== null && daysRemaining > 0 && (
                                                                        <div className={`text-xs mt-1 whitespace-nowrap font-medium ${
                                                                            daysRemaining <= 7 ? 'text-amber-600' : 'text-slate-500'
                                                                        }`}>
                                                                            {daysRemaining <= 7 ? '⚠️' : '📅'} {daysRemaining} days left
                                                                        </div>
                                                                    )}
                                                                    {isExpired(assignment) && (
                                                                        <div className="text-xs text-rose-600 mt-1 whitespace-nowrap font-medium">
                                                                            ⏰ Overdue
                                                                        </div>
                                                                    )}
                                                                </>
                                                            ) : (
                                                                <div className="text-slate-400 text-center">—</div>
                                                            )}
                                                        </div>
                                                      </td>
                                                    {!showTrash && (
                                                        <td className="px-6 py-4 text-center">
                                                            <button
                                                                onClick={() => openActionModal(assignment.id, 'toggle', assignment.status)}
                                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                                                                    isExpired(assignment) ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                                                    isExpiringSoon(assignment) ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                                    assignment.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                                                    'bg-slate-50 text-slate-700 border-slate-200'
                                                                }`}
                                                                disabled={!canShowStatusToggleButton || isExpired(assignment)}
                                                            >
                                                                <span className={`w-1.5 h-1.5 rounded-full ${
                                                                    isExpired(assignment) ? 'bg-rose-500' :
                                                                    isExpiringSoon(assignment) ? 'bg-amber-500' :
                                                                    assignment.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-slate-500'
                                                                }`} />
                                                                {getStatusText(assignment)}
                                                            </button>
                                                          </td>
                                                    )}
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex items-center justify-center -space-x-2">
                                                            {assignment.members?.slice(0, 4).map((member, idx) => (
                                                                <div 
                                                                    key={member.id}
                                                                    className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-400 to-indigo-500 text-white flex items-center justify-center text-xs font-semibold ring-2 ring-white shadow-sm"
                                                                    title={`${member.staffName} (${member.staffNo})`}
                                                                    style={{ zIndex: 4 - idx }}
                                                                >
                                                                    {getInitials(member.staffName)}
                                                                </div>
                                                            ))}
                                                            {assignment.members && assignment.members.length > 4 && (
                                                                <div className="w-8 h-8 rounded-full bg-slate-400 text-white flex items-center justify-center text-xs font-semibold ring-2 ring-white shadow-sm">
                                                                    +{assignment.members.length - 4}
                                                                </div>
                                                            )}
                                                            {(!assignment.members || assignment.members.length === 0) && (
                                                                <span className="text-xs text-slate-400 italic">No members</span>
                                                            )}
                                                        </div>
                                                      </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-1">
                                                            {!showTrash ? (
                                                                <>
                                                                    <button 
                                                                        onClick={() => openViewModal(assignment.id)} 
                                                                        className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                                                                        title="View Details"
                                                                    >
                                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                        </svg>
                                                                    </button>
                                                                    {effectiveEditPermission && (
                                                                        <button 
                                                                            onClick={() => openEditModal(assignment.id)} 
                                                                            className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                                                                            title="Edit Assignment"
                                                                        >
                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                            </svg>
                                                                        </button>
                                                                    )}
                                                                    {effectiveDeletePermission && (
                                                                        <button 
                                                                            onClick={() => openActionModal(assignment.id, 'delete')} 
                                                                            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                                                            title="Move to Trash"
                                                                        >
                                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                            </svg>
                                                                        </button>
                                                                    )}
                                                                </>
                                                            ) : (
                                                                <button 
                                                                    onClick={() => openActionModal(assignment.id, 'restore')} 
                                                                    className="px-3 py-1.5 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors text-sm font-medium flex items-center gap-1"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                                    </svg>
                                                                    Restore
                                                                </button>
                                                            )}
                                                        </div>
                                                      </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Section */}
                        {!loading && !trashLoading && pagination && pagination.totalPages > 1 && (
                            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="text-sm text-slate-600">
                                        {showTrash ? 
                                            `Showing ${trashPagination.currentPage * pageSize + 1} to ${Math.min((trashPagination.currentPage + 1) * pageSize, trashPagination.totalItems)} of ${trashPagination.totalItems} entries` :
                                            `Showing ${pagination.currentPage * pageSize + 1} to ${Math.min((pagination.currentPage + 1) * pageSize, pagination.totalItems)} of ${pagination.totalItems} entries`
                                        }
                                    </div>
                                    
                                    <div className="flex gap-2 items-center">
                                        <button
                                            onClick={() => {
                                                if (showTrash) {
                                                    const newPage = Math.max(0, trashPagination.currentPage - 1);
                                                    fetchTrashData(newPage);
                                                } else {
                                                    updateFilters({ page: Math.max(0, pagination.currentPage - 1) });
                                                }
                                            }}
                                            disabled={showTrash ? trashPagination.currentPage === 0 : pagination.currentPage === 0}
                                            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        >
                                            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                            </svg>
                                            Previous
                                        </button>
                                        
                                        <div className="flex gap-1">
                                            {(() => {
                                                const total = showTrash ? trashPagination.totalPages : pagination.totalPages;
                                                const current = showTrash ? trashPagination.currentPage : pagination.currentPage;
                                                let pages: number[] = [];
                                                
                                                if (total <= 5) {
                                                    pages = Array.from({ length: total }, (_, i) => i);
                                                } else if (current < 3) {
                                                    pages = [0, 1, 2, 3, 4];
                                                } else if (current > total - 4) {
                                                    pages = [total - 5, total - 4, total - 3, total - 2, total - 1];
                                                } else {
                                                    pages = [current - 2, current - 1, current, current + 1, current + 2];
                                                }
                                                
                                                return pages.map((pageNum) => (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => {
                                                            if (showTrash) {
                                                                fetchTrashData(pageNum);
                                                            } else {
                                                                updateFilters({ page: pageNum });
                                                            }
                                                        }}
                                                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                                                            current === pageNum
                                                                ? 'bg-indigo-600 text-white shadow-md'
                                                                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-300'
                                                        }`}
                                                    >
                                                        {pageNum + 1}
                                                    </button>
                                                ));
                                            })()}
                                        </div>
                                        
                                        <button
                                            onClick={() => {
                                                if (showTrash) {
                                                    const newPage = Math.min(trashPagination.totalPages - 1, trashPagination.currentPage + 1);
                                                    fetchTrashData(newPage);
                                                } else {
                                                    updateFilters({ page: Math.min(pagination.totalPages - 1, pagination.currentPage + 1) });
                                                }
                                            }}
                                            disabled={showTrash ? trashPagination.currentPage + 1 >= trashPagination.totalPages : pagination.currentPage + 1 >= pagination.totalPages}
                                            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                                        >
                                            Next
                                            <svg className="w-4 h-4 inline ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : null}
            </div>

            {/* Team Assignment Form Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="fixed inset-0 backdrop-blur-sm bg-black/30" onClick={closeModal}></div>
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 rounded-t-2xl z-10">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-semibold text-slate-900">
                                            {modalMode === 'create' && 'Create Team Assignment'}
                                            {modalMode === 'edit' && 'Edit Team Assignment'}
                                            {modalMode === 'view' && 'Team Assignment Details'}
                                        </h2>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {modalMode === 'create' && 'Fill in the details to create a new team'}
                                            {modalMode === 'edit' && 'Modify the team assignment information'}
                                            {modalMode === 'view' && 'Review complete team assignment details'}
                                        </p>
                                    </div>
                                    <button 
                                        onClick={closeModal} 
                                        className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <div className="px-6 py-6">
                                <TeamAssignmentForm
                                    initialData={selectedAssignment && 'id' in selectedAssignment ? selectedAssignment as TeamAssignment : null}
                                    departments={departments}
                                    availableUsers={availableUsers}
                                    mode={modalMode}
                                    onSubmit={modalMode === 'create' ? handleCreateSubmit : handleEditSubmit}
                                    onCancel={closeModal}
                                    loading={loading || isLoadingUsers}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== EMPLOYEE TEAM DETAIL MODAL ==================== */}
            {showEmployeeTeamModal && selectedEmployeeForModal && (
                <div className="fixed inset-0 z-[9999] overflow-y-auto">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowEmployeeTeamModal(false)}></div>
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full">
                            <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 p-5 rounded-t-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                                        <span className="text-white text-lg font-semibold">
                                            {selectedEmployeeForModal.employeeName?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">{selectedEmployeeForModal.employeeName}</h3>
                                        <p className="text-sm text-indigo-100">{selectedEmployeeForModal.employeeStaffNo}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-5 space-y-4">
                                {/* Primary Manager Info */}
                                <div className="bg-emerald-50 rounded-xl p-4">
                                    <div className="flex items-center gap-2 text-emerald-700 mb-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        <span className="font-semibold">Primary Manager</span>
                                    </div>
                                    <div className="text-slate-700 font-medium">
                                        {selectedEmployeeForModal.managerName}
                                        <span className="text-xs text-slate-500 ml-2">({selectedEmployeeForModal.managerStaffNo})</span>
                                    </div>
                                </div>
                                
                                {/* Team Info */}
                                <div className="bg-blue-50 rounded-xl p-4">
                                    <div className="flex items-center gap-2 text-blue-700 mb-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="font-semibold">Current Team</span>
                                    </div>
                                    <div className="text-slate-700 font-medium">{selectedEmployeeForModal.teamName}</div>
                                    <div className="text-sm text-slate-500 mt-1">{selectedEmployeeForModal.departmentName}</div>
                                    <div className="mt-2">
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            selectedEmployeeForModal.teamStatus === 'ACTIVE' 
                                                ? 'bg-emerald-100 text-emerald-700' 
                                                : 'bg-slate-100 text-slate-600'
                                        }`}>
                                            {selectedEmployeeForModal.teamStatus}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-4 border-t border-slate-100 flex justify-end">
                                <button 
                                    onClick={() => setShowEmployeeTeamModal(false)}
                                    className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reason Modal */}
            {showReasonModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowReasonModal(false)}></div>
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full">
                            <div className={`p-6 rounded-t-2xl ${
                                actionType === 'delete' ? 'bg-rose-50 border-b border-rose-100' :
                                actionType === 'restore' ? 'bg-emerald-50 border-b border-emerald-100' :
                                actionType === 'activate' ? 'bg-indigo-50 border-b border-indigo-100' :
                                actionType === 'deactivate' ? 'bg-amber-50 border-b border-amber-100' :
                                'bg-amber-50 border-b border-amber-100'
                            }`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                        actionType === 'delete' ? 'bg-rose-100' :
                                        actionType === 'restore' ? 'bg-emerald-100' :
                                        actionType === 'activate' ? 'bg-indigo-100' :
                                        actionType === 'deactivate' ? 'bg-amber-100' :
                                        'bg-amber-100'
                                    }`}>
                                        {actionType === 'delete' && (
                                            <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        )}
                                        {actionType === 'restore' && (
                                            <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                            </svg>
                                        )}
                                        {actionType === 'activate' && (
                                            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                        {actionType === 'deactivate' && (
                                            <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                            </svg>
                                        )}
                                        {(actionType === 'toggle') && (
                                            <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                            </svg>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-semibold text-slate-900">
                                        {actionType === 'delete' && 'Delete Team Assignment'}
                                        {actionType === 'restore' && 'Restore Team Assignment'}
                                        {actionType === 'activate' && 'Activate Team Assignment'}
                                        {actionType === 'deactivate' && 'Deactivate Team Assignment'}
                                        {actionType === 'toggle' && 'Change Status'}
                                    </h3>
                                </div>
                            </div>
                            <div className="p-6">
                                <p className="text-slate-600 mb-4">
                                    {actionType === 'delete' && 'Are you sure you want to delete this team assignment? It will be moved to trash.'}
                                    {actionType === 'restore' && 'Are you sure you want to restore this team assignment? It will be moved back to active list.'}
                                    {actionType === 'activate' && 'Are you sure you want to activate this team assignment?'}
                                    {actionType === 'deactivate' && 'Are you sure you want to deactivate this team assignment?'}
                                    {actionType === 'toggle' && `Are you sure you want to ${selectedStatus === 'ACTIVE' ? 'deactivate' : 'activate'} this team assignment?`}
                                </p>
                                <textarea
                                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all resize-none"
                                    rows={3}
                                    placeholder="Please provide a reason for this action..."
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    disabled={isActionLoading}
                                />
                                <div className="flex justify-end gap-3 mt-6">
                                    <button 
                                        onClick={() => setShowReasonModal(false)} 
                                        className="px-4 py-2 text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors font-medium"
                                        disabled={isActionLoading}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleConfirmAction} 
                                        disabled={!reason.trim() || isActionLoading} 
                                        className={`px-4 py-2 text-white rounded-xl transition-colors font-medium shadow-sm ${
                                            actionType === 'delete' ? 'bg-rose-600 hover:bg-rose-700' :
                                            actionType === 'restore' ? 'bg-emerald-600 hover:bg-emerald-700' :
                                            actionType === 'activate' ? 'bg-indigo-600 hover:bg-indigo-700' :
                                            actionType === 'deactivate' ? 'bg-amber-600 hover:bg-amber-700' :
                                            'bg-amber-600 hover:bg-amber-700'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        {isActionLoading ? 'Processing...' : 'Confirm'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default TeamAssignmentPage;