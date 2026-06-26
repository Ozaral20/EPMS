// frontend/src/components/HighLowPerformerFilterBar.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, Loader2, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import type { HighLowPerformerFilterRequest, CycleOptionDTO } from '../types/highLowPerformerTypes';
import { useGetHighLowCyclesQuery } from '../services/highLowPerformerApi';
import {
    useGetSafeDepartmentsQuery,
    useGetSafeAllPositionsQuery,
    useGetSafePositionsByDepartmentQuery,
    useGetAllEmployeesQuery,
    useGetEmployeesByDepartmentQuery,
    useGetEmployeesByPositionQuery,
    useGetEmployeesForCurrentUserQuery,
} from '../services/adminReportApi';

interface HighLowPerformerFilterBarProps {
    onSearch: (filter: HighLowPerformerFilterRequest) => void;
    isLoading: boolean;
    userRole: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}

// Helper to extract departments array from API response
interface DepartmentsApiResponse {
    allDepartments?: Array<{ id: number; name: string; code?: string }>;
    departments?: Array<{ id: number; name: string; code?: string }>;
}

const HighLowPerformerFilterBar: React.FC<HighLowPerformerFilterBarProps> = ({
    onSearch,
    isLoading,
    userRole,
}) => {
    // ==================== STATE ====================
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
    const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    // ==================== PERMISSION ====================
    const user = useSelector((state: RootState) => state.auth.user);
    const isAdmin = userRole === 'ADMIN';
    const isManager = userRole === 'MANAGER';

    // ==================== QUERIES ====================
    
    // Cycles
    const { data: cycles, isLoading: isLoadingCycles } = useGetHighLowCyclesQuery();
    
    // Departments (for Admin only)
    const { 
        data: departmentsRaw, 
        isLoading: isLoadingDepartments,
        error: departmentsError 
    } = useGetSafeDepartmentsQuery(undefined, { skip: !isAdmin });
    
    // All positions (for when no department selected)
    const {
        data: allPositions,
        isLoading: isLoadingAllPositions,
    } = useGetSafeAllPositionsQuery(undefined, { skip: !isAdmin });
    
    // Positions by department (for cascading when department selected)
    const {
        data: positionsByDept,
        isLoading: isLoadingPositionsByDept,
        isFetching: isFetchingPositionsByDept,
    } = useGetSafePositionsByDepartmentQuery(selectedDepartmentId!, {
        skip: !selectedDepartmentId || !isAdmin,
    });
    
    // All employees
    const {
        data: allEmployees,
        isLoading: isLoadingAllEmployees,
    } = useGetAllEmployeesQuery(undefined, { skip: !isAdmin });
    
    // Employees by department
    const {
        data: employeesByDept,
        isLoading: isLoadingEmployeesByDept
    } = useGetEmployeesByDepartmentQuery(selectedDepartmentId!, {
        skip: !selectedDepartmentId || !isAdmin,
    });
    
    // Employees by position
    const {
        data: employeesByPosition,
        isLoading: isLoadingEmployeesByPosition
    } = useGetEmployeesByPositionQuery(selectedPositionId!, {
        skip: !selectedPositionId || !isAdmin,
    });
    
    // Team members for MANAGER role
    const { 
        data: teamMembersRaw,
        isLoading: isLoadingTeamMembers
    } = useGetEmployeesForCurrentUserQuery(undefined, {
        skip: !isManager,
    });

    // ==================== EXTRACT ARRAYS FROM API RESPONSES ====================
    
    // Departments
    const departments = React.useMemo(() => {
        const raw = departmentsRaw as DepartmentsApiResponse | Array<{ id: number; name: string }> | null;
        if (!raw) return [];
        if (Array.isArray(raw)) return raw;
        if (raw.allDepartments && Array.isArray(raw.allDepartments)) return raw.allDepartments;
        if (raw.departments && Array.isArray(raw.departments)) return raw.departments;
        return [];
    }, [departmentsRaw]);

    // Positions to show: if department selected, show positions by department, else show all positions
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

    // All employees safe
    const safeAllEmployees = React.useMemo(() => {
        if (!allEmployees) return [];
        return Array.isArray(allEmployees) ? allEmployees : [];
    }, [allEmployees]);

    // Employees by department safe
    const safeEmployeesByDept = React.useMemo(() => {
        if (!employeesByDept) return [];
        return Array.isArray(employeesByDept) ? employeesByDept : [];
    }, [employeesByDept]);

    // Employees by position safe
    const safeEmployeesByPosition = React.useMemo(() => {
        if (!employeesByPosition) return [];
        return Array.isArray(employeesByPosition) ? employeesByPosition : [];
    }, [employeesByPosition]);

    // Team members for Manager
    const safeTeamMembers = React.useMemo(() => {
        if (!teamMembersRaw) return [];
        return Array.isArray(teamMembersRaw) ? teamMembersRaw : [];
    }, [teamMembersRaw]);

    // Cycles safe
    const safeCycles = React.useMemo(() => {
        if (!cycles) return [];
        if (!Array.isArray(cycles)) return [];
        return cycles;
    }, [cycles]);

    // ==================== EMPLOYEE LIST WITH CASCADING ====================

    const employeeList = React.useMemo(() => {
        if (isAdmin) {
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
        if (isManager) {
            return safeTeamMembers;
        }
        return [];
    }, [
        isAdmin,
        isManager,
        selectedPositionId,
        selectedDepartmentId,
        safeEmployeesByPosition,
        safeEmployeesByDept,
        safeAllEmployees,
        safeTeamMembers,
    ]);

    // ==================== LOADING STATES ====================

    const isLoadingDropdowns = isAdmin
        ? isLoadingDepartments || isLoadingPositions || isLoadingAllEmployees || isLoadingCycles
        : isLoadingTeamMembers || isLoadingCycles;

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

    // ==================== DEBUG LOGS ====================
    
    useEffect(() => {
        console.log('=== HighLowPerformerFilterBar Debug ===');
        console.log('userRole:', userRole);
        console.log('isAdmin:', isAdmin);
        console.log('departments:', departments.length);
        console.log('selectedDepartmentId:', selectedDepartmentId);
        console.log('positionsToShow:', positionsToShow.length);
        console.log('selectedPositionId:', selectedPositionId);
        console.log('employeeList:', employeeList.length);
        console.log('selectedEmployeeId:', selectedEmployeeId);
        console.log('cycles:', safeCycles.length);
        console.log('selectedCycleId:', selectedCycleId);
    }, [userRole, isAdmin, departments, selectedDepartmentId, positionsToShow, selectedPositionId, employeeList, selectedEmployeeId, safeCycles, selectedCycleId]);

    // ==================== BUILD FILTER ====================
    
    const getFilter = (): HighLowPerformerFilterRequest => {
        const filter: HighLowPerformerFilterRequest = {
            // ✅ Support "All Cycles" - send null for all cycles
            cycleId: selectedCycleId,
        };
        
        if (isAdmin) {
            if (selectedDepartmentId) filter.departmentId = selectedDepartmentId;
            if (selectedPositionId) filter.positionId = selectedPositionId;
            if (selectedEmployeeId) filter.employeeId = selectedEmployeeId;
        } else if (isManager) {
            if (selectedEmployeeId) filter.employeeId = selectedEmployeeId;
        }
        
        console.log('Building filter:', filter);
        return filter;
    };

    // ==================== HANDLE SEARCH ====================
    
    const handleSearch = () => {
        // ✅ "All Cycles" is allowed - no validation needed
        // User can search with or without cycle selection
        setError(null);
        onSearch(getFilter());
    };

    // ==================== HANDLE CLEAR ====================
    
    const handleClearFilters = () => {
        setSelectedDepartmentId(null);
        setSelectedPositionId(null);
        setSelectedEmployeeId(null);
        setSelectedCycleId(null);
        setError(null);
        onSearch({ cycleId: null });
    };

    // ==================== SEARCH DISABLED ====================
    
    const hasActiveFilters = selectedDepartmentId !== null || 
                             selectedPositionId !== null || 
                             selectedEmployeeId !== null || 
                             selectedCycleId !== null;

    const isSearchDisabled = isLoading || isLoadingDropdowns;

    // ==================== HELPER FUNCTIONS ====================
    
    const getDisplayName = (emp: any): string => {
        const name = emp?.staffName || emp?.employeeName || emp?.name || 'Unknown';
        const staffNo = emp?.staffNo || '';
        return staffNo ? `${name} (${staffNo})` : name;
    };

    const getEmployeeId = (emp: any): number | null => {
        return emp?.id || emp?.employeeId || null;
    };

    // ==================== NO PERMISSION ====================
    
    if (!isAdmin && !isManager) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                <p>You don't have permission to view this report.</p>
                <p className="mt-1 text-sm">Please contact your administrator.</p>
            </div>
        );
    }

    // ==================== UI ====================
    
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                
                {/* 1. Department - Admin only */}
                {isAdmin && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
                        <select
                            value={selectedDepartmentId || ''}
                            onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                            disabled={isLoadingDepartments}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="">All Departments</option>
                            {departments.map((dept: any) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                        {isLoadingDepartments && (
                            <p className="mt-1 text-xs text-gray-500">Loading departments...</p>
                        )}
                        {departmentsError && (
                            <p className="mt-1 text-xs text-red-500">Failed to load departments</p>
                        )}
                        {departments.length === 0 && !isLoadingDepartments && (
                            <p className="mt-1 text-xs text-amber-600">No departments found</p>
                        )}
                    </div>
                )}

                {/* 2. Position - Admin only */}
                {isAdmin && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Position</label>
                        <select
                            value={selectedPositionId || ''}
                            onChange={(e) => setSelectedPositionId(e.target.value ? Number(e.target.value) : null)}
                            disabled={isLoadingPositions}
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
                        {!isLoadingPositions && positionsToShow.length === 0 && selectedDepartmentId && (
                            <p className="mt-1 text-xs text-amber-600">No positions found for this department</p>
                        )}
                    </div>
                )}

                {/* 3. Employee */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Employee</label>
                    <select
                        value={selectedEmployeeId || ''}
                        onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingDropdowns}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        <option value="">{isAdmin ? 'All Employees' : '-- Select Employee --'}</option>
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
                    {isManager && safeTeamMembers.length === 0 && !isLoadingTeamMembers && (
                        <p className="mt-1 text-xs text-amber-600">No team members found</p>
                    )}
                    {isAdmin && selectedDepartmentId && employeeList.length === 0 && !isLoadingEmployeesByDept && (
                        <p className="mt-1 text-xs text-amber-600">No employees found for this department</p>
                    )}
                    {isAdmin && selectedPositionId && employeeList.length === 0 && !isLoadingEmployeesByPosition && (
                        <p className="mt-1 text-xs text-amber-600">No employees found for this position</p>
                    )}
                </div>

                {/* 4. Cycle - Last position (All Cycles supported) */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Appraisal Cycle
                    </label>
                    <select
                        value={selectedCycleId === null ? '' : selectedCycleId}
                        onChange={(e) => {
                            const value = e.target.value;
                            // "All Cycles" selected when value is empty string
                            if (value === '' || value === 'all') {
                                setSelectedCycleId(null);
                            } else {
                                setSelectedCycleId(Number(value));
                            }
                        }}
                        disabled={isLoadingCycles}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
                    >
                        {/* ✅ "All Cycles" option added */}
                        <option value="">All Cycles</option>
                        {safeCycles.map((cycle: CycleOptionDTO) => (
                            <option key={cycle.id} value={cycle.id}>
                                {cycle.name} ({cycle.status})
                            </option>
                        ))}
                    </select>
                    <p className="mt-1 text-xs text-gray-500">
                        Select "All Cycles" to view data from all appraisal periods
                    </p>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mt-3 flex items-center gap-1 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    <span>{error}</span>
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
                    {isLoading ? 'Loading...' : 'Generate Report'}
                </button>
            </div>
        </div>
    );
};

export default HighLowPerformerFilterBar;