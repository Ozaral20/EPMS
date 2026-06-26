import React, { useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../app/store';
import AdminReportFilterBar from '../components/AdminReportFilterBar';
import AdminReportTable from '../components/AdminReportTable';
import AdminReportExportButtons from '../components/AdminReportExportButtons';
import Toast from '../components/Toast';
import {
    useGetReportTableQuery,
    useExportReportToExcelMutation,
    useExportReportToPdfMutation,
} from '../services/adminReportApi';
import type { AdminReportFilterRequestDTO } from '../types/adminReportTypes';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

const AdminPerformanceReportPage: React.FC = () => {
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    
    // Check if user has admin role or Reporting:CREATE_ALL permission
    const isAdmin = user?.role === 'ADMIN';
    const permissions = user?.permissions || [];
    const hasCreateAllPermission = permissions.includes('Reporting:CREATE_ALL');
    const hasCreateTeamPermission = permissions.includes('Reporting:CREATE_TEAM');
    
    // Determine if user can see all data
    const canSeeAllData = isAdmin || hasCreateAllPermission;
    // Determine if user can see team data only
    const canSeeTeamData = hasCreateTeamPermission;
    
    const [filter, setFilter] = useState<AdminReportFilterRequestDTO>({});
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize] = useState(10);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);
    
    // ✅ Add state to track if search has been performed
    const [hasSearched, setHasSearched] = useState(false);
    
    // Set managerId for team-only users
    useEffect(() => {
        if (!canSeeAllData && canSeeTeamData && user?.id) {
            setFilter(prev => ({ ...prev, managerId: user.id }));
        }
    }, [canSeeAllData, canSeeTeamData, user?.id]);
    
    // ✅ Only fetch when hasSearched is true - removed refetch to avoid error
    const { data, isLoading, isFetching } = useGetReportTableQuery(
        { filter, page: currentPage, size: pageSize },
        { skip: !hasSearched }
    );
    
    const [exportToExcel, { isLoading: isExportingExcel }] = useExportReportToExcelMutation();
    const [exportToPdf, { isLoading: isExportingPdf }] = useExportReportToPdfMutation();
    
    const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };
    
    const getAuthToken = () => {
        return sessionStorage.getItem('accessToken') || localStorage.getItem('accessToken');
    };
    
    const handleSearch = useCallback((newFilter: AdminReportFilterRequestDTO, page: number) => {
        // For team-only users, always include managerId
        if (!canSeeAllData && canSeeTeamData && user?.id) {
            newFilter.managerId = user.id;
        }
        setFilter(newFilter);
        setCurrentPage(page);
        setHasSearched(true);  // ✅ Set to true when search is clicked - query will auto-run
    }, [canSeeAllData, canSeeTeamData, user?.id]);
    
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        // Query will auto-run when currentPage changes
    };
    
    const handleViewEmployee = (employeeId: number) => {
        navigate(`/reports/employee-preview/${employeeId}`, {
            state: { filter, cycleId: filter.cycleId }
        });
    };
    
    const handleExportExcel = async () => {
        try {
            const token = getAuthToken();
            if (!token) {
                showToast('Please login again', 'error');
                return;
            }
            
            // Prepare export filter
            const exportFilter = { ...filter };
            if (!canSeeAllData && canSeeTeamData && user?.id) {
                exportFilter.managerId = user.id;
            }
            
            const response = await fetch(`${API_BASE_URL}/reports/admin-table/excel`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(exportFilter),
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `performance_report_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showToast('Excel exported successfully', 'success');
        } catch (error) {
            console.error('Export Excel error:', error);
            showToast('Failed to export Excel', 'error');
        }
    };
    
    const handleExportPdf = async () => {
        try {
            const token = getAuthToken();
            if (!token) {
                showToast('Please login again', 'error');
                return;
            }
            
            // Prepare export filter
            const exportFilter = { ...filter };
            if (!canSeeAllData && canSeeTeamData && user?.id) {
                exportFilter.managerId = user.id;
            }
            
            const response = await fetch(`${API_BASE_URL}/reports/admin-table/pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(exportFilter),
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `performance_report_${Date.now()}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showToast('PDF exported successfully', 'success');
        } catch (error) {
            console.error('Export PDF error:', error);
            showToast('Failed to export PDF', 'error');
        }
    };
    
    // Get page title based on permissions
    const getPageTitle = () => {
        if (isAdmin) return 'Admin Performance Report';
        if (hasCreateAllPermission) return 'Performance Report (All Access)';
        if (hasCreateTeamPermission) return 'Team Performance Report';
        return 'Performance Report';
    };
    
    const getPageDescription = () => {
        if (isAdmin || hasCreateAllPermission) {
            return 'View and export employee performance data across all departments and positions';
        }
        if (hasCreateTeamPermission) {
            return 'View and export your team members\' performance data';
        }
        return 'You do not have permission to view performance reports';
    };
    
    // Check if user has any report permission
    const hasAnyReportPermission = isAdmin || hasCreateAllPermission || hasCreateTeamPermission;
    
    if (!hasAnyReportPermission) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                    <h2 className="text-xl font-semibold text-red-700">Access Denied</h2>
                    <p className="mt-2 text-red-600">
                        You don't have permission to view performance reports.
                        Please contact your administrator.
                    </p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gray-50">
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                    duration={3000}
                />
            )}
            
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        {getPageTitle()}
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {getPageDescription()}
                    </p>
                </div>
                
                <AdminReportFilterBar onSearch={handleSearch} isLoading={isLoading || isFetching} />
                
                {/* ✅ Only show table and export buttons after search */}
                {hasSearched && (
                    <div className="mt-6">
                        <div className="mb-4 flex justify-end">
                            <AdminReportExportButtons
                                onExportExcel={handleExportExcel}
                                onExportPdf={handleExportPdf}
                                isExporting={isExportingExcel || isExportingPdf}
                                disabled={!data?.rows || data.rows.length === 0}
                            />
                        </div>
                        
                        <AdminReportTable
                            rows={data?.rows || []}
                            totalRecords={data?.totalRecords || 0}
                            totalPages={data?.totalPages || 0}
                            currentPage={currentPage}
                            pageSize={pageSize}
                            onPageChange={handlePageChange}
                            onViewEmployee={handleViewEmployee}
                            isLoading={isLoading || isFetching}
                        />
                    </div>
                )}
                
                {/* ✅ Show message when no search performed yet */}
                {!hasSearched && (
                    <div className="mt-6 flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                        <div className="text-center text-gray-500">
                            <svg
                                className="mx-auto h-12 w-12 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <p className="mt-2">Select filters and click "Search" to view report</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPerformanceReportPage;