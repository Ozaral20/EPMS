// pages/pip/PipsPage.tsx - Fixed to show PIPs correctly

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { RootState } from '../app/store';
import { parseDisplayDate, formatDateDisplay } from '../utils/pipDate';
import { 
  useGetAllPipsPaginatedQuery, 
  useDeletePipMutation, 
  useExtendPipMutation,
  useTerminatePipMutation,
  useUpdatePipStatusMutation,
} from '../services/pipApi';
import ConfirmModal from '../components/ConfirmModal';
import DateInput from '../components/DateInput';
import Toast from '../components/Toast';
import {
  FileText,
  Search,
  Eye,
  Edit,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  ChevronDown,
  Calendar,
  CheckCircle,
  Clock,
  Trash2,
  CalendarPlus,
  Ban,
  Play,
  UserCheck,
} from 'lucide-react';

const PipsPage: React.FC = () => {
    const user = useSelector((state: RootState) => state.auth.user);
    const userPermissions = user?.permissions || [];
    const userRole = user?.role;

    const isAdmin = userRole === 'ADMIN' || (userRole && typeof userRole === 'object' && (userRole as any).name === 'ADMIN');
    
    // READ PERMISSIONS
    const hasReadAll = userPermissions.includes('PIP:READ_ALL');
    const hasReadDepartment = userPermissions.includes('PIP:READ_DEPARTMENT');
    const hasReadTeam = userPermissions.includes('PIP:READ_TEAM');
    const hasReadOwn = userPermissions.includes('PIP:READ_OWN');
    
    // Action permissions
    const hasCreatePermission = userPermissions.includes('PIP:CREATE_PIP');
    const hasUpdatePermission = userPermissions.includes('PIP:UPDATE');
    const hasDeletePermission = userPermissions.includes('PIP:DELETE');
    
    // Determine view scope - MUTUALLY EXCLUSIVE
    const canViewAll = isAdmin || hasReadAll;
    const canViewDepartment = !canViewAll && hasReadDepartment;
    const canViewTeam = !canViewAll && !canViewDepartment && hasReadTeam;
    const canViewOwn = !canViewAll && !canViewDepartment && !canViewTeam && hasReadOwn;
    
    const canReadPIP = canViewAll || canViewDepartment || canViewTeam || canViewOwn;
    const canCreatePIP = hasCreatePermission;
    const canUpdatePIP = hasUpdatePermission || hasCreatePermission;
    const canDeletePIP = hasDeletePermission || hasCreatePermission;

    const navigate = useNavigate();
    const location = useLocation();

    // Toast state
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; show: boolean }>({
        message: '',
        type: 'success',
        show: false
    });

    const showToast = (message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, show: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }));
        }, 3000);
    };

    // State
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const [search, setSearch] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('');
    const [showMyPipOnly, setShowMyPipOnly] = useState(false);
    
    // Modal states
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; pipId: number | null; pipTitle: string }>({
        isOpen: false,
        pipId: null,
        pipTitle: ''
    });
    const [activateModal, setActivateModal] = useState<{ isOpen: boolean; pipId: number | null; pipTitle: string }>({
        isOpen: false,
        pipId: null,
        pipTitle: ''
    });
    const [activateReason, setActivateReason] = useState('');
    const [extendModal, setExtendModal] = useState<{ isOpen: boolean; pipId: number | null; pipTitle: string; currentEndDate: string }>({
        isOpen: false,
        pipId: null,
        pipTitle: '',
        currentEndDate: ''
    });
    const [terminateModal, setTerminateModal] = useState<{ isOpen: boolean; pipId: number | null; pipTitle: string }>({
        isOpen: false,
        pipId: null,
        pipTitle: ''
    });
    const [extendEndDate, setExtendEndDate] = useState('');
    const [extendReason, setExtendReason] = useState('');
    const [terminateReason, setTerminateReason] = useState('');

    // Mutations
    const [deletePip] = useDeletePipMutation();
    const [extendPip] = useExtendPipMutation();
    const [terminatePip] = useTerminatePipMutation();
    const [updatePipStatus] = useUpdatePipStatusMutation();

    const currentEmployeeId = user?.id;

    // ✅ Use the paginated query for all permissions (backend handles filtering)
    const { data: pipsData, isLoading, refetch } = useGetAllPipsPaginatedQuery(
        { page: currentPage, pageSize: pageSize, search: search || undefined },
        { skip: !canReadPIP }
    );

    // Filter PIPs on frontend
    const filteredPips = useMemo(() => {
        if (!pipsData?.items) return [];
        let filtered = [...pipsData.items];
        
        if (statusFilter) {
            filtered = filtered.filter(pip => {
                if (statusFilter === 'COMPLETED') {
                    return pip.status === 'COMPLETED' || pip.status === 'EXTENDED';
                }
                return pip.status === statusFilter;
            });
        }
        
        // "My PIP Only" filter
        if (showMyPipOnly && currentEmployeeId && (canViewAll || canViewDepartment || canViewTeam)) {
            filtered = filtered.filter(pip => pip.employeeId === currentEmployeeId);
        }
        
        return filtered;
    }, [pipsData?.items, statusFilter, showMyPipOnly, currentEmployeeId, canViewAll, canViewDepartment, canViewTeam]);

    const getDisplayStatus = (status: string) => status === 'EXTENDED' ? 'COMPLETED' : status;

    const formatProgress = (progress: number | undefined | null): string => {
        if (progress === undefined || progress === null) return '0';
        return progress % 1 === 0 ? progress.toString() : progress.toFixed(2);
    };

    const getStatusBadge = (status: string, outcome?: string | null, extensionCount?: number, extendedEndDate?: string | null, originalEndDate?: string | null) => {
        let displayText = status;
        const wasExtended = (extensionCount && extensionCount > 0) || (extendedEndDate && extendedEndDate !== originalEndDate);
        
        if (status === 'COMPLETED' && wasExtended && outcome) {
            if (outcome === 'SUCCESS') displayText = 'EXTENDED (SUCCESS)';
            else if (outcome === 'FAILED') displayText = 'EXTENDED (FAIL)';
            else displayText = `EXTENDED (${outcome})`;
        } else if (status === 'COMPLETED' && outcome === 'SUCCESS') displayText = 'COMPLETED (SUCCESS)';
        else if (status === 'COMPLETED' && outcome === 'FAILED') displayText = 'COMPLETED (FAILED)';
        else if (status === 'EXTENDED') displayText = 'EXTENDED';
        
        return <span className="rounded-full border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700">{displayText.replace(/_/g, ' ')}</span>;
    };

    const getActiveFilterCount = () => {
        let count = 0;
        if (search) count++;
        if (statusFilter) count++;
        if (showMyPipOnly) count++;
        return count;
    };

    const handleResetFilters = () => {
        setSearch('');
        setStatusFilter('');
        setShowMyPipOnly(false);
        setCurrentPage(1);
    };

    const refetchData = () => {
        refetch();
    };

    const handleDeleteClick = (pipId: number, pipTitle: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setDeleteModal({ isOpen: true, pipId, pipTitle });
    };

    const handleConfirmDelete = async () => {
        if (deleteModal.pipId) {
            try {
                await deletePip(deleteModal.pipId).unwrap();
                refetchData();
                setDeleteModal({ isOpen: false, pipId: null, pipTitle: '' });
                showToast(`"${deleteModal.pipTitle}" has been successfully deleted.`, 'success');
            } catch (error) {
                console.error('Failed to delete PIP:', error);
                showToast('Failed to delete PIP. Please try again.', 'error');
            }
        }
    };

    const handleCancelDelete = () => {
        setDeleteModal({ isOpen: false, pipId: null, pipTitle: '' });
    };

    const handleExtendClick = (pipId: number, pipTitle: string, currentEndDate: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setExtendModal({ isOpen: true, pipId, pipTitle, currentEndDate });
        setExtendEndDate('');
        setExtendReason('');
    };

    const handleActivateClick = (pipId: number, pipTitle: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setActivateModal({ isOpen: true, pipId, pipTitle });
        setActivateReason('');
    };

    const handleConfirmActivate = async () => {
        if (activateModal.pipId && activateReason) {
            try {
                await updatePipStatus({
                    pipId: activateModal.pipId,
                    status: 'ACTIVE',
                    reason: activateReason
                }).unwrap();
                refetchData();
                setActivateModal({ isOpen: false, pipId: null, pipTitle: '' });
                setActivateReason('');
                showToast(`"${activateModal.pipTitle}" has been activated.`, 'success');
            } catch (error) {
                console.error('Failed to activate/re-activate PIP:', error);
                showToast('Failed to activate PIP. Please try again.', 'error');
            }
        }
    };

    const handleConfirmExtend = async () => {
        if (extendModal.pipId && extendEndDate && extendReason) {
            try {
                await extendPip({
                    pipId: extendModal.pipId,
                    data: { newEndDate: extendEndDate, reason: extendReason }
                }).unwrap();
                refetchData();
                setExtendModal({ isOpen: false, pipId: null, pipTitle: '', currentEndDate: '' });
                setExtendEndDate('');
                setExtendReason('');
                showToast(`"${extendModal.pipTitle}" has been extended to ${formatDateDisplay(extendEndDate)}.`, 'success');
            } catch (error) {
                console.error('Failed to extend PIP:', error);
                showToast('Failed to extend PIP. Please try again.', 'error');
            }
        }
    };

    const handleTerminateClick = (pipId: number, pipTitle: string, event: React.MouseEvent) => {
        event.stopPropagation();
        setTerminateModal({ isOpen: true, pipId, pipTitle });
        setTerminateReason('');
    };

    const handleConfirmTerminate = async () => {
        if (terminateModal.pipId && terminateReason) {
            try {
                await terminatePip({
                    pipId: terminateModal.pipId,
                    data: { reason: terminateReason }
                }).unwrap();
                refetchData();
                setTerminateModal({ isOpen: false, pipId: null, pipTitle: '' });
                setTerminateReason('');
                showToast(`"${terminateModal.pipTitle}" has been terminated.`, 'success');
            } catch (error) {
                console.error('Failed to terminate PIP:', error);
                showToast('Failed to terminate PIP. Please try again.', 'error');
            }
        }
    };
    
    if (!canReadPIP && !canCreatePIP && !canUpdatePIP && !canDeletePIP) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    You don't have permission to view PIPs. Please contact your administrator.
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
            </div>
        );
    }

    const totalItems = filteredPips.length;
    const activeCount = filteredPips.filter(p => p.status === 'ACTIVE').length;
    const completedCount = filteredPips.filter(p => p.status === 'COMPLETED' || p.status === 'EXTENDED').length;
    const draftCount = filteredPips.filter(p => p.status === 'DRAFT').length;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {/* Toast Notifications */}
            {toast.show && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(prev => ({ ...prev, show: false }))} />
            )}

           {/* Header - Matching PIP Employees page style */}
<div className="mb-6">
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#044f76]">
                <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-800">PIPs</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                    {canViewAll && 'Viewing all PIPs'}
                    {canViewDepartment && 'Viewing department PIPs'}
                    {canViewTeam && 'Viewing team PIPs'}
                    {canViewOwn && 'Viewing my PIPs'}
                </p>
            </div>
        </div>
    </div>
</div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Total PIPs</p><p className="text-2xl font-bold text-gray-800">{totalItems}</p></div>
                        <div className="p-3 bg-blue-100 rounded-full"><FileText className="w-5 h-5 text-blue-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Active</p><p className="text-2xl font-bold text-green-600">{activeCount}</p></div>
                        <div className="p-3 bg-green-100 rounded-full"><CheckCircle className="w-5 h-5 text-green-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Completed</p><p className="text-2xl font-bold text-blue-600">{completedCount}</p></div>
                        <div className="p-3 bg-blue-100 rounded-full"><Calendar className="w-5 h-5 text-blue-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center justify-between">
                        <div><p className="text-sm text-gray-500">Draft</p><p className="text-2xl font-bold text-gray-600">{draftCount}</p></div>
                        <div className="p-3 bg-gray-100 rounded-full"><Clock className="w-5 h-5 text-gray-600" /></div>
                    </div>
                </div>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
                <div className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search by employee name or PIP title..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all" />
                        </div>
                        <button onClick={() => setShowFilters(!showFilters)} className={`px-4 py-2.5 rounded-lg border transition-all flex items-center gap-2 ${showFilters || getActiveFilterCount() > 0 ? 'bg-[#044f76] text-white border-[#044f76]' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                            <Filter className="w-4 h-4" /><span>Filters</span>
                            {getActiveFilterCount() > 0 && <span className="ml-1 bg-white text-[#044f76] rounded-full px-1.5 py-0.5 text-xs font-semibold">{getActiveFilterCount()}</span>}
                            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                        </button>
                    </div>
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                        <option value="">All Status</option>
                                        <option value="DRAFT">Draft</option><option value="ACTIVE">Active</option><option value="COMPLETED">Completed</option>
                                        <option value="CANCELLED">Cancelled</option><option value="EXTENDED">Extended</option><option value="TERMINATED">Terminated</option>
                                    </select>
                                </div>
                                {(canViewAll || canViewDepartment || canViewTeam) && (
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1"><UserCheck className="w-3 h-3 inline mr-1" /> Filter</label>
                                        <button onClick={() => setShowMyPipOnly(!showMyPipOnly)} className={`w-full px-3 py-2 border rounded-lg text-sm transition-all ${showMyPipOnly ? 'bg-[#044f76] text-white border-[#044f76]' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                                            {showMyPipOnly ? '✓ My PIPs Only' : 'Show My PIPs Only'}
                                        </button>
                                    </div>
                                )}
                            </div>
                            {getActiveFilterCount() > 0 && (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {search && <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">Search: {search}<button onClick={() => setSearch('')}><X className="w-3 h-3" /></button></span>}
                                    {statusFilter && <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Status: {getDisplayStatus(statusFilter)}<button onClick={() => setStatusFilter('')}><X className="w-3 h-3" /></button></span>}
                                    {showMyPipOnly && <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#044f76]/10 text-[#044f76] rounded-full text-xs"><UserCheck className="w-3 h-3" /> My PIPs Only<button onClick={() => setShowMyPipOnly(false)}><X className="w-3 h-3" /></button></span>}
                                    <button onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs hover:bg-gray-200">Clear all</button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Main Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PIP Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredPips.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-10 text-center text-sm text-gray-500">
                                        No PIPs found.
                                    </td>
                                </tr>
                            )}
                            {filteredPips.map((pip) => (
                               <tr key={pip.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigate(`/pip/${pip.id}`, { state: { from: location.pathname } })}>
                                    <td className="px-6 py-4"><div className="text-sm font-medium text-gray-900">{pip.title}</div><div className="text-xs text-gray-400 mt-0.5">Created: {new Date(pip.createdAt).toLocaleDateString()}</div></td>
                                    <td className="px-6 py-4"><div className="text-sm text-gray-900">{pip.employeeName}</div><div className="text-xs text-gray-500">{pip.employeeStaffNo}</div></td>
                                    <td className="px-6 py-4">{pip.managerName}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{formatDateDisplay(pip.startDate)} to {pip.extendedEndDate ? formatDateDisplay(pip.extendedEndDate) : formatDateDisplay(pip.endDate)}</td>
                                    <td className="px-6 py-4">{getStatusBadge(pip.status, pip.finalOutcome || pip.outcome, pip.extensionCount, pip.extendedEndDate, pip.endDate)}</td>
                                    <td className="px-6 py-4"><div className="flex items-center gap-2"><div className="w-24 bg-gray-200 rounded-full h-2"><div className="bg-green-600 h-2 rounded-full" style={{ width: `${pip.overallProgress ? Math.min(100, Number(pip.overallProgress)) : 0}%` }} /></div><span className="text-xs font-medium text-gray-600 w-8">{formatProgress(pip.overallProgress)}%</span></div></td>
                                    <td className="px-6 py-4"><div className="flex items-center gap-2">
                                        {(canReadPIP || canCreatePIP) && (<button onClick={(e) => { e.stopPropagation(); navigate(`/pip/${pip.id}`); }} className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50"><Eye className="w-4 h-4" /></button>)}
                                        {canUpdatePIP && pip.status !== 'COMPLETED' && pip.status !== 'TERMINATED' && (<button onClick={(e) => { e.stopPropagation(); navigate(`/pip/edit/${pip.id}`); }} className="p-1.5 text-gray-500 hover:text-green-600 rounded-lg hover:bg-green-50"><Edit className="w-4 h-4" /></button>)}
                                        {(pip.status === 'ACTIVE' || pip.status === 'EXTENDED' || pip.status === 'COMPLETED') && canUpdatePIP && (<button onClick={(e) => handleExtendClick(pip.id, pip.title, pip.extendedEndDate || pip.endDate, e)} className="p-1.5 text-gray-500 hover:text-purple-600 rounded-lg hover:bg-purple-50"><CalendarPlus className="w-4 h-4" /></button>)}
                                        {(pip.status === 'DRAFT' || pip.status === 'ACTIVE' || pip.status === 'EXTENDED') && canUpdatePIP && (<button onClick={(e) => handleTerminateClick(pip.id, pip.title, e)} className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50"><Ban className="w-4 h-4" /></button>)}
                                        {canDeletePIP && (pip.status === 'DRAFT' || pip.status === 'ACTIVE' || pip.status === 'EXTENDED') && (<button onClick={(e) => handleDeleteClick(pip.id, pip.title, e)} className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>)}
                                        {(pip.status === 'DRAFT') && canUpdatePIP && (<button onClick={(e) => handleActivateClick(pip.id, pip.title, e)} className="p-1.5 text-gray-500 hover:text-green-600 rounded-lg hover:bg-green-50"><Play className="w-4 h-4" /></button>)}
                                        {pip.status === 'TERMINATED' && canUpdatePIP && (<button onClick={(e) => handleActivateClick(pip.id, pip.title, e)} className="p-1.5 text-gray-500 hover:text-green-600 rounded-lg hover:bg-green-50"><Play className="w-4 h-4" /></button>)}
                                    </div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {pipsData?.pagination && pipsData.pagination.totalPages > 1 && !showMyPipOnly && !search && !statusFilter && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3 bg-gray-50">
                        <div className="text-sm text-gray-600">Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, pipsData.pagination.totalItems)} of {pipsData.pagination.totalItems} PIPs</div>
                        <div className="flex gap-2"><button onClick={() => setCurrentPage(p => p - 1)} disabled={!pipsData.pagination.hasPrevious} className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white"><ChevronLeft className="w-4 h-4" /> Previous</button><span className="px-3 py-1.5 text-sm text-gray-600">Page {pipsData.pagination.currentPage} of {pipsData.pagination.totalPages}</span><button onClick={() => setCurrentPage(p => p + 1)} disabled={!pipsData.pagination.hasNext} className="px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-50 hover:bg-white">Next <ChevronRight className="w-4 h-4" /></button></div>
                    </div>
                )}
            </div>

            {/* Modals */}
            {extendModal.isOpen && (<div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96 max-w-[90%]"><h3 className="text-lg font-semibold mb-4">Extend PIP</h3><p className="text-sm text-gray-600 mb-4">Extending: <strong>{extendModal.pipTitle}</strong><br />Current end date: <strong>{formatDateDisplay(extendModal.currentEndDate)}</strong></p><div className="space-y-3"><div><label className="block text-sm font-medium mb-1">New End Date *</label>
            <DateInput 
    value={extendEndDate} 
    onChange={setExtendEndDate} 
    minDate={(() => { 
        const currentEnd = parseDisplayDate(extendModal.currentEndDate); 
        if (currentEnd) { 
            const nextDay = new Date(currentEnd); 
            nextDay.setDate(currentEnd.getDate() + 1); 
            return nextDay; 
        } 
        return new Date(); 
    })()} 
    required 
    placeholder="dd/MM/yy" 
/>
                </div><div><label className="block text-sm font-medium mb-1">Reason for Extension *</label><textarea className="w-full border rounded-lg p-2" rows={3} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} placeholder="Explain why this PIP needs extension..." required /></div></div><div className="flex justify-end gap-2 mt-4"><button onClick={() => setExtendModal({ isOpen: false, pipId: null, pipTitle: '', currentEndDate: '' })} className="px-3 py-1 border rounded">Cancel</button><button onClick={handleConfirmExtend} className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700" disabled={!extendEndDate || !extendReason}>Extend</button></div></div></div>)}
            {terminateModal.isOpen && (<div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96 max-w-[90%]"><h3 className="text-lg font-semibold mb-4">Terminate PIP</h3><p className="text-sm text-gray-600 mb-4">Are you sure you want to terminate <strong>{terminateModal.pipTitle}</strong>? This will stop all PIP-related activities.</p><div><label className="block text-sm font-medium mb-1">Reason for Termination *</label><textarea className="w-full border rounded-lg p-2" rows={3} value={terminateReason} onChange={(e) => setTerminateReason(e.target.value)} placeholder="Explain why this PIP is being terminated..." required /></div><div className="flex justify-end gap-2 mt-4"><button onClick={() => setTerminateModal({ isOpen: false, pipId: null, pipTitle: '' })} className="px-3 py-1 border rounded">Cancel</button><button onClick={handleConfirmTerminate} className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700" disabled={!terminateReason}>Terminate</button></div></div></div>)}
            {activateModal.isOpen && (<div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50"><div className="bg-white rounded-lg p-6 w-96 max-w-[90%]"><h3 className="text-lg font-semibold mb-4">{activateModal.pipTitle?.startsWith('TERMINATED') ? 'Re-activate PIP' : 'Activate PIP Early'}</h3><p className="text-sm text-gray-600 mb-4">{activateModal.pipTitle?.startsWith('TERMINATED') ? `Re-activate ${activateModal.pipTitle}?` : `Activate ${activateModal.pipTitle} before its scheduled start date?`}</p><div><label className="block text-sm font-medium mb-1">Reason for {activateModal.pipTitle?.startsWith('TERMINATED') ? 'Re-activation' : 'Early Activation'} *</label><textarea className="w-full border rounded-lg p-2" rows={3} value={activateReason} onChange={(e) => setActivateReason(e.target.value)} placeholder={activateModal.pipTitle?.startsWith('TERMINATED') ? "Explain why this PIP is being re-activated..." : "Explain why this PIP needs to start early..."} required /></div><div className="flex justify-end gap-2 mt-4"><button onClick={() => setActivateModal({ isOpen: false, pipId: null, pipTitle: '' })} className="px-3 py-1 border rounded">Cancel</button><button onClick={handleConfirmActivate} className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700" disabled={!activateReason}>{activateModal.pipTitle?.startsWith('TERMINATED') ? 'Re-activate' : 'Activate'}</button></div></div></div>)}
            <ConfirmModal isOpen={deleteModal.isOpen} title="Delete PIP" message={`Are you sure you want to delete "${deleteModal.pipTitle}"? This action cannot be undone. All objectives, tasks, and meetings will also be deleted.`} confirmText="Delete" cancelText="Cancel" confirmVariant="danger" onConfirm={handleConfirmDelete} onCancel={handleCancelDelete} />
        </div>
    );
};

export default PipsPage;