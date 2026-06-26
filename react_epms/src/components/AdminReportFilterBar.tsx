import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, Calendar, AlertCircle, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {
    useGetSafeDepartmentsQuery,
    useGetSafeAllPositionsQuery,
    useGetSafePositionsByDepartmentQuery,
    useGetAllEmployeesQuery,
    useGetEmployeesByDepartmentQuery,
    useGetEmployeesByPositionQuery,
    useGetEmployeesForCurrentUserQuery,
    useGetAvailableCyclesQuery,
} from '../services/adminReportApi';

import type {
    AdminReportFilterRequestDTO,
    EmployeeOptionDTO,
    DepartmentOptionDTO,
} from '../types/adminReportTypes';

interface AdminReportFilterBarProps {
    onSearch: (filter: AdminReportFilterRequestDTO, page: number) => void;
    isLoading: boolean;
}

// ✅ Define the response type for departments API
interface DepartmentsApiResponse {
    allDepartments?: DepartmentOptionDTO[];
    departments?: DepartmentOptionDTO[];
    positions?: any[];
    parentDepartments?: any[];
}

const AdminReportFilterBar: React.FC<AdminReportFilterBarProps> = ({
    onSearch,
    isLoading,
}) => {

    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];

    // ==================== PERMISSION CHECK ====================

    const isAdmin = user?.role === 'ADMIN';
    const hasCreateAllPermission = permissions.includes('Reporting:CREATE_ALL');
    const hasCreateTeamPermission = permissions.includes('Reporting:CREATE_TEAM');

    const canSeeAllData = isAdmin || hasCreateAllPermission;
    const canSeeTeamData = hasCreateTeamPermission && !canSeeAllData;
    const currentUserId = user?.id;

    // ==================== FILTER STATE ====================

    const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
    const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [useDateRange, setUseDateRange] = useState(false);
    const [dateError, setDateError] = useState<string | null>(null);

    // ==================== DROPDOWN QUERIES ====================

    // Departments - always available for ADMIN/CREATE_ALL
    const {
        data: departmentsRaw,
        isLoading: isLoadingDepartments,
        error: departmentsError,
    } = useGetSafeDepartmentsQuery(undefined, { skip: !canSeeAllData });

    // All positions (for when no department selected)
    const {
        data: allPositions,
        isLoading: isLoadingAllPositions,
    } = useGetSafeAllPositionsQuery(undefined, { skip: !canSeeAllData });

    // Positions by department (for cascading when department selected)
    const {
        data: positionsByDept,
        isLoading: isLoadingPositionsByDept,
        isFetching: isFetchingPositionsByDept,
    } = useGetSafePositionsByDepartmentQuery(selectedDepartmentId!, {
        skip: !selectedDepartmentId || !canSeeAllData,
    });

    // All employees
    const {
        data: allEmployees,
        isLoading: isLoadingAllEmployees,
    } = useGetAllEmployeesQuery(undefined, { skip: !canSeeAllData });

    // Employees by department
    const {
        data: employeesByDept,
    } = useGetEmployeesByDepartmentQuery(selectedDepartmentId!, {
        skip: !selectedDepartmentId || !canSeeAllData,
    });

    // Employees by position
    const {
        data: employeesByPosition,
    } = useGetEmployeesByPositionQuery(selectedPositionId!, {
        skip: !selectedPositionId || !canSeeAllData,
    });

    // Team members for CREATE_TEAM only
    const {
        data: currentUserEmployees,
        isLoading: isLoadingCurrentUserEmployees,
    } = useGetEmployeesForCurrentUserQuery(undefined, {
        skip: !canSeeTeamData,
    });

    // Cycles
    const {
        data: cycles,
        isLoading: isLoadingCycles,
    } = useGetAvailableCyclesQuery();

    // ==================== SAFE ARRAY CONVERSION ====================

    // ✅ FIXED: Extract departments from object that contains allDepartments property
    const safeDepartments = React.useMemo(() => {
        const raw = departmentsRaw as DepartmentsApiResponse | DepartmentOptionDTO[] | null;
        console.log('Raw departments from API:', raw);
        
        if (!raw) return [];
        
        // If it's already an array
        if (Array.isArray(raw)) {
            console.log('✅ Departments is array with length:', raw.length);
            return raw;
        }
        
        // If it's an object with allDepartments property
        if (raw.allDepartments && Array.isArray(raw.allDepartments)) {
            console.log('✅ Extracted allDepartments array, length:', raw.allDepartments.length);
            return raw.allDepartments;
        }
        
        // If it's an object with departments property
        if (raw.departments && Array.isArray(raw.departments)) {
            console.log('✅ Extracted departments array, length:', raw.departments.length);
            return raw.departments;
        }
        
        console.warn('❌ Departments is not an array or extractable:', raw);
        return [];
    }, [departmentsRaw]);

    // ✅ Positions to show: if department selected, show positions by department, else show all positions
    const positionsToShow = React.useMemo(() => {
        if (selectedDepartmentId) {
            if (!positionsByDept) return [];
            return Array.isArray(positionsByDept) ? positionsByDept : [];
        }
        if (!allPositions) return [];
        return Array.isArray(allPositions) ? allPositions : [];
    }, [selectedDepartmentId, positionsByDept, allPositions]);

    const isLoadingPositions = selectedDepartmentId 
        ? isLoadingPositionsByDept || isFetchingPositionsByDept
        : isLoadingAllPositions;

    const safeAllEmployees = React.useMemo(() => {
        if (!allEmployees) return [];
        return Array.isArray(allEmployees) ? allEmployees : [];
    }, [allEmployees]);

    const safeEmployeesByDept = React.useMemo(() => {
        if (!employeesByDept) return [];
        return Array.isArray(employeesByDept) ? employeesByDept : [];
    }, [employeesByDept]);

    const safeEmployeesByPosition = React.useMemo(() => {
        if (!employeesByPosition) return [];
        return Array.isArray(employeesByPosition) ? employeesByPosition : [];
    }, [employeesByPosition]);

    const safeCurrentUserEmployees = React.useMemo(() => {
        if (!currentUserEmployees) return [];
        return Array.isArray(currentUserEmployees) ? currentUserEmployees : [];
    }, [currentUserEmployees]);

    const safeCycles = React.useMemo(() => {
        if (!cycles) return [];
        if (!Array.isArray(cycles)) return [];
        return cycles.map(cycle => ({
            id: cycle?.id ?? 0,
            name: typeof cycle?.name === 'string' ? cycle.name : String(cycle?.name ?? ''),
            status: typeof cycle?.status === 'string' ? cycle.status : String(cycle?.status ?? ''),
            startDate: cycle?.startDate ?? '',
            endDate: cycle?.endDate ?? '',
        }));
    }, [cycles]);

    // ==================== EMPLOYEE LIST WITH CASCADING ====================

    const employeeList = React.useMemo((): EmployeeOptionDTO[] => {
        if (canSeeAllData) {
            // Priority 1: If position selected, show employees by position
            if (selectedPositionId && safeEmployeesByPosition.length > 0) {
                return safeEmployeesByPosition;
            }
            // Priority 2: If department selected, show employees by department
            if (selectedDepartmentId && safeEmployeesByDept.length > 0) {
                return safeEmployeesByDept;
            }
            // Priority 3: Show all employees
            return safeAllEmployees;
        }
        if (canSeeTeamData) {
            return safeCurrentUserEmployees;
        }
        return [];
    }, [
        canSeeAllData,
        canSeeTeamData,
        selectedPositionId,
        selectedDepartmentId,
        safeEmployeesByPosition,
        safeEmployeesByDept,
        safeAllEmployees,
        safeCurrentUserEmployees,
    ]);

    // ==================== LOADING STATES ====================

    const isLoadingDropdowns = canSeeAllData
        ? isLoadingDepartments || isLoadingPositions || isLoadingAllEmployees || isLoadingCycles
        : isLoadingCurrentUserEmployees || isLoadingCycles;

    // ==================== DEBUG ====================

    useEffect(() => {
        if (departmentsError) {
            console.error('Departments Error:', departmentsError);
        }
        if (safeDepartments.length > 0) {
            console.log('✅ Departments loaded:', safeDepartments.length);
            console.log('First department:', safeDepartments[0]);
        } else {
            console.log('⚠️ No departments loaded yet. canSeeAllData:', canSeeAllData, 'isLoadingDepartments:', isLoadingDepartments);
        }
    }, [departmentsError, safeDepartments, canSeeAllData, isLoadingDepartments]);

    useEffect(() => {
        console.log('=== FILTER BAR DEBUG ===');
        console.log('canSeeAllData:', canSeeAllData);
        console.log('safeDepartments length:', safeDepartments.length);
        console.log('selectedDepartmentId:', selectedDepartmentId);
        console.log('positionsToShow length:', positionsToShow.length);
        console.log('employeeList length:', employeeList.length);
        console.log('isLoadingDropdowns:', isLoadingDropdowns);
    }, [canSeeAllData, safeDepartments, selectedDepartmentId, positionsToShow, employeeList, isLoadingDropdowns]);

    // ==================== DATE VALIDATION ====================

    const validateDateRange = useCallback(() => {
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

    // ==================== CASCADE RESET ====================

    // When department changes, reset position and employee
    useEffect(() => {
        if (selectedDepartmentId === null) {
            setSelectedPositionId(null);
        }
        setSelectedEmployeeId(null);
    }, [selectedDepartmentId]);

    // When position changes, reset employee
    useEffect(() => {
        setSelectedEmployeeId(null);
    }, [selectedPositionId]);

    // ==================== DATE RANGE ====================

    const isDateRangeDisabled = selectedCycleId !== null;

    // ==================== BUILD FILTER ====================

const getFilter = (): AdminReportFilterRequestDTO => {
    const filter = {
        departmentId: selectedDepartmentId,
        positionId: selectedPositionId,
        employeeId: selectedEmployeeId,
        cycleId: selectedCycleId,
        startDate: useDateRange && !isDateRangeDisabled && startDate ? startDate : null,
        endDate: useDateRange && !isDateRangeDisabled && endDate ? endDate : null,
    };
    console.log('🔍 getFilter output:', filter);  // ✅ Add this
    return filter;
};

    // ==================== SEARCH ====================

    const handleSearch = () => {
        if (useDateRange && !validateDateRange()) {
            return;
        }
        onSearch(getFilter(), 0);
    };

    // ==================== CLEAR ====================

    const handleClearFilters = () => {
        setSelectedDepartmentId(null);
        setSelectedPositionId(null);
        setSelectedEmployeeId(null);
        setSelectedCycleId(null);
        setStartDate('');
        setEndDate('');
        setUseDateRange(false);
        setDateError(null);
        onSearch({}, 0);
    };

    // ==================== ACTIVE FILTER ====================

    const hasActiveFilters =
        selectedDepartmentId !== null ||
        selectedPositionId !== null ||
        selectedEmployeeId !== null ||
        selectedCycleId !== null ||
        useDateRange;

    // ==================== SEARCH DISABLED ====================

    const isSearchDisabled = isLoading || isLoadingDropdowns || (useDateRange && !!dateError);

    // ==================== NO PERMISSION ====================

    if (!canSeeAllData && !canSeeTeamData) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                <p>You don't have permission to view performance reports.</p>
                <p className="mt-1 text-sm">Please contact your administrator.</p>
            </div>
        );
    }

    // ==================== HELPER FUNCTIONS ====================

    const getDisplayName = (emp: any): string => {
        const name = emp?.staffName || emp?.employeeName || emp?.name || 'Unknown';
        const staffNo = emp?.staffNo || '';
        return staffNo ? `${name} (${staffNo})` : name;
    };

    const getEmployeeId = (emp: any): number | null => {
        return emp?.id || emp?.employeeId || null;
    };

    // ==================== UI ====================

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Department - ADMIN or CREATE_ALL only */}
                {canSeeAllData && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
                        <select
                            value={selectedDepartmentId || ''}
                            onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                            disabled={isLoadingDropdowns}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="">All Departments</option>
                            {safeDepartments.map((dept: DepartmentOptionDTO) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                        {safeDepartments.length === 0 && !isLoadingDepartments && (
                            <p className="mt-1 text-xs text-amber-600">No departments found</p>
                        )}
                    </div>
                )}

                {/* Position - ADMIN or CREATE_ALL only */}
                {canSeeAllData && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Position</label>
                        <select
                            value={selectedPositionId || ''}
                            onChange={(e) => setSelectedPositionId(e.target.value ? Number(e.target.value) : null)}
                            disabled={isLoadingDropdowns || isLoadingPositions}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="">All Positions</option>
                            {positionsToShow.map((pos: any) => (
                                <option key={pos.id} value={pos.id}>
                                    {pos.name}
                                </option>
                            ))}
                        </select>
                        {isLoadingPositions && (
                            <p className="mt-1 text-xs text-gray-500">Loading positions...</p>
                        )}
                        {!isLoadingPositions && positionsToShow.length === 0 && (
                            <p className="mt-1 text-xs text-amber-600">No positions found</p>
                        )}
                    </div>
                )}

                {/* Employee */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Employee</label>
                    <select
                        value={selectedEmployeeId || ''}
                        onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingDropdowns}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        <option value="">{canSeeAllData ? 'All Employees' : '-- Select Employee --'}</option>
                        {employeeList.map((emp: any) => {
                            const employeeId = getEmployeeId(emp);
                            if (!employeeId) return null;
                            return (
                                <option key={employeeId} value={employeeId}>
                                    {getDisplayName(emp)}
                                </option>
                            );
                        })}
                    </select>
                    {!canSeeAllData && canSeeTeamData && employeeList.length === 0 && !isLoadingCurrentUserEmployees && (
                        <p className="mt-1 text-xs text-amber-600">No team members found</p>
                    )}
                </div>

                {/* Cycle */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Appraisal Cycle</label>
                    <select
                        value={selectedCycleId || ''}
                        onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingCycles}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        <option value="">All Cycles</option>
                        {safeCycles.map((cycle: any) => (
                            <option key={cycle.id} value={cycle.id}>
                                {cycle.name} ({cycle.status})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Date Range Toggle */}
            <div className="mt-4">
                <label className="flex cursor-pointer items-center gap-2">
                    <input
                        type="checkbox"
                        checked={useDateRange}
                        onChange={(e) => setUseDateRange(e.target.checked)}
                        disabled={isDateRangeDisabled}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                    />
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className={`text-sm ${isDateRangeDisabled ? 'text-gray-400' : 'text-gray-700'}`}>
                        Use Custom Date Range {isDateRangeDisabled && "(Disabled when cycle is selected)"}
                    </span>
                </label>
            </div>

           {/* Date Inputs */}
{useDateRange && !isDateRangeDisabled && (
    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Start Date</label>
            <input
                type="date"
                value={startDate}
                onChange={(e) => {
                    setStartDate(e.target.value);
                    // Clear end date if it becomes invalid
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
                min={startDate || undefined}
                disabled={!startDate}
                className={`w-full rounded-lg border px-3 py-2 focus:outline-none ${
                    !startDate 
                        ? 'cursor-not-allowed bg-gray-100' 
                        : 'border-gray-300 focus:border-blue-500'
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

            {/* Clear Filters */}
            {hasActiveFilters && (
                <div className="mt-3">
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"
                    >
                        <X className="h-4 w-4" />
                        Clear Filters
                    </button>
                </div>
            )}

            {/* Search Button */}
            <div className="mt-4 border-t border-gray-100 pt-4">
                <button
                    onClick={handleSearch}
                    disabled={isSearchDisabled}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {isLoading ? 'Loading...' : 'Search'}
                </button>
            </div>
        </div>
    );
};

export default AdminReportFilterBar;