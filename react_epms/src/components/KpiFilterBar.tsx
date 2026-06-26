// // components/kpi/KpiFilterBar.tsx
// import React, { useState, useEffect } from 'react';
// import type { Department, Position, EmployeeFilter } from '../types/kpiActualUpdateTypes';
// import { Building2, Users, Briefcase, Filter, X } from 'lucide-react';

// interface KpiFilterBarProps {
//   filterType: 'department' | 'position' | 'employee';
//   selectedDepartmentId: number | null;
//   selectedPositionId: number | null;
//   selectedEmployeeId: number | null;
//   onFilterTypeChange: (type: 'department' | 'position' | 'employee') => void;
//   onDepartmentChange: (id: number | null) => void;
//   onPositionChange: (id: number | null) => void;
//   onEmployeeChange: (id: number | null) => void;
//   onEmployeeDetailsChange?: (employee: EmployeeFilter | null) => void;
//   isLoading?: boolean;
// }

// const KpiFilterBar: React.FC<KpiFilterBarProps> = ({
//   filterType,
//   selectedDepartmentId,
//   selectedPositionId,
//   selectedEmployeeId,
//   onFilterTypeChange,
//   onDepartmentChange,
//   onPositionChange,
//   onEmployeeChange,
//   onEmployeeDetailsChange,
//   isLoading = false,
// }) => {
//   const [departments, setDepartments] = useState<Department[]>([]);
//   const [positions, setPositions] = useState<Position[]>([]);
//   const [employees, setEmployees] = useState<EmployeeFilter[]>([]);
//   const [loading, setLoading] = useState(false);

//   // Fetch departments (only those with assignments)
//   useEffect(() => {
//     const fetchDepartments = async () => {
//       if (filterType !== 'department') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=DEPARTMENT', {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           const data = await response.json();
//           const deptList = data.map((item: any) => ({
//             id: item.id,
//             name: item.name,
//             isActive: true
//           }));
//           setDepartments(deptList);
//         } else {
//           const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/departments', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           const fallbackData = await fallbackRes.json();
//           setDepartments(Array.isArray(fallbackData) ? fallbackData : []);
//         }
//       } catch (err) {
//         console.error('Failed to fetch departments:', err);
//         setDepartments([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchDepartments();
//   }, [filterType]);

//   // Fetch positions (only those with assignments)
//   useEffect(() => {
//     const fetchPositions = async () => {
//       if (filterType !== 'position') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=POSITION', {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           const data = await response.json();
//           const posList = data.map((item: any) => ({
//             id: item.id,
//             name: item.name,
//             isActive: true
//           }));
//           setPositions(posList);
//         } else {
//           const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/positions', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           const fallbackData = await fallbackRes.json();
//           setPositions(Array.isArray(fallbackData) ? fallbackData : []);
//         }
//       } catch (err) {
//         console.error('Failed to fetch positions:', err);
//         setPositions([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchPositions();
//   }, [filterType]);

//   // Fetch employees (only those with assignments)
//   useEffect(() => {
//     const fetchEmployees = async () => {
//       if (filterType !== 'employee') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=INDIVIDUAL', {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           const data = await response.json();
//           const empList = data.map((item: any) => ({
//             id: item.id,
//             staffName: item.name,
//             staffNo: '',
//             email: '',
//             positionName: '',
//             departmentName: '',
//             isActive: true
//           }));
//           setEmployees(empList);
//         } else {
//           const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           const fallbackData = await fallbackRes.json();
//           setEmployees(Array.isArray(fallbackData) ? fallbackData : []);
//         }
//       } catch (err) {
//         console.error('Failed to fetch employees:', err);
//         setEmployees([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchEmployees();
//   }, [filterType]);

//   const selectedEmployeeDetails = employees.find(e => e?.id === selectedEmployeeId);

//   useEffect(() => {
//     if (onEmployeeDetailsChange) {
//       onEmployeeDetailsChange(selectedEmployeeDetails || null);
//     }
//   }, [selectedEmployeeDetails, onEmployeeDetailsChange]);

//   const handleClear = () => {
//     onDepartmentChange(null);
//     onPositionChange(null);
//     onEmployeeChange(null);
//   };

//   const hasSelection = selectedDepartmentId || selectedPositionId || selectedEmployeeId;

//   // Clean name (remove prefix numbers)
//   const getCleanName = (name: string) => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };

//   return (
//     <div className="bg-white rounded-lg shadow p-4 mb-6">
//       {/* Radio Buttons */}
//       <div className="flex gap-6 mb-4 border-b border-gray-200 pb-3">
//         <label className="flex items-center gap-2 cursor-pointer">
//           <input
//             type="radio"
//             name="filterType"
//             checked={filterType === 'department'}
//             onChange={() => {
//               onFilterTypeChange('department');
//               handleClear();
//             }}
//             className="w-4 h-4 text-indigo-600"
//           />
//           <Building2 size={16} className="text-gray-500" />
//           <span className="text-sm font-medium">Department</span>
//         </label>
        
//         <label className="flex items-center gap-2 cursor-pointer">
//           <input
//             type="radio"
//             name="filterType"
//             checked={filterType === 'position'}
//             onChange={() => {
//               onFilterTypeChange('position');
//               handleClear();
//             }}
//             className="w-4 h-4 text-indigo-600"
//           />
//           <Briefcase size={16} className="text-gray-500" />
//           <span className="text-sm font-medium">Position</span>
//         </label>
        
//         <label className="flex items-center gap-2 cursor-pointer">
//           <input
//             type="radio"
//             name="filterType"
//             checked={filterType === 'employee'}
//             onChange={() => {
//               onFilterTypeChange('employee');
//               handleClear();
//             }}
//             className="w-4 h-4 text-indigo-600"
//           />
//           <Users size={16} className="text-gray-500" />
//           <span className="text-sm font-medium">Employee</span>
//         </label>
//       </div>

//       {/* Single Dropdown based on filterType */}
//       <div>
//         {filterType === 'department' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Department</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedDepartmentId || ''}
//               onChange={(e) => onDepartmentChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Department --</option>
//               {departments.map(dept => (
//                 <option key={dept.id} value={dept.id}>
//                   {getCleanName(dept.name)}
//                 </option>
//               ))}
//             </select>
//             {departments.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No departments with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'position' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Position</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedPositionId || ''}
//               onChange={(e) => onPositionChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Position --</option>
//               {positions.map(pos => (
//                 <option key={pos.id} value={pos.id}>
//                   {getCleanName(pos.name)} {pos.levelCode ? `(${pos.levelCode})` : ''}
//                 </option>
//               ))}
//             </select>
//             {positions.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No positions with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'employee' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Employee</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedEmployeeId || ''}
//               onChange={(e) => onEmployeeChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Employee --</option>
//               {employees.map(emp => (
//                 <option key={emp.id} value={emp.id}>
//                   {getCleanName(emp.staffName)}
//                 </option>
//               ))}
//             </select>
//             {employees.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No employees with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}
//       </div>

//       {hasSelection && (
//         <div className="mt-3 flex justify-end">
//           <button
//             onClick={handleClear}
//             className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
//           >
//             <X size={12} />
//             Clear selection
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default KpiFilterBar;


// // components/kpi/KpiFilterBar.tsx
// import React, { useState, useEffect } from 'react';
// import type { Department, Position, EmployeeFilter } from '../types/kpiActualUpdateTypes';
// import { Building2, Users, Briefcase, Filter,User, X } from 'lucide-react';

// interface KpiFilterBarProps {
//   filterType: 'department' | 'position' | 'employee';
//   selectedDepartmentId: number | null;
//   selectedPositionId: number | null;
//   selectedEmployeeId: number | null;
//   onFilterTypeChange: (type: 'department' | 'position' | 'employee') => void;
//   onDepartmentChange: (id: number | null) => void;
//   onPositionChange: (id: number | null) => void;
//   onEmployeeChange: (id: number | null) => void;
//   onEmployeeDetailsChange?: (employee: EmployeeFilter | null) => void;
//   isLoading?: boolean;
//   // ✅ NEW PROPS
//   availableFilterTypes?: Array<{ value: string; label: string; icon: React.ReactNode }>;
//   permissionLevel?: 'admin' | 'department' | 'team' | 'self';
//   userDepartmentId?: number;
//   userId?: number;
//   selectedCycleId?: number | null;
// }

// const KpiFilterBar: React.FC<KpiFilterBarProps> = ({
//   filterType,
//   selectedDepartmentId,
//   selectedPositionId,
//   selectedEmployeeId,
//   onFilterTypeChange,
//   onDepartmentChange,
//   onPositionChange,
//   onEmployeeChange,
//   onEmployeeDetailsChange,
//   isLoading = false,
//   // ✅ NEW PROPS with defaults
//   availableFilterTypes,
//   permissionLevel = 'self',
//   userDepartmentId,
//   userId,
//   selectedCycleId,
// }) => {
//   const [departments, setDepartments] = useState<Department[]>([]);
//   const [positions, setPositions] = useState<Position[]>([]);
//   const [employees, setEmployees] = useState<EmployeeFilter[]>([]);
//   const [loading, setLoading] = useState(false);

//   // Determine which filter types to show based on permission
//   const getFilterTypesToShow = () => {
//     if (availableFilterTypes) return availableFilterTypes;
    
//     // Fallback defaults
//     return [
//       { value: 'department', label: 'Department', icon: <Building2 size={16} /> },
//       { value: 'position', label: 'Position', icon: <Briefcase size={16} /> },
//       { value: 'employee', label: 'Employee', icon: <Users size={16} /> }
//     ];
//   };

//   const filterTypesToShow = getFilterTypesToShow();

//   // Fetch departments (only those with assignments)
//   useEffect(() => {
//     const fetchDepartments = async () => {
//       if (filterType !== 'department') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         // If user is department level, only show their department
//         if (permissionLevel === 'department' && userDepartmentId) {
//           const response = await fetch(`http://localhost:8080/api/v1/kpi-actual/filters/departments`, {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           if (response.ok) {
//             const data = await response.json();
//             // Filter to only user's department
//             const filteredData = data.filter((d: any) => d.id === userDepartmentId);
//             setDepartments(filteredData);
//             // Auto-select user's department
//             if (filteredData.length > 0 && !selectedDepartmentId) {
//               onDepartmentChange(userDepartmentId);
//             }
//           }
//         } else {
//           const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=DEPARTMENT', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const deptList = data.map((item: any) => ({
//               id: item.id,
//               name: item.name,
//               isActive: true
//             }));
//             setDepartments(deptList);
//           } else {
//             const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/departments', {
//               headers: { 'Authorization': `Bearer ${token}` }
//             });
//             const fallbackData = await fallbackRes.json();
//             setDepartments(Array.isArray(fallbackData) ? fallbackData : []);
//           }
//         }
//       } catch (err) {
//         console.error('Failed to fetch departments:', err);
//         setDepartments([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchDepartments();
//   }, [filterType, permissionLevel, userDepartmentId]);

//   // Fetch positions (only those with assignments)
//   useEffect(() => {
//     const fetchPositions = async () => {
//       if (filterType !== 'position') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=POSITION', {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           const data = await response.json();
//           const posList = data.map((item: any) => ({
//             id: item.id,
//             name: item.name,
//             isActive: true
//           }));
//           setPositions(posList);
//         } else {
//           const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/positions', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           const fallbackData = await fallbackRes.json();
//           setPositions(Array.isArray(fallbackData) ? fallbackData : []);
//         }
//       } catch (err) {
//         console.error('Failed to fetch positions:', err);
//         setPositions([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchPositions();
//   }, [filterType]);

//   // Fetch employees based on permission level
//   useEffect(() => {
//     const fetchEmployees = async () => {
//       if (filterType !== 'employee') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         // For team managers, fetch only their team members
//         if (permissionLevel === 'team') {
//           const response = await fetch('http://localhost:8080/api/v1/kpi-actual/team-members/assignment', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const empList = data.map((item: any) => ({
//               id: item.id,
//               staffName: item.staffName,
//               staffNo: item.staffNo || '',
//               email: item.email || '',
//               positionName: item.positionName || '',
//               departmentName: item.departmentName || '',
//               isActive: true
//             }));
//             setEmployees(empList);
//           }
//         }
//         // For self view, fetch only current user
//         else if (permissionLevel === 'self' && userId) {
//           const response = await fetch(`http://localhost:8080/api/v1/kpi-actual/filters/employees/all`, {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const filteredData = data.filter((emp: any) => emp.id === userId);
//             setEmployees(filteredData);
//             if (filteredData.length > 0 && !selectedEmployeeId) {
//               onEmployeeChange(userId);
//             }
//           }
//         }
//         // For admin/department, fetch all employees with assignments
//         else {
//           const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=INDIVIDUAL', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const empList = data.map((item: any) => ({
//               id: item.id,
//               staffName: item.name,
//               staffNo: '',
//               email: '',
//               positionName: '',
//               departmentName: '',
//               isActive: true
//             }));
//             setEmployees(empList);
//           } else {
//             const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees', {
//               headers: { 'Authorization': `Bearer ${token}` }
//             });
//             const fallbackData = await fallbackRes.json();
//             setEmployees(Array.isArray(fallbackData) ? fallbackData : []);
//           }
//         }
//       } catch (err) {
//         console.error('Failed to fetch employees:', err);
//         setEmployees([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchEmployees();
//   }, [filterType, permissionLevel, userId, selectedEmployeeId]);

//   const selectedEmployeeDetails = employees.find(e => e?.id === selectedEmployeeId);

//   useEffect(() => {
//     if (onEmployeeDetailsChange) {
//       onEmployeeDetailsChange(selectedEmployeeDetails || null);
//     }
//   }, [selectedEmployeeDetails, onEmployeeDetailsChange]);

//   const handleClear = () => {
//     onDepartmentChange(null);
//     onPositionChange(null);
//     onEmployeeChange(null);
//   };

//   const hasSelection = selectedDepartmentId || selectedPositionId || selectedEmployeeId;

//   // Clean name (remove prefix numbers)
//   const getCleanName = (name: string) => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };

//   // Don't show filter bar for self view (just show a message)
//   if (permissionLevel === 'self') {
//     return (
//       <div className="bg-white rounded-lg shadow p-4 mb-6">
//         <div className="text-center text-gray-500">
//           <User size={24} className="mx-auto mb-2 text-gray-400" />
//           <p className="text-sm">Viewing your personal KPIs</p>
//           <p className="text-xs text-gray-400 mt-1">Select a cycle above to see your KPI data</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-lg shadow p-4 mb-6">
//       {/* Radio Buttons - Only show filter types based on permission */}
//       <div className="flex gap-6 mb-4 border-b border-gray-200 pb-3 flex-wrap">
//         {filterTypesToShow.map((filter) => (
//           <label key={filter.value} className="flex items-center gap-2 cursor-pointer">
//             <input
//               type="radio"
//               name="filterType"
//               checked={filterType === filter.value}
//               onChange={() => {
//                 onFilterTypeChange(filter.value as 'department' | 'position' | 'employee');
//                 handleClear();
//               }}
//               className="w-4 h-4 text-indigo-600"
//             />
//             {filter.icon}
//             <span className="text-sm font-medium">{filter.label}</span>
//           </label>
//         ))}
//       </div>

//       {/* Single Dropdown based on filterType */}
//       <div>
//         {filterType === 'department' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Department</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedDepartmentId || ''}
//               onChange={(e) => onDepartmentChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Department --</option>
//               {departments.map(dept => (
//                 <option key={dept.id} value={dept.id}>
//                   {getCleanName(dept.name)}
//                 </option>
//               ))}
//             </select>
//             {departments.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No departments with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'position' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Position</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedPositionId || ''}
//               onChange={(e) => onPositionChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Position --</option>
//               {positions.map(pos => (
//                 <option key={pos.id} value={pos.id}>
//                   {getCleanName(pos.name)} {pos.levelCode ? `(${pos.levelCode})` : ''}
//                 </option>
//               ))}
//             </select>
//             {positions.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No positions with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'employee' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">
//               {permissionLevel === 'team' ? 'Select Team Member' : 'Select Employee'}
//             </label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedEmployeeId || ''}
//               onChange={(e) => onEmployeeChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">
//                 -- Select {permissionLevel === 'team' ? 'Team Member' : 'Employee'} --
//               </option>
//               {employees.map(emp => (
//                 <option key={emp.id} value={emp.id}>
//                   {getCleanName(emp.staffName)}
//                   {emp.positionName && ` (${getCleanName(emp.positionName)})`}
//                 </option>
//               ))}
//             </select>
//             {employees.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 {permissionLevel === 'team' 
//                   ? 'No team members found. Make sure you have team members assigned.'
//                   : 'No employees with active KPI assignments found.'}
//               </p>
//             )}
//           </div>
//         )}
//       </div>

//       {hasSelection && (
//         <div className="mt-3 flex justify-end">
//           <button
//             onClick={handleClear}
//             className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
//           >
//             <X size={12} />
//             Clear selection
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default KpiFilterBar;


// // components/kpi/KpiFilterBar.tsx
// import React, { useState, useEffect } from 'react';
// import type { Department, Position, EmployeeFilter } from '../types/kpiActualUpdateTypes';
// import { Building2, Users, Briefcase, User, X } from 'lucide-react';

// interface KpiFilterBarProps {
//   filterType: 'department' | 'position' | 'employee';
//   selectedDepartmentId: number | null;
//   selectedPositionId: number | null;
//   selectedEmployeeId: number | null;
//   onFilterTypeChange: (type: 'department' | 'position' | 'employee') => void;
//   onDepartmentChange: (id: number | null) => void;
//   onPositionChange: (id: number | null) => void;
//   onEmployeeChange: (id: number | null) => void;
//   onEmployeeDetailsChange?: (employee: EmployeeFilter | null) => void;
//   isLoading?: boolean;
//   availableFilterTypes?: Array<{ value: string; label: string; icon: React.ReactNode }>;
//   permissionLevel?: 'admin' | 'department' | 'team' | 'self';
//   userDepartmentId?: number;
//   userId?: number;
//   selectedCycleId?: number | null;
// }

// const KpiFilterBar: React.FC<KpiFilterBarProps> = ({
//   filterType,
//   selectedDepartmentId,
//   selectedPositionId,
//   selectedEmployeeId,
//   onFilterTypeChange,
//   onDepartmentChange,
//   onPositionChange,
//   onEmployeeChange,
//   onEmployeeDetailsChange,
//   isLoading = false,
//   availableFilterTypes,
//   permissionLevel = 'self',
//   userDepartmentId,
//   userId,
//   selectedCycleId,
// }) => {
//   const [departments, setDepartments] = useState<Department[]>([]);
//   const [positions, setPositions] = useState<Position[]>([]);
//   const [employees, setEmployees] = useState<EmployeeFilter[]>([]);
//   const [loading, setLoading] = useState(false);

//   const getFilterTypesToShow = () => {
//     if (availableFilterTypes) return availableFilterTypes;
//     return [
//       { value: 'department', label: 'Department', icon: <Building2 size={16} /> },
//       { value: 'position', label: 'Position', icon: <Briefcase size={16} /> },
//       { value: 'employee', label: 'Employee', icon: <Users size={16} /> }
//     ];
//   };

//   const filterTypesToShow = getFilterTypesToShow();

//   // Fetch departments
//   useEffect(() => {
//     const fetchDepartments = async () => {
//       if (filterType !== 'department') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         if (permissionLevel === 'department' && userDepartmentId) {
//           const response = await fetch(`http://localhost:8080/api/v1/kpi-actual/filters/departments`, {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           if (response.ok) {
//             const data = await response.json();
//             const filteredData = data.filter((d: any) => d.id === userDepartmentId);
//             setDepartments(filteredData);
//             if (filteredData.length > 0 && !selectedDepartmentId) {
//               onDepartmentChange(userDepartmentId);
//             }
//           }
//         } else {
//           const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=DEPARTMENT', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const deptList = data.map((item: any) => ({
//               id: item.id,
//               name: item.name,
//               isActive: true
//             }));
//             setDepartments(deptList);
//           } else {
//             const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/departments', {
//               headers: { 'Authorization': `Bearer ${token}` }
//             });
//             const fallbackData = await fallbackRes.json();
//             setDepartments(Array.isArray(fallbackData) ? fallbackData : []);
//           }
//         }
//       } catch (err) {
//         console.error('Failed to fetch departments:', err);
//         setDepartments([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchDepartments();
//   }, [filterType, permissionLevel, userDepartmentId, selectedDepartmentId, onDepartmentChange]);

//   // Fetch positions
//   useEffect(() => {
//     const fetchPositions = async () => {
//       if (filterType !== 'position') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=POSITION', {
//           headers: { 'Authorization': `Bearer ${token}` }
//         });
        
//         if (response.ok) {
//           const data = await response.json();
//           const posList = data.map((item: any) => ({
//             id: item.id,
//             name: item.name,
//             isActive: true
//           }));
//           setPositions(posList);
//         } else {
//           const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/positions', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
//           const fallbackData = await fallbackRes.json();
//           setPositions(Array.isArray(fallbackData) ? fallbackData : []);
//         }
//       } catch (err) {
//         console.error('Failed to fetch positions:', err);
//         setPositions([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchPositions();
//   }, [filterType]);

//   // Fetch employees based on permission level - FIXED
//   useEffect(() => {
//     const fetchEmployees = async () => {
//       if (filterType !== 'employee') return;
      
//       setLoading(true);
//       try {
//         const token = sessionStorage.getItem('accessToken');
        
//         // For team managers, fetch only their team members
//         if (permissionLevel === 'team') {
//           const response = await fetch('http://localhost:8080/api/v1/kpi-actual/team-members/assignment', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             // ✅ FIX: Map ALL fields including positionName and departmentName
//             const empList = data.map((item: any) => ({
//               id: item.id,
//               staffNo: item.staffNo || '',
//               staffName: item.staffName,
//               email: item.email || '',
//               gender: item.gender || null,
//               positionId: item.positionId || null,
//               positionName: item.positionName || null,
//               levelCode: item.levelCode || null,
//               departmentId: item.departmentId || null,
//               departmentName: item.departmentName || null,
//               isActive: item.isActive !== undefined ? item.isActive : true,
//               staffType: item.staffType || null
//             }));
//             setEmployees(empList);
            
//             // Auto-select first employee if none selected
//             if (empList.length > 0 && !selectedEmployeeId) {
//               onEmployeeChange(empList[0].id);
//             }
//           }
//         }
//         // For self view, fetch only current user
//         else if (permissionLevel === 'self' && userId) {
//           const response = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees/all', {
//             headers: { 'Authorization': `Bearer ${token}` }
//           });
          
//           if (response.ok) {
//             const data = await response.json();
//             const filteredData = data.filter((emp: any) => emp.id === userId);
//             const empList = filteredData.map((item: any) => ({
//               id: item.id,
//               staffNo: item.staffNo || '',
//               staffName: item.staffName,
//               email: item.email || '',
//               gender: item.gender || null,
//               positionId: item.positionId || null,
//               positionName: item.positionName || null,
//               levelCode: item.levelCode || null,
//               departmentId: item.departmentId || null,
//               departmentName: item.departmentName || null,
//               isActive: item.isActive !== undefined ? item.isActive : true,
//               staffType: item.staffType || null
//             }));
//             setEmployees(empList);
//             if (empList.length > 0 && !selectedEmployeeId) {
//               onEmployeeChange(userId);
//             }
//           }
//         }
//         // For admin/department, fetch all employees with assignments
//         // For admin/department - fetch all employees with full details
// else {
//   const response = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees/all', {
//     headers: { 'Authorization': `Bearer ${token}` }
//   });
  
//   if (response.ok) {
//     const data = await response.json();
//     const empList = data.map((item: any) => ({
//       id: item.id,
//       staffNo: item.staffNo || '',
//       staffName: item.staffName,
//       email: item.email || '',
//       gender: item.gender || null,
//       positionId: item.positionId || null,
//       positionName: item.positionName || null,
//       levelCode: item.levelCode || null,
//       departmentId: item.departmentId || null,
//       departmentName: item.departmentName || null,
//       isActive: item.isActive !== undefined ? item.isActive : true,
//       staffType: item.staffType || null
//     }));
//     setEmployees(empList);
//   }
// }
//       } catch (err) {
//         console.error('Failed to fetch employees:', err);
//         setEmployees([]);
//       } finally {
//         setLoading(false);
//       }
//     };
    
//     fetchEmployees();
//   }, [filterType, permissionLevel, userId, selectedEmployeeId, onEmployeeChange]);

//   const selectedEmployeeDetails = employees.find(e => e?.id === selectedEmployeeId);

//   useEffect(() => {
//     if (onEmployeeDetailsChange) {
//       onEmployeeDetailsChange(selectedEmployeeDetails || null);
//     }
//   }, [selectedEmployeeDetails, onEmployeeDetailsChange, selectedEmployeeId]);

//   const handleClear = () => {
//     onDepartmentChange(null);
//     onPositionChange(null);
//     onEmployeeChange(null);
//   };

//   const hasSelection = selectedDepartmentId || selectedPositionId || selectedEmployeeId;

//   const getCleanName = (name: string) => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };

//   // Don't show filter bar for self view
//   if (permissionLevel === 'self') {
//     return (
//       <div className="bg-white rounded-lg shadow p-4 mb-6">
//         <div className="text-center text-gray-500">
//           <User size={24} className="mx-auto mb-2 text-gray-400" />
//           <p className="text-sm">Viewing your personal KPIs</p>
//           <p className="text-xs text-gray-400 mt-1">Select a cycle above to see your KPI data</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-lg shadow p-4 mb-6">
//       {/* Radio Buttons */}
//       <div className="flex gap-6 mb-4 border-b border-gray-200 pb-3 flex-wrap">
//         {filterTypesToShow.map((filter) => (
//           <label key={filter.value} className="flex items-center gap-2 cursor-pointer">
//             <input
//               type="radio"
//               name="filterType"
//               checked={filterType === filter.value}
//               onChange={() => {
//                 onFilterTypeChange(filter.value as 'department' | 'position' | 'employee');
//                 handleClear();
//               }}
//               className="w-4 h-4 text-indigo-600"
//             />
//             {filter.icon}
//             <span className="text-sm font-medium">{filter.label}</span>
//           </label>
//         ))}
//       </div>

//       {/* Single Dropdown based on filterType */}
//       <div>
//         {filterType === 'department' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Department</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedDepartmentId || ''}
//               onChange={(e) => onDepartmentChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Department --</option>
//               {departments.map(dept => (
//                 <option key={dept.id} value={dept.id}>
//                   {getCleanName(dept.name)}
//                 </option>
//               ))}
//             </select>
//             {departments.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No departments with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'position' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">Select Position</label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedPositionId || ''}
//               onChange={(e) => onPositionChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">-- Select Position --</option>
//               {positions.map(pos => (
//                 <option key={pos.id} value={pos.id}>
//                   {getCleanName(pos.name)} {pos.levelCode ? `(${pos.levelCode})` : ''}
//                 </option>
//               ))}
//             </select>
//             {positions.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 No positions with active KPI assignments found.
//               </p>
//             )}
//           </div>
//         )}

//         {filterType === 'employee' && (
//           <div>
//             <label className="block text-sm font-medium mb-1">
//               {permissionLevel === 'team' ? 'Select Team Member' : 'Select Employee'}
//             </label>
//             <select
//               className="w-full border rounded-lg px-3 py-2"
//               value={selectedEmployeeId || ''}
//               onChange={(e) => onEmployeeChange(e.target.value ? Number(e.target.value) : null)}
//               disabled={loading || isLoading}
//             >
//               <option value="">
//                 -- Select {permissionLevel === 'team' ? 'Team Member' : 'Employee'} --
//               </option>
//               {employees.map(emp => (
//                 <option key={emp.id} value={emp.id}>
//                   {getCleanName(emp.staffName)}
//                   {emp.positionName && ` (${getCleanName(emp.positionName)})`}
//                 </option>
//               ))}
//             </select>
//             {employees.length === 0 && !loading && (
//               <p className="text-xs text-amber-600 mt-1">
//                 {permissionLevel === 'team' 
//                   ? 'No team members found. Make sure you have team members assigned.'
//                   : 'No employees with active KPI assignments found.'}
//               </p>
//             )}
//           </div>
//         )}
//       </div>

//       {hasSelection && (
//         <div className="mt-3 flex justify-end">
//           <button
//             onClick={handleClear}
//             className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
//           >
//             <X size={12} />
//             Clear selection
//           </button>
//         </div>
//       )}
//     </div>
//   );
// };

// export default KpiFilterBar;

// components/kpi/KpiFilterBar.tsx
import React, { useState, useEffect } from 'react';
import type { Department, Position, EmployeeFilter } from '../types/kpiActualUpdateTypes';
import { Building2, Users, Briefcase, User, X, Filter, Calendar } from 'lucide-react';

interface KpiFilterBarProps {
  // Existing props
  filterType: 'department' | 'position' | 'employee';
  selectedDepartmentId: number | null;
  selectedPositionId: number | null;
  selectedEmployeeId: number | null;
  onFilterTypeChange: (type: 'department' | 'position' | 'employee') => void;
  onDepartmentChange: (id: number | null) => void;
  onPositionChange: (id: number | null) => void;
  onEmployeeChange: (id: number | null) => void;
  onEmployeeDetailsChange?: (employee: EmployeeFilter | null) => void;
  isLoading?: boolean;
  
  // Permission props
  availableFilterTypes?: Array<{ value: string; label: string; icon: React.ReactNode }>;
  permissionLevel?: 'admin' | 'department' | 'team' | 'self';
  userDepartmentId?: number;
  userId?: number;
  selectedCycleId?: number | null;
  
  // ✅ NEW PROPS for Assignment List filters (only used in Assignment List page)
  showAssignmentFilters?: boolean;
  assignments?: any[];
  onAssignmentFilterChange?: (filteredAssignments: any[]) => void;
  isTeamManager?: boolean;
  isAdmin?: boolean;
}

const KpiFilterBar: React.FC<KpiFilterBarProps> = ({
  // Existing props
  filterType,
  selectedDepartmentId,
  selectedPositionId,
  selectedEmployeeId,
  onFilterTypeChange,
  onDepartmentChange,
  onPositionChange,
  onEmployeeChange,
  onEmployeeDetailsChange,
  isLoading = false,
  availableFilterTypes,
  permissionLevel = 'self',
  userDepartmentId,
  userId,
  selectedCycleId,
  
  // ✅ NEW PROPS (with defaults to not affect existing pages)
  showAssignmentFilters = false,
  assignments = [],
  onAssignmentFilterChange,
  isTeamManager = false,
  isAdmin = false,
}) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [employees, setEmployees] = useState<EmployeeFilter[]>([]);
  const [loading, setLoading] = useState(false);
  
  // ✅ Assignment List filter states (only used when showAssignmentFilters is true)
  const [showFilters, setShowFilters] = useState(false);
  const [assignmentStatusFilter, setAssignmentStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [assignmentTypeFilter, setAssignmentTypeFilter] = useState<'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL'>('ALL');
  const [assignmentDateFrom, setAssignmentDateFrom] = useState<string>('');
  const [assignmentDateTo, setAssignmentDateTo] = useState<string>('');
  const [assignmentSearchTerm, setAssignmentSearchTerm] = useState<string>('');
  const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<number | null>(null);
  const [teamMembers, setTeamMembers] = useState<{ id: number; name: string }[]>([]);

  // Fetch team members for Assignment List
  useEffect(() => {
    if (!showAssignmentFilters || !isTeamManager) return;
    
    const fetchTeamMembers = async () => {
      try {
        const token = sessionStorage.getItem('accessToken');
        const response = await fetch(`/api/v1/kpi-actual/team-members/assignment`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const members = data.map((m: any) => ({ 
            id: Number(m.id), 
            name: m.staffName?.replace(/^\d+-\s*/, '') 
          }));
          setTeamMembers(members);
        }
      } catch (error) {
        console.error('Failed to fetch team members:', error);
      }
    };
    
    fetchTeamMembers();
  }, [showAssignmentFilters, isTeamManager]);

  // ✅ Apply assignment filters
  useEffect(() => {
    if (!showAssignmentFilters || !onAssignmentFilterChange) return;
    
    let filtered = [...assignments];
    
    // Search filter
    if (assignmentSearchTerm) {
      const term = assignmentSearchTerm.toLowerCase();
      filtered = filtered.filter(asm => 
        asm.templateName?.toLowerCase().includes(term) ||
        asm.employeeName?.toLowerCase().includes(term) ||
        asm.positionName?.toLowerCase().includes(term) ||
        asm.departmentName?.toLowerCase().includes(term)
      );
    }
    
    // Team Member Filter
    if (isTeamManager && selectedTeamMemberId) {
      filtered = filtered.filter(asm => 
        asm.assignmentType === 'INDIVIDUAL' && 
        asm.employeeId === selectedTeamMemberId
      );
    } else if (isTeamManager && !isAdmin) {
      filtered = filtered.filter(asm => asm.assignmentType === 'INDIVIDUAL');
    }
    
    // Status Filter
    if (assignmentStatusFilter !== 'ALL') {
      filtered = filtered.filter(asm => 
        assignmentStatusFilter === 'ACTIVE' ? asm.isActive === true : asm.isActive === false
      );
    }
    
    // Type Filter (Admin only)
    if (isAdmin && assignmentTypeFilter !== 'ALL') {
      filtered = filtered.filter(asm => asm.assignmentType === assignmentTypeFilter);
    }
    
    // Date Range Filter
    if (assignmentDateFrom) {
      filtered = filtered.filter(asm => {
        if (!asm.createdAt) return false;
        return new Date(asm.createdAt) >= new Date(assignmentDateFrom);
      });
    }
    if (assignmentDateTo) {
      filtered = filtered.filter(asm => {
        if (!asm.createdAt) return false;
        const endDate = new Date(assignmentDateTo);
        endDate.setHours(23, 59, 59);
        return new Date(asm.createdAt) <= endDate;
      });
    }
    
    onAssignmentFilterChange(filtered);
  }, [showAssignmentFilters, assignments, assignmentSearchTerm, isTeamManager, selectedTeamMemberId, isAdmin, assignmentStatusFilter, assignmentTypeFilter, assignmentDateFrom, assignmentDateTo, onAssignmentFilterChange]);

  const clearAssignmentFilters = () => {
    setAssignmentStatusFilter('ALL');
    setAssignmentTypeFilter('ALL');
    setAssignmentDateFrom('');
    setAssignmentDateTo('');
    setAssignmentSearchTerm('');
    setSelectedTeamMemberId(null);
  };

  const hasActiveAssignmentFilters = assignmentStatusFilter !== 'ALL' || assignmentTypeFilter !== 'ALL' || assignmentDateFrom || assignmentDateTo || assignmentSearchTerm || selectedTeamMemberId;

  const getFilterTypesToShow = () => {
    if (availableFilterTypes) return availableFilterTypes;
    return [
      { value: 'department', label: 'Department', icon: <Building2 size={16} /> },
      { value: 'position', label: 'Position', icon: <Briefcase size={16} /> },
      { value: 'employee', label: 'Employee', icon: <Users size={16} /> }
    ];
  };

  const filterTypesToShow = getFilterTypesToShow();

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      if (filterType !== 'department') return;
      
      setLoading(true);
      try {
        const token = sessionStorage.getItem('accessToken');
        
        if (permissionLevel === 'department' && userDepartmentId) {
          const response = await fetch(`http://localhost:8080/api/v1/kpi-actual/filters/departments`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            const filteredData = data.filter((d: any) => d.id === userDepartmentId);
            setDepartments(filteredData);
            if (filteredData.length > 0 && !selectedDepartmentId) {
              onDepartmentChange(userDepartmentId);
            }
          }
        } else {
          const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=DEPARTMENT', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            const deptList = data.map((item: any) => ({
              id: item.id,
              name: item.name,
              isActive: true
            }));
            setDepartments(deptList);
          } else {
            const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/departments', {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const fallbackData = await fallbackRes.json();
            setDepartments(Array.isArray(fallbackData) ? fallbackData : []);
          }
        }
      } catch (err) {
        console.error('Failed to fetch departments:', err);
        setDepartments([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDepartments();
  }, [filterType, permissionLevel, userDepartmentId]);

  // Fetch positions
  useEffect(() => {
    const fetchPositions = async () => {
      if (filterType !== 'position') return;
      
      setLoading(true);
      try {
        const token = sessionStorage.getItem('accessToken');
        
        const response = await fetch('http://localhost:8080/api/v1/kpis/assignments/specific-items?type=POSITION', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          const posList = data.map((item: any) => ({
            id: item.id,
            name: item.name,
            isActive: true
          }));
          setPositions(posList);
        } else {
          const fallbackRes = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/positions', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const fallbackData = await fallbackRes.json();
          setPositions(Array.isArray(fallbackData) ? fallbackData : []);
        }
      } catch (err) {
        console.error('Failed to fetch positions:', err);
        setPositions([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPositions();
  }, [filterType]);

  // Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      if (filterType !== 'employee') return;
      
      setLoading(true);
      try {
        const token = sessionStorage.getItem('accessToken');
        
        if (permissionLevel === 'team') {
          const response = await fetch('http://localhost:8080/api/v1/kpi-actual/team-members/assignment', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            const empList = data.map((item: any) => ({
              id: item.id,
              staffNo: item.staffNo || '',
              staffName: item.staffName,
              email: item.email || '',
              gender: item.gender || null,
              positionId: item.positionId || null,
              positionName: item.positionName || null,
              levelCode: item.levelCode || null,
              departmentId: item.departmentId || null,
              departmentName: item.departmentName || null,
              isActive: item.isActive !== undefined ? item.isActive : true,
              staffType: item.staffType || null
            }));
            setEmployees(empList);
            
            if (empList.length > 0 && !selectedEmployeeId) {
              onEmployeeChange(empList[0].id);
            }
          }
        } else if (permissionLevel === 'self' && userId) {
          const response = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees/all', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            const filteredData = data.filter((emp: any) => emp.id === userId);
            const empList = filteredData.map((item: any) => ({
              id: item.id,
              staffNo: item.staffNo || '',
              staffName: item.staffName,
              email: item.email || '',
              gender: item.gender || null,
              positionId: item.positionId || null,
              positionName: item.positionName || null,
              levelCode: item.levelCode || null,
              departmentId: item.departmentId || null,
              departmentName: item.departmentName || null,
              isActive: item.isActive !== undefined ? item.isActive : true,
              staffType: item.staffType || null
            }));
            setEmployees(empList);
            if (empList.length > 0 && !selectedEmployeeId) {
              onEmployeeChange(userId);
            }
          }
        } else {
          const response = await fetch('http://localhost:8080/api/v1/kpi-actual/filters/employees/all', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            const empList = data.map((item: any) => ({
              id: item.id,
              staffNo: item.staffNo || '',
              staffName: item.staffName,
              email: item.email || '',
              gender: item.gender || null,
              positionId: item.positionId || null,
              positionName: item.positionName || null,
              levelCode: item.levelCode || null,
              departmentId: item.departmentId || null,
              departmentName: item.departmentName || null,
              isActive: item.isActive !== undefined ? item.isActive : true,
              staffType: item.staffType || null
            }));
            setEmployees(empList);
          }
        }
      } catch (err) {
        console.error('Failed to fetch employees:', err);
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchEmployees();
  }, [filterType, permissionLevel, userId]);

  const selectedEmployeeDetails = employees.find(e => e?.id === selectedEmployeeId);

  useEffect(() => {
    if (onEmployeeDetailsChange) {
      onEmployeeDetailsChange(selectedEmployeeDetails || null);
    }
  }, [selectedEmployeeDetails, onEmployeeDetailsChange]);

  const handleClear = () => {
    onDepartmentChange(null);
    onPositionChange(null);
    onEmployeeChange(null);
  };

  const hasSelection = selectedDepartmentId || selectedPositionId || selectedEmployeeId;

  const getCleanName = (name: string) => {
    if (!name) return '';
    return name.replace(/^\d+-\s*/, '');
  };

  // Don't show filter bar for self view
  if (permissionLevel === 'self') {
    return (
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="text-center text-gray-500">
          <User size={24} className="mx-auto mb-2 text-gray-400" />
          <p className="text-sm">Viewing your personal KPIs</p>
          <p className="text-xs text-gray-400 mt-1">Select a cycle above to see your KPI data</p>
        </div>
      </div>
    );
  }

  // ✅ If showing Assignment List filters, render the Assignment Filter UI
  if (showAssignmentFilters) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 mb-4">
        {/* Main Filter Row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search by template or assigned to..."
              value={assignmentSearchTerm}
              onChange={(e) => setAssignmentSearchTerm(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Team Member Dropdown - Only for Team Manager */}
          {isTeamManager && !isAdmin && (
            <div className="w-48">
              <select
                value={selectedTeamMemberId || ''}
                onChange={(e) => setSelectedTeamMemberId(e.target.value ? Number(e.target.value) : null)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Team Members</option>
                {teamMembers.map(member => (
                  <option key={member.id} value={member.id}>{getCleanName(member.name)}</option>
                ))}
              </select>
            </div>
          )}

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              showFilters || hasActiveAssignmentFilters 
                ? 'bg-indigo-100 text-indigo-700' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Filter size={14} />
            Filters
            {hasActiveAssignmentFilters && (
              <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
            )}
          </button>

          {/* Clear All Button */}
          {hasActiveAssignmentFilters && (
            <button
              onClick={clearAssignmentFilters}
              className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X size={14} />
              Clear All
            </button>
          )}
        </div>

        {/* Extended Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                <select
                  value={assignmentStatusFilter}
                  onChange={(e) => setAssignmentStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              {/* Type Filter - Only for admin */}
              {isAdmin && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Assignment Type</label>
                  <select
                    value={assignmentTypeFilter}
                    onChange={(e) => setAssignmentTypeFilter(e.target.value as 'ALL' | 'POSITION' | 'DEPARTMENT' | 'INDIVIDUAL')}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="ALL">All Types</option>
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="POSITION">Position</option>
                    <option value="DEPARTMENT">Department</option>
                  </select>
                </div>
              )}

              {/* Date From Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Assigned From</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={assignmentDateFrom}
                    onChange={(e) => setAssignmentDateFrom(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Date To Filter */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={assignmentDateTo}
                    onChange={(e) => setAssignmentDateTo(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ✅ Original KPI Actual Update UI (unchanged)
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      {/* Radio Buttons */}
      <div className="flex gap-6 mb-4 border-b border-gray-200 pb-3 flex-wrap">
        {filterTypesToShow.map((filter) => (
          <label key={filter.value} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="filterType"
              checked={filterType === filter.value}
              onChange={() => {
                onFilterTypeChange(filter.value as 'department' | 'position' | 'employee');
                handleClear();
              }}
              className="w-4 h-4 text-indigo-600"
            />
            {filter.icon}
            <span className="text-sm font-medium">{filter.label}</span>
          </label>
        ))}
      </div>

      {/* Single Dropdown based on filterType */}
      <div>
        {filterType === 'department' && (
          <div>
            <label className="block text-sm font-medium mb-1">Select Department</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={selectedDepartmentId || ''}
              onChange={(e) => onDepartmentChange(e.target.value ? Number(e.target.value) : null)}
              disabled={loading || isLoading}
            >
              <option value="">-- Select Department --</option>
              {departments.map(dept => (
                <option key={dept.id} value={dept.id}>
                  {getCleanName(dept.name)}
                </option>
              ))}
            </select>
            {departments.length === 0 && !loading && (
              <p className="text-xs text-amber-600 mt-1">No departments with active KPI assignments found.</p>
            )}
          </div>
        )}

        {filterType === 'position' && (
          <div>
            <label className="block text-sm font-medium mb-1">Select Position</label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={selectedPositionId || ''}
              onChange={(e) => onPositionChange(e.target.value ? Number(e.target.value) : null)}
              disabled={loading || isLoading}
            >
              <option value="">-- Select Position --</option>
              {positions.map(pos => (
                <option key={pos.id} value={pos.id}>
                  {getCleanName(pos.name)} {pos.levelCode ? `(${pos.levelCode})` : ''}
                </option>
              ))}
            </select>
            {positions.length === 0 && !loading && (
              <p className="text-xs text-amber-600 mt-1">No positions with active KPI assignments found.</p>
            )}
          </div>
        )}

        {filterType === 'employee' && (
          <div>
            <label className="block text-sm font-medium mb-1">
              {permissionLevel === 'team' ? 'Select Team Member' : 'Select Employee'}
            </label>
            <select
              className="w-full border rounded-lg px-3 py-2"
              value={selectedEmployeeId || ''}
              onChange={(e) => onEmployeeChange(e.target.value ? Number(e.target.value) : null)}
              disabled={loading || isLoading}
            >
              <option value="">-- Select {permissionLevel === 'team' ? 'Team Member' : 'Employee'} --</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {getCleanName(emp.staffName)}
                  {emp.positionName && ` (${getCleanName(emp.positionName)})`}
                </option>
              ))}
            </select>
            {employees.length === 0 && !loading && (
              <p className="text-xs text-amber-600 mt-1">
                {permissionLevel === 'team' 
                  ? 'No team members found. Make sure you have team members assigned.'
                  : 'No employees with active KPI assignments found.'}
              </p>
            )}
          </div>
        )}
      </div>

      {hasSelection && (
        <div className="mt-3 flex justify-end">
          <button onClick={handleClear} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
            <X size={12} /> Clear selection
          </button>
        </div>
      )}
    </div>
  );
};

export default KpiFilterBar;