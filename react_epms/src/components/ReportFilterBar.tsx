import React, { useState, useEffect, useCallback } from 'react';
import { Eye, Download, X, Calendar, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {
    useGetEmployeesForManagerQuery,
    useGetAllEmployeesQuery,
    useGetAvailableCyclesQuery,
    useGetAvailableYearsQuery,
    useGetPeriodTypesQuery,
} from '../services/reportApi';
import type { ReportFilterRequest } from '../types/reportTypes';

interface ReportFilterBarProps {
    onPreview: (filter: ReportFilterRequest) => void;
    onExportExcel: (filter: ReportFilterRequest) => void;
    onExportPdf: (filter: ReportFilterRequest) => void;
    isLoading: boolean;
    initialEmployeeId?: number;  // ✅ ADD THIS for View button
}

const ReportFilterBar: React.FC<ReportFilterBarProps> = ({
    onPreview,
    onExportExcel,
    onExportPdf,
    isLoading,
    initialEmployeeId,
}) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const isAdmin = user?.role === 'ADMIN';
    const currentUserId = user?.id;

    // Filter state
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [selectedYear, setSelectedYear] = useState<number | null>(null);
    const [selectedPeriodType, setSelectedPeriodType] = useState<string>('');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [useDateRange, setUseDateRange] = useState(false);
    const [dateError, setDateError] = useState<string | null>(null);
    const [hasAutoPreviewed, setHasAutoPreviewed] = useState(false);

    // Queries
    const { data: employees = [], isLoading: isLoadingEmployees } = useGetEmployeesForManagerQuery(
        currentUserId || 0,
        { skip: !currentUserId || isAdmin }
    );
    
    const { data: allEmployees = [], isLoading: isLoadingAllEmployees } = useGetAllEmployeesQuery(undefined, { skip: !isAdmin });
    const { data: cycles = [], isLoading: isLoadingCycles } = useGetAvailableCyclesQuery();
    const { data: years = [], isLoading: isLoadingYears } = useGetAvailableYearsQuery();
    const { data: periodTypes = [], isLoading: isLoadingPeriodTypes } = useGetPeriodTypesQuery();

    const employeeList = isAdmin ? allEmployees : employees;
    const isLoadingDropdowns = isLoadingEmployees || isLoadingAllEmployees || isLoadingCycles || isLoadingYears || isLoadingPeriodTypes;

    // ✅ Debug: Log employeeList to see actual data structure
    useEffect(() => {
        console.log('=== EMPLOYEE LIST DEBUG ===');
        console.log('employeeList length:', employeeList.length);
        if (employeeList.length > 0) {
            console.log('First employee FULL object:', employeeList[0]);
            console.log('Available keys:', Object.keys(employeeList[0]));
            console.log('employeeName value:', employeeList[0]?.employeeName);
            console.log('staffNo value:', employeeList[0]?.staffNo);
            console.log('name value:', employeeList[0]?.name);
            console.log('staffName value:', employeeList[0]?.staffName);
        }
    }, [employeeList]);

    // ✅ Auto-select employee if initialEmployeeId is provided (from View button)
    useEffect(() => {
        if (initialEmployeeId && !selectedEmployeeId && !hasAutoPreviewed && !isLoadingDropdowns) {
            // Check if employee exists in the list
            const employeeExists = employeeList.some(emp => (emp.employeeId || emp.id) === initialEmployeeId);
            if (employeeExists) {
                setSelectedEmployeeId(initialEmployeeId);
                setHasAutoPreviewed(true);
                
                // Auto trigger preview after a short delay
                const timer = setTimeout(() => {
                    const filter: ReportFilterRequest = {
                        employeeId: initialEmployeeId,
                        cycleId: selectedCycleId || undefined,
                        year: selectedYear || undefined,
                        periodType: selectedPeriodType as 'ANNUAL' | 'SEMI_ANNUAL' || undefined,
                        startDate: useDateRange && startDate ? startDate : undefined,
                        endDate: useDateRange && endDate ? endDate : undefined,
                    };
                    onPreview(filter);
                }, 300);
                return () => clearTimeout(timer);
            }
        }
    }, [initialEmployeeId, employeeList, isLoadingDropdowns, hasAutoPreviewed]);

    const getMinEndDate = (): string => {
        if (startDate) return startDate;
        return '';
    };

    const validateDateRange = useCallback((): boolean => {
        if (!useDateRange) {
            setDateError(null);
            return true;
        }
        
        if (!startDate || !endDate) {
            setDateError('Please select both start and end dates');
            return false;
        }
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            setDateError('Invalid date format');
            return false;
        }
        
        if (start > end) {
            setDateError('End date must be after or equal to start date');
            return false;
        }
        
        setDateError(null);
        return true;
    }, [useDateRange, startDate, endDate]);

    useEffect(() => {
        validateDateRange();
    }, [startDate, endDate, useDateRange, validateDateRange]);

    useEffect(() => {
        if (useDateRange && startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            if (start > end) {
                setEndDate('');
            }
        }
    }, [startDate, endDate, useDateRange]);

    const getFilter = useCallback((): ReportFilterRequest | null => {
        return {
            employeeId: selectedEmployeeId || 0,
            cycleId: selectedCycleId || undefined,
            year: selectedYear || undefined,
            periodType: selectedPeriodType as 'ANNUAL' | 'SEMI_ANNUAL' || undefined,
            startDate: useDateRange && startDate ? startDate : undefined,
            endDate: useDateRange && endDate ? endDate : undefined,
        };
    }, [selectedEmployeeId, selectedCycleId, selectedYear, selectedPeriodType, useDateRange, startDate, endDate]);

    const handlePreview = () => {
        if (!selectedEmployeeId) {
            setDateError('Please select an employee');
            return;
        }
        if (useDateRange && !validateDateRange()) return;
        const filter = getFilter();
        if (filter) onPreview(filter);
    };

    const handleExportExcel = () => {
        if (!selectedEmployeeId) {
            setDateError('Please select an employee');
            return;
        }
        if (useDateRange && !validateDateRange()) return;
        const filter = getFilter();
        if (filter) onExportExcel(filter);
    };

    const handleExportPdf = () => {
        if (!selectedEmployeeId) {
            setDateError('Please select an employee');
            return;
        }
        if (useDateRange && !validateDateRange()) return;
        const filter = getFilter();
        if (filter) onExportPdf(filter);
    };

    const handleClearFilters = () => {
        setSelectedEmployeeId(null);
        setSelectedCycleId(null);
        setSelectedYear(null);
        setSelectedPeriodType('');
        setStartDate('');
        setEndDate('');
        setUseDateRange(false);
        setDateError(null);
        setHasAutoPreviewed(false);
    };

    const hasActiveFilters = selectedEmployeeId !== null || selectedCycleId !== null || selectedYear !== null || selectedPeriodType !== '' || useDateRange;
    const isPreviewDisabled = isLoading || !selectedEmployeeId || (useDateRange && !!dateError);
    const isExportDisabled = isLoading || !selectedEmployeeId || (useDateRange && !!dateError);

    // ✅ Helper to safely get display name
    const getDisplayName = (emp: any): string => {
        const name = emp.employeeName || emp.name || emp.staffName || 'Unknown';
        const staffNo = emp.staffNo || '';
        return `${name} (${staffNo})`;
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Employee Select - Show only name and staff no */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Employee <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={selectedEmployeeId || ''}
                        onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingDropdowns}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        {isLoadingDropdowns ? (
                            <option key="loading-employees">Loading employees...</option>
                        ) : employeeList.length === 0 ? (
                            <option key="no-employees" value="">No employees found</option>
                        ) : (
                            <>
                                <option key="select-employee" value="">-- Select Employee --</option>
                                {employeeList.map((emp) => (
                                    <option key={emp.employeeId || emp.id} value={emp.employeeId || emp.id}>
                                        {getDisplayName(emp)}
                                    </option>
                                ))}
                            </>
                        )}
                    </select>
                </div>

                {/* Cycle Select */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Appraisal Cycle
                    </label>
                    <select
                        value={selectedCycleId || ''}
                        onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingCycles}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        {isLoadingCycles ? (
                            <option key="loading-cycles">Loading cycles...</option>
                        ) : (
                            <>
                                <option key="all-cycles" value="">All Cycles</option>
                                {cycles.map((cycle) => (
                                    <option key={cycle.id} value={cycle.id}>
                                        {cycle.name} ({cycle.status})
                                    </option>
                                ))}
                            </>
                        )}
                    </select>
                </div>

                {/* Year Select */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Year
                    </label>
                    <select
                        value={selectedYear || ''}
                        onChange={(e) => setSelectedYear(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingYears}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        {isLoadingYears ? (
                            <option key="loading-years">Loading years...</option>
                        ) : (
                            <>
                                <option key="all-years" value="">All Years</option>
                                {years.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </>
                        )}
                    </select>
                </div>

                {/* Period Type Select */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Period Type
                    </label>
                    <select
                        value={selectedPeriodType}
                        onChange={(e) => setSelectedPeriodType(e.target.value)}
                        disabled={isLoadingPeriodTypes}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        {isLoadingPeriodTypes ? (
                            <option key="loading-periods">Loading periods...</option>
                        ) : (
                            <>
                                <option key="all-periods" value="">All Periods</option>
                                {periodTypes.map((type) => (
                                    <option key={type} value={type}>
                                        {type === 'ANNUAL' ? 'Annual' : 'Semi-Annual'}
                                    </option>
                                ))}
                            </>
                        )}
                    </select>
                </div>
            </div>

            {/* Date Range Toggle and Fields */}
            <div className="mt-4">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={useDateRange}
                        onChange={(e) => setUseDateRange(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">Use Custom Date Range</span>
                </label>
            </div>

            {useDateRange && (
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                if (endDate && new Date(e.target.value) > new Date(endDate)) {
                                    setEndDate('');
                                }
                            }}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={getMinEndDate() || undefined}
                            disabled={!startDate}
                            className={`w-full rounded-lg border px-3 py-2 focus:outline-none ${
                                !startDate ? 'bg-gray-100 cursor-not-allowed' : 'border-gray-300 focus:border-blue-500'
                            }`}
                        />
                        {!startDate && useDateRange && (
                            <p className="mt-1 text-xs text-gray-500">Please select start date first</p>
                        )}
                    </div>
                </div>
            )}

            {dateError && (
                <div className="mt-2 flex items-center gap-1 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    <span>{dateError}</span>
                </div>
            )}

            {hasActiveFilters && (
                <div className="mt-3 flex items-center gap-2">
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"
                    >
                        <X className="h-4 w-4" />
                        Clear Filters
                    </button>
                </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <button
                    onClick={handlePreview}
                    disabled={isPreviewDisabled}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Eye className="h-4 w-4" />
                    {isLoading ? 'Loading...' : 'Preview Report'}
                </button>

                <button
                    onClick={handleExportExcel}
                    disabled={isExportDisabled}
                    className="flex items-center gap-2 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download className="h-4 w-4" />
                    Export Excel
                </button>

                <button
                    onClick={handleExportPdf}
                    disabled={isExportDisabled}
                    className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Download className="h-4 w-4" />
                    Export PDF
                </button>
            </div>
        </div>
    );
};

export default ReportFilterBar;