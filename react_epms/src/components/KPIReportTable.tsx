// frontend/src/components/KPIReportTable.tsx

import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, TrendingUp, Calendar, Users, Activity, Download, Search, Printer } from 'lucide-react';
import type { KPIReportRowDTO } from '../types/kpiReportTypes';
import { formatDate, formatDateTime } from '../utils/dateUtils';

interface KPIReportTableProps {
    rows: KPIReportRowDTO[];
    cycleName: string;
    generatedDate: string;
    totalRecords: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onExport?: () => void;
    isExporting?: boolean;
    onPrint?: () => void;
    isPrinting?: boolean;
}

// Helper function to clean position name
const cleanPositionName = (positionName: string): string => {
    if (!positionName) return 'N/A';
    return positionName.replace(/^\d+-\s*/, '');
};

// Helper function to clean department name
const cleanDepartmentName = (departmentName: string): string => {
    if (!departmentName) return 'N/A';
    return departmentName.replace(/^[A-Z0-9]+-\s*/, '');
};

const ITEMS_PER_PAGE = 10;

const KPIReportTable: React.FC<KPIReportTableProps> = ({
    rows,
    cycleName,
    generatedDate,
    totalRecords,
    currentPage: propCurrentPage,
    pageSize: propPageSize,
    totalPages: propTotalPages,
    onPageChange,
    onExport,
    isExporting,
    onPrint,
    isPrinting,
}) => {
    const [currentPage, setCurrentPage] = useState(0);
    
    const employeeMap = useMemo(() => {
        const map = new Map<number, KPIReportRowDTO>();
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            if (!map.has(row.employeeId)) {
                map.set(row.employeeId, row);
            }
        }
        return map;
    }, [rows]);
    
    const employeeData = useMemo(() => Array.from(employeeMap.values()), [employeeMap]);
    const totalItems = employeeData.length;
    const totalPagesCount = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const startIndex = currentPage * ITEMS_PER_PAGE;
    const paginatedData = employeeData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (onPageChange) {
            onPageChange(page);
        }
    };
    
    const getScoreColor = (score: number) => {
        if (score >= 86) return 'text-green-600 font-bold';
        if (score >= 71) return 'text-blue-600';
        if (score >= 60) return 'text-yellow-600';
        if (score >= 40) return 'text-orange-600';
        return 'text-red-600';
    };

    const getRatingBadge = (rating: string) => {
        const colors: Record<string, string> = {
            'Outstanding': 'bg-green-100 text-green-800',
            'Excellent': 'bg-green-100 text-green-800',
            'Good': 'bg-blue-100 text-blue-800',
            'Meet requirement': 'bg-yellow-100 text-yellow-800',
            'Needs Improvement': 'bg-orange-100 text-orange-800',
            'Unsatisfactory': 'bg-red-100 text-red-800',
        };
        return colors[rating] || 'bg-gray-100 text-gray-800';
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        
        if (totalPagesCount <= maxVisible) {
            for (let i = 1; i <= totalPagesCount; i++) pages.push(i);
        } else {
            if (currentPage + 1 <= 3) {
                for (let i = 1; i <= 5; i++) pages.push(i);
            } else if (currentPage + 1 >= totalPagesCount - 2) {
                for (let i = totalPagesCount - 4; i <= totalPagesCount; i++) pages.push(i);
            } else {
                for (let i = currentPage - 1; i <= currentPage + 3; i++) pages.push(i);
            }
        }
        return pages;
    };

    if (employeeData.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-gray-500">No KPI data available</p>
                <p className="text-xs text-gray-400">Rows received: {rows.length}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* ✅ Header - Same style as Total Employees Card (blue pastel) */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-br from-blue-50/60 to-white p-5 shadow-sm border border-blue-100">
                <div>
                    <h1 className="text-xl font-bold text-gray-800">KPI Performance Report</h1>
                    <div className="mt-1 flex flex-wrap gap-4 text-sm text-blue-600">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{cycleName}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{employeeData.length} Employees</span>
                        <span className="flex items-center gap-1"><Activity className="h-3 w-3" />{formatDateTime(generatedDate)}</span>
                    </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2 print-hide">
                    {onPrint && (
                        <button 
                            onClick={onPrint} 
                            disabled={isPrinting} 
                            className="flex items-center gap-2 rounded-lg bg-blue-100/50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 transition-colors"
                        >
                            {isPrinting ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" /> : <Printer className="h-4 w-4" />}
                            {isPrinting ? 'Preparing...' : 'Print / PDF'}
                        </button>
                    )}
                    {/* Export Excel button removed as requested */}
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm print:border print:shadow-none">
                <table className="min-w-full border-collapse print:border-black">
                    <thead className="bg-gray-50 print:bg-gray-100">
                        <tr>
                            <th className="border border-gray-200 px-4 py-3 text-left text-xs font-semibold text-gray-600 print:border-black print:text-black">Employee Name</th>
                            <th className="border border-gray-200 px-4 py-3 text-left text-xs font-semibold text-gray-600 print:border-black print:text-black">Employee No</th>
                            <th className="border border-gray-200 px-4 py-3 text-left text-xs font-semibold text-gray-600 print:border-black print:text-black">Position</th>
                            <th className="border border-gray-200 px-4 py-3 text-left text-xs font-semibold text-gray-600 print:border-black print:text-black">Department</th>
                            <th className="border border-gray-200 px-4 py-3 text-right text-xs font-semibold text-gray-600 print:border-black print:text-black">Total Score</th>
                            <th className="border border-gray-200 px-4 py-3 text-left text-xs font-semibold text-gray-600 print:border-black print:text-black">Rating</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.map((emp, index) => (
                            <tr key={`${emp.employeeId}-${index}`} className="hover:bg-gray-50 print:bg-white">
                                <td className="border border-gray-200 px-4 py-3 text-sm font-medium text-gray-900 print:border-black print:text-black">
                                    {emp.employeeName}
                                </td>
                                <td className="border border-gray-200 px-4 py-3 text-sm text-gray-500 print:border-black print:text-gray-700">
                                    {emp.employeeNo}
                                </td>
                                <td className="border border-gray-200 px-4 py-3 text-sm text-gray-600 print:border-black print:text-gray-800">
                                    {cleanPositionName(emp.positionName)}
                                </td>
                                <td className="border border-gray-200 px-4 py-3 text-sm text-gray-600 print:border-black print:text-gray-800">
                                    {cleanDepartmentName(emp.departmentName)}
                                </td>
                                <td className="border border-gray-200 px-4 py-3 text-right text-sm print:border-black">
                                    <span className={`font-semibold ${getScoreColor(emp.totalScore || 0)} print:text-black`}>
                                        {emp.totalScore?.toFixed(1) || '0'}%
                                    </span>
                                </td>
                                <td className="border border-gray-200 px-4 py-3 text-left print:border-black">
                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${getRatingBadge(emp.ratingLabel || 'N/A')} print:bg-gray-100 print:text-black`}>
                                        {emp.ratingLabel || 'N/A'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPagesCount > 1 && (
                <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4 print-hide">
                    <div className="text-sm text-gray-500">
                        Showing {totalItems === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} of {totalItems} employees
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 0}
                            className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                        >
                            Previous
                        </button>
                        
                        {getPageNumbers().map(pageNum => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum - 1)}
                                className={`px-3 py-1 text-sm border rounded-lg transition-colors ${
                                    currentPage === pageNum - 1
                                        ? 'bg-blue-500 text-white border-blue-500'
                                        : 'hover:bg-gray-50'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                        
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPagesCount - 1}
                            className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
            
            {/* Print Footer */}
            <div className="hidden print:block mt-6 text-center text-xs text-gray-500">
                <p>Generated: {formatDateTime(generatedDate)}</p>
                <p>© ACE Data Systems Ltd. - Performance Management System</p>
                <p className="mt-1 text-gray-400">* This is a system-generated report. For any discrepancies, please contact the HR department.</p>
            </div>
        </div>
    );
};

export default KPIReportTable;