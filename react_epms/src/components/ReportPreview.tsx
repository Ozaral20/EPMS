import React, { useRef } from 'react';
import { FileText, AlertCircle, Star, Printer } from 'lucide-react';
import type { EmployeePerformanceReportDTO, KPITemplateGroupDTO } from '../types/reportTypes';

interface ReportPreviewProps {
    report: EmployeePerformanceReportDTO | null;
    isLoading: boolean;
}

const ReportPreview: React.FC<ReportPreviewProps> = ({ report, isLoading }) => {
    const reportRef = useRef<HTMLDivElement>(null);

    // Use browser print instead of html2pdf to avoid oklch color error
    const handlePrint = () => {
        window.print();
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">Loading report...</span>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="text-center text-gray-500">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2">No report data available</p>
                </div>
            </div>
        );
    }

    const getDisplayValue = (value: string | null | undefined): string => {
        if (!value || value === 'N/A' || value === 'null') {
            return '';
        }
        return value;
    };

    const shouldShowKpiItem = (kpi: any, kpiList: any[]): boolean => {
        if (kpi.actual === 0 || kpi.actual === null) {
            const hasNonZero = kpiList.some(
                item => item.kpiName === kpi.kpiName && item.actual > 0
            );
            return !hasNonZero;
        }
        return true;
    };

    const calculateTemplateTotal = (kpis: any[]): number => {
        let totalWeighted = 0;
        let totalWeight = 0;
        
        kpis.forEach(kpi => {
            if (kpi.weightedScore && kpi.weightPercent) {
                totalWeighted += kpi.weightedScore;
                totalWeight += kpi.weightPercent;
            }
        });
        
        if (totalWeight > 0) {
            return (totalWeighted * 100) / totalWeight;
        }
        return 0;
    };

    const calculateOverallTotal = (templateGroups: KPITemplateGroupDTO[]): number => {
        if (!templateGroups || templateGroups.length === 0) return 0;
        
        let totalWeighted = 0;
        let totalWeight = 0;
        
        templateGroups.forEach(group => {
            group.kpiItems.forEach(kpi => {
                if (kpi.weightedScore && kpi.weightPercent) {
                    totalWeighted += kpi.weightedScore;
                    totalWeight += kpi.weightPercent;
                }
            });
        });
        
        if (totalWeight > 0) {
            return (totalWeighted * 100) / totalWeight;
        }
        return 0;
    };

    const templateGroups: KPITemplateGroupDTO[] = report.kpiSection?.templateGroups || [];
    const hasKpiData = templateGroups.length > 0;
    
    const hasAppraisalData = report.appraisalSection?.appraisalItems?.length > 0;
    // Updated 360 data check - only check averageScore and providerCount
    const has360Data = report.feedback360Summary !== undefined && 
                       report.feedback360Summary !== null && 
                       report.feedback360Summary.providerCount !== undefined &&
                       report.feedback360Summary.providerCount > 0;
    const hasActivePip = report.pipSummary?.hasActivePIP === true;

    return (
        <div className="space-y-4">
            {/* Action Buttons - Hidden when printing */}
            <div className="flex justify-end gap-2 print:hidden">
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                    <Printer className="h-4 w-4" />
                    Print / Save as PDF
                </button>
            </div>

            {/* Report Content - for PDF export */}
            <div ref={reportRef} className="report-content">
                {/* Header */}
                <div className="mb-6 text-center border-b border-gray-200 pb-4">
                    <h1 className="text-2xl font-bold text-gray-800">EMPLOYEE PERFORMANCE SUMMARY REPORT</h1>
                    <p className="text-sm text-gray-500 mt-1">ACE Data Systems Ltd. - Performance Management System</p>
                </div>

                {/* Employee Info Card - Removed Manager and Appraisal Period */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                    <h3 className="mb-3 text-lg font-semibold text-gray-800">Employee Information</h3>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                        <div>
                            <p className="text-sm text-gray-500">Name</p>
                            <p className="font-medium text-gray-800">{getDisplayValue(report.employeeInfo.staffName)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Staff No</p>
                            <p className="font-medium text-gray-800">{getDisplayValue(report.employeeInfo.staffNo)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Position</p>
                            <p className="font-medium text-gray-800">{getDisplayValue(report.employeeInfo.position)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Department</p>
                            <p className="font-medium text-gray-800">{getDisplayValue(report.employeeInfo.department)}</p>
                        </div>
                        {/* Manager - Removed */}
                        {/* Appraisal Period - Removed */}
                    </div>
                </div>

                {/* KPI Section - Removed OVERALL TOTAL KPI SCORE */}
                {hasKpiData ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 text-lg font-semibold text-gray-800">KPI Performance Summary</h3>
                        
                        {templateGroups.map((group, groupIdx) => (
                            <div key={groupIdx} className="mb-6 last:mb-0">
                                <div className="mb-2 rounded-md bg-blue-50 px-3 py-2 border-l-4 border-blue-600">
                                    <h4 className="font-medium text-blue-800">📊 {group.templateName}</h4>
                                </div>
                                
                                <div className="overflow-x-auto">
                                    <table className="min-w-full border-collapse">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-700">KPI Name</th>
                                                <th className="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-700">Category</th>
                                                <th className="border border-gray-200 px-3 py-2 text-left text-sm font-medium text-gray-700">Unit</th>
                                                <th className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-700">Target</th>
                                                <th className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-700">Actual</th>
                                                <th className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-700">Score%</th>
                                                <th className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-700">Weight%</th>
                                                <th className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-gray-700">Weighted%</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {group.kpiItems
                                                .filter(kpi => shouldShowKpiItem(kpi, group.kpiItems))
                                                .map((kpi, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50">
                                                        <td className="border border-gray-200 px-3 py-2 text-sm">{kpi.kpiName}</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-sm">{kpi.category}</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-sm">{kpi.unit || '-'}</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-right text-sm">{kpi.target?.toFixed(2) || '-'}</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-right text-sm">{kpi.actual?.toFixed(2) || '-'}</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-blue-600">
                                                            {kpi.scorePercent?.toFixed(2) || '0'}%
                                                        </td>
                                                        <td className="border border-gray-200 px-3 py-2 text-right text-sm">{kpi.weightPercent?.toFixed(2) || '0'}%</td>
                                                        <td className="border border-gray-200 px-3 py-2 text-right text-sm font-medium">
                                                            {kpi.weightedScore?.toFixed(2) || '0'}
                                                        </td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                        <tfoot className="bg-gray-50">
                                            <tr>
                                                <td colSpan={7} className="border border-gray-200 px-3 py-2 text-right font-medium">
                                                    Total for {group.templateName}:
                                                </td>
                                                <td className="border border-gray-200 px-3 py-2 text-right font-bold text-blue-600">
                                                    {(group.templateTotalScore ?? calculateTemplateTotal(group.kpiItems)).toFixed(2)}%
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>
                        ))}
                        
                        {/* OVERALL TOTAL KPI SCORE - REMOVED */}
                    </div>
                ) : (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 text-lg font-semibold text-gray-800">KPI Performance Summary</h3>
                        <p className="text-sm text-gray-500 italic">No KPI data available</p>
                    </div>
                )}

                {/* Appraisal Section - Table Layout with two columns */}
                {hasAppraisalData ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 text-lg font-semibold text-gray-800">Appraisal Summary</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/3">
                                            Criteria Name
                                        </th>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700 w-2/3">
                                            Manager Comment
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {report.appraisalSection.appraisalItems.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-4 py-2 text-sm text-gray-800 align-top">
                                                📝 {item.criteriaName}
                                            </td>
                                            <td className="border border-gray-200 px-4 py-2 text-sm text-gray-600 align-top">
                                                {item.managerComment || 'No comment available'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50">
                                    <tr>
                                        <td colSpan={1} className="border border-gray-200 px-4 py-2 text-right font-medium text-gray-800">
                                            Total Appraisal Score:
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2 text-right font-bold text-blue-600">
                                            {report.appraisalSection.totalAppraisalScoreLabel}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 text-lg font-semibold text-gray-800">Appraisal Summary</h3>
                        <p className="text-sm text-gray-500 italic">No appraisal data available</p>
                    </div>
                )}

                {/* 360 Feedback Section - Updated: Only show Average Score and Providers */}
                {has360Data ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-800">
                            <Star className="h-5 w-5 text-purple-500" />
                            360 Feedback Summary
                        </h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {/* Average Score - Only */}
                            <div className="rounded-lg bg-purple-50 p-3 text-center">
                                <p className="text-sm text-gray-500">Average Score</p>
                                <p className="text-2xl font-bold text-purple-600">
                                    {report.feedback360Summary!.averageScore?.toFixed(0) || '0'}%
                                </p>
                            </div>
                            {/* Feedback Providers */}
                            <div className="rounded-lg bg-purple-50 p-3 text-center">
                                <p className="text-sm text-gray-500">Feedback Providers</p>
                                <p className="text-2xl font-bold text-purple-600">
                                    {report.feedback360Summary!.providerCount || 0}
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-sm text-gray-600">{report.feedback360Summary!.summaryText || 'No summary available'}</p>
                    </div>
                ) : (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-800">
                            <Star className="h-5 w-5 text-purple-500" />
                            360 Feedback Summary
                        </h3>
                        <p className="text-sm text-gray-500 italic">No 360 feedback data available</p>
                    </div>
                )}

                {/* PIP Section - Table Layout without yellow background */}
                {hasActivePip ? (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 text-lg font-semibold text-gray-800">
                            <AlertCircle className="inline h-5 w-5 text-orange-500 mr-2" />
                            Performance Improvement Plan (PIP)
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/4">
                                            Title
                                        </th>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/6">
                                            Status
                                        </th>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700 w-1/5">
                                            Period
                                        </th>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">
                                            Summary
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    <tr className="hover:bg-gray-50">
                                        <td className="border border-gray-200 px-4 py-2 text-sm text-gray-800">
                                            {report.pipSummary?.pipTitle || '—'}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2 text-sm">
                                            <span className="inline-flex rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-800">
                                                {report.pipSummary?.pipStatus || 'ACTIVE'}
                                            </span>
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2 text-sm text-gray-600">
                                            {report.pipSummary?.pipStartDate && report.pipSummary?.pipEndDate 
                                                ? `${report.pipSummary.pipStartDate} - ${report.pipSummary.pipEndDate}`
                                                : '—'}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2 text-sm text-gray-600">
                                            {report.pipSummary?.summaryText || 'No summary available'}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm mb-6">
                        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-800">
                            <AlertCircle className="h-5 w-5 text-orange-500" />
                            Performance Improvement Plan (PIP)
                        </h3>
                        <p className="text-sm text-gray-500 italic">No active Performance Improvement Plan (PIP)</p>
                    </div>
                )}
                
                {/* Footer */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-center text-xs text-gray-500">
                    <p>Generated: {report.generatedDateLabel}</p>
                    <p className="mt-1">© ACE Data Systems Ltd. - Performance Management System</p>
                    <p className="mt-1 text-gray-400">* This is a system-generated report. For any discrepancies, please contact the HR department.</p>
                </div>
            </div>
        </div>
    );
};

export default ReportPreview;