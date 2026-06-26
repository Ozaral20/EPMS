// frontend/src/components/KPIReportFilterBar.tsx

import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, Loader2, RefreshCw, ChevronDown, Filter, Users, Building2, Briefcase } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import type { KPIReportFilterRequest, PositionOptionDTO, DepartmentOptionDTO, EmployeeInfoDTO } from '../types/kpiReportTypes';
import { 
    useGetAvailableCyclesQuery, 
    useGetDepartmentsForKpiReportQuery,
    useGetPositionsByDepartmentForKpiQuery,
    useGetEmployeesByFiltersForKpiQuery,
    useGetAvailablePositionsQuery,
    useGetTeamMembersQuery,
} from '../services/kpiReportApi';

interface KPIReportFilterBarProps {
    onSearch: (filter: KPIReportFilterRequest) => void;
    isLoading: boolean;
    onFilterChange?: (filter: KPIReportFilterRequest) => void;
}

// Helper function to clean position name
const cleanPositionName = (positionName: string): string => {
    if (!positionName) return '';
    return positionName.replace(/^\d+-\s*/, '');
};

const KPIReportFilterBar: React.FC<KPIReportFilterBarProps> = ({
    onSearch,
    isLoading,
    onFilterChange,
}) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const permissions = user?.permissions || [];
    const isAdmin = user?.role === 'ADMIN';
    
    const hasFullAccess = isAdmin || permissions.includes('Reporting:CREATE_ALL') || permissions.includes('Reporting:READ_ALL');
    const hasTeamPermission = permissions.includes('Reporting:CREATE_TEAM');
    
    // Filter states
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
    const [selectedPositionId, setSelectedPositionId] = useState<number | null>(null);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [ratingFilter, setRatingFilter] = useState<string>('ALL');
    const [error, setError] = useState<string | null>(null);
    const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
    
    // ==================== API QUERIES ====================
    const { data: cycles, isLoading: isLoadingCycles, refetch: refetchCycles } = useGetAvailableCyclesQuery();
    
    // ✅ Get ALL departments (only for FULL ACCESS users)
    const { 
        data: departments, 
        isLoading: isLoadingDepartments,
        refetch: refetchDepartments
    } = useGetDepartmentsForKpiReportQuery(null, {
        skip: !hasFullAccess,
    });
    
    // ✅ Get ALL positions (only for FULL ACCESS users)
    const { 
        data: allPositions, 
        isLoading: isLoadingAllPositions 
    } = useGetAvailablePositionsQuery(undefined, {
        skip: !hasFullAccess,
    });
    
    // ✅ Get positions filtered by department (only for FULL ACCESS users)
    const { 
        data: positionsByDept, 
        isLoading: isLoadingPositionsByDept,
    } = useGetPositionsByDepartmentForKpiQuery(
        { departmentId: selectedDepartmentId, cycleId: selectedCycleId },
        { skip: !selectedCycleId || !selectedDepartmentId || !hasFullAccess }
    );
    
    // ✅ Get employees based on filters (only for FULL ACCESS users)
    const { 
        data: employeesByFilters,  // ✅ Changed from 'employees' to 'employeesByFilters'
        isLoading: isLoadingEmployeesByFilters,
    } = useGetEmployeesByFiltersForKpiQuery(
        { departmentId: selectedDepartmentId, positionId: selectedPositionId, cycleId: selectedCycleId },
        { skip: !selectedCycleId || !hasFullAccess }
    );
    
    // ✅ For Manager: Get only team members
    const { 
        data: teamMembers, 
        isLoading: isLoadingTeamMembers,
    } = useGetTeamMembersQuery(undefined, {
        skip: !hasTeamPermission || hasFullAccess,
    });
    
    // ==================== SAFE DATA ====================
    const safeCycles = useMemo(() => cycles || [], [cycles]);
    
    // ✅ Departments (only for full access)
    const safeDepartments = useMemo(() => departments || [], [departments]);
    
    // ✅ Positions
    const safePositions = useMemo(() => {
        if (!hasFullAccess) return [];
        if (selectedDepartmentId) {
            const positions = positionsByDept || [];
            return positions.map(pos => ({
                ...pos,
                name: cleanPositionName(pos.name)
            }));
        }
        const positions = allPositions || [];
        return positions
            .filter(pos => pos.name !== "-- All Positions --")
            .map(pos => ({
                ...pos,
                name: cleanPositionName(pos.name)
            }));
    }, [hasFullAccess, selectedDepartmentId, positionsByDept, allPositions]);
    
    // ✅ Employees - For Manager, use teamMembers only
    const safeEmployees = useMemo(() => {
        if (hasFullAccess) {
            const emps = employeesByFilters || [];
            return emps.filter(emp => emp.staffName !== "-- All Employees --");
        }
        if (hasTeamPermission) {
            const team = teamMembers || [];
            return team;
        }
        return [];
    }, [hasFullAccess, hasTeamPermission, employeesByFilters, teamMembers]);
    
    // ✅ Loading states - Fixed duplicate variable name
    const isLoadingPositions = hasFullAccess && selectedDepartmentId ? isLoadingPositionsByDept : isLoadingAllPositions;
    const isLoadingEmployeeData = hasFullAccess ? isLoadingEmployeesByFilters : isLoadingTeamMembers;  // ✅ Changed to isLoadingEmployeeData
    const isLoadingDropdowns = isLoadingCycles || isLoadingDepartments || isLoadingPositions || isLoadingEmployeeData;
    
    // ==================== CASCADING RESET LOGIC ====================
    
    useEffect(() => {
        setSelectedDepartmentId(null);
        setSelectedPositionId(null);
        setSelectedEmployeeId(null);
    }, [selectedCycleId]);
    
    useEffect(() => {
        if (hasFullAccess) {
            setSelectedPositionId(null);
            setSelectedEmployeeId(null);
        }
    }, [selectedDepartmentId]);
    
    useEffect(() => {
        setSelectedEmployeeId(null);
    }, [selectedPositionId]);
    
    const ratingOptions = [
        { value: 'ALL', label: 'All Ratings' },
        { value: 'Excellent', label: 'Excellent (5)' },
        { value: 'Good', label: 'Good (4)' },
        { value: 'Meet requirement', label: 'Meet Requirement (3)' },
        { value: 'Needs improvement', label: 'Needs Improvement (2)' },
        { value: 'Unsatisfactory', label: 'Unsatisfactory (1)' },
    ];
    
    const handleSearch = () => {
        if (!selectedCycleId) {
            setError('Please select an appraisal cycle');
            return;
        }
        setError(null);
        
        const filter: KPIReportFilterRequest = {
            cycleId: selectedCycleId,
            employeeId: selectedEmployeeId || undefined,
            positionId: hasFullAccess ? (selectedPositionId || undefined) : undefined,
            departmentId: hasFullAccess ? (selectedDepartmentId || undefined) : undefined,
            ratingFilter: ratingFilter !== 'ALL' ? ratingFilter : undefined,
            page: 0,
            size: 1000,
            sortBy: 'employeeName',
            sortDirection: 'ASC',
        };
        
        onSearch(filter);
        if (onFilterChange) {
            onFilterChange(filter);
        }
    };
    
    const handleClearFilters = () => {
        setSelectedCycleId(null);
        setSelectedDepartmentId(null);
        setSelectedPositionId(null);
        setSelectedEmployeeId(null);
        setRatingFilter('ALL');
        setError(null);
        setShowAdvancedFilters(false);
    };
    
    const handleRefresh = () => {
        refetchCycles();
        if (hasFullAccess) {
            refetchDepartments();
        }
    };
    
    const hasActiveFilters = selectedCycleId !== null || 
                             selectedDepartmentId !== null ||
                             selectedPositionId !== null || 
                             selectedEmployeeId !== null || 
                             ratingFilter !== 'ALL';
    
    // Permission check
    if (!hasFullAccess && !hasTeamPermission) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700">
                <p>You don't have permission to view this report.</p>
            </div>
        );
    }
    
    if (isLoadingDropdowns && safeCycles.length === 0) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto mb-3" />
                <p className="text-gray-500">Loading filters...</p>
            </div>
        );
    }
    
    const isCycleSelected = selectedCycleId !== null && selectedCycleId > 0;
    
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                {/* 1. Cycle Selection (Required) */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Appraisal Cycle <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={selectedCycleId || ''}
                        onChange={(e) => setSelectedCycleId(e.target.value ? Number(e.target.value) : null)}
                        disabled={isLoadingCycles}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                        <option value="">-- Select Cycle --</option>
                        {safeCycles.map((cycle) => (
                            <option key={cycle.id} value={cycle.id}>
                                {cycle.name} ({cycle.status})
                            </option>
                        ))}
                    </select>
                </div>
                
                {/* 2. Department Filter - ADMIN/HR ONLY */}
                {hasFullAccess && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            <span className="flex items-center gap-1">
                                <Building2 className="h-3 w-3" />
                                Department
                            </span>
                        </label>
                        <select
                            value={selectedDepartmentId || ''}
                            onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                            disabled={!isCycleSelected || isLoadingDepartments}
                            className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- All Departments --</option>
                            {safeDepartments.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                
                {/* 3. Position Filter - ADMIN/HR ONLY */}
                {hasFullAccess && (
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            <span className="flex items-center gap-1">
                                <Briefcase className="h-3 w-3" />
                                Position
                            </span>
                        </label>
                        <select
                            value={selectedPositionId || ''}
                            onChange={(e) => setSelectedPositionId(e.target.value ? Number(e.target.value) : null)}
                            disabled={!isCycleSelected || isLoadingPositions}
                            className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <option value="">-- All Positions --</option>
                            {safePositions.map((pos) => (
                                <option key={pos.id} value={pos.id}>
                                    {pos.name} {pos.levelCode ? `(${pos.levelCode})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                
                {/* 4. Employee Filter - ALL USERS */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Employee
                        </span>
                    </label>
                    <select
                        value={selectedEmployeeId || ''}
                        onChange={(e) => setSelectedEmployeeId(e.target.value ? Number(e.target.value) : null)}
                        disabled={!isCycleSelected || isLoadingEmployeeData}
                        className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    >
                        <option value="">-- All Employees --</option>
                        {safeEmployees
                            .filter(emp => emp.employeeId !== null && emp.employeeId !== undefined)
                            .map((emp) => (
                                <option key={emp.employeeId} value={emp.employeeId || undefined}>
                                    {emp.staffName} {emp.staffNo ? `(${emp.staffNo})` : ''}
                                </option>
                            ))}
                    </select>
                    {!isCycleSelected && (
                        <p className="mt-1 text-xs text-amber-600">Please select cycle first</p>
                    )}
                </div>
                
                {/* 5. Rating Filter - ALL USERS */}
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Performance Rating
                    </label>
                    <select
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value)}
                        disabled={!isCycleSelected}
                        className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
                    >
                        {ratingOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    {!isCycleSelected && (
                        <p className="mt-1 text-xs text-amber-600">Please select cycle first</p>
                    )}
                </div>
            </div>
            
            {/* Info Tip */}
            <div className="mt-3 text-xs text-gray-500">
                💡 Tip: 
                {!isCycleSelected && " Please select a cycle first to enable all filters."}
                {isCycleSelected && hasFullAccess && !selectedDepartmentId && " You can filter by Department, Position, or directly search by Employee."}
                {isCycleSelected && hasTeamPermission && " You can only view your team members. Use Employee filter to search."}
            </div>
            
            {/* Advanced Filters Toggle */}
            <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="mt-3 flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800"
            >
                <Filter className="h-4 w-4" />
                {showAdvancedFilters ? 'Hide Advanced Filters' : 'Show Advanced Filters'}
                <ChevronDown className={`h-4 w-4 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
            </button>
            
            {showAdvancedFilters && (
                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="col-span-full text-xs text-gray-500 italic space-y-1">
                        <p><strong>📋 Filter Behavior:</strong></p>
                        <ul className="list-inside list-disc ml-2">
                            <li>Select a cycle first to enable all filters</li>
                            {hasFullAccess && (
                                <>
                                    <li>Department list shows ALL departments (from database)</li>
                                    <li>Position list is filtered by selected Department</li>
                                    <li>Position names are cleaned (e.g., "07-PS HEAD" → "PS HEAD")</li>
                                </>
                            )}
                            {hasTeamPermission && (
                                <li>You can only view and filter your team members</li>
                            )}
                            <li>Data shown in report is always filtered by selected Cycle</li>
                        </ul>
                    </div>
                </div>
            )}
            
            {error && (
                <div className="mt-3 flex items-center gap-1 text-sm text-red-600">
                    <span>⚠️</span>
                    <span>{error}</span>
                </div>
            )}
            
            <div className="mt-4 flex flex-wrap gap-3 items-center">
                <button
                    onClick={handleSearch}
                    disabled={isLoading || isLoadingDropdowns || !isCycleSelected}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {isLoading ? 'Loading...' : 'Search'}
                </button>
                
                <button
                    onClick={handleRefresh}
                    disabled={isLoadingCycles}
                    className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                    <RefreshCw className={`h-4 w-4 ${isLoadingCycles ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
                
                {hasActiveFilters && (
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center gap-1 text-sm text-red-600 hover:text-red-800"
                    >
                        <X className="h-4 w-4" />
                        Clear Filters
                    </button>
                )}
            </div>
            
            {/* Active filters display */}
            {hasActiveFilters && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <span className="text-xs text-gray-500">Active filters:</span>
                    {selectedCycleId && (
                        <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                            Cycle: {safeCycles.find(c => c.id === selectedCycleId)?.name || selectedCycleId}
                        </span>
                    )}
                    {hasFullAccess && selectedDepartmentId && (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                            Dept: {safeDepartments.find(d => d.id === selectedDepartmentId)?.name}
                        </span>
                    )}
                    {hasFullAccess && selectedPositionId && (
                        <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                            Position: {safePositions.find(p => p.id === selectedPositionId)?.name}
                        </span>
                    )}
                    {selectedEmployeeId && (
                        <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700">
                            Employee: {safeEmployees.find(e => e.employeeId === selectedEmployeeId)?.staffName || selectedEmployeeId}
                        </span>
                    )}
                    {ratingFilter !== 'ALL' && (
                        <span className="inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">
                            Rating: {ratingFilter}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default KPIReportFilterBar;