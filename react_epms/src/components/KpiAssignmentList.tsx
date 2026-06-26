// // components/KpiAssignmentList.tsx (simplified - no filters inside)
// import React from 'react';
// import { Eye, Trash2, ShieldAlert, Calendar, Edit, Power, PowerOff, Circle, User } from 'lucide-react';
// import type { Assignment } from '../types/kpiTypes';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import { formatDate } from '../utils/dateUtils';

// interface KpiAssignmentListProps {
//   assignments: Assignment[];
//   isLoading: boolean;
//   onView: (id: number) => void;
//   onUnassign: (id: number, templateName: string, assignedTo: string) => void;
//   onEdit?: (id: number) => void;
//   onActivate?: (id: number) => void;
//   onDeactivate?: (id: number) => void;
//   isUnassigning?: boolean;
//   onRefresh?: () => void;
// }

// const KpiAssignmentList: React.FC<KpiAssignmentListProps> = ({
//   assignments = [],
//   isLoading,
//   onView,
//   onUnassign,
//   onEdit,
//   onActivate,
//   onDeactivate,
//   isUnassigning,
//   onRefresh,
// }) => {
//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
  
//   const userRoleString = (() => {
//     const roleData = user?.role;
//     if (typeof roleData === 'object' && roleData !== null) {
//       return (roleData as any).role || 'USER';
//     }
//     return (roleData as string) || 'USER';
//   })();
  
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');
//   const isAdmin = userRoleString === 'ADMIN' || userRoleString === 'ROLE_ADMIN' || permissions.includes('ADMIN');
//   const hasEditPermission = isAdmin || permissions.includes('KPI:CREATE') || permissions.includes('KPI:UPDATE');
//   const hasFullAdminAccess = (isAdmin || permissions.includes('KPI:CREATE')) && !isTeamManager;

//   const getCleanName = (name?: string): string => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };

//   const getAssignedToName = (asm: Assignment) => {
//     switch (asm.assignmentType) {
//       case 'INDIVIDUAL':
//         const rawName = asm.employeeName || `Employee #${asm.employeeId || 'N/A'}`;
//         return getCleanName(rawName);
//       case 'POSITION':
//         return getCleanName(asm.positionName) || 'Selected Position';
//       case 'DEPARTMENT':
//         return getCleanName(asm.departmentName) || 'Selected Department';
//       default:
//         return 'N/A';
//     }
//   };

//   const getStatusBadge = (isActive: boolean) => {
//     if (isActive === undefined || isActive === null) {
//       return (
//         <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
//           <Circle className="w-2 h-2 fill-gray-400" />
//           Unknown
//         </span>
//       );
//     }
//     return isActive ? (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
//         <Circle className="w-2 h-2 fill-green-500" />
//         Active
//       </span>
//     ) : (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">
//         <Circle className="w-2 h-2 fill-gray-400" />
//         Inactive
//       </span>
//     );
//   };

//   const getActionButtonColor = (action: string) => {
//     switch (action) {
//       case 'view':
//         return 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200';
//       case 'edit':
//         return 'bg-blue-100 text-blue-600 hover:bg-blue-200';
//       case 'activate':
//         return 'bg-green-100 text-green-600 hover:bg-green-200';
//       case 'deactivate':
//         return 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200';
//       case 'delete':
//         return 'bg-red-100 text-red-600 hover:bg-red-200';
//       default:
//         return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-16">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto border border-gray-100 rounded-xl bg-white shadow-sm">
//       {assignments.length === 0 ? (
//         <div className="text-center py-20 text-gray-400 bg-gray-50/30">
//           <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-20 text-indigo-600" />
//           <p className="font-semibold text-gray-500">No KPI assignments available to display.</p>
//           <p className="text-xs text-gray-400 mt-1">
//             {isTeamManager ? 'No assignments found for your team members.' : 'Click "New Assignment" to create one.'}
//           </p>
//         </div>
//       ) : (
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50/80">
//             <tr>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">KPI Template</th>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Assigned To</th>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Assigned By</th>
//               <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-500">Assigned At</th>
//               <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-100">
//             {assignments.map((asm: Assignment) => (
//               <tr key={asm.id} className="hover:bg-indigo-50/20 transition-all duration-200">
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-bold text-gray-900 leading-tight">{asm.templateName}</div>
//                   <div className="text-[10px] text-indigo-500 font-medium uppercase mt-1 tracking-tighter">Version {asm.templateVersion || 1}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-semibold text-gray-700">{getAssignedToName(asm)}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
//                     asm.assignmentType === 'INDIVIDUAL' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 
//                     asm.assignmentType === 'DEPARTMENT' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
//                   }`}>
//                     {asm.assignmentType}
//                   </span>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   {getStatusBadge(asm.isActive ?? true)}
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="flex items-center gap-1">
//                     <User className="w-3 h-3 text-gray-400" />
//                     <span className="text-sm text-gray-600">
//                       {getCleanName(asm.createdByName) || 'System'}
//                     </span>
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="flex items-center gap-1">
//                     <Calendar className="w-3 h-3 text-gray-400" />
//                     <span className="text-sm text-gray-600">
//                       {formatDate(asm.createdAt) || 'N/A'}
//                     </span>
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                   <div className="flex justify-end items-center gap-2">
//                     <button onClick={() => onView(asm.id)} className={`p-2 rounded-lg transition-colors ${getActionButtonColor('view')}`} title="View">
//                       <Eye className="w-4 h-4" />
//                     </button>
                    
//                     {hasEditPermission && onEdit && (
//                       <button onClick={() => onEdit(asm.id)} className={`p-2 rounded-lg transition-colors ${getActionButtonColor('edit')}`} title="Edit">
//                         <Edit className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {hasFullAdminAccess && asm.isActive === false && onActivate && (
//                       <button onClick={() => onActivate(asm.id)} className={`p-2 rounded-lg transition-colors ${getActionButtonColor('activate')}`} title="Activate">
//                         <Power className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {hasFullAdminAccess && asm.isActive === true && onDeactivate && (
//                       <button onClick={() => onDeactivate(asm.id)} className={`p-2 rounded-lg transition-colors ${getActionButtonColor('deactivate')}`} title="Deactivate">
//                         <PowerOff className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {(hasFullAdminAccess || isTeamManager) && (
//                       <button onClick={() => onUnassign(asm.id, asm.templateName, getAssignedToName(asm))} className={`p-2 rounded-lg transition-colors ${getActionButtonColor('delete')}`} disabled={isUnassigning} title="Delete">
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     )}
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// };

// export default KpiAssignmentList;


// // components/KpiAssignmentList.tsx (simplified - no filters inside)
// import React, { useState } from 'react';
// import { Eye, Trash2, ShieldAlert, Calendar, Edit, Power, PowerOff, Circle, User, Hash } from 'lucide-react';
// import type { Assignment } from '../types/kpiTypes';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import { formatDate } from '../utils/dateUtils';

// interface KpiAssignmentListProps {
//   assignments: Assignment[];
//   isLoading: boolean;
//   onView: (id: number) => void;
//   onUnassign: (id: number, templateName: string, assignedTo: string) => void;
//   onEdit?: (id: number) => void;
//   onActivate?: (id: number) => void;
//   onDeactivate?: (id: number) => void;
//   isUnassigning?: boolean;
//   onRefresh?: () => void;
// }

// const KpiAssignmentList: React.FC<KpiAssignmentListProps> = ({
//   assignments = [],
//   isLoading,
//   onView,
//   onUnassign,
//   onEdit,
//   onActivate,
//   onDeactivate,
//   isUnassigning,
//   onRefresh,
// }) => {
//   const [hoveredAction, setHoveredAction] = useState<string | null>(null);
  
//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
  
//   const userRoleString = (() => {
//     const roleData = user?.role;
//     if (typeof roleData === 'object' && roleData !== null) {
//       return (roleData as any).role || 'USER';
//     }
//     return (roleData as string) || 'USER';
//   })();
  
//   const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');
//   const isAdmin = userRoleString === 'ADMIN' || userRoleString === 'ROLE_ADMIN' || permissions.includes('ADMIN');
//   const hasEditPermission = isAdmin || permissions.includes('KPI:CREATE') || permissions.includes('KPI:UPDATE');
//   const hasFullAdminAccess = (isAdmin || permissions.includes('KPI:CREATE')) && !isTeamManager;

//   const getCleanName = (name?: string): string => {
//     if (!name) return '';
//     return name.replace(/^\d+-\s*/, '');
//   };

//   const getAssignedToName = (asm: Assignment) => {
//     switch (asm.assignmentType) {
//       case 'INDIVIDUAL':
//         const rawName = asm.employeeName || `Employee #${asm.employeeId || 'N/A'}`;
//         return getCleanName(rawName);
//       case 'POSITION':
//         return getCleanName(asm.positionName) || 'Selected Position';
//       case 'DEPARTMENT':
//         return getCleanName(asm.departmentName) || 'Selected Department';
//       default:
//         return 'N/A';
//     }
//   };

//   const getStatusBadge = (isActive: boolean) => {
//     if (isActive === undefined || isActive === null) {
//       return (
//         <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
//           <Circle className="w-2 h-2 fill-gray-400" />
//           Unknown
//         </span>
//       );
//     }
//     return isActive ? (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
//         <Circle className="w-2 h-2 fill-green-500" />
//         Active
//       </span>
//     ) : (
//       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">
//         <Circle className="w-2 h-2 fill-gray-400" />
//         Inactive
//       </span>
//     );
//   };

//   const getIconColor = (action: string) => {
//     switch (action) {
//       case 'view':
//         return 'text-indigo-500 hover:text-indigo-700';
//       case 'edit':
//         return 'text-blue-500 hover:text-blue-700';
//       case 'activate':
//         return 'text-green-500 hover:text-green-700';
//       case 'deactivate':
//         return 'text-yellow-500 hover:text-yellow-700';
//       case 'delete':
//         return 'text-red-500 hover:text-red-700';
//       default:
//         return 'text-gray-500 hover:text-gray-700';
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-16">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto border border-gray-100 rounded-xl bg-white shadow-sm">
//       {assignments.length === 0 ? (
//         <div className="text-center py-20 text-gray-400 bg-gray-50/30">
//           <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-20 text-indigo-600" />
//           <p className="font-semibold text-gray-500">No KPI assignments available to display.</p>
//           <p className="text-xs text-gray-400 mt-1">
//             {isTeamManager ? 'No assignments found for your team members.' : 'Click "New Assignment" to create one.'}
//           </p>
//         </div>
//       ) : (
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50/80">
//             <tr>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500 w-12">No</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">KPI Template</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned To</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned By</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned At</th>
//               <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-100">
//             {assignments.map((asm: Assignment, index: number) => (
//               <tr key={asm.id} className="hover:bg-indigo-50/20 transition-all duration-200">
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500 font-medium text-center">{index + 1}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-bold text-gray-900 leading-tight">{asm.templateName}</div>
//                   <div className="text-[10px] text-indigo-500 font-medium uppercase mt-1 tracking-tighter">Version {asm.templateVersion || 1}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-semibold text-gray-700">{getAssignedToName(asm)}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-center">
//                   <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
//                     asm.assignmentType === 'INDIVIDUAL' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 
//                     asm.assignmentType === 'DEPARTMENT' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
//                   }`}>
//                     {asm.assignmentType}
//                   </span>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-center">
//                   {getStatusBadge(asm.isActive ?? true)}
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="flex items-center gap-1">
//                     <User className="w-3 h-3 text-gray-400" />
//                     <span className="text-sm text-gray-600">
//                       {getCleanName(asm.createdByName) || 'System'}
//                     </span>
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-right">
//                   <div className="flex items-center gap-1">
//                     <Calendar className="w-3 h-3 text-gray-400" />
//                     <span className="text-sm text-gray-600">
//                       {formatDate(asm.createdAt) || 'N/A'}
//                     </span>
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-center">
//                   <div className="flex justify-center items-center gap-1">
//                     {/* View Button */}
//                     <div className="relative">
//                       <button
//                         onMouseEnter={() => setHoveredAction(`view-${asm.id}`)}
//                         onMouseLeave={() => setHoveredAction(null)}
//                         onClick={() => onView(asm.id)}
//                         className={`p-1 rounded transition-all ${getIconColor('view')}`}
//                       >
//                         <Eye className="w-4 h-4" />
//                       </button>
//                       {hoveredAction === `view-${asm.id}` && (
//                         <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
//                           View
//                         </div>
//                       )}
//                     </div>
                    
//                     {/* Edit Button */}
//                     {hasEditPermission && onEdit && (
//                       <div className="relative">
//                         <button
//                           onMouseEnter={() => setHoveredAction(`edit-${asm.id}`)}
//                           onMouseLeave={() => setHoveredAction(null)}
//                           onClick={() => onEdit(asm.id)}
//                           className={`p-1 rounded transition-all ${getIconColor('edit')}`}
//                         >
//                           <Edit className="w-4 h-4" />
//                         </button>
//                         {hoveredAction === `edit-${asm.id}` && (
//                           <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
//                             Edit
//                           </div>
//                         )}
//                       </div>
//                     )}
                    
//                     {/* Activate Button */}
//                     {hasFullAdminAccess && asm.isActive === false && onActivate && (
//                       <div className="relative">
//                         <button
//                           onMouseEnter={() => setHoveredAction(`activate-${asm.id}`)}
//                           onMouseLeave={() => setHoveredAction(null)}
//                           onClick={() => onActivate(asm.id)}
//                           className={`p-1 rounded transition-all ${getIconColor('activate')}`}
//                         >
//                           <Power className="w-4 h-4" />
//                         </button>
//                         {hoveredAction === `activate-${asm.id}` && (
//                           <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
//                             Activate
//                           </div>
//                         )}
//                       </div>
//                     )}
                    
//                     {/* Deactivate Button */}
//                     {hasFullAdminAccess && asm.isActive === true && onDeactivate && (
//                       <div className="relative">
//                         <button
//                           onMouseEnter={() => setHoveredAction(`deactivate-${asm.id}`)}
//                           onMouseLeave={() => setHoveredAction(null)}
//                           onClick={() => onDeactivate(asm.id)}
//                           className={`p-1 rounded transition-all ${getIconColor('deactivate')}`}
//                         >
//                           <PowerOff className="w-4 h-4" />
//                         </button>
//                         {hoveredAction === `deactivate-${asm.id}` && (
//                           <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
//                             Deactivate
//                           </div>
//                         )}
//                       </div>
//                     )}
                    
//                     {/* Delete Button */}
//                     {(hasFullAdminAccess || isTeamManager) && (
//                       <div className="relative">
//                         <button
//                           onMouseEnter={() => setHoveredAction(`delete-${asm.id}`)}
//                           onMouseLeave={() => setHoveredAction(null)}
//                           onClick={() => onUnassign(asm.id, asm.templateName, getAssignedToName(asm))}
//                           disabled={isUnassigning}
//                           className={`p-1 rounded transition-all ${getIconColor('delete')} disabled:opacity-50 disabled:cursor-not-allowed`}
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                         {hoveredAction === `delete-${asm.id}` && (
//                           <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
//                             Delete
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}
//     </div>
//   );
// };
 
// export default KpiAssignmentList;

import React, { useState } from 'react';
import { Eye, Trash2, ShieldAlert, Calendar, Edit, Power, PowerOff, Circle, User } from 'lucide-react';
import type { Assignment } from '../types/kpiTypes';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { formatDate } from '../utils/dateUtils';

interface KpiAssignmentListProps {
  assignments: Assignment[];
  isLoading: boolean;
  onView: (id: number) => void;
  onUnassign: (id: number, templateName: string, assignedTo: string) => void;
  onEdit?: (id: number) => void;
  onActivate?: (id: number) => void;
  onDeactivate?: (id: number) => void;
  isUnassigning?: boolean;
  onRefresh?: () => void;
}

const KpiAssignmentList: React.FC<KpiAssignmentListProps> = ({
  assignments = [],
  isLoading,
  onView,
  onUnassign,
  onEdit,
  onActivate,
  onDeactivate,
  isUnassigning,
  onRefresh,
}) => {
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);
  
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  
  const userRoleString = (() => {
    const roleData = user?.role;
    if (typeof roleData === 'object' && roleData !== null) {
      return (roleData as any).role || 'USER';
    }
    return (roleData as string) || 'USER';
  })();
  
  const isTeamManager = permissions.includes('KPI:ASSIGN_TEAM_KPI');
  const isAdmin = userRoleString === 'ADMIN' || userRoleString === 'ROLE_ADMIN' || permissions.includes('ADMIN');
  const hasEditPermission = isAdmin || permissions.includes('KPI:CREATE') || permissions.includes('KPI:UPDATE');
  const hasFullAdminAccess = (isAdmin || permissions.includes('KPI:CREATE')) && !isTeamManager;

  const getCleanName = (name?: string): string => {
    if (!name) return '';
    return name.replace(/^\d+-\s*/, '');
  };

  const getAssignedToName = (asm: Assignment) => {
    switch (asm.assignmentType) {
      case 'INDIVIDUAL':
        const rawName = asm.employeeName || `Employee #${asm.employeeId || 'N/A'}`;
        return getCleanName(rawName);
      case 'POSITION':
        return getCleanName(asm.positionName) || 'Selected Position';
      case 'DEPARTMENT':
        return getCleanName(asm.departmentName) || 'Selected Department';
      default:
        return 'N/A';
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive === undefined || isActive === null) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
          <Circle className="w-2 h-2 fill-gray-400" />
          Unknown
        </span>
      );
    }
    return isActive ? (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
        <Circle className="w-2 h-2 fill-green-500" />
        Active
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">
        <Circle className="w-2 h-2 fill-gray-400" />
        Inactive
      </span>
    );
  };

  const getIconColor = (action: string, disabled: boolean = false) => {
    if (disabled) {
      return 'text-gray-300 cursor-not-allowed';
    }
    switch (action) {
      case 'view':
        return 'text-indigo-500 hover:text-indigo-700';
      case 'edit':
        return 'text-blue-500 hover:text-blue-700';
      case 'activate':
        return 'text-green-500 hover:text-green-700';
      case 'deactivate':
        return 'text-yellow-500 hover:text-yellow-700';
      case 'delete':
        return 'text-red-500 hover:text-red-700';
      default:
        return 'text-gray-500 hover:text-gray-700';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-gray-100 rounded-xl bg-white shadow-sm">
      {assignments.length === 0 ? (
        <div className="text-center py-20 text-gray-400 bg-gray-50/30">
          <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-20 text-indigo-600" />
          <p className="font-semibold text-gray-500">No KPI assignments available to display.</p>
          <p className="text-xs text-gray-400 mt-1">
            {isTeamManager ? 'No assignments found for your team members.' : 'Click "New Assignment" to create one.'}
          </p>
        </div>
      ) : (
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50/80">
            <tr>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500 w-12">No</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">KPI Template</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned To</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Type</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Status</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned By</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Assigned At</th>
              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {assignments.map((asm: Assignment, index: number) => {
              // Check if assignment has results
              const hasResults = asm.hasResult === true;
              
              return (
                <tr key={asm.id} className="hover:bg-indigo-50/20 transition-all duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500 font-medium text-center">{index + 1}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-bold text-gray-900 leading-tight">{asm.templateName}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-indigo-500 font-medium uppercase tracking-tighter">
                          Version {asm.templateVersion || 1}
                        </span>
                        {hasResults && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-700">
                            Has Results
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-semibold text-gray-700">{getAssignedToName(asm)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
                      asm.assignmentType === 'INDIVIDUAL' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 
                      asm.assignmentType === 'DEPARTMENT' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                    }`}>
                      {asm.assignmentType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {getStatusBadge(asm.isActive ?? true)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {getCleanName(asm.createdByName) || 'System'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {formatDate(asm.createdAt) || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center items-center gap-1">
                      {/* View Button */}
                      <div className="relative">
                        <button
                          onMouseEnter={() => setHoveredAction(`view-${asm.id}`)}
                          onMouseLeave={() => setHoveredAction(null)}
                          onClick={() => onView(asm.id)}
                          className={`p-1 rounded transition-all ${getIconColor('view', false)}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {hoveredAction === `view-${asm.id}` && (
                          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
                            View
                          </div>
                        )}
                      </div>
                      
                      {/* Edit Button - Not disabled, but shows warning tooltip if hasResults */}
                      {hasEditPermission && onEdit && (
                        <div className="relative">
                          <button
                            onMouseEnter={() => setHoveredAction(`edit-${asm.id}`)}
                            onMouseLeave={() => setHoveredAction(null)}
                            onClick={() => onEdit(asm.id)}
                            className={`p-1 rounded transition-all ${getIconColor('edit', false)}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          {hoveredAction === `edit-${asm.id}` && (
                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
                              {hasResults ? 'Edit (View-only mode - Results exist)' : 'Edit'}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Activate Button */}
                      {hasFullAdminAccess && asm.isActive === false && onActivate && (
                        <div className="relative">
                          <button
                            onMouseEnter={() => setHoveredAction(`activate-${asm.id}`)}
                            onMouseLeave={() => setHoveredAction(null)}
                            onClick={() => onActivate(asm.id)}
                            className={`p-1 rounded transition-all ${getIconColor('activate', false)}`}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          {hoveredAction === `activate-${asm.id}` && (
                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
                              Activate
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Deactivate Button */}
                      {hasFullAdminAccess && asm.isActive === true && onDeactivate && (
                        <div className="relative">
                          <button
                            onMouseEnter={() => setHoveredAction(`deactivate-${asm.id}`)}
                            onMouseLeave={() => setHoveredAction(null)}
                            onClick={() => onDeactivate(asm.id)}
                            className={`p-1 rounded transition-all ${getIconColor('deactivate', false)}`}
                          >
                            <PowerOff className="w-4 h-4" />
                          </button>
                          {hoveredAction === `deactivate-${asm.id}` && (
                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
                              Deactivate
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Delete Button - Disabled if hasResults */}
                      {(hasFullAdminAccess || isTeamManager) && (
                        <div className="relative">
                          <button
                            onMouseEnter={() => setHoveredAction(`delete-${asm.id}`)}
                            onMouseLeave={() => setHoveredAction(null)}
                            onClick={() => {
                              if (!hasResults) onUnassign(asm.id, asm.templateName, getAssignedToName(asm));
                            }}
                            disabled={isUnassigning || hasResults}
                            className={`p-1 rounded transition-all ${getIconColor('delete', hasResults)}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          {hoveredAction === `delete-${asm.id}` && (
                            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-10 pointer-events-none">
                              {hasResults ? 'Cannot delete - Results exist' : 'Delete'}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default KpiAssignmentList;