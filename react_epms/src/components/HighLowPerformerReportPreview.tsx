// frontend/src/components/HighLowPerformerReportPreview.tsx

import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer, Users, TrendingUp, TrendingDown, FileText } from 'lucide-react';
import type { HighLowPerformerReportDTO } from '../types/highLowPerformerTypes';

interface HighLowPerformerReportPreviewProps {
    report: HighLowPerformerReportDTO | null;
    isLoading: boolean;
}

const HighLowPerformerReportPreview: React.FC<HighLowPerformerReportPreviewProps> = ({ report, isLoading }) => {
    const printRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `High_Low_Performer_Report_${report?.cycleName?.replace(/\s/g, '_') || 'Report'}`,
        pageStyle: `
            @media print {
                @page {
                    size: landscape;
                    margin: 0.3in;
                }
                body {
                    margin: 0;
                    padding: 0;
                }
                .print-hide {
                    display: none !important;
                }
                .print-container {
                    display: block;
                    width: 100%;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                }
                thead {
                    display: table-header-group;
                }
                tfoot {
                    display: table-footer-group;
                }
                tbody tr {
                    page-break-inside: avoid;
                }
                .border {
                    border-color: #000 !important;
                }
                .whitespace-nowrap {
                    white-space: nowrap !important;
                }
            }
        `,
    });

    const getDisplayValue = (value: string | null | undefined): string => {
        if (!value || value === 'N/A' || value === 'null') {
            return '—';
        }
        return value;
    };

    const getRatingBadgeClass = (ratingLabel: string): string => {
        switch (ratingLabel?.toLowerCase()) {
            case 'excellent':
                return 'bg-green-100 text-green-800';
            case 'good':
                return 'bg-blue-100 text-blue-800';
            case 'meet requirement':
                return 'bg-yellow-100 text-yellow-800';
            case 'needs improvement':
                return 'bg-orange-100 text-orange-800';
            case 'unsatisfactory':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const hasHighPerformers = (): boolean => {
        return report?.highPerformers !== undefined && report.highPerformers.length > 0;
    };

    const hasLowPerformers = (): boolean => {
        return report?.lowPerformers !== undefined && report.lowPerformers.length > 0;
    };

    const hasRatingScaleDefinition = (): boolean => {
        return report?.ratingScaleDefinition !== null && 
               report?.ratingScaleDefinition?.ranges !== undefined &&
               report.ratingScaleDefinition.ranges.length > 0;
    };

    const getRangeDisplay = (min: number, max: number): string => {
        return `${min} - ${max}`;
    };

    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">Loading report...</span>
            </div>
        );
    }

    if (!report || report.totalEmployeesInCycle === 0) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="text-center text-gray-500">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2">No report data available</p>
                    <p className="mt-1 text-sm">Please select a cycle and click Generate Report</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Print Button */}
            <div className="flex justify-end gap-2 print-hide">
                <button
                    onClick={() => handlePrint()}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                    <Printer className="h-4 w-4" />
                    Print / Save as PDF
                </button>
            </div>

            {/* Print Container */}
            <div ref={printRef} className="print-container">
                {/* Header */}
                <div className="text-center border-b border-gray-200 pb-4 mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">{report.reportTitle}</h1>
                    <p className="text-sm text-gray-500 mt-1">ACE Data Systems Ltd. - Performance Management System</p>
                </div>

                {/* Report Info */}
                <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div>
                            <p className="text-sm text-gray-500">Appraisal Cycle</p>
                            <p className="font-medium text-gray-800">{report.cycleName}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Generated Date</p>
                            <p className="font-medium text-gray-800">{report.generatedDateLabel}</p>
                        </div>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-lg bg-blue-50 p-4 text-center">
                        <Users className="mx-auto h-6 w-6 text-blue-600" />
                        <p className="text-2xl font-bold text-blue-600">{report.totalEmployeesInCycle}</p>
                        <p className="text-sm text-gray-600">Total Employees</p>
                    </div>
                    <div className="rounded-lg bg-green-50 p-4 text-center">
                        <TrendingUp className="mx-auto h-6 w-6 text-green-600" />
                        <p className="text-2xl font-bold text-green-600">
                            {report.highPerformerCount} ({report.highPerformerPercentage}%)
                        </p>
                        <p className="text-sm text-gray-600">High Performers (Rating 5 & 4)</p>
                    </div>
                    <div className="rounded-lg bg-red-50 p-4 text-center">
                        <TrendingDown className="mx-auto h-6 w-6 text-red-600" />
                        <p className="text-2xl font-bold text-red-600">
                            {report.lowPerformerCount} ({report.lowPerformerPercentage}%)
                        </p>
                        <p className="text-sm text-gray-600">Low Performers (Rating 2 & 1)</p>
                    </div>
                </div>

                {/* HIGH PERFORMERS SECTION */}
                <div className="mb-6">
                    <h3 className="text-md font-semibold text-gray-800 mb-1">🟢 HIGH PERFORMERS</h3>
                    <p className="text-xs text-gray-500 mb-3">Rating 5 - Excellent & Rating 4 - Good</p>
                    
                    {hasHighPerformers() ? (
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Employee Name</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Employee No</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                                        <th className="border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
                                        <th className="border border-gray-200 px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                                        <th className="border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.highPerformers.map((performer, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-3 py-2 text-sm whitespace-nowrap">{getDisplayValue(performer.staffName)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm whitespace-nowrap">{getDisplayValue(performer.staffNo)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.position)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-center text-sm">{getDisplayValue(performer.positionLevel)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.department)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.managerName)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-blue-600">
                                                {performer.avgScore?.toFixed(2) || '0'}%
                                            </td>
                                            <td className="border border-gray-200 px-3 py-2 text-center">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getRatingBadgeClass(performer.ratingLabel)}`}>
                                                    {getDisplayValue(performer.ratingLabel)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50">
                                    <tr>
                                        <td colSpan={7} className="border border-gray-200 px-3 py-2 text-right text-sm font-medium">Total High Performers:</td>
                                        <td className="border border-gray-200 px-3 py-2 text-left font-bold text-green-600">
                                            {report.highPerformerCount} ({report.highPerformerPercentage}%)
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400 py-4 border border-gray-200 rounded-lg">No High Performers found for this cycle</div>
                    )}
                </div>

                {/* LOW PERFORMERS SECTION */}
                <div className="mb-6">
                    <h3 className="text-md font-semibold text-gray-800 mb-1">🔴 LOW PERFORMERS</h3>
                    <p className="text-xs text-gray-500 mb-3">Rating 2 - Needs Improvement & Rating 1 - Unsatisfactory</p>
                    
                    {hasLowPerformers() ? (
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Employee Name</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">Employee No</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                                        <th className="border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                        <th className="border border-gray-200 px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
                                        <th className="border border-gray-200 px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Score</th>
                                        <th className="border border-gray-200 px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.lowPerformers.map((performer, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-3 py-2 text-sm whitespace-nowrap">{getDisplayValue(performer.staffName)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm whitespace-nowrap">{getDisplayValue(performer.staffNo)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.position)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-center text-sm">{getDisplayValue(performer.positionLevel)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.department)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-sm">{getDisplayValue(performer.managerName)}</td>
                                            <td className="border border-gray-200 px-3 py-2 text-right text-sm font-medium text-red-600">
                                                {performer.avgScore?.toFixed(2) || '0'}%
                                            </td>
                                            <td className="border border-gray-200 px-3 py-2 text-center">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getRatingBadgeClass(performer.ratingLabel)}`}>
                                                    {getDisplayValue(performer.ratingLabel)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50">
                                    <tr>
                                        <td colSpan={7} className="border border-gray-200 px-3 py-2 text-right text-sm font-medium">Total Low Performers:</td>
                                        <td className="border border-gray-200 px-3 py-2 text-left font-bold text-red-600">
                                            {report.lowPerformerCount} ({report.lowPerformerPercentage}%)
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400 py-4 border border-gray-200 rounded-lg">No Low Performers found for this cycle</div>
                    )}
                </div>

                {/* Rating Scale Definition */}
                {hasRatingScaleDefinition() && report.ratingScaleDefinition && (
                    <div className="mb-6">
                        <h3 className="text-md font-semibold text-gray-800 mb-2">📊 RATING SCALE DEFINITION</h3>
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="min-w-full border-collapse">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating Level</th>
                                        <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score Range</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.ratingScaleDefinition.ranges.map((range, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="border border-gray-200 px-4 py-2 text-sm">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getRatingBadgeClass(range.label)}`}>
                                                    {range.label}
                                                </span>
                                            </td>
                                            <td className="border border-gray-200 px-4 py-2 text-sm">{getRangeDisplay(range.min, range.max)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-3 text-center text-xs text-gray-500">
                    <p>Generated: {report.generatedDateLabel}</p>
                    <p className="mt-1">© ACE Data Systems Ltd. - Performance Management System</p>
                    <p className="mt-1 text-gray-400">* This is a system-generated report. For any discrepancies, please contact the HR department.</p>
                </div>
            </div>
        </div>
    );
};

export default HighLowPerformerReportPreview;