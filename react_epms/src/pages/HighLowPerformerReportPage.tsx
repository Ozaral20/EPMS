// frontend/src/pages/HighLowPerformerReportPage.tsx

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../app/store';
import HighLowPerformerFilterBar from '../components/HighLowPerformerFilterBar';
import HighLowPerformerReportPreview from '../components/HighLowPerformerReportPreview';
import Toast from '../components/Toast';
import type { HighLowPerformerFilterRequest, HighLowPerformerReportDTO } from '../types/highLowPerformerTypes';
import {
    useGetHighLowPerformerReportQuery,
    useExportHighLowPerformerToExcelMutation,
    useCheckHighLowPermissionQuery,
} from '../services/highLowPerformerApi';

const HighLowPerformerReportPage: React.FC = () => {
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    
    const [filter, setFilter] = useState<HighLowPerformerFilterRequest | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

    // Permission check
    const { data: permission, isLoading: isPermissionLoading } = useCheckHighLowPermissionQuery();
    
    // ✅ Report query - support All Cycles (cycleId can be null)
    // Only skip if filter doesn't exist or cycleId is undefined (not yet set)
    const shouldSkip = !filter || filter.cycleId === undefined;
    const { data: report, isLoading: isReportLoading, error: reportError, refetch } = useGetHighLowPerformerReportQuery(
        filter!,
        { skip: shouldSkip }
    );

    // Export mutation
    const [exportToExcel, { isLoading: isExporting }] = useExportHighLowPerformerToExcelMutation();

    const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Handle search
    const handleSearch = (newFilter: HighLowPerformerFilterRequest) => {
        console.log('Search triggered with filter:', newFilter);
        setFilter(newFilter);
    };

    // Handle export to Excel
    const handleExportExcel = async () => {
        if (!filter) {
            showToast('Please select a cycle first', 'error');
            return;
        }

        try {
            const blob = await exportToExcel(filter).unwrap();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `High_Low_Performer_Report_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            showToast('Excel exported successfully', 'success');
        } catch (error: any) {
            console.error('Export error:', error);
            showToast(error?.data?.message || 'Failed to export Excel', 'error');
        }
    };

    // Show error if any
    useEffect(() => {
        if (reportError) {
            console.error('Report error:', reportError);
            showToast('Failed to load report data', 'error');
        }
    }, [reportError]);

    // ✅ Debug: Log report data when received
    useEffect(() => {
        if (report) {
            console.log('=== REPORT RECEIVED ===');
            console.log('totalEmployees:', report.totalEmployeesInCycle);
            console.log('highPerformers count:', report.highPerformers?.length);
            console.log('lowPerformers count:', report.lowPerformers?.length);
            console.log('highPerformerCount:', report.highPerformerCount);
            console.log('lowPerformerCount:', report.lowPerformerCount);
        }
    }, [report]);

    // Determine user role for filter bar
    const getUserRole = (): 'ADMIN' | 'MANAGER' | 'EMPLOYEE' => {
        if (permission?.hasAllPermission) return 'ADMIN';
        if (permission?.hasTeamPermission) return 'MANAGER';
        return 'EMPLOYEE';
    };

    const userRole = getUserRole();
    const hasPermission = permission?.hasReportPermission || false;

    if (isPermissionLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">Checking permissions...</span>
            </div>
        );
    }

    if (!hasPermission) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="text-center text-red-600">
                    <p className="text-lg font-semibold">Access Denied</p>
                    <p className="mt-2 text-sm">You don't have permission to view this report.</p>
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
                {/* Header - No Back Button */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
                    {report && filter && (
                        <button
                            onClick={handleExportExcel}
                            disabled={isExporting}
                            className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50 transition-colors"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            {isExporting ? 'Exporting...' : 'Export Excel'}
                        </button>
                    )}
                </div>

                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        High Performer & Low Performer Report
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Identify employees classified as high performers (Rating 5 & 4) and low performers (Rating 2 & 1)
                    </p>
                </div>

                {/* Filter Bar */}
                <div className="mb-6">
                    <HighLowPerformerFilterBar
                        onSearch={handleSearch}
                        isLoading={isReportLoading}
                        userRole={userRole}
                    />
                </div>

                {/* Report Preview */}
                <div className="mt-6">
                    <HighLowPerformerReportPreview
                        report={report || null}
                        isLoading={isReportLoading}
                    />
                </div>
            </div>
        </div>
    );
};

export default HighLowPerformerReportPage;