import React from 'react';
import { Eye } from 'lucide-react';
import type { AdminReportRowDTO } from '../types/adminReportTypes';

interface AdminReportTableProps {
    rows: AdminReportRowDTO[];
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onViewEmployee: (employeeId: number) => void;
    isLoading: boolean;
}

const AdminReportTable: React.FC<AdminReportTableProps> = ({
    rows,
    totalRecords,
    totalPages,
    currentPage,
    pageSize,
    onPageChange,
    onViewEmployee,
    isLoading,
}) => {
    const getPipBadgeClass = (pipDisplay: string) => {
        if (pipDisplay.includes('🟡')) return 'bg-yellow-100 text-yellow-800';
        if (pipDisplay.includes('🟢')) return 'bg-green-100 text-green-800';
        if (pipDisplay.includes('🔴')) return 'bg-red-100 text-red-800';
        return 'bg-gray-100 text-gray-600';
    };
    
    const formatScore = (score: number | null): string => {
        if (score === null || score === undefined) return '—';
        return `${score.toFixed(2)}%`;
    };
    
    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">Loading data...</span>
            </div>
        );
    }
    
    if (rows.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
                <div className="text-center text-gray-500">
                    <p>No data found for the selected filters.</p>
                    <p className="text-sm">Try adjusting your search criteria.</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {/* Left aligned - Text columns */}
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Employee ID</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Employee Name</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Department</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Position</th>
                            {/* Right aligned - Number columns */}
                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">KPI %</th>
                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Appraisal %</th>
                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">360 %</th>
                            {/* Left aligned - Status column */}
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">PIP Status</th>
                            {/* Right aligned - Number column */}
                            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Avg Score %</th>
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                        {rows.map((row, index) => (
                            <tr key={row.employeeId} className="hover:bg-gray-50">
                                {/* Left aligned - Text data */}
                                <td className="whitespace-nowrap px-4 py-3 text-left text-sm text-gray-900">{row.employeeId}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-left text-sm font-medium text-gray-900">{row.staffName || '—'}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-left text-sm text-gray-600">{row.department || '—'}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-left text-sm text-gray-600">{row.position || '—'}</td>
                                {/* Right aligned - Number data */}
                                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-blue-600">{formatScore(row.kpiScore)}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-green-600">{formatScore(row.appraisalScore)}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-purple-600">{formatScore(row.feedback360Score)}</td>
                                {/* Center aligned - Status badge */}
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getPipBadgeClass(row.pipDisplay)}`}>
                                        {row.pipDisplay || '—'}
                                    </span>
                                </td>
                                {/* Right aligned - Number data */}
                                <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-bold text-gray-900">{formatScore(row.avgScore)}</td>
                                {/* Center aligned - Action button */}
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <button
                                        onClick={() => onViewEmployee(row.employeeId)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100"
                                    >
                                        <Eye className="h-4 w-4" />
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 0 && (
                <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
                    <div className="text-sm text-gray-500">
                        Showing {rows.length} of {totalRecords} records
                    </div>
                    <div className="flex gap-1">
                        <button
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 0}
                            className="rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum = i;
                            if (totalPages > 5 && currentPage > 2) {
                                pageNum = currentPage - 2 + i;
                                if (pageNum >= totalPages) pageNum = totalPages - (5 - i);
                            }
                            if (pageNum >= totalPages) return null;
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => onPageChange(pageNum)}
                                    className={`rounded-md border px-3 py-1 text-sm font-medium ${
                                        currentPage === pageNum
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    {pageNum + 1}
                                </button>
                            );
                        })}
                        <button
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages - 1}
                            className="rounded-md border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminReportTable;