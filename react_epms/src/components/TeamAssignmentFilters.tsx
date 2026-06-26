// // components/TeamAssignmentFilters.tsx

// import React from 'react';
// import type { Department } from '../features/department/departmentTypes';

// interface TeamAssignmentFiltersProps {
//     filters: {
//         teamName?: string;
//         departmentName?: string;
//         status?: string;
//     };
//     onFilterChange: (filters: any) => void;
//     onReset: () => void;
//     departments: Department[];
// }

// const TeamAssignmentFilters: React.FC<TeamAssignmentFiltersProps> = ({
//     filters,
//     onFilterChange,
//     onReset,
//     departments,
// }) => {
//     const handleChange = (field: string, value: string) => {
//         onFilterChange({ [field]: value || undefined });
//     };

//     // Filter active departments only - handle undefined isActive as active
//     const activeDepartments = departments.filter((dept) => {
//         // If isActive is undefined or null, treat as active (include)
//         // If isActive is false, exclude
//         // If isActive is true, include
//         return dept.isActive !== false;
//     });
    
//     return (
//         <div className="bg-gray-50 p-4 rounded-lg mb-6">
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Team Name
//                     </label>
//                     <input
//                         type="text"
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         placeholder="Search by team name"
//                         value={filters.teamName || ''}
//                         onChange={(e) => handleChange('teamName', e.target.value)}
//                     />
//                 </div>

//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Department
//                     </label>
//                     <select
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         value={filters.departmentName || ''}
//                         onChange={(e) => handleChange('departmentName', e.target.value)}
//                     >
//                         <option value="">All Departments</option>
//                         {activeDepartments.map((dept) => (
//                             <option key={dept.id} value={dept.name}>
//                                 {dept.name}
//                             </option>
//                         ))}
//                     </select>
//                     {activeDepartments.length !== departments.length && (
//                         <p className="text-xs text-green-600 mt-1">
//                             Showing {activeDepartments.length} active departments only
//                         </p>
//                     )}
//                 </div>

//                 <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                         Status
//                     </label>
//                     <select
//                         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                         value={filters.status || ''}
//                         onChange={(e) => handleChange('status', e.target.value)}
//                     >
//                         <option value="">All Status</option>
//                         <option value="ACTIVE">Active</option>
//                         <option value="INACTIVE">Inactive</option>
//                     </select>
//                 </div>

//                 <div className="flex items-end">
//                     <button
//                         onClick={onReset}
//                         className="w-full px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
//                     >
//                         Reset Filters
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default TeamAssignmentFilters;

// import React, { useState, useEffect, useMemo } from 'react';
// import type { Department } from '../features/department/departmentTypes';

// interface TeamAssignmentFiltersProps {
//     filters: {
//         teamName?: string;
//         departmentName?: string;
//         status?: string;
//         fromDate?: string;
//         toDate?: string;
//     };
//     onFilterChange: (filters: any) => void;
//     onReset: () => void;
//     departments: Department[];
//     managers?: Array<{ id: number; name: string; staffNo: string; departmentName?: string }>;
//     onManagerSelect?: (managerId: number | null) => void;
// }

// const TeamAssignmentFilters: React.FC<TeamAssignmentFiltersProps> = ({
//     filters,
//     onFilterChange,
//     onReset,
//     departments,
//     managers = [],
//     onManagerSelect,
// }) => {
//     const [localFilters, setLocalFilters] = useState(filters);
//     const [selectedManagerId, setSelectedManagerId] = useState<number | null>(null);
//     const [selectedDepartment, setSelectedDepartment] = useState<string>(filters.departmentName || '');

//     useEffect(() => {
//         setLocalFilters(filters);
//         setSelectedDepartment(filters.departmentName || '');
//     }, [filters]);

//     // Filter managers based on selected department
//     const filteredManagers = useMemo(() => {
//         if (!selectedDepartment) {
//             return managers;
//         }
//         // Filter managers that belong to the selected department
//         return managers.filter(manager => 
//             manager.departmentName?.toLowerCase() === selectedDepartment.toLowerCase()
//         );
//     }, [managers, selectedDepartment]);

//     const handleChange = (field: string, value: string) => {
//         const newFilters = { ...localFilters, [field]: value || undefined };
//         setLocalFilters(newFilters);
        
//         // If department changes, reset manager selection
//         if (field === 'departmentName') {
//             setSelectedDepartment(value);
//             setSelectedManagerId(null);
//             if (onManagerSelect) {
//                 onManagerSelect(null);
//             }
//             onFilterChange({ 
//                 departmentName: value || undefined, 
//                 managerId: undefined 
//             });
//         } else {
//             onFilterChange({ [field]: value || undefined });
//         }
//     };

//     const handleManagerChange = (managerIdStr: string) => {
//         const managerId = managerIdStr ? parseInt(managerIdStr) : null;
//         setSelectedManagerId(managerId);
//         if (onManagerSelect) {
//             onManagerSelect(managerId);
//         }
//         onFilterChange({ managerId: managerId });
//     };

//     const handleReset = () => {
//         setLocalFilters({
//             teamName: '',
//             departmentName: '',
//             status: '',
//             fromDate: '',
//             toDate: '',
//         });
//         setSelectedDepartment('');
//         setSelectedManagerId(null);
//         onReset();
//     };

//     // Format date for display
//     const formatDateForDisplay = (dateString: string) => {
//         if (!dateString) return '';
//         const date = new Date(dateString);
//         return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
//     };

//     // Get active departments
//     const activeDepartments = departments.filter(dept => dept.isActive !== false);

//     return (
//         <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
//             <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-sm font-semibold text-slate-700">Filters</h3>
//                 <button
//                     onClick={handleReset}
//                     className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
//                 >
//                     Reset All
//                 </button>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//                 {/* Team Name Filter */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         Team Name
//                     </label>
//                     <input
//                         type="text"
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//                         placeholder="Search by team name..."
//                         value={localFilters.teamName || ''}
//                         onChange={(e) => handleChange('teamName', e.target.value)}
//                     />
//                 </div>

//                 {/* Department Filter */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         Department
//                     </label>
//                     <select
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         value={localFilters.departmentName || ''}
//                         onChange={(e) => handleChange('departmentName', e.target.value)}
//                     >
//                         <option value="">All Departments</option>
//                         {activeDepartments.map((dept) => (
//                             <option key={dept.id} value={dept.name}>
//                                 {dept.name}
//                             </option>
//                         ))}
//                     </select>
//                 </div>

//                 {/* Manager Filter - Only shows managers from selected department */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         Team Manager
//                     </label>
//                     <select
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         value={selectedManagerId || ''}
//                         onChange={(e) => handleManagerChange(e.target.value)}
//                         disabled={!selectedDepartment && managers.length > 0 ? false : selectedDepartment ? false : true}
//                     >
//                         <option value="">All Managers</option>
//                         {filteredManagers.map((manager) => (
//                             <option key={manager.id} value={manager.id}>
//                                 {manager.name} ({manager.staffNo})
//                             </option>
//                         ))}
//                     </select>
//                     {selectedDepartment && filteredManagers.length === 0 && (
//                         <p className="text-xs text-amber-600 mt-1">
//                             No managers found in {selectedDepartment} department
//                         </p>
//                     )}
//                 </div>

//                 {/* Status Filter */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         Status
//                     </label>
//                     <select
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         value={localFilters.status || ''}
//                         onChange={(e) => handleChange('status', e.target.value)}
//                     >
//                         <option value="">All Status</option>
//                         <option value="ACTIVE">Active</option>
//                         <option value="INACTIVE">Inactive</option>
//                     </select>
//                 </div>

//                 {/* From Date Filter */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         From Date
//                     </label>
//                     <input
//                         type="date"
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         value={localFilters.fromDate || ''}
//                         onChange={(e) => handleChange('fromDate', e.target.value)}
//                     />
//                     {localFilters.fromDate && (
//                         <p className="text-xs text-slate-400 mt-1">
//                             Selected: {formatDateForDisplay(localFilters.fromDate)}
//                         </p>
//                     )}
//                 </div>

//                 {/* To Date Filter */}
//                 <div>
//                     <label className="block text-xs font-medium text-slate-600 mb-1">
//                         To Date
//                     </label>
//                     <input
//                         type="date"
//                         className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
//                         value={localFilters.toDate || ''}
//                         onChange={(e) => handleChange('toDate', e.target.value)}
//                         min={localFilters.fromDate}
//                     />
//                     {localFilters.toDate && (
//                         <p className="text-xs text-slate-400 mt-1">
//                             Selected: {formatDateForDisplay(localFilters.toDate)}
//                         </p>
//                     )}
//                 </div>
//             </div>

//             {/* Active Filters Display */}
//             {Object.values(localFilters).some(v => v && v !== '') && (
//                 <div className="mt-4 pt-3 border-t border-slate-100">
//                     <div className="flex flex-wrap gap-2">
//                         {localFilters.teamName && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 Team: {localFilters.teamName}
//                                 <button onClick={() => handleChange('teamName', '')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                         {localFilters.departmentName && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 Dept: {localFilters.departmentName}
//                                 <button onClick={() => handleChange('departmentName', '')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                         {selectedManagerId && filteredManagers.find(m => m.id === selectedManagerId) && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 Manager: {filteredManagers.find(m => m.id === selectedManagerId)?.name}
//                                 <button onClick={() => handleManagerChange('')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                         {localFilters.status && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 Status: {localFilters.status}
//                                 <button onClick={() => handleChange('status', '')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                         {localFilters.fromDate && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 From: {formatDateForDisplay(localFilters.fromDate)}
//                                 <button onClick={() => handleChange('fromDate', '')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                         {localFilters.toDate && (
//                             <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
//                                 To: {formatDateForDisplay(localFilters.toDate)}
//                                 <button onClick={() => handleChange('toDate', '')} className="ml-1 hover:text-indigo-900">×</button>
//                             </span>
//                         )}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// export default TeamAssignmentFilters;
import React, { useState, useEffect } from 'react';
import type { Department } from '../features/department/departmentTypes';

interface TeamAssignmentFiltersProps {
    filters: {
        teamName?: string;
        departmentName?: string;
        status?: string;
        fromDate?: string;
        toDate?: string;
    };
    onFilterChange: (filters: any) => void;
    onReset: () => void;
    departments: Department[];
    managers?: Array<{ id: number; name: string; staffNo: string }>;
    selectedDepartment?: string;
    selectedManagerId?: number | null;
    onDepartmentChange?: (departmentName: string | null) => void;
    onManagerChange?: (managerId: number | null) => void;
}

const TeamAssignmentFilters: React.FC<TeamAssignmentFiltersProps> = ({
    filters,
    onFilterChange,
    onReset,
    departments,
    managers = [],
    selectedDepartment: externalSelectedDepartment = '',
    selectedManagerId: externalSelectedManagerId = null,
    onDepartmentChange,
    onManagerChange,
}) => {
    const [localFilters, setLocalFilters] = useState(filters);
    const [selectedDepartment, setSelectedDepartment] = useState<string>(externalSelectedDepartment);
    const [selectedManagerId, setSelectedManagerId] = useState<number | null>(externalSelectedManagerId);

    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    useEffect(() => {
        setSelectedDepartment(externalSelectedDepartment);
    }, [externalSelectedDepartment]);

    useEffect(() => {
        setSelectedManagerId(externalSelectedManagerId);
    }, [externalSelectedManagerId]);

    const handleTeamNameChange = (value: string) => {
        const newFilters = { ...localFilters, teamName: value || undefined };
        setLocalFilters(newFilters);
        onFilterChange({ teamName: value || undefined });
    };

    const handleStatusChange = (value: string) => {
        const newFilters = { ...localFilters, status: value || undefined };
        setLocalFilters(newFilters);
        onFilterChange({ status: value || undefined });
    };

    const handleFromDateChange = (value: string) => {
        const newFilters = { ...localFilters, fromDate: value || undefined };
        setLocalFilters(newFilters);
        onFilterChange({ fromDate: value || undefined });
    };

    const handleToDateChange = (value: string) => {
        const newFilters = { ...localFilters, toDate: value || undefined };
        setLocalFilters(newFilters);
        onFilterChange({ toDate: value || undefined });
    };

    const handleDepartmentChange = (value: string) => {
        setSelectedDepartment(value);
        setSelectedManagerId(null);
        if (onDepartmentChange) {
            onDepartmentChange(value || null);
        }
        if (onManagerChange) {
            onManagerChange(null);
        }
        onFilterChange({ 
            departmentName: value || undefined,
            managerId: undefined
        });
    };

    const handleManagerChange = (value: string) => {
        const managerId = value ? parseInt(value) : null;
        setSelectedManagerId(managerId);
        if (onManagerChange) {
            onManagerChange(managerId);
        }
        onFilterChange({ managerId: managerId });
    };

    const handleReset = () => {
        setLocalFilters({
            teamName: '',
            departmentName: '',
            status: '',
            fromDate: '',
            toDate: '',
        });
        setSelectedDepartment('');
        setSelectedManagerId(null);
        if (onDepartmentChange) onDepartmentChange(null);
        if (onManagerChange) onManagerChange(null);
        onReset();
    };

    // Format date to "17 May 2026" format
    const formatDateForDisplay = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
    };

    const activeDepartments = departments.filter(dept => dept.isActive !== false);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-700">Filters</h3>
                <button
                    onClick={handleReset}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                >
                    Reset All
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Team Name Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        Team Name
                    </label>
                    <input
                        type="text"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Search by team name..."
                        value={localFilters.teamName || ''}
                        onChange={(e) => handleTeamNameChange(e.target.value)}
                    />
                </div>

                {/* Department Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        Department
                    </label>
                    <select
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={selectedDepartment}
                        onChange={(e) => handleDepartmentChange(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {activeDepartments.map((dept) => (
                            <option key={dept.id} value={dept.name}>
                                {dept.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Manager Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        Team Manager
                    </label>
                    <select
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={selectedManagerId || ''}
                        onChange={(e) => handleManagerChange(e.target.value)}
                    >
                        <option value="">All Managers</option>
                        {managers.map((manager) => (
                            <option key={manager.id} value={manager.id}>
                                {manager.name} ({manager.staffNo})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        Status
                    </label>
                    <select
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={localFilters.status || ''}
                        onChange={(e) => handleStatusChange(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>

                {/* From Date Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        From Date
                    </label>
                    <input
                        type="date"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={localFilters.fromDate || ''}
                        onChange={(e) => handleFromDateChange(e.target.value)}
                    />
                    {localFilters.fromDate && (
                        <p className="text-xs text-slate-500 mt-1">
                            📅 Selected: {formatDateForDisplay(localFilters.fromDate)}
                        </p>
                    )}
                </div>

                {/* To Date Filter */}
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                        To Date
                    </label>
                    <input
                        type="date"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={localFilters.toDate || ''}
                        onChange={(e) => handleToDateChange(e.target.value)}
                        min={localFilters.fromDate}
                    />
                    {localFilters.toDate && (
                        <p className="text-xs text-slate-500 mt-1">
                            📅 Selected: {formatDateForDisplay(localFilters.toDate)}
                        </p>
                    )}
                </div>
            </div>

            {/* Active Filters Display */}
            {(localFilters.teamName || selectedDepartment || selectedManagerId || localFilters.status || localFilters.fromDate || localFilters.toDate) && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex flex-wrap gap-2">
                        {localFilters.teamName && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Team: {localFilters.teamName}
                                <button onClick={() => handleTeamNameChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        {selectedDepartment && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Dept: {selectedDepartment}
                                <button onClick={() => handleDepartmentChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        {selectedManagerId && managers.find(m => m.id === selectedManagerId) && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Manager: {managers.find(m => m.id === selectedManagerId)?.name}
                                <button onClick={() => handleManagerChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        {localFilters.status && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                Status: {localFilters.status}
                                <button onClick={() => handleStatusChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        {localFilters.fromDate && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                From: {formatDateForDisplay(localFilters.fromDate)}
                                <button onClick={() => handleFromDateChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                        {localFilters.toDate && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs">
                                To: {formatDateForDisplay(localFilters.toDate)}
                                <button onClick={() => handleToDateChange('')} className="ml-1 hover:text-indigo-900">×</button>
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeamAssignmentFilters;
