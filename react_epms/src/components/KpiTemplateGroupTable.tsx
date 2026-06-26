

// import React, { useEffect, useMemo, useState } from 'react';
// import type { EmployeeKpiTemplateGroup, EmployeeKpi } from '../types/kpiActualUpdateTypes';
// import { CalendarDays, ChevronDown, ChevronUp, Save, RotateCcw, AlertCircle, CheckCircle, Clock, Lock, Unlock, AlertTriangle, Search } from 'lucide-react';
// import { useGetKpiLockStatusQuery } from '../services/kpiApi';

// interface EmployeeKpiData {
//   employeeId: number;
//   employeeName: string;
//   positionName: string;
//   kpis: EmployeeKpi[];
//   employeeDepartment?: string;
//   measurementNumber?: number;
//   isLocked?: boolean;
//   totalScore?: number;
//   ratingLabel?: string;
//   employeeEmail?: string;
// }

// interface PositionTemplateGroupDTO {
//   templateId: number;
//   templateName: string;
//   templateVersion: number;
//   effectiveStartDate: string | null;
//   effectiveEndDate: string | null;
//   isEditable: boolean;
//   employees: EmployeeKpiData[];
//   templateStatus?: string;
//   isLatestVersion?: boolean;
//   totalKpiCount?: number;
//   totalWeight?: number;
// }

// interface KpiTemplateGroupTableProps {
//   templateGroup: EmployeeKpiTemplateGroup | PositionTemplateGroupDTO;
//   onSave: (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => Promise<void> | void;
//   onReset: (templateId: number) => void;
//   onLock?: (resultId: number, templateName: string) => Promise<void>;
//   onUnlock?: (resultId: number, templateName: string) => Promise<void>;
//   isSaving: boolean;
//   isLocking?: boolean;
//   isEditable?: boolean;
//   filterType?: 'department' | 'position' | 'employee';
//   employees?: EmployeeKpiData[];
//   isCycleCompleted?: boolean;
//   userRole?: string;
//   isAdmin?: boolean;
//   isTeamManager?: boolean;
  
//   canUpdateAllKpiActual?: boolean;
//   onRefresh?: () => void;
// }

// const ITEMS_PER_PAGE = 5;

// const KpiTemplateGroupTable: React.FC<KpiTemplateGroupTableProps> = ({
//   templateGroup,
//   onSave,
//   onReset,
//   onLock,
//   onUnlock,
//   isSaving,
//   isLocking = false,
//   isEditable = true,
//   filterType = 'employee',
//   employees = [],
//   isCycleCompleted = false,
//   userRole = '',
//   isAdmin = false,
//   isTeamManager = false,
//   canUpdateAllKpiActual = false,
//   onRefresh,
// }) => {
//   const [isExpanded, setIsExpanded] = useState(true);
//   const [isUnlocking, setIsUnlocking] = useState(false);
//   const [manualLockedState, setManualLockedState] = useState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
  
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);

//   const resultId = (templateGroup as EmployeeKpiTemplateGroup).resultId;
  
//   const { data: lockStatus, refetch: refetchLockStatus } = useGetKpiLockStatusQuery(
//     resultId,
//     { skip: !resultId || filterType === 'position', pollingInterval: 2000 }
//   );

//   const isActuallyLocked = filterType === 'position' ? false : (lockStatus?.isLocked ?? manualLockedState ?? false);

//   // ✅ Permission checks for editing
//   const canEditEmployee = (isAdmin || canUpdateAllKpiActual) && !isActuallyLocked && filterType !== 'position';
//   const canEditDepartment = filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && !isCycleCompleted && !isActuallyLocked;
//   const canEdit = filterType === 'department' ? canEditDepartment : canEditEmployee;
  
//   // ✅ Permission checks for Lock/Unlock - For BOTH employee AND department
//   const hasLockPermission = isAdmin || canUpdateAllKpiActual;
  
//   // ✅ Can lock: Has permission, not locked, and has actual values
//   const canLock = hasLockPermission && !isActuallyLocked && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues;
  
//   // ✅ Can unlock: Has permission and is locked
//   const canUnlock = hasLockPermission && isActuallyLocked;

//   useEffect(() => {
//     if (lockStatus?.isLocked !== undefined) {
//       setManualLockedState(lockStatus.isLocked);
//     } else {
//       setManualLockedState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
//     }
//   }, [templateGroup, lockStatus?.isLocked]);

//   const effectiveKpis = useMemo(() => {
//     if (filterType === 'department') {
//       if ((templateGroup as EmployeeKpiTemplateGroup).kpis && (templateGroup as EmployeeKpiTemplateGroup).kpis!.length > 0) {
//         return (templateGroup as EmployeeKpiTemplateGroup).kpis!.map(kpi => ({
//           ...kpi,
//           customDetailId: (kpi as any).customDetailId || kpi.detailId
//         }));
//       }
//       return [];
//     }
//     if (filterType === 'position') {
//       const posGroup = templateGroup as PositionTemplateGroupDTO;
//       if (posGroup.employees && posGroup.employees.length > 0 && posGroup.employees[0].kpis) {
//         return posGroup.employees[0].kpis;
//       }
//       if (employees.length > 0 && employees[0].kpis) {
//         return employees[0].kpis;
//       }
//       return [];
//     }
//     return (templateGroup as EmployeeKpiTemplateGroup).kpis || [];
//   }, [templateGroup, employees, filterType]);

//   const initialValues = useMemo(() => {
//     const map = new Map<number, number>();
//     if (effectiveKpis && Array.isArray(effectiveKpis)) {
//       effectiveKpis.forEach(kpi => {
//         if (kpi && kpi.detailId) {
//           map.set(kpi.detailId, kpi.actualValue || 0);
//         }
//       });
//     }
//     return map;
//   }, [effectiveKpis]);

//   const [values, setValues] = useState<Map<number, number>>(initialValues);
//   const [originalValues, setOriginalValues] = useState<Map<number, number>>(initialValues);

//   useEffect(() => {
//     setValues(new Map(initialValues));
//     setOriginalValues(new Map(initialValues));
//   }, [initialValues]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   const hasChanges = () => {
//     for (const [id, value] of values) {
//       if (originalValues.get(id) !== value) {
//         return true;
//       }
//     }
//     return false;
//   };

//   const handleActualChange = (detailId: number, value: number) => {
//     if (!canEdit) return;
//     let validValue = value;
//     if (validValue > 100) validValue = 100;
//     if (validValue < 0) validValue = 0;
//     setValues(prev => new Map(prev).set(detailId, validValue));
//   };

//   const handleSave = async () => {
//     if (!canEdit) return;
    
//     const details = Array.from(values.entries())
//       .filter(([id, value]) => {
//         const original = originalValues.get(id);
//         return original !== value;
//       })
//       .map(([detailId, actualValue]) => ({
//         templateDetailId: detailId,
//         actualValue: actualValue,
//       }));
    
//     if (details.length > 0) {
//       await onSave((templateGroup as EmployeeKpiTemplateGroup).templateId, details);
//       setOriginalValues(new Map(values));
//     }
//   };
  
//   const handleReset = () => {
//     if (!canEdit) return;
//     setValues(new Map(originalValues));
//     onReset((templateGroup as EmployeeKpiTemplateGroup).templateId);
//   };

//   const handleLock = async () => {
//     if (!canLock || !onLock || !resultId) return;
//     await onLock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//     await refetchLockStatus();
//     if (onRefresh) onRefresh();
//   };

//   const handleUnlock = async () => {
//     if (!canUnlock || !onUnlock || !resultId) return;
    
//     setIsUnlocking(true);
//     try {
//       await onUnlock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//       setManualLockedState(false);
//       await refetchLockStatus();
//       setTimeout(async () => {
//         await refetchLockStatus();
//         if (onRefresh) onRefresh();
//       }, 500);
//     } catch (error) {
//       console.error('Unlock failed:', error);
//     } finally {
//       setIsUnlocking(false);
//     }
//   };

//   const getScoreColor = (score: number) => {
//     if (score >= 86) return 'text-purple-600';
//     if (score >= 71) return 'text-green-600';
//     if (score >= 60) return 'text-yellow-600';
//     if (score >= 40) return 'text-orange-600';
//     return 'text-red-600';
//   };

//   const isTotalWeightValid = (templateGroup as EmployeeKpiTemplateGroup).totalWeight === 100;
//   const totalWeightDisplay = (templateGroup as EmployeeKpiTemplateGroup).totalWeight || 
//     effectiveKpis.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);

//   const isEditableMode = canEdit && isTotalWeightValid && (filterType as unknown as string) !== 'position';

//   // ==================== POSITION VIEW ====================
//   if (filterType === 'position') {
//     const positionGroup = templateGroup as PositionTemplateGroupDTO;
//     const positionEmployees = positionGroup.employees || employees;
    
//     if (positionEmployees.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//             <div className="flex items-center gap-2 text-yellow-700">
//               <AlertCircle size={16} />
//               <span>No employees found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const kpiList = positionEmployees[0]?.kpis || [];
    
//     if (kpiList.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-red-50 border-b border-red-200">
//             <div className="flex items-center gap-2 text-red-700">
//               <AlertCircle size={16} />
//               <span>No KPI structure found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const filteredEmployees = positionEmployees.filter(emp =>
//       emp.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       emp.positionName?.toLowerCase().includes(searchTerm.toLowerCase())
//     );
    
//     const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
//     const paginatedEmployees = filteredEmployees.slice(
//       (currentPage - 1) * ITEMS_PER_PAGE,
//       currentPage * ITEMS_PER_PAGE
//     );

//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div
//           className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition"
//           onClick={() => setIsExpanded(!isExpanded)}
//         >
//           <div className="flex items-center gap-3">
//             {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//             <span className="font-semibold text-gray-800">
//               {positionGroup.templateName} (v{positionGroup.templateVersion})
//             </span>
//             <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
//               {positionEmployees.length} employees
//             </span>
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//           </div>
//         </div>

//         {isExpanded && (
//           <div className="p-4">
//             <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
//               <AlertCircle size={16} />
//               Read-only view. Shows each employee's KPI details.
//             </div>
            
//             <div className="mb-4">
//               <div className="relative max-w-md">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search by employee name or position..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
//                 />
//               </div>
//             </div>
            
//             <div className="space-y-6">
//               {paginatedEmployees.map((emp) => {
//                 const empTotalScore = emp.totalScore || emp.kpis.reduce((sum, kpi) => {
//                   const score = kpi.targetValue > 0 ? Math.min(100, (kpi.actualValue / kpi.targetValue) * 100) : 0;
//                   return sum + (score * kpi.weightPercent) / 100;
//                 }, 0);
                
//                 return (
//                   <div key={emp.employeeId} className="border border-gray-200 rounded-lg overflow-hidden">
//                     <div className="px-4 py-2 bg-gray-100 border-b border-gray-200">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <span className="font-semibold text-gray-800">{emp.employeeName}</span>
//                           <span className="ml-2 text-sm text-gray-500">{emp.positionName}</span>
//                           {emp.employeeDepartment && (
//                             <span className="ml-2 text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">
//                               {emp.employeeDepartment}
//                             </span>
//                           )}
//                           {emp.isLocked && (
//                             <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
//                               Locked
//                             </span>
//                           )}
//                         </div>
//                         <div className="text-right">
//                           <span className="text-sm text-gray-500">Total Score: </span>
//                           <span className="font-bold text-indigo-600">{empTotalScore.toFixed(2)}%</span>
//                         </div>
//                       </div>
//                     </div>
                    
//                     <div className="overflow-x-auto">
//                       <table className="w-full border-collapse">
//                         <thead className="bg-gray-50">
//                           <tr>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">KPI</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Category</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Unit</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {kpiList.map((kpi) => {
//                             const empKpi = emp.kpis.find(k => k.detailId === kpi.detailId);
//                             const actual = empKpi?.actualValue || 0;
//                             const scorePercent = kpi.targetValue > 0
//                               ? Math.min(100, (actual / kpi.targetValue) * 100)
//                               : 0;
//                             const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                             const isTargetInvalid = kpi.targetValue <= 0;
                            
//                             return (
//                               <tr key={kpi.detailId} className="hover:bg-gray-50">
//                                 <td className="px-4 py-2 text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                                 <td className={`px-4 py-2 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500' : 'text-gray-600'}`}>
//                                   {kpi.targetValue}
//                                   {isTargetInvalid && <span className="ml-1 text-xs">(Invalid)</span>}
//                                 </td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                                 <td className="px-4 py-2 text-center border border-gray-300">
//                                   <span className="text-gray-700">{actual}</span>
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                                 <td className={`px-4 py-2 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                                   {scorePercent.toFixed(1)}%
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                               </tr>
//                             );
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
            
//             {totalPages > 1 && (
//               <div className="flex justify-center items-center gap-3 mt-6">
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
//                   disabled={currentPage === 1} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Previous
//                 </button>
//                 <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
//                   disabled={currentPage === totalPages} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Next
//                 </button>
//               </div>
//             )}
            
//             {filteredEmployees.length === 0 && (
//               <div className="text-center py-8 text-gray-500">No employees match your search.</div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   }

//   // ==================== DEPARTMENT VIEW & EMPLOYEE VIEW ====================
  
//   if (!effectiveKpis || effectiveKpis.length === 0) {
//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//           <div className="flex items-center gap-2 text-yellow-700">
//             <AlertCircle size={16} />
//             <span>No KPI data available for template: {(templateGroup as EmployeeKpiTemplateGroup).templateName}</span>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const totalScore = effectiveKpis.reduce((sum, kpi) => {
//     const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//     const score = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//     return sum + (score * kpi.weightPercent) / 100;
//   }, 0);

//   const hasInvalidTarget = effectiveKpis.some(kpi => kpi.targetValue <= 0);
//   const isDepartmentView = filterType === 'department';

//   return (
//     <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//       {/* Header */}
//       <div
//         className={`px-4 py-3 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${
//           !isTotalWeightValid ? 'bg-red-50' : 'bg-gray-50'
//         }`}
//         onClick={() => setIsExpanded(!isExpanded)}
//       >
//         <div className="flex items-center gap-3">
//           {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//           <span className="font-semibold text-gray-800">
//             {(templateGroup as EmployeeKpiTemplateGroup).templateName} (v{(templateGroup as EmployeeKpiTemplateGroup).templateVersion})
//           </span>
//           <div className="flex items-center gap-1">
//             {isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <Lock size={12} /> Locked
//               </span>
//             )}
//             {(templateGroup as EmployeeKpiTemplateGroup).hasActualValues && !isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Has Values</span>
//             )}
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//             {isDepartmentView && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">Department KPI</span>
//             )}
//           </div>
//         </div>
//         <div className="flex items-center gap-4">
//           <span className="text-sm text-gray-500">
//             Score: <span className="font-bold text-indigo-600">{totalScore.toFixed(2)}%</span>
//           </span>
//         </div>
//       </div>

//       {isExpanded && (
//         <>
//           {/* LOCK BUTTON BANNER - Show for both employee AND department when user has permission */}
//           {canLock && onLock && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues && (
//             <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-sm text-blue-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result has values and is ready to be locked.</span>
//               </div>
//               <button
//                 onClick={handleLock}
//                 disabled={isLocking}
//                 className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
//               >
//                 <Lock size={12} /> {isLocking ? 'Locking...' : 'Lock Result'}
//               </button>
//             </div>
//           )}

//           {/* UNLOCK BANNER - Show for both employee AND department when user has permission */}
//           {isActuallyLocked && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result is locked.{lockStatus?.lockReason && ` Reason: ${lockStatus.lockReason}`}</span>
//               </div>
//               {canUnlock && onUnlock && (
//                 <button
//                   onClick={handleUnlock}
//                   disabled={isUnlocking}
//                   className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
//                 >
//                   <Unlock size={12} /> {isUnlocking ? 'Unlocking...' : 'Unlock'}
//                 </button>
//               )}
//             </div>
//           )}

//           {!isTotalWeightValid && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center gap-2">
//               <AlertTriangle size={14} />
//               <span>Total weight is {totalWeightDisplay}% (must be 100%). Scores may be inaccurate.</span>
//             </div>
//           )}

//           {hasInvalidTarget && (
//             <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 text-sm text-yellow-700 flex items-center gap-2">
//               <AlertCircle size={14} />
//               <span>Some KPIs have target value 0 or less. Score calculation may be affected.</span>
//             </div>
//           )}

//           {isCycleCompleted && !isActuallyLocked && (
//             <div className="px-4 py-2 bg-green-50 border-b border-green-200 text-sm text-green-700 flex items-center gap-2">
//               <CheckCircle size={14} />
//               <span>This cycle is completed but this template has been unlocked. You can edit values.</span>
//             </div>
//           )}

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">KPI</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Category</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Unit</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {effectiveKpis.map((kpi) => {
//                   const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//                   const scorePercent = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//                   const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                   const isTargetInvalid = kpi.targetValue <= 0;
                 
//                   return (
//                     <tr key={kpi.detailId} className={`hover:bg-gray-50 ${isTargetInvalid ? 'bg-yellow-50' : ''}`}>
//                       <td className="px-4 py-3 font-medium text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                       <td className={`px-4 py-3 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500 font-medium' : 'text-gray-600'}`}>
//                         {kpi.targetValue}
//                         {isTargetInvalid && <span className="ml-1 text-xs text-red-500">(Invalid)</span>}
//                       </td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                       <td className="px-4 py-3 text-center border border-gray-300">
//                         <input
//                           type="number"
//                           step="0.01"
//                           min="0"
//                           max="100"
//                           value={actual === 0 ? '' : actual}
//                           disabled={!isEditableMode}
//                           onChange={(e) => {
//                             let value = e.target.value;
//                             value = value.replace(/[^\d.]/g, '');
//                             const decimalCount = (value.match(/\./g) || []).length;
//                             if (decimalCount > 1) return;
                            
//                             let parsedValue = value === '' ? null : parseFloat(value);
                            
//                             if (parsedValue !== null && !isNaN(parsedValue)) {
//                               if (parsedValue > 100) parsedValue = 100;
//                               if (parsedValue < 0) parsedValue = 0;
//                             } else if (value === '') {
//                               parsedValue = null;
//                             }
                            
//                             handleActualChange(kpi.detailId, parsedValue || 0);
//                           }}
//                           onKeyDown={(e) => {
//                             const invalidKeys = ['e', 'E', '+', '-', ' ', 'Enter'];
//                             if (invalidKeys.includes(e.key)) {
//                               e.preventDefault();
//                             }
//                             const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', '.', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
//                             if (!allowedKeys.includes(e.key) && !/^\d$/.test(e.key)) {
//                               e.preventDefault();
//                             }
//                           }}
//                           className={`w-24 px-2 py-1 text-right border rounded focus:ring-indigo-500 ${
//                             !isEditableMode 
//                               ? 'bg-gray-100 text-gray-500 border-gray-200' 
//                               : 'border-gray-300'
//                           }`}
//                           placeholder="0"
//                         />
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                       <td className={`px-4 py-3 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                         {scorePercent.toFixed(1)}%
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//               <tfoot className="bg-gray-50">
//                 <tr>
//                   <td colSpan={7} className="px-4 py-3 text-right font-medium border border-gray-300">Total Score:</td>
//                   <td className="px-4 py-3 text-right font-bold text-indigo-600 border border-gray-300">{totalScore.toFixed(2)}%</td>
//                 </tr>
//               </tfoot>
//             </table>
//           </div>

//           {/* Action Buttons - Employee View */}
//           {filterType === 'employee' && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               {isActuallyLocked ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <Lock size={14} /> Locked - Cannot edit
//                 </div>
//               ) : !isTotalWeightValid ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <AlertTriangle size={14} /> Cannot save - Total weight must be 100%
//                 </div>
//               ) : !canEdit ? (
//                 <div className="flex items-center gap-2 text-gray-600 text-sm">
//                   <AlertCircle size={14} /> No edit permission
//                 </div>
//               ) : (
//                 <>
//                   <button
//                     onClick={handleReset}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//                   >
//                     <RotateCcw size={14} /> Reset
//                   </button>
//                   <button
//                     onClick={handleSave}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//                   >
//                     <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
//                   </button>
//                 </>
//               )}
//             </div>
//           )}

//           {/* Action Buttons - Department View */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && !isCycleCompleted && !isActuallyLocked && isTotalWeightValid && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               <button
//                 onClick={handleReset}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//               >
//                 <RotateCcw size={14} /> Reset
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//               >
//                 <Save size={14} /> {isSaving ? 'Saving Department KPI...' : 'Save Department KPI'}
//               </button>
//             </div>
//           )}

//           {/* Department View Read-only Note */}
//           {filterType === 'department' && !(isAdmin || canUpdateAllKpiActual) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-500 bg-gray-50 flex items-center gap-2">
//               <AlertCircle size={12} />
//               Department KPI view is read-only. Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can edit department KPIs.
//             </div>
//           )}

//           {/* Department View Save Disabled Messages */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && (
//             <>
//               {isCycleCompleted && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-amber-600 bg-amber-50 flex items-center gap-2">
//                   <AlertCircle size={12} />
//                   Cannot edit - This cycle is completed. Unlock the template to edit.
//                 </div>
//               )}
//               {isActuallyLocked && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <Lock size={12} />
//                   Cannot edit - This template is locked. Unlock to edit.
//                 </div>
//               )}
//               {!isTotalWeightValid && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <AlertTriangle size={12} />
//                   Cannot save - Total weight must be 100% (currently {totalWeightDisplay}%)
//                 </div>
//               )}
//             </>
//           )}

//           {(templateGroup.effectiveStartDate || templateGroup.effectiveEndDate) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 bg-gray-50">
//               <CalendarDays size={12} className="inline mr-1" />
//               Effective: {templateGroup.effectiveStartDate || 'N/A'} to {templateGroup.effectiveEndDate || 'N/A'}
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// // export default KpiTemplateGroupTable;
// import React, { useEffect, useMemo, useState } from 'react';
// import type { EmployeeKpiTemplateGroup, EmployeeKpi } from '../types/kpiActualUpdateTypes';
// import { CalendarDays, ChevronDown, ChevronUp, Save, RotateCcw, AlertCircle, CheckCircle, Lock, Unlock, AlertTriangle, Search } from 'lucide-react';
// import { useGetKpiLockStatusQuery } from '../services/kpiApi';

// interface EmployeeKpiData {
//   employeeId: number;
//   employeeName: string;
//   positionName: string;
//   kpis: EmployeeKpi[];
//   employeeDepartment?: string;
//   measurementNumber?: number;
//   isLocked?: boolean;
//   totalScore?: number;
//   ratingLabel?: string;
//   employeeEmail?: string;
// }

// interface PositionTemplateGroupDTO {
//   templateId: number;
//   templateName: string;
//   templateVersion: number;
//   effectiveStartDate: string | null;
//   effectiveEndDate: string | null;
//   isEditable: boolean;
//   employees: EmployeeKpiData[];
//   templateStatus?: string;
//   isLatestVersion?: boolean;
//   totalKpiCount?: number;
//   totalWeight?: number;
// }

// interface KpiTemplateGroupTableProps {
//   templateGroup: EmployeeKpiTemplateGroup | PositionTemplateGroupDTO;
//   onSave: (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => Promise<void> | void;
//   onReset: (templateId: number) => void;
//   onLock?: (resultId: number, templateName: string) => Promise<void>;
//   onUnlock?: (resultId: number, templateName: string) => Promise<void>;
//   isSaving: boolean;
//   isLocking?: boolean;
//   isEditable?: boolean;
//   filterType?: 'department' | 'position' | 'employee';
//   employees?: EmployeeKpiData[];
//   isCycleCompleted?: boolean;
//   isAdmin?: boolean;
//   canUpdateAllKpiActual?: boolean;
//   onRefresh?: () => void;
// }

// const ITEMS_PER_PAGE = 5;

// const KpiTemplateGroupTable: React.FC<KpiTemplateGroupTableProps> = ({
//   templateGroup,
//   onSave,
//   onReset,
//   onLock,
//   onUnlock,
//   isSaving,
//   isLocking = false,
//   isEditable = true,
//   filterType = 'employee',
//   employees = [],
//   isCycleCompleted = false,
//   isAdmin = false,
//   canUpdateAllKpiActual = false,
//   onRefresh,
// }) => {
//   const [isExpanded, setIsExpanded] = useState(true);
//   const [isUnlocking, setIsUnlocking] = useState(false);
//   const [manualLockedState, setManualLockedState] = useState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
  
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);

//   const resultId = (templateGroup as EmployeeKpiTemplateGroup).resultId;
  
//   const { data: lockStatus, refetch: refetchLockStatus } = useGetKpiLockStatusQuery(
//     resultId,
//     { skip: !resultId || filterType === 'position', pollingInterval: 2000 }
//   );

//   const isActuallyLocked = filterType === 'position' ? false : (lockStatus?.isLocked ?? manualLockedState ?? false);
  
//   // ==================== PERMISSION CHECKS ====================
//   const canEdit = isEditable && !isActuallyLocked && filterType !== 'position';
  
//   // Check if onLock exists before using it
//   const canLock = !!onLock && !isActuallyLocked && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues;
  
//   const canUnlock = !!onUnlock && isActuallyLocked;

//   useEffect(() => {
//     if (lockStatus?.isLocked !== undefined) {
//       setManualLockedState(lockStatus.isLocked);
//     } else {
//       setManualLockedState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
//     }
//   }, [templateGroup, lockStatus?.isLocked]);

//   const effectiveKpis = useMemo(() => {
//     if (filterType === 'department') {
//       if ((templateGroup as EmployeeKpiTemplateGroup).kpis && (templateGroup as EmployeeKpiTemplateGroup).kpis!.length > 0) {
//         return (templateGroup as EmployeeKpiTemplateGroup).kpis!.map(kpi => ({
//           ...kpi,
//           customDetailId: (kpi as any).customDetailId || kpi.detailId
//         }));
//       }
//       return [];
//     }
//     if (filterType === 'position') {
//       const posGroup = templateGroup as PositionTemplateGroupDTO;
//       if (posGroup.employees && posGroup.employees.length > 0 && posGroup.employees[0].kpis) {
//         return posGroup.employees[0].kpis;
//       }
//       if (employees.length > 0 && employees[0].kpis) {
//         return employees[0].kpis;
//       }
//       return [];
//     }
//     return (templateGroup as EmployeeKpiTemplateGroup).kpis || [];
//   }, [templateGroup, employees, filterType]);

//   const initialValues = useMemo(() => {
//     const map = new Map<number, number>();
//     if (effectiveKpis && Array.isArray(effectiveKpis)) {
//       effectiveKpis.forEach(kpi => {
//         if (kpi && kpi.detailId) {
//           map.set(kpi.detailId, kpi.actualValue || 0);
//         }
//       });
//     }
//     return map;
//   }, [effectiveKpis]);

//   const [values, setValues] = useState<Map<number, number>>(initialValues);
//   const [originalValues, setOriginalValues] = useState<Map<number, number>>(initialValues);

//   useEffect(() => {
//     setValues(new Map(initialValues));
//     setOriginalValues(new Map(initialValues));
//   }, [initialValues]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   const hasChanges = () => {
//     for (const [id, value] of values) {
//       if (originalValues.get(id) !== value) {
//         return true;
//       }
//     }
//     return false;
//   };

//   const handleActualChange = (detailId: number, value: number) => {
//     if (!canEdit) return;
//     let validValue = value;
//     if (validValue > 100) validValue = 100;
//     if (validValue < 0) validValue = 0;
//     setValues(prev => new Map(prev).set(detailId, validValue));
//   };

//   const handleSave = async () => {
//     if (!canEdit) return;
    
//     const details = Array.from(values.entries())
//       .filter(([id, value]) => {
//         const original = originalValues.get(id);
//         return original !== value;
//       })
//       .map(([detailId, actualValue]) => ({
//         templateDetailId: detailId,
//         actualValue: actualValue,
//       }));
    
//     if (details.length > 0) {
//       await onSave((templateGroup as EmployeeKpiTemplateGroup).templateId, details);
//       setOriginalValues(new Map(values));
//     }
//   };
  
//   const handleReset = () => {
//     if (!canEdit) return;
//     setValues(new Map(originalValues));
//     onReset((templateGroup as EmployeeKpiTemplateGroup).templateId);
//   };

//   const handleLock = async () => {
//     if (!canLock || !onLock || !resultId) return;
//     await onLock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//     await refetchLockStatus();
//     if (onRefresh) onRefresh();
//   };

//   const handleUnlock = async () => {
//     if (!canUnlock || !onUnlock || !resultId) return;
    
//     setIsUnlocking(true);
//     try {
//       await onUnlock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//       setManualLockedState(false);
//       await refetchLockStatus();
//       setTimeout(async () => {
//         await refetchLockStatus();
//         if (onRefresh) onRefresh();
//       }, 500);
//     } catch (error) {
//       console.error('Unlock failed:', error);
//     } finally {
//       setIsUnlocking(false);
//     }
//   };

//   const getScoreColor = (score: number) => {
//     if (score >= 86) return 'text-purple-600';
//     if (score >= 71) return 'text-green-600';
//     if (score >= 60) return 'text-yellow-600';
//     if (score >= 40) return 'text-orange-600';
//     return 'text-red-600';
//   };

//   const isTotalWeightValid = (templateGroup as EmployeeKpiTemplateGroup).totalWeight === 100;
//   const totalWeightDisplay = (templateGroup as EmployeeKpiTemplateGroup).totalWeight || 
//     effectiveKpis.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);

//   const isEditableMode = Boolean(canEdit) && Boolean(isTotalWeightValid) && filterType !== 'position';
  
//   // ==================== POSITION VIEW ====================
//   if (filterType === 'position') {
//     const positionGroup = templateGroup as PositionTemplateGroupDTO;
//     const positionEmployees = positionGroup.employees || employees;
    
//     if (positionEmployees.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//             <div className="flex items-center gap-2 text-yellow-700">
//               <AlertCircle size={16} />
//               <span>No employees found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const kpiList = positionEmployees[0]?.kpis || [];
    
//     if (kpiList.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-red-50 border-b border-red-200">
//             <div className="flex items-center gap-2 text-red-700">
//               <AlertCircle size={16} />
//               <span>No KPI structure found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const filteredEmployees = positionEmployees.filter(emp =>
//       emp.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       emp.positionName?.toLowerCase().includes(searchTerm.toLowerCase())
//     );
    
//     const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
//     const paginatedEmployees = filteredEmployees.slice(
//       (currentPage - 1) * ITEMS_PER_PAGE,
//       currentPage * ITEMS_PER_PAGE
//     );

//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div
//           className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition"
//           onClick={() => setIsExpanded(!isExpanded)}
//         >
//           <div className="flex items-center gap-3">
//             {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//             <span className="font-semibold text-gray-800">
//               {positionGroup.templateName} (v{positionGroup.templateVersion})
//             </span>
//             <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
//               {positionEmployees.length} employees
//             </span>
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//           </div>
//         </div>

//         {isExpanded && (
//           <div className="p-4">
//             <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
//               <AlertCircle size={16} />
//               Read-only view. Shows each employee's KPI details.
//             </div>
            
//             <div className="mb-4">
//               <div className="relative max-w-md">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search by employee name or position..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
//                 />
//               </div>
//             </div>
            
//             <div className="space-y-6">
//               {paginatedEmployees.map((emp) => {
//                 const empTotalScore = emp.totalScore || emp.kpis.reduce((sum, kpi) => {
//                   const score = kpi.targetValue > 0 ? Math.min(100, (kpi.actualValue / kpi.targetValue) * 100) : 0;
//                   return sum + (score * kpi.weightPercent) / 100;
//                 }, 0);
                
//                 return (
//                   <div key={emp.employeeId} className="border border-gray-200 rounded-lg overflow-hidden">
//                     <div className="px-4 py-2 bg-gray-100 border-b border-gray-200">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <span className="font-semibold text-gray-800">{emp.employeeName}</span>
//                           <span className="ml-2 text-sm text-gray-500">{emp.positionName}</span>
//                           {emp.employeeDepartment && (
//                             <span className="ml-2 text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">
//                               {emp.employeeDepartment}
//                             </span>
//                           )}
//                           {emp.isLocked && (
//                             <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
//                               Locked
//                             </span>
//                           )}
//                         </div>
//                         <div className="text-right">
//                           <span className="text-sm text-gray-500">Total Score: </span>
//                           <span className="font-bold text-indigo-600">{empTotalScore.toFixed(2)}%</span>
//                         </div>
//                       </div>
//                     </div>
                    
//                     <div className="overflow-x-auto">
//                       <table className="w-full border-collapse">
//                         <thead className="bg-gray-50">
//                           <tr>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">KPI</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Category</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Unit</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {kpiList.map((kpi) => {
//                             const empKpi = emp.kpis.find(k => k.detailId === kpi.detailId);
//                             const actual = empKpi?.actualValue || 0;
//                             const scorePercent = kpi.targetValue > 0
//                               ? Math.min(100, (actual / kpi.targetValue) * 100)
//                               : 0;
//                             const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                             const isTargetInvalid = kpi.targetValue <= 0;
                            
//                             return (
//                               <tr key={kpi.detailId} className="hover:bg-gray-50">
//                                 <td className="px-4 py-2 text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                                 <td className={`px-4 py-2 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500' : 'text-gray-600'}`}>
//                                   {kpi.targetValue}
//                                   {isTargetInvalid && <span className="ml-1 text-xs">(Invalid)</span>}
//                                 </td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                                 <td className="px-4 py-2 text-center border border-gray-300">
//                                   <span className="text-gray-700">{actual}</span>
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                                 <td className={`px-4 py-2 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                                   {scorePercent.toFixed(1)}%
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                               </tr>
//                             );
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
            
//             {totalPages > 1 && (
//               <div className="flex justify-center items-center gap-3 mt-6">
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
//                   disabled={currentPage === 1} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Previous
//                 </button>
//                 <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
//                   disabled={currentPage === totalPages} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Next
//                 </button>
//               </div>
//             )}
            
//             {filteredEmployees.length === 0 && (
//               <div className="text-center py-8 text-gray-500">No employees match your search.</div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   }

//   // ==================== DEPARTMENT VIEW & EMPLOYEE VIEW ====================
  
//   if (!effectiveKpis || effectiveKpis.length === 0) {
//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//           <div className="flex items-center gap-2 text-yellow-700">
//             <AlertCircle size={16} />
//             <span>No KPI data available for template: {(templateGroup as EmployeeKpiTemplateGroup).templateName}</span>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const totalScore = effectiveKpis.reduce((sum, kpi) => {
//     const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//     const score = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//     return sum + (score * kpi.weightPercent) / 100;
//   }, 0);

//   const hasInvalidTarget = effectiveKpis.some(kpi => kpi.targetValue <= 0);
//   const isDepartmentView = filterType === 'department';

//   return (
//     <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//       {/* Header */}
//       <div
//         className={`px-4 py-3 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${
//           !isTotalWeightValid ? 'bg-red-50' : 'bg-gray-50'
//         }`}
//         onClick={() => setIsExpanded(!isExpanded)}
//       >
//         <div className="flex items-center gap-3">
//           {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//           <span className="font-semibold text-gray-800">
//             {(templateGroup as EmployeeKpiTemplateGroup).templateName} (v{(templateGroup as EmployeeKpiTemplateGroup).templateVersion})
//           </span>
//           <div className="flex items-center gap-1">
//             {isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <Lock size={12} /> Locked
//               </span>
//             )}
//             {(templateGroup as EmployeeKpiTemplateGroup).hasActualValues && !isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Has Values</span>
//             )}
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//             {isDepartmentView && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">Department KPI</span>
//             )}
//           </div>
//         </div>
//         <div className="flex items-center gap-4">
//           <span className="text-sm text-gray-500">
//             Score: <span className="font-bold text-indigo-600">{totalScore.toFixed(2)}%</span>
//           </span>
//         </div>
//       </div>

//       {isExpanded && (
//         <>
//           {/* LOCK BUTTON BANNER - Only show when onLock is provided */}
//           {onLock && canLock && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues && (
//             <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-sm text-blue-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result has values and is ready to be locked.</span>
//               </div>
//               <button
//                 onClick={handleLock}
//                 disabled={isLocking}
//                 className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
//               >
//                 <Lock size={12} /> {isLocking ? 'Locking...' : 'Lock Result'}
//               </button>
//             </div>
//           )}

//           {/* UNLOCK BANNER - Only show when onUnlock is provided */}
//           {onUnlock && isActuallyLocked && canUnlock && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result is locked.{lockStatus?.lockReason && ` Reason: ${lockStatus.lockReason}`}</span>
//               </div>
//               <button
//                 onClick={handleUnlock}
//                 disabled={isUnlocking}
//                 className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
//               >
//                 <Unlock size={12} /> {isUnlocking ? 'Unlocking...' : 'Unlock'}
//               </button>
//             </div>
//           )}

//           {!isTotalWeightValid && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center gap-2">
//               <AlertTriangle size={14} />
//               <span>Total weight is {totalWeightDisplay}% (must be 100%). Scores may be inaccurate.</span>
//             </div>
//           )}

//           {hasInvalidTarget && (
//             <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 text-sm text-yellow-700 flex items-center gap-2">
//               <AlertCircle size={14} />
//               <span>Some KPIs have target value 0 or less. Score calculation may be affected.</span>
//             </div>
//           )}

//           {isCycleCompleted && !isActuallyLocked && (
//             <div className="px-4 py-2 bg-green-50 border-b border-green-200 text-sm text-green-700 flex items-center gap-2">
//               <CheckCircle size={14} />
//               <span>This cycle is completed but this template has been unlocked. You can edit values.</span>
//             </div>
//           )}

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">KPI</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Category</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Unit</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {effectiveKpis.map((kpi) => {
//                   const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//                   const scorePercent = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//                   const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                   const isTargetInvalid = kpi.targetValue <= 0;
                 
//                   return (
//                     <tr key={kpi.detailId} className={`hover:bg-gray-50 ${isTargetInvalid ? 'bg-yellow-50' : ''}`}>
//                       <td className="px-4 py-3 font-medium text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                       <td className={`px-4 py-3 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500 font-medium' : 'text-gray-600'}`}>
//                         {kpi.targetValue}
//                         {isTargetInvalid && <span className="ml-1 text-xs text-red-500">(Invalid)</span>}
//                       </td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                       <td className="px-4 py-3 text-center border border-gray-300">
//                         <input
//                           type="number"
//                           step="0.01"
//                           min="0"
//                           max="100"
//                           value={actual === 0 ? '' : actual}
//                           disabled={!isEditableMode}
//                           onChange={(e) => {
//                             let value = e.target.value;
//                             value = value.replace(/[^\d.]/g, '');
//                             const decimalCount = (value.match(/\./g) || []).length;
//                             if (decimalCount > 1) return;
                            
//                             let parsedValue = value === '' ? null : parseFloat(value);
                            
//                             if (parsedValue !== null && !isNaN(parsedValue)) {
//                               if (parsedValue > 100) parsedValue = 100;
//                               if (parsedValue < 0) parsedValue = 0;
//                             } else if (value === '') {
//                               parsedValue = null;
//                             }
                            
//                             handleActualChange(kpi.detailId, parsedValue || 0);
//                           }}
//                           onKeyDown={(e) => {
//                             const invalidKeys = ['e', 'E', '+', '-', ' ', 'Enter'];
//                             if (invalidKeys.includes(e.key)) {
//                               e.preventDefault();
//                             }
//                             const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', '.', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
//                             if (!allowedKeys.includes(e.key) && !/^\d$/.test(e.key)) {
//                               e.preventDefault();
//                             }
//                           }}
//                           className={`w-24 px-2 py-1 text-right border rounded focus:ring-indigo-500 ${
//                             !isEditableMode 
//                               ? 'bg-gray-100 text-gray-500 border-gray-200' 
//                               : 'border-gray-300'
//                           }`}
//                           placeholder="0"
//                         />
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                       <td className={`px-4 py-3 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                         {scorePercent.toFixed(1)}%
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//               <tfoot className="bg-gray-50">
//                 <tr>
//                   <td colSpan={7} className="px-4 py-3 text-right font-medium border border-gray-300">Total Score:</td>
//                   <td className="px-4 py-3 text-right font-bold text-indigo-600 border border-gray-300">{totalScore.toFixed(2)}%</td>
//                 </tr>
//               </tfoot>
//             </table>
//           </div>

//           {/* Action Buttons - Employee View */}
//           {filterType === 'employee' && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               {isActuallyLocked ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <Lock size={14} /> Locked - Cannot edit
//                 </div>
//               ) : !isTotalWeightValid ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <AlertTriangle size={14} /> Cannot save - Total weight must be 100%
//                 </div>
//               ) : !canEdit ? (
//                 <div className="flex items-center gap-2 text-gray-600 text-sm">
//                   <AlertCircle size={14} /> No edit permission
//                 </div>
//               ) : (
//                 <>
//                   <button
//                     onClick={handleReset}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//                   >
//                     <RotateCcw size={14} /> Reset
//                   </button>
//                   <button
//                     onClick={handleSave}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//                   >
//                     <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
//                   </button>
//                 </>
//               )}
//             </div>
//           )}

//           {/* Action Buttons - Department View */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && !isCycleCompleted && !isActuallyLocked && isTotalWeightValid && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               <button
//                 onClick={handleReset}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//               >
//                 <RotateCcw size={14} /> Reset
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//               >
//                 <Save size={14} /> {isSaving ? 'Saving Department KPI...' : 'Save Department KPI'}
//               </button>
//             </div>
//           )}

//           {/* Department View Read-only Note */}
//           {filterType === 'department' && !(isAdmin || canUpdateAllKpiActual) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-500 bg-gray-50 flex items-center gap-2">
//               <AlertCircle size={12} />
//               Department KPI view is read-only. Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can edit department KPIs.
//             </div>
//           )}

//           {/* Department View Save Disabled Messages */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && (
//             <>
//               {isCycleCompleted && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-amber-600 bg-amber-50 flex items-center gap-2">
//                   <AlertCircle size={12} />
//                   Cannot edit - This cycle is completed. Unlock the template to edit.
//                 </div>
//               )}
//               {isActuallyLocked && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <Lock size={12} />
//                   Cannot edit - This template is locked. Unlock to edit.
//                 </div>
//               )}
//               {!isTotalWeightValid && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <AlertTriangle size={12} />
//                   Cannot save - Total weight must be 100% (currently {totalWeightDisplay}%)
//                 </div>
//               )}
//             </>
//           )}

//           {(templateGroup.effectiveStartDate || templateGroup.effectiveEndDate) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 bg-gray-50">
//               <CalendarDays size={12} className="inline mr-1" />
//               Effective: {templateGroup.effectiveStartDate || 'N/A'} to {templateGroup.effectiveEndDate || 'N/A'}
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };

// export default KpiTemplateGroupTable;

// import React, { useEffect, useMemo, useState } from 'react';
// import type { EmployeeKpiTemplateGroup, EmployeeKpi } from '../types/kpiActualUpdateTypes';
// import { CalendarDays, ChevronDown, ChevronUp, Save, RotateCcw, AlertCircle, CheckCircle, Lock, Unlock, AlertTriangle, Search } from 'lucide-react';
// import { useGetKpiLockStatusQuery } from '../services/kpiApi';

// interface EmployeeKpiData {
//   employeeId: number;
//   employeeName: string;
//   positionName: string;
//   kpis: EmployeeKpi[];
//   employeeDepartment?: string;
//   measurementNumber?: number;
//   isLocked?: boolean;
//   totalScore?: number;
//   ratingLabel?: string;
//   employeeEmail?: string;
// }

// interface PositionTemplateGroupDTO {
//   templateId: number;
//   templateName: string;
//   templateVersion: number;
//   effectiveStartDate: string | null;
//   effectiveEndDate: string | null;
//   isEditable: boolean;
//   employees: EmployeeKpiData[];
//   templateStatus?: string;
//   isLatestVersion?: boolean;
//   totalKpiCount?: number;
//   totalWeight?: number;
// }

// interface KpiTemplateGroupTableProps {
//   templateGroup: EmployeeKpiTemplateGroup | PositionTemplateGroupDTO;
//   onSave: (templateId: number, details: Array<{ templateDetailId: number; actualValue: number }>) => Promise<void> | void;
//   onReset: (templateId: number) => void;
//   onLock?: (resultId: number, templateName: string) => Promise<void>;
//   onUnlock?: (resultId: number, templateName: string) => Promise<void>;
//   isSaving: boolean;
//   isLocking?: boolean;
//   isEditable?: boolean;
//   filterType?: 'department' | 'position' | 'employee';
//   employees?: EmployeeKpiData[];
//   isCycleCompleted?: boolean;
//   isAdmin?: boolean;
//   canUpdateAllKpiActual?: boolean;
//   onRefresh?: () => void;
// }

// const ITEMS_PER_PAGE = 5;

// const KpiTemplateGroupTable: React.FC<KpiTemplateGroupTableProps> = ({
//   templateGroup,
//   onSave,
//   onReset,
//   onLock,
//   onUnlock,
//   isSaving,
//   isLocking = false,
//   isEditable = true,
//   filterType = 'employee',
//   employees = [],
//   isCycleCompleted = false,
//   isAdmin = false,
//   canUpdateAllKpiActual = false,
//   onRefresh,
// }) => {
//   const [isExpanded, setIsExpanded] = useState(true);
//   const [isUnlocking, setIsUnlocking] = useState(false);
//   const [manualLockedState, setManualLockedState] = useState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
  
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);

//   const resultId = (templateGroup as EmployeeKpiTemplateGroup).resultId;
  
//   const { data: lockStatus, refetch: refetchLockStatus } = useGetKpiLockStatusQuery(
//     resultId,
//     { skip: !resultId || filterType === 'position', pollingInterval: 2000 }
//   );

//   const isActuallyLocked = filterType === 'position' ? false : (lockStatus?.isLocked ?? manualLockedState ?? false);
  
//   const canEdit = isEditable && !isActuallyLocked && filterType !== 'position';
//   const canLock = !!onLock && !isActuallyLocked && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues;
//   const canUnlock = !!onUnlock && isActuallyLocked;

//   useEffect(() => {
//     if (lockStatus?.isLocked !== undefined) {
//       setManualLockedState(lockStatus.isLocked);
//     } else {
//       setManualLockedState((templateGroup as EmployeeKpiTemplateGroup).isLocked || false);
//     }
//   }, [templateGroup, lockStatus?.isLocked]);

//   const effectiveKpis = useMemo(() => {
//     if (filterType === 'department') {
//       if ((templateGroup as EmployeeKpiTemplateGroup).kpis && (templateGroup as EmployeeKpiTemplateGroup).kpis!.length > 0) {
//         return (templateGroup as EmployeeKpiTemplateGroup).kpis!.map(kpi => ({
//           ...kpi,
//           customDetailId: (kpi as any).customDetailId || kpi.detailId
//         }));
//       }
//       return [];
//     }
//     if (filterType === 'position') {
//       const posGroup = templateGroup as PositionTemplateGroupDTO;
//       if (posGroup.employees && posGroup.employees.length > 0 && posGroup.employees[0].kpis) {
//         return posGroup.employees[0].kpis;
//       }
//       if (employees.length > 0 && employees[0].kpis) {
//         return employees[0].kpis;
//       }
//       return [];
//     }
//     return (templateGroup as EmployeeKpiTemplateGroup).kpis || [];
//   }, [templateGroup, employees, filterType]);

//   const initialValues = useMemo(() => {
//     const map = new Map<number, number>();
//     if (effectiveKpis && Array.isArray(effectiveKpis)) {
//       effectiveKpis.forEach(kpi => {
//         if (kpi && kpi.detailId) {
//           map.set(kpi.detailId, kpi.actualValue || 0);
//         }
//       });
//     }
//     return map;
//   }, [effectiveKpis]);

//   const [values, setValues] = useState<Map<number, number>>(initialValues);
//   const [originalValues, setOriginalValues] = useState<Map<number, number>>(initialValues);

//   useEffect(() => {
//     setValues(new Map(initialValues));
//     setOriginalValues(new Map(initialValues));
//   }, [initialValues]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   const hasChanges = () => {
//     for (const [id, value] of values) {
//       if (originalValues.get(id) !== value) {
//         return true;
//       }
//     }
//     return false;
//   };

//   const handleActualChange = (detailId: number, value: number) => {
//     if (!canEdit) return;
//     let validValue = value;
//     if (validValue > 100) validValue = 100;
//     if (validValue < 0) validValue = 0;
//     setValues(prev => new Map(prev).set(detailId, validValue));
//   };

//   const handleSave = async () => {
//     if (!canEdit) return;
    
//     const details = Array.from(values.entries())
//       .filter(([id, value]) => {
//         const original = originalValues.get(id);
//         return original !== value;
//       })
//       .map(([detailId, actualValue]) => ({
//         templateDetailId: detailId,
//         actualValue: actualValue,
//       }));
    
//     if (details.length > 0) {
//       await onSave((templateGroup as EmployeeKpiTemplateGroup).templateId, details);
//       setOriginalValues(new Map(values));
//     }
//   };
  
//   const handleReset = () => {
//     if (!canEdit) return;
//     setValues(new Map(originalValues));
//     onReset((templateGroup as EmployeeKpiTemplateGroup).templateId);
//   };

//   const handleLock = async () => {
//     if (!canLock || !onLock || !resultId) return;
//     await onLock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//     await refetchLockStatus();
//     if (onRefresh) onRefresh();
//   };

//   const handleUnlock = async () => {
//     if (!canUnlock || !onUnlock || !resultId) return;
    
//     setIsUnlocking(true);
//     try {
//       await onUnlock(resultId, (templateGroup as EmployeeKpiTemplateGroup).templateName);
//       setManualLockedState(false);
//       await refetchLockStatus();
//       setTimeout(async () => {
//         await refetchLockStatus();
//         if (onRefresh) onRefresh();
//       }, 500);
//     } catch (error) {
//       console.error('Unlock failed:', error);
//     } finally {
//       setIsUnlocking(false);
//     }
//   };

//   const getScoreColor = (score: number) => {
//     if (score >= 86) return 'text-purple-600';
//     if (score >= 71) return 'text-green-600';
//     if (score >= 60) return 'text-yellow-600';
//     if (score >= 40) return 'text-orange-600';
//     return 'text-red-600';
//   };

//   const isTotalWeightValid = (templateGroup as EmployeeKpiTemplateGroup).totalWeight === 100;
//   const totalWeightDisplay = (templateGroup as EmployeeKpiTemplateGroup).totalWeight || 
//     effectiveKpis.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);

//   const isEditableMode = Boolean(canEdit) && Boolean(isTotalWeightValid) && filterType !== 'position';
  
//   // ==================== POSITION VIEW ====================
//   if (filterType === 'position') {
//     const positionGroup = templateGroup as PositionTemplateGroupDTO;
//     const positionEmployees = positionGroup.employees || employees;
    
//     if (positionEmployees.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//             <div className="flex items-center gap-2 text-yellow-700">
//               <AlertCircle size={16} />
//               <span>No employees found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const kpiList = positionEmployees[0]?.kpis || [];
    
//     if (kpiList.length === 0) {
//       return (
//         <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//           <div className="px-4 py-3 bg-red-50 border-b border-red-200">
//             <div className="flex items-center gap-2 text-red-700">
//               <AlertCircle size={16} />
//               <span>No KPI structure found for template: {positionGroup.templateName}</span>
//             </div>
//           </div>
//         </div>
//       );
//     }
    
//     const filteredEmployees = positionEmployees.filter(emp =>
//       emp.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       emp.positionName?.toLowerCase().includes(searchTerm.toLowerCase())
//     );
    
//     const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
//     const paginatedEmployees = filteredEmployees.slice(
//       (currentPage - 1) * ITEMS_PER_PAGE,
//       currentPage * ITEMS_PER_PAGE
//     );

//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div
//           className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition"
//           onClick={() => setIsExpanded(!isExpanded)}
//         >
//           <div className="flex items-center gap-3">
//             {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//             <span className="font-semibold text-gray-800">
//               {positionGroup.templateName} (v{positionGroup.templateVersion})
//             </span>
//             <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
//               {positionEmployees.length} employees
//             </span>
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//           </div>
//         </div>

//         {isExpanded && (
//           <div className="p-4">
//             <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
//               <AlertCircle size={16} />
//               Read-only view. Shows each employee's KPI details.
//             </div>
            
//             <div className="mb-4">
//               <div className="relative max-w-md">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search by employee name or position..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                   className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
//                 />
//               </div>
//             </div>
            
//             <div className="space-y-6">
//               {paginatedEmployees.map((emp) => {
//                 const empTotalScore = emp.totalScore || emp.kpis.reduce((sum, kpi) => {
//                   const score = kpi.targetValue > 0 ? Math.min(100, (kpi.actualValue / kpi.targetValue) * 100) : 0;
//                   return sum + (score * kpi.weightPercent) / 100;
//                 }, 0);
                
//                 return (
//                   <div key={emp.employeeId} className="border border-gray-200 rounded-lg overflow-hidden">
//                     <div className="px-4 py-2 bg-gray-100 border-b border-gray-200">
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <span className="font-semibold text-gray-800">{emp.employeeName}</span>
//                           <span className="ml-2 text-sm text-gray-500">{emp.positionName}</span>
//                           {emp.employeeDepartment && (
//                             <span className="ml-2 text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded">
//                               {emp.employeeDepartment}
//                             </span>
//                           )}
//                           {emp.isLocked && (
//                             <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">
//                               Locked
//                             </span>
//                           )}
//                         </div>
//                         <div className="text-right">
//                           <span className="text-sm text-gray-500">Total Score: </span>
//                           <span className="font-bold text-indigo-600">{empTotalScore.toFixed(2)}%</span>
//                         </div>
//                       </div>
//                     </div>
                    
//                     <div className="overflow-x-auto">
//                       <table className="w-full border-collapse">
//                         <thead className="bg-gray-50">
//                           <tr>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">KPI</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Category</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Unit</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                             <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {kpiList.map((kpi) => {
//                             const empKpi = emp.kpis.find(k => k.detailId === kpi.detailId);
//                             const actual = empKpi?.actualValue || 0;
//                             const scorePercent = kpi.targetValue > 0
//                               ? Math.min(100, (actual / kpi.targetValue) * 100)
//                               : 0;
//                             const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                             const isTargetInvalid = kpi.targetValue <= 0;
                            
//                             return (
//                               <tr key={kpi.detailId} className="hover:bg-gray-50">
//                                 <td className="px-4 py-2 text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                                 <td className={`px-4 py-2 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500' : 'text-gray-600'}`}>
//                                   {kpi.targetValue}
//                                   {isTargetInvalid && <span className="ml-1 text-xs">(Invalid)</span>}
//                                 </td>
//                                 <td className="px-4 py-2 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                                 <td className="px-4 py-2 text-center border border-gray-300">
//                                   <span className="text-gray-700">{actual}</span>
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                                 <td className={`px-4 py-2 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                                   {scorePercent.toFixed(1)}%
//                                 </td>
//                                 <td className="px-4 py-2 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                               </tr>
//                             );
//                           })}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
            
//             {totalPages > 1 && (
//               <div className="flex justify-center items-center gap-3 mt-6">
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
//                   disabled={currentPage === 1} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Previous
//                 </button>
//                 <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
//                 <button 
//                   onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
//                   disabled={currentPage === totalPages} 
//                   className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
//                 >
//                   Next
//                 </button>
//               </div>
//             )}
            
//             {filteredEmployees.length === 0 && (
//               <div className="text-center py-8 text-gray-500">No employees match your search.</div>
//             )}
//           </div>
//         )}
//       </div>
//     );
//   }

//   // ==================== DEPARTMENT VIEW & EMPLOYEE VIEW ====================
  
//   if (!effectiveKpis || effectiveKpis.length === 0) {
//     return (
//       <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//         <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
//           <div className="flex items-center gap-2 text-yellow-700">
//             <AlertCircle size={16} />
//             <span>No KPI data available for template: {(templateGroup as EmployeeKpiTemplateGroup).templateName}</span>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const totalScore = effectiveKpis.reduce((sum, kpi) => {
//     const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//     const score = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//     return sum + (score * kpi.weightPercent) / 100;
//   }, 0);

//   const hasInvalidTarget = effectiveKpis.some(kpi => kpi.targetValue <= 0);
//   const isDepartmentView = filterType === 'department';

//   return (
//     <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
//       {/* Header */}
//       <div
//         className={`px-4 py-3 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${
//           !isTotalWeightValid ? 'bg-red-50' : 'bg-gray-50'
//         }`}
//         onClick={() => setIsExpanded(!isExpanded)}
//       >
//         <div className="flex items-center gap-3">
//           {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
//           <span className="font-semibold text-gray-800">
//             {(templateGroup as EmployeeKpiTemplateGroup).templateName} (v{(templateGroup as EmployeeKpiTemplateGroup).templateVersion})
//           </span>
//           <div className="flex items-center gap-1">
//             {isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <Lock size={12} /> Locked
//               </span>
//             )}
//             {(templateGroup as EmployeeKpiTemplateGroup).hasActualValues && !isActuallyLocked && (
//               <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Has Values</span>
//             )}
//             {!isTotalWeightValid && (
//               <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
//                 <AlertTriangle size={12} /> Weight: {totalWeightDisplay}%
//               </span>
//             )}
//             {isDepartmentView && (
//               <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">Department KPI</span>
//             )}
//           </div>
//         </div>
//         <div className="flex items-center gap-4">
//           <span className="text-sm text-gray-500">
//             Score: <span className="font-bold text-indigo-600">{totalScore.toFixed(2)}%</span>
//           </span>
//         </div>
//       </div>

//       {isExpanded && (
//         <>
//           {/* LOCK BUTTON BANNER */}
//           {onLock && canLock && (templateGroup as EmployeeKpiTemplateGroup).hasActualValues && (
//             <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-sm text-blue-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result has values and is ready to be locked.</span>
//               </div>
//               <button
//                 onClick={handleLock}
//                 disabled={isLocking}
//                 className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
//               >
//                 <Lock size={12} /> {isLocking ? 'Locking...' : 'Lock Result'}
//               </button>
//             </div>
//           )}

//           {/* UNLOCK BANNER */}
//           {onUnlock && isActuallyLocked && canUnlock && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center justify-between">
//               <div className="flex items-center gap-2">
//                 <Lock size={14} />
//                 <span>This KPI result is locked.{lockStatus?.lockReason && ` Reason: ${lockStatus.lockReason}`}</span>
//               </div>
//               <button
//                 onClick={handleUnlock}
//                 disabled={isUnlocking}
//                 className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 disabled:opacity-50"
//               >
//                 <Unlock size={12} /> {isUnlocking ? 'Unlocking...' : 'Unlock'}
//               </button>
//             </div>
//           )}

//           {!isTotalWeightValid && (
//             <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center gap-2">
//               <AlertTriangle size={14} />
//               <span>Total weight is {totalWeightDisplay}% (must be 100%). Scores may be inaccurate.</span>
//             </div>
//           )}

//           {hasInvalidTarget && (
//             <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 text-sm text-yellow-700 flex items-center gap-2">
//               <AlertCircle size={14} />
//               <span>Some KPIs have target value 0 or less. Score calculation may be affected.</span>
//             </div>
//           )}

//           {isCycleCompleted && !isActuallyLocked && (
//             <div className="px-4 py-2 bg-green-50 border-b border-green-200 text-sm text-green-700 flex items-center gap-2">
//               <CheckCircle size={14} />
//               <span>This cycle is completed but this template has been unlocked. You can edit values.</span>
//             </div>
//           )}

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">KPI</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Category</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Unit</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
//                   <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {effectiveKpis.map((kpi) => {
//                   const actual = values.get(kpi.detailId) ?? kpi.actualValue;
//                   const scorePercent = kpi.targetValue > 0 ? Math.min(100, (actual / kpi.targetValue) * 100) : 0;
//                   const weightedScore = (scorePercent * kpi.weightPercent) / 100;
//                   const isTargetInvalid = kpi.targetValue <= 0;
                 
//                   return (
//                     <tr key={kpi.detailId} className={`hover:bg-gray-50 ${isTargetInvalid ? 'bg-yellow-50' : ''}`}>
//                       <td className="px-4 py-3 font-medium text-gray-900 text-left border border-gray-300">{kpi.kpiName}</td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.categoryName}</td>
//                       <td className={`px-4 py-3 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500 font-medium' : 'text-gray-600'}`}>
//                         {kpi.targetValue}
//                         {isTargetInvalid && <span className="ml-1 text-xs text-red-500">(Invalid)</span>}
//                       </td>
//                       <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.unitName}</td>
//                       <td className="px-4 py-3 text-center border border-gray-300">
//                         <input
//                           type="number"
//                           step="0.01"
//                           min="0"
//                           max="100"
//                           value={actual === 0 ? '' : actual}
//                           disabled={!isEditableMode}
//                           onChange={(e) => {
//                             let value = e.target.value;
//                             value = value.replace(/[^\d.]/g, '');
//                             const decimalCount = (value.match(/\./g) || []).length;
//                             if (decimalCount > 1) return;
                            
//                             let parsedValue = value === '' ? null : parseFloat(value);
                            
//                             if (parsedValue !== null && !isNaN(parsedValue)) {
//                               if (parsedValue > 100) parsedValue = 100;
//                               if (parsedValue < 0) parsedValue = 0;
//                             } else if (value === '') {
//                               parsedValue = null;
//                             }
                            
//                             handleActualChange(kpi.detailId, parsedValue || 0);
//                           }}
//                           onKeyDown={(e) => {
//                             const invalidKeys = ['e', 'E', '+', '-', ' ', 'Enter'];
//                             if (invalidKeys.includes(e.key)) {
//                               e.preventDefault();
//                             }
//                             const allowedKeys = ['Backspace', 'Delete', 'Tab', 'Escape', '.', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
//                             if (!allowedKeys.includes(e.key) && !/^\d$/.test(e.key)) {
//                               e.preventDefault();
//                             }
//                           }}
//                           className={`w-24 px-2 py-1 text-right border rounded focus:ring-indigo-500 ${
//                             !isEditableMode 
//                               ? 'bg-gray-100 text-gray-500 border-gray-200' 
//                               : 'border-gray-300'
//                           }`}
//                           placeholder="0"
//                         />
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{kpi.weightPercent}%</td>
//                       <td className={`px-4 py-3 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
//                         {scorePercent.toFixed(1)}%
//                       </td>
//                       <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//               <tfoot className="bg-gray-50">
//                 <tr>
//                   <td colSpan={7} className="px-4 py-3 text-right font-medium border border-gray-300">Total Score:</td>
//                   <td className="px-4 py-3 text-right font-bold text-indigo-600 border border-gray-300">{totalScore.toFixed(2)}%</td>
//                 </tr>
//               </tfoot>
//             </table>
//           </div>

//           {/* Action Buttons - Employee View */}
//           {filterType === 'employee' && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               {isActuallyLocked ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <Lock size={14} /> Locked - Cannot edit
//                 </div>
//               ) : !isTotalWeightValid ? (
//                 <div className="flex items-center gap-2 text-red-600 text-sm">
//                   <AlertTriangle size={14} /> Cannot save - Total weight must be 100%
//                 </div>
//               ) : !canEdit ? (
//                 <div className="flex items-center gap-2 text-gray-600 text-sm">
//                   <AlertCircle size={14} /> No edit permission
//                 </div>
//               ) : (
//                 <>
//                   <button
//                     onClick={handleReset}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//                   >
//                     <RotateCcw size={14} /> Reset
//                   </button>
//                   <button
//                     onClick={handleSave}
//                     disabled={!hasChanges() || isSaving}
//                     className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//                   >
//                     <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
//                   </button>
//                 </>
//               )}
//             </div>
//           )}

//           {/* Action Buttons - Department View */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && !isCycleCompleted && !isActuallyLocked && isTotalWeightValid && (
//             <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
//               <button
//                 onClick={handleReset}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
//               >
//                 <RotateCcw size={14} /> Reset
//               </button>
//               <button
//                 onClick={handleSave}
//                 disabled={!hasChanges() || isSaving}
//                 className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
//               >
//                 <Save size={14} /> {isSaving ? 'Saving Department KPI...' : 'Save Department KPI'}
//               </button>
//             </div>
//           )}

//           {/* Department View Read-only Note */}
//           {filterType === 'department' && !(isAdmin || canUpdateAllKpiActual) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-500 bg-gray-50 flex items-center gap-2">
//               <AlertCircle size={12} />
//               Department KPI view is read-only. Only administrators or users with UPDATE_ALL_KPI_ACTUAL permission can edit department KPIs.
//             </div>
//           )}

//           {/* Department View Save Disabled Messages */}
//           {filterType === 'department' && (isAdmin || canUpdateAllKpiActual) && (
//             <>
//               {isCycleCompleted && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-amber-600 bg-amber-50 flex items-center gap-2">
//                   <AlertCircle size={12} />
//                   Cannot edit - This cycle is completed. Unlock the template to edit.
//                 </div>
//               )}
//               {isActuallyLocked && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <Lock size={12} />
//                   Cannot edit - This template is locked. Unlock to edit.
//                 </div>
//               )}
//               {!isTotalWeightValid && (
//                 <div className="px-4 py-2 border-t border-gray-100 text-xs text-red-600 bg-red-50 flex items-center gap-2">
//                   <AlertTriangle size={12} />
//                   Cannot save - Total weight must be 100% (currently {totalWeightDisplay}%)
//                 </div>
//               )}
//             </>
//           )}

//           {(templateGroup.effectiveStartDate || templateGroup.effectiveEndDate) && (
//             <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 bg-gray-50">
//               <CalendarDays size={12} className="inline mr-1" />
//               Effective: {templateGroup.effectiveStartDate || 'N/A'} to {templateGroup.effectiveEndDate || 'N/A'}
//             </div>
//           )}
//         </>
//       )}
//     </div>
//   );
// };




import React, { useEffect, useMemo, useState, useCallback } from 'react';
import type { EmployeeKpi, EmployeeKpiTemplateGroup, EmployeeKpiData } from '../types/kpiActualUpdateTypes';
import { CalendarDays, ChevronDown, ChevronUp, Save, RotateCcw, AlertCircle, CheckCircle, Lock, Unlock, AlertTriangle } from 'lucide-react';
import { useGetKpiLockStatusQuery } from '../services/kpiApi';

interface PositionTemplateGroupDTO {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  isEditable: boolean;
  employees: EmployeeKpiData[];
  templateStatus?: string;
  isLatestVersion?: boolean;
  totalKpiCount?: number;
  totalWeight?: number;
}

// Department Template Group - has kpis directly
interface DepartmentTemplateGroup {
  templateId: number;
  templateName: string;
  templateVersion: number;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  isEditable: boolean;
  kpis: EmployeeKpi[];
  totalWeight?: number;
  totalScore?: number;
  hasActualValues?: boolean;
  isLocked?: boolean;
  resultId?: number;
}

interface KpiTemplateGroupTableProps {
  templateGroup: EmployeeKpiTemplateGroup | PositionTemplateGroupDTO | DepartmentTemplateGroup;
  onSave: (templateId: number, details: Array<{ templateDetailId?: number; customDetailId?: number; actualValue: number }>) => Promise<void> | void;
  onReset: (templateId: number) => void;
  onLock?: (resultId: number, templateName: string) => Promise<void>;
  onUnlock?: (resultId: number, templateName: string) => Promise<void>;
  isSaving: boolean;
  isLocking?: boolean;
  isEditable?: boolean;
  filterType?: 'department' | 'position' | 'employee';
  employees?: EmployeeKpiData[];
  isCycleCompleted?: boolean;
  isAdmin?: boolean;
  canUpdateAllKpiActual?: boolean;
  onRefresh?: () => void;
}

const KpiTemplateGroupTable: React.FC<KpiTemplateGroupTableProps> = ({
  templateGroup,
  onSave,
  onReset,
  onLock,
  onUnlock,
  isSaving,
  isLocking = false,
  isEditable = true,
  filterType = 'employee',
  employees = [],
  isCycleCompleted = false,
  isAdmin = false,
  canUpdateAllKpiActual = false,
  onRefresh,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  // Cast to different types based on filterType
  const employeeGroup = templateGroup as EmployeeKpiTemplateGroup;
  const departmentGroup = templateGroup as DepartmentTemplateGroup;
  const positionGroup = templateGroup as PositionTemplateGroupDTO;
  
  // Get resultId - different for each type
  const resultId = employeeGroup.resultId || departmentGroup.resultId || 0;
  
  const { data: lockStatus, refetch: refetchLockStatus } = useGetKpiLockStatusQuery(
    resultId,
    { skip: !resultId || filterType === 'position', pollingInterval: 2000 }
  );

  const isActuallyLocked = filterType === 'position' 
    ? false 
    : (lockStatus?.isLocked ?? employeeGroup.isLocked ?? departmentGroup.isLocked ?? false);
  
  // Permission checks
  const canEdit = isEditable && !isActuallyLocked && filterType !== 'position';
  
  // Lock permission: Admin OR UPDATE_ALL OR ASSIGN_TEAM
  const hasLockPermission = isAdmin || canUpdateAllKpiActual;
  const canLock = hasLockPermission && !isActuallyLocked && (employeeGroup.hasActualValues || departmentGroup.hasActualValues);
  const canUnlock = hasLockPermission && isActuallyLocked;

  // ✅ Extract KPIs based on filter type
  const effectiveKpis = useMemo((): EmployeeKpi[] => {
    console.log('🔍 Extracting KPIs - filterType:', filterType);
    console.log('🔍 TemplateGroup structure:', templateGroup);
    
    if (filterType === 'department') {
      // Department view: kpis is directly on the object
      const kpis = (templateGroup as any).kpis;
      if (kpis && Array.isArray(kpis) && kpis.length > 0) {
        console.log('✅ Department KPIs found:', kpis.length);
        return kpis;
      }
      console.log('⚠️ No department KPIs found');
      return [];
    }
    
    if (filterType === 'position') {
      // Position view: kpis inside first employee
      if (positionGroup.employees && positionGroup.employees.length > 0 && positionGroup.employees[0].kpis) {
        console.log('✅ Position KPIs found:', positionGroup.employees[0].kpis.length);
        return positionGroup.employees[0].kpis;
      }
      if (employees.length > 0 && employees[0].kpis) {
        console.log('✅ Employees KPIs found:', employees[0].kpis.length);
        return employees[0].kpis;
      }
      return [];
    }
    
    // Employee view: kpis is on the templateGroup
    const kpis = (templateGroup as any).kpis;
    if (kpis && Array.isArray(kpis) && kpis.length > 0) {
      console.log('✅ Employee KPIs found:', kpis.length);
      return kpis;
    }
    
    console.log('⚠️ No KPIs found');
    return [];
  }, [templateGroup, filterType, positionGroup, employees]);

  // ✅ Initialize values from effectiveKpis
  const initialValues = useMemo(() => {
    const map = new Map<number, number>();
    if (effectiveKpis && Array.isArray(effectiveKpis)) {
      effectiveKpis.forEach(kpi => {
        if (kpi && kpi.detailId) {
          map.set(kpi.detailId, kpi.actualValue || 0);
        }
      });
    }
    console.log('📊 Initial values map size:', map.size);
    return map;
  }, [effectiveKpis]);

  const [values, setValues] = useState<Map<number, number>>(initialValues);
  const [originalValues, setOriginalValues] = useState<Map<number, number>>(initialValues);

  // Update values when effectiveKpis changes
  useEffect(() => {
    if (!hasUserInteracted) {
      const newValues = new Map<number, number>();
      if (effectiveKpis && Array.isArray(effectiveKpis)) {
        effectiveKpis.forEach(kpi => {
          if (kpi && kpi.detailId) {
            newValues.set(kpi.detailId, kpi.actualValue || 0);
          }
        });
      }
      setValues(newValues);
      setOriginalValues(newValues);
    }
  }, [effectiveKpis, hasUserInteracted]);

  const hasChanges = () => {
    for (const [id, value] of values) {
      const original = originalValues.get(id);
      if (original !== value) {
        return true;
      }
    }
    return false;
  };

  const handleActualChange = useCallback((detailId: number, value: number) => {
    if (!canEdit) return;
    setHasUserInteracted(true);
    let validValue = value;
    if (validValue > 100) validValue = 100;
    if (validValue < 0) validValue = 0;
    setValues(prev => new Map(prev).set(detailId, validValue));
  }, [canEdit]);

  const handleSave = useCallback(async () => {
  if (!canEdit) return;
  
  // ✅ Send ALL current values (not just changed)
  const allDetails = Array.from(values.entries())
    .map(([detailId, actualValue]) => {
      if (filterType === 'department') {
        return { customDetailId: detailId, actualValue };
      } else {
        return { templateDetailId: detailId, actualValue };
      }
    });
  
  console.log('🔥 Saving all details:', allDetails);
  
  const templateId = employeeGroup.templateId || departmentGroup.templateId || positionGroup.templateId;
  await onSave(templateId, allDetails);
  setOriginalValues(new Map(values));
  setHasUserInteracted(false);
}, [canEdit, values, onSave, employeeGroup, departmentGroup, positionGroup, filterType]);
  const handleReset = useCallback(() => {
    if (!canEdit) return;
    setValues(new Map(originalValues));
    setHasUserInteracted(false);
    const templateId = employeeGroup.templateId || departmentGroup.templateId || positionGroup.templateId;
    onReset(templateId);
  }, [canEdit, originalValues, onReset, employeeGroup, departmentGroup, positionGroup]);

  const handleLock = useCallback(async () => {
    if (!canLock || !onLock || !resultId) return;
    const templateName = employeeGroup.templateName || departmentGroup.templateName || positionGroup.templateName;
    await onLock(resultId, templateName);
    await refetchLockStatus();
    if (onRefresh) onRefresh();
  }, [canLock, onLock, resultId, employeeGroup, departmentGroup, positionGroup, refetchLockStatus, onRefresh]);

  const handleUnlock = useCallback(async () => {
    if (!canUnlock || !onUnlock || !resultId) return;
    
    setIsUnlocking(true);
    try {
      const templateName = employeeGroup.templateName || departmentGroup.templateName || positionGroup.templateName;
      await onUnlock(resultId, templateName);
      await refetchLockStatus();
      setTimeout(async () => {
        await refetchLockStatus();
        if (onRefresh) onRefresh();
      }, 500);
    } catch (error) {
      console.error('Unlock failed:', error);
    } finally {
      setIsUnlocking(false);
    }
  }, [canUnlock, onUnlock, resultId, employeeGroup, departmentGroup, positionGroup, refetchLockStatus, onRefresh]);

  const getScoreColor = (score: number) => {
    if (isNaN(score)) return 'text-gray-500';
    if (score >= 86) return 'text-purple-600';
    if (score >= 71) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  // Get template metadata
  const templateId = employeeGroup.templateId || departmentGroup.templateId || positionGroup.templateId;
  const templateName = employeeGroup.templateName || departmentGroup.templateName || positionGroup.templateName;
  const templateVersion = employeeGroup.templateVersion || departmentGroup.templateVersion || positionGroup.templateVersion;
  const totalWeightRaw = employeeGroup.totalWeight || departmentGroup.totalWeight || positionGroup.totalWeight || 0;
  const totalWeight = totalWeightRaw > 0 ? totalWeightRaw : effectiveKpis.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);
  const isTotalWeightValid = Math.abs(totalWeight - 100) < 0.01;
  const hasActualValues = employeeGroup.hasActualValues || departmentGroup.hasActualValues || false;
  
  // Calculate total score from current values
  const totalScore = useMemo(() => {
    if (!effectiveKpis || effectiveKpis.length === 0) return 0;
    const sum = effectiveKpis.reduce((sum, kpi) => {
      const actual = values.get(kpi.detailId) ?? kpi.actualValue ?? 0;
      const target = kpi.targetValue || 0;
      const score = target > 0 ? Math.min(100, (actual / target) * 100) : 0;
      return sum + (score * (kpi.weightPercent || 0)) / 100;
    }, 0);
    return isNaN(sum) ? 0 : sum;
  }, [effectiveKpis, values]);

  const hasInvalidTarget = effectiveKpis.some(kpi => (kpi.targetValue || 0) <= 0);

  // Show loading if no KPIs
  if (!effectiveKpis || effectiveKpis.length === 0) {
    return (
      <div key={templateId} className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
        <div className="px-4 py-3 bg-yellow-50 border-b border-yellow-200">
          <div className="flex items-center gap-2 text-yellow-700">
            <AlertCircle size={16} />
            <span>No KPI data available for template: {templateName}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div key={`template-${templateId}`} className="bg-white rounded-lg shadow overflow-hidden mb-6 border border-gray-200">
      {/* Header */}
      <div
        className={`px-4 py-3 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-100 transition ${!isTotalWeightValid ? 'bg-red-50' : 'bg-gray-50'}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          {isExpanded ? <ChevronUp size={18} className="text-gray-500" /> : <ChevronDown size={18} className="text-gray-500" />}
          <span className="font-semibold text-gray-800">
            {templateName} (v{templateVersion})
          </span>
          <div className="flex items-center gap-1">
            {isActuallyLocked && (
              <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
                <Lock size={12} /> Locked
              </span>
            )}
            {hasActualValues && !isActuallyLocked && (
              <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">Has Values</span>
            )}
            {!isTotalWeightValid && (
              <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full flex items-center gap-1">
                <AlertTriangle size={12} /> Weight: {totalWeight}%
              </span>
            )}
            {filterType === 'department' && (
              <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">Department KPI</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            Score: <span className="font-bold text-indigo-600">{totalScore.toFixed(2)}%</span>
          </span>
        </div>
      </div>

      {isExpanded && (
        <>
          {/* UNLOCK BANNER */}
          {isActuallyLocked && (
            <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-sm text-amber-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock size={14} />
                <span>This KPI result is locked.{lockStatus?.lockReason && ` Reason: ${lockStatus.lockReason}`}</span>
              </div>
              {canUnlock && onUnlock && (
                <button 
                  onClick={handleUnlock} 
                  disabled={isUnlocking} 
                  className="flex items-center gap-1 px-3 py-1 text-xs bg-amber-100 text-amber-700 rounded hover:bg-amber-200 disabled:opacity-50"
                >
                  <Unlock size={12} /> {isUnlocking ? 'Unlocking...' : 'Unlock'}
                </button>
              )}
            </div>
          )}

          {/* LOCK BANNER */}
          {canLock && onLock && hasActualValues && !isActuallyLocked && (
            <div className="px-4 py-2 bg-blue-50 border-b border-blue-200 text-sm text-blue-700 flex items-center justify-between">
              <div className="flex items-center gap-2"><Lock size={14} /><span>This KPI result has values and is ready to be locked.</span></div>
              <button onClick={handleLock} disabled={isLocking} className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                <Lock size={12} /> {isLocking ? 'Locking...' : 'Lock Result'}
              </button>
            </div>
          )}

          {!isTotalWeightValid && (
            <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-sm text-red-700 flex items-center gap-2">
              <AlertTriangle size={14} />
              <span>Total weight is {totalWeight}% (must be 100%). Scores may be inaccurate.</span>
            </div>
          )}

          {hasInvalidTarget && (
            <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200 text-sm text-yellow-700 flex items-center gap-2">
              <AlertCircle size={14} />
              <span>Some KPIs have target value 0 or less. Score calculation may be affected.</span>
            </div>
          )}

          {isCycleCompleted && !isActuallyLocked && (
            <div className="px-4 py-2 bg-green-50 border-b border-green-200 text-sm text-green-700 flex items-center gap-2">
              <CheckCircle size={14} />
              <span>This cycle is completed but this template has been unlocked. You can edit values.</span>
            </div>
          )}

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">KPI</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Category</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Target</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-left border border-gray-300">Unit</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Actual</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weight %</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Score %</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500 text-center border border-gray-300">Weighted Score</th>
                </tr>
              </thead>
              <tbody>
                {effectiveKpis.map((kpi, index) => {
                  const actual = values.get(kpi.detailId) ?? kpi.actualValue ?? 0;
                  const target = kpi.targetValue || 0;
                  const scorePercent = target > 0 ? Math.min(100, (actual / target) * 100) : 0;
                  const weightedScore = (scorePercent * (kpi.weightPercent || 0)) / 100;
                  const isTargetInvalid = target <= 0;
                 
                  return (
                    <tr key={`kpi-${kpi.detailId}-${index}`} className={`hover:bg-gray-50 ${isTargetInvalid ? 'bg-yellow-50' : ''}`}>
                      <td className="px-4 py-3 font-medium text-gray-900 text-left border border-gray-300">{kpi.kpiName || 'N/A'}</td>
                      <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.categoryName || 'N/A'}</td>
                      <td className={`px-4 py-3 text-center border border-gray-300 ${isTargetInvalid ? 'text-red-500 font-medium' : 'text-gray-600'}`}>
                        {target}
                        {isTargetInvalid && <span className="ml-1 text-xs text-red-500">(Invalid)</span>}
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-left border border-gray-300">{kpi.unitName || 'N/A'}</td>
                      <td className="px-4 py-3 text-center border border-gray-300">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={actual === 0 ? '' : actual}
                          disabled={!canEdit}
                          onChange={(e) => {
                            let value = e.target.value;
                            value = value.replace(/[^\d.]/g, '');
                            let parsedValue = value === '' ? null : parseFloat(value);
                            if (parsedValue !== null && !isNaN(parsedValue)) {
                              if (parsedValue > 100) parsedValue = 100;
                              if (parsedValue < 0) parsedValue = 0;
                            }
                            handleActualChange(kpi.detailId, parsedValue || 0);
                          }}
                          className={`w-24 px-2 py-1 text-right border rounded focus:ring-indigo-500 ${!canEdit ? 'bg-gray-100 text-gray-500 border-gray-200' : 'border-gray-300'}`}
                          placeholder="0"
                        />
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600 border  border-gray-300">{kpi.weightPercent || 0}%</td>
                      <td className={`px-4 py-3 text-center font-medium border border-gray-300 ${getScoreColor(scorePercent)}`}>
                        {scorePercent.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600 border border-gray-300">{weightedScore.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={7} className="px-4 py-3 text-right font-medium border border-gray-300">Total Score:</td>
                  <td className="px-4 py-3 text-right font-bold text-indigo-600 border border-gray-300">{totalScore.toFixed(2)}%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Action Buttons */}
          {(filterType === 'employee' || filterType === 'department') && (
            <div className="px-4 py-3 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
              {isActuallyLocked ? (
                <div className="flex items-center gap-2 text-red-600 text-sm"><Lock size={14} /> Locked - Cannot edit</div>
              ) : !isTotalWeightValid ? (
                <div className="flex items-center gap-2 text-red-600 text-sm"><AlertTriangle size={14} /> Cannot save - Total weight must be 100%</div>
              ) : !canEdit ? (
                <div className="flex items-center gap-2 text-gray-600 text-sm"><AlertCircle size={14} /> No edit permission</div>
              ) : (
                <>
                  <button 
                    onClick={handleReset} 
                    disabled={!hasChanges() || isSaving} 
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 bg-white border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                  >
                    <RotateCcw size={14} /> Reset
                  </button>
                  <button 
                    onClick={handleSave} 
                    disabled={!hasChanges() || isSaving} 
                    className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Save size={14} /> {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              )}
            </div>
          )}

          {/* Effective Date Info */}
          {(employeeGroup.effectiveStartDate || departmentGroup.effectiveStartDate || positionGroup.effectiveStartDate) && (
            <div className="px-4 py-2 border-t border-gray-100 text-xs text-gray-400 bg-gray-50">
              <CalendarDays size={12} className="inline mr-1" />
              Effective: {employeeGroup.effectiveStartDate || departmentGroup.effectiveStartDate || positionGroup.effectiveStartDate || 'N/A'} 
              {' to '}
              {employeeGroup.effectiveEndDate || departmentGroup.effectiveEndDate || positionGroup.effectiveEndDate || 'N/A'}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default KpiTemplateGroupTable; 