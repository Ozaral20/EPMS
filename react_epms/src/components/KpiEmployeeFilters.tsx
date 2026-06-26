// components/kpi/KpiEmployeeFilters.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Briefcase, User, X, Filter } from 'lucide-react';
import type { Department, Position, EmployeeFilterDTO } from '../types/kpiTypes';

interface KpiEmployeeFiltersProps {
  // Selected values
  selectedDepartmentId: number | null;
  selectedPositionId: number | null;
  selectedEmployeeId: number | null;
  
  // Callbacks
  onDepartmentChange: (id: number | null) => void;
  onPositionChange: (id: number | null) => void;
  onEmployeeChange: (id: number | null) => void;
  onEmployeeDetailsChange?: (employee: EmployeeFilterDTO | null) => void;
  
  // Data (fetched from parent)
  departments: Department[];
  positions: Position[];
  employees: EmployeeFilterDTO[];
  
  // Loading states
  isLoadingDepartments?: boolean;
  isLoadingPositions?: boolean;
  isLoadingEmployees?: boolean;
  
  // Permission
  permissionLevel: 'admin' | 'department' | 'team' | 'self';
  userDepartmentId?: number | null;
}

const KpiEmployeeFilters: React.FC<KpiEmployeeFiltersProps> = ({
  selectedDepartmentId,
  selectedPositionId,
  selectedEmployeeId,
  onDepartmentChange,
  onPositionChange,
  onEmployeeChange,
  onEmployeeDetailsChange,
  departments,
  positions,
  employees,
  isLoadingDepartments = false,
  isLoadingPositions = false,
  isLoadingEmployees = false,
  permissionLevel,
  userDepartmentId,
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Filter departments based on permission
  const availableDepartments = useMemo(() => {
    if (permissionLevel === 'department' && userDepartmentId) {
      return departments.filter(d => d.id === userDepartmentId);
    }
    return departments;
  }, [departments, permissionLevel, userDepartmentId]);

  // Positions are already filtered by backend based on selected department
  const availablePositions = positions;

  // Employees are already filtered by backend based on selected position
  const availableEmployees = employees;

  // Clear dependent filters when department changes
  const handleDepartmentChange = (deptId: number | null) => {
    onDepartmentChange(deptId);
    onPositionChange(null);
    onEmployeeChange(null);
  };

  // Clear employee when position changes
  const handlePositionChange = (posId: number | null) => {
    onPositionChange(posId);
    onEmployeeChange(null);
  };

  // Get selected employee details
  const selectedEmployeeDetails = useMemo(() => {
    if (!selectedEmployeeId) return null;
    return availableEmployees.find(emp => emp.id === selectedEmployeeId) || null;
  }, [selectedEmployeeId, availableEmployees]);

  // Notify parent when employee details change
  useEffect(() => {
    if (onEmployeeDetailsChange) {
      onEmployeeDetailsChange(selectedEmployeeDetails);
    }
  }, [selectedEmployeeDetails, onEmployeeDetailsChange]);

  const getCleanName = (name: string) => {
    if (!name) return '';
    return name.replace(/^\d+-\s*/, '');
  };

  const hasActiveFilters = selectedDepartmentId !== null || selectedPositionId !== null || selectedEmployeeId !== null;

  const clearAllFilters = () => {
    onDepartmentChange(null);
    onPositionChange(null);
    onEmployeeChange(null);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      {/* Header with Filter Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-500" />
          <h3 className="font-medium text-gray-700">Employee Filters</h3>
        </div>
        <button
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          className="text-xs text-indigo-600 hover:text-indigo-700"
        >
          {showAdvancedFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Main Filter Row */}
      <div className="flex flex-wrap items-end gap-4">
        {/* Department Filter */}
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            <Building2 size={12} className="inline mr-1" />
            Department
          </label>
          <select
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
            value={selectedDepartmentId || ''}
            onChange={(e) => handleDepartmentChange(e.target.value ? Number(e.target.value) : null)}
            disabled={isLoadingDepartments}
          >
            <option value="">-- All Departments --</option>
            {availableDepartments.map(dept => (
              <option key={dept.id} value={dept.id}>
                {getCleanName(dept.name)}
              </option>
            ))}
          </select>
        </div>

        {/* Position Filter */}
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            <Briefcase size={12} className="inline mr-1" />
            Position
          </label>
          <select
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
            value={selectedPositionId || ''}
            onChange={(e) => handlePositionChange(e.target.value ? Number(e.target.value) : null)}
            disabled={!selectedDepartmentId || isLoadingPositions}
          >
            <option value="">-- All Positions --</option>
            {availablePositions.map(pos => (
              <option key={pos.id} value={pos.id}>
                {getCleanName(pos.name)} {pos.levelCode ? `(${pos.levelCode})` : ''}
              </option>
            ))}
          </select>
          {selectedDepartmentId && availablePositions.length === 0 && !isLoadingPositions && (
            <p className="text-xs text-amber-600 mt-1">No positions found for this department</p>
          )}
        </div>

        {/* Employee Filter */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            <User size={12} className="inline mr-1" />
            Employee
          </label>
          <select
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
            value={selectedEmployeeId || ''}
            onChange={(e) => onEmployeeChange(e.target.value ? Number(e.target.value) : null)}
            disabled={!selectedPositionId || isLoadingEmployees}
          >
            <option value="">-- Select Employee --</option>
            {availableEmployees.map(emp => (
              <option key={emp.id} value={emp.id}>
                {getCleanName(emp.staffName)}
                {emp.positionName && ` (${getCleanName(emp.positionName)})`}
              </option>
            ))}
          </select>
          {selectedPositionId && availableEmployees.length === 0 && !isLoadingEmployees && (
            <p className="text-xs text-amber-600 mt-1">No employees found for this position</p>
          )}
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>

      {/* Advanced Filters Section (can add more filters later) */}
      {showAdvancedFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Additional filters can go here */}
            <p className="text-xs text-gray-400 col-span-full">
              More filter options coming soon...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default KpiEmployeeFilters;