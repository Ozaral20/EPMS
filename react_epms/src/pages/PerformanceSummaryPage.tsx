import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import type { RootState } from '../app/store';
import ReportPreview from '../components/ReportPreview';
import Toast from '../components/Toast';
import { 
    useGetPerformanceReportJsonQuery,
    useGetEmployeePreviewQuery,
    useExportToExcelMutation
} from '../services/reportApi';
import type { ReportFilterRequest, EmployeePerformanceReportDTO } from '../types/reportTypes';

const PerformanceSummaryPage: React.FC = () => {
    const { employeeId: paramEmployeeId } = useParams<{ employeeId?: string }>();
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state as { filter?: ReportFilterRequest; cycleId?: number } | null;
    
    const user = useSelector((state: RootState) => state.auth.user);
    
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

    // Get employeeId from params or state
    const employeeId = paramEmployeeId ? parseInt(paramEmployeeId) : state?.filter?.employeeId || 0;
    const cycleId = state?.cycleId || state?.filter?.cycleId;

    // Use the new JSON API for frontend rendering
    const { 
        data: reportData, 
        isLoading: isReportLoading, 
        error: reportError,
        refetch 
    } = useGetPerformanceReportJsonQuery(
        { employeeId, cycleId },
        { skip: !employeeId || employeeId === 0 }
    );

    // For employee preview from View button (fallback)
    const { data: previewData, isLoading: isPreviewLoading } = useGetEmployeePreviewQuery(
        { employeeId, cycleId },
        { skip: !employeeId || employeeId === 0 || !!reportData }
    );

    // Export mutations - Excel only
    const [exportToExcel, { isLoading: isExportingExcel }] = useExportToExcelMutation();

    const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Handle report data - prioritize JSON API, fallback to preview data
    const report = reportData || (previewData as unknown as EmployeePerformanceReportDTO);
    const isLoading = isReportLoading || isPreviewLoading;

    // Handle back button
    const handleGoBack = () => {
        navigate(-1);
    };

    // Handle export Excel only
    const handleExportExcel = async () => {
        if (!employeeId) {
            showToast('No employee selected', 'error');
            return;
        }

        try {
            const filter: ReportFilterRequest = {
                employeeId,
                cycleId: cycleId || undefined,
            };
            const blob = await exportToExcel(filter).unwrap();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `performance_report_employee_${employeeId}_${Date.now()}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showToast('Excel exported successfully', 'success');
        } catch (error: any) {
            console.error('Export Excel error:', error);
            showToast(error?.data?.message || 'Failed to export Excel', 'error');
        }
    };

    // Show error if any
    useEffect(() => {
        if (reportError) {
            console.error('Report loading error:', reportError);
            showToast('Failed to load report data', 'error');
        }
    }, [reportError]);

    const hasReport = report !== null && report !== undefined;
    const employeeName = (report as any)?.employeeInfo?.staffName || 
                         (report as any)?.employeeInfo?.employeeName || 
                         'Employee';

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
                {/* Header with Back Button and Export Buttons */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    {/* Left side - Back Button */}
                    <button
                        onClick={handleGoBack}
                        className="flex w-fit items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Back
                    </button>

                    {/* Right side - Export Excel Button Only */}
                    {hasReport && employeeId && (
                        <div className="flex gap-2">
                            <button
                                onClick={handleExportExcel}
                                disabled={isLoading || isExportingExcel}
                                className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                {isExportingExcel ? 'Exporting...' : 'Export Excel'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Performance Summary Report
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        {employeeName} - View comprehensive performance report including KPI results, appraisal scores, and feedback
                    </p>
                </div>

                {/* Report Preview */}
                <div className="mt-6">
                    <ReportPreview report={report} isLoading={isLoading} />
                </div>
            </div>
        </div>
    );
};

export default PerformanceSummaryPage;