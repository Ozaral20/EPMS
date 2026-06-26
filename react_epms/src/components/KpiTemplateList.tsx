

//latest
// components/KpiTemplateList.tsx

// import React from 'react';
// import { Edit, Eye, Trash2, Copy, Power, PowerOff, AlertTriangle, Lock, Archive, RotateCcw } from 'lucide-react';
// import StatusBadge from './StatusBadge';
// import type { KpiResponse } from '../types/kpiTypes';

// interface KpiTemplateListProps {
//   templates: KpiResponse[];
//   isLoading: boolean;
//   onEditCurrent: (id: number) => void;
//   onCreateNewVersion: (id: number) => void;
//   onView: (id: number) => void;
//   onDelete: (id: number) => void;
//   onActivate: (id: number) => void;
//   onDeactivate: (id: number) => void;
//   onRestore?: (id: number) => void;  // ✅ ADD THIS
//   canEditTemplate?: (template: KpiResponse) => boolean;
//   canCloneTemplate?: (template: KpiResponse) => boolean;
//   canDeleteTemplate?: (template: KpiResponse) => boolean;
//   canActivateTemplate?: (template: KpiResponse) => boolean;
//   canDeactivateTemplate?: (template: KpiResponse) => boolean;
//   canRestoreTemplate?: (template: KpiResponse) => boolean;  // ✅ ADD THIS
//   hasCreatePermission: boolean;
//   hasDeletePermission: boolean;
// }

// const KpiTemplateList: React.FC<KpiTemplateListProps> = ({
//   templates,
//   isLoading,
//   onEditCurrent,
//   onCreateNewVersion,
//   onView,
//   onDelete,
//   onActivate,
//   onDeactivate,
//   onRestore,  // ✅ ADD THIS
//   canEditTemplate,
//   canCloneTemplate,
//   canDeleteTemplate,
//   canActivateTemplate,
//   canDeactivateTemplate,
//   canRestoreTemplate,  // ✅ ADD THIS
//   hasCreatePermission,
//   hasDeletePermission,
// }) => {
//   // Default permission checks if not provided
//   const defaultCanEdit = (template: KpiResponse) => {
//     if (template.hasResults) return false;
//     if (template.status === 'LOCKED') return false;
//     if (template.status === 'ARCHIVED') return false;
//     return true;
//   };

//   const defaultCanClone = (template: KpiResponse) => {
//     return template.status !== 'ARCHIVED';
//   };

//   const defaultCanDelete = (template: KpiResponse) => {
//     if (template.hasResults) return false;
//     if (template.status === 'LOCKED') return false;
//     if (template.status === 'ARCHIVED') return false;
//     return true;
//   };

//   const defaultCanActivate = (template: KpiResponse) => {
//     return template.status === 'INACTIVE';
//   };

//   const defaultCanDeactivate = (template: KpiResponse) => {
//     return template.status === 'ACTIVE' && !template.hasResults;
//   };

//   // ✅ Default can restore - only ARCHIVED templates
//   const defaultCanRestore = (template: KpiResponse) => {
//     return template.status === 'ARCHIVED';
//   };

//   const getEditDisabledReason = (template: KpiResponse) => {
//     if (template.hasResults) return 'Cannot edit - KPI values already exist. Use "Create New Version" instead.';
//     if (template.status === 'ARCHIVED') return 'Cannot edit - Template is archived';
//     return '';
//   };

//   const getCloneDisabledReason = (template: KpiResponse) => {
//     if (template.status === 'ARCHIVED') return 'Cannot clone - Template is archived';
//     return '';
//   };

//   const getDeleteDisabledReason = (template: KpiResponse) => {
//     if (template.hasResults) return 'Cannot delete - KPI values already exist';
//     if (template.status === 'ARCHIVED') return 'Cannot delete - Template is archived';
//     return '';
//   };

//   const getDeactivateDisabledReason = (template: KpiResponse) => {
//     if (template.hasResults) return 'Cannot deactivate - Template has KPI values';
//     return '';
//   };

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-8">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (templates.length === 0) {
//     return (
//       <div className="text-center py-8 text-gray-500">
//         No KPI templates found. Click "Create Template" to add one.
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto">
//       <table className="min-w-full divide-y divide-gray-200">
//         <thead className="bg-gray-50">
//           <tr>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Name
//             </th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Version
//             </th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Status
//             </th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Total KPIs
//             </th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Total Weight
//             </th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Created By
//             </th>
//             <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//               Actions
//             </th>
//           </tr>
//         </thead>
//         <tbody className="bg-white divide-y divide-gray-200">
//           {templates.map((template) => {
//             const canEdit = canEditTemplate ? canEditTemplate(template) : defaultCanEdit(template);
//             const canClone = canCloneTemplate ? canCloneTemplate(template) : defaultCanClone(template);
//             const canDel = canDeleteTemplate ? canDeleteTemplate(template) : defaultCanDelete(template);
//             const canActivateTemplateFn = canActivateTemplate ? canActivateTemplate(template) : defaultCanActivate(template);
//             const canDeactivateTemplateFn = canDeactivateTemplate ? canDeactivateTemplate(template) : defaultCanDeactivate(template);
//             const canRestore = canRestoreTemplate ? canRestoreTemplate(template) : defaultCanRestore(template);
            
//             return (
//               <tr key={template.id} className="hover:bg-gray-50">
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-medium text-gray-900">{template.name}</div>
//                   <div className="flex flex-wrap gap-1 mt-1">
//                     {template.hasResults && (
//                       <span className="inline-flex items-center gap-1 text-xs text-yellow-600 bg-yellow-50 px-1 py-0.5 rounded">
//                         <AlertTriangle className="w-3 h-3" />
//                         Has KPI values
//                       </span>
//                     )}
//                     {template.status === 'LOCKED' && (
//                       <span className="inline-flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-1 py-0.5 rounded">
//                         <Lock className="w-3 h-3" />
//                         Locked
//                       </span>
//                     )}
//                     {template.status === 'ARCHIVED' && (
//                       <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 px-1 py-0.5 rounded">
//                         <Archive className="w-3 h-3" />
//                         Archived
//                       </span>
//                     )}
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">v{template.version}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <StatusBadge status={template.status} />
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">{template.totalKpis}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="flex items-center gap-1">
//                     <span className={`text-sm font-medium ${(template.totalWeight ?? 0) === 100 ? 'text-green-600' : 'text-red-600'}`}>
//                       {(template.totalWeight ?? 0)}%
//                     </span>
//                     {(template.totalWeight ?? 0) !== 100 && (
//                       <span title="Total weight must be 100%">
//                         <AlertTriangle className="w-4 h-4 text-red-500" />
//                       </span>
//                     )}
//                   </div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">{template.createdByAdminName}</div>
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                   <div className="flex items-center justify-end gap-2">
//                     {/* View button - always visible */}
//                     <button
//                       onClick={() => onView(template.id)}
//                       className="text-gray-500 hover:text-gray-700"
//                       title="View Details"
//                     >
//                       <Eye className="w-4 h-4" />
//                     </button>
                    
//                     {/* Edit Current Version button */}
//                     {/* {hasCreatePermission && canEdit && (
//                       <button
//                         onClick={() => onEditCurrent(template.id)}
//                         className="text-blue-500 hover:text-blue-700"
//                         title="Edit Current Version"
//                       >
//                         <Edit className="w-4 h-4" />
//                       </button>
//                     )}
//                     {hasCreatePermission && !canEdit && template.status !== 'ARCHIVED' && (
//                       <button
//                         disabled
//                         className="text-gray-300 cursor-not-allowed"
//                         title={getEditDisabledReason(template)}
//                       >
//                         <Edit className="w-4 h-4" />
//                       </button>
//                     )} */}
//                     {/* EDIT BUTTON - DIRECT CHECK */}
//                       {/* Edit Current Version button - THIS WORKS */}
// {hasCreatePermission && canEdit && (
//   <button
//     onClick={() => onEditCurrent(template.id)}
//     className="text-blue-500 hover:text-blue-700"
//     title="Edit Current Version"
//   >
//     <Edit className="w-4 h-4" />
//   </button>
// )}
// {hasCreatePermission && !canEdit && template.status !== 'ARCHIVED' && (
//   <button
//     disabled
//     className="text-gray-300 cursor-not-allowed"
//     title={getEditDisabledReason(template)}
//   >
//     <Edit className="w-4 h-4" />
//   </button>
// )}
                    
//                     {/* Create New Version button (Clone) */}
//                     {hasCreatePermission && canClone && (
//                       <button
//                         onClick={() => onCreateNewVersion(template.id)}
//                         className={`${template.hasResults ? 'text-orange-500 hover:text-orange-700' : 'text-purple-500 hover:text-purple-700'}`}
//                         title={template.hasResults ? "Create New Version (Recommended - KPI values exist)" : "Create New Version"}
//                       >
//                         <Copy className="w-4 h-4" />
//                         {template.hasResults && (
//                           <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
//                         )}
//                       </button>
//                     )}
                    
//                     {/* ✅ RESTORE button - for ARCHIVED templates */}
//                     {hasCreatePermission && canRestore && onRestore && (
//                       <button
//                         onClick={() => onRestore(template.id)}
//                         className="text-green-500 hover:text-green-700"
//                         title="Restore from Archive"
//                       >
//                         <RotateCcw className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {/* Activate button - only for INACTIVE templates (not archived) */}
//                     {hasCreatePermission && canActivateTemplateFn && template.status !== 'ARCHIVED' && (
//                       <button
//                         onClick={() => onActivate(template.id)}
//                         className="text-green-500 hover:text-green-700"
//                         title="Activate"
//                       >
//                         <Power className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {/* Deactivate button - only for ACTIVE templates without results */}
//                     {hasCreatePermission && canDeactivateTemplateFn && template.status !== 'ARCHIVED' && (
//                       <button
//                         onClick={() => onDeactivate(template.id)}
//                         className="text-yellow-500 hover:text-yellow-700"
//                         title="Deactivate"
//                       >
//                         <PowerOff className="w-4 h-4" />
//                       </button>
//                     )}
//                     {hasCreatePermission && template.status === 'ACTIVE' && template.hasResults && (
//                       <button
//                         disabled
//                         className="text-gray-300 cursor-not-allowed"
//                         title={getDeactivateDisabledReason(template)}
//                       >
//                         <PowerOff className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {/* Delete button - only for ADMIN and deletable templates */}
//                     {hasDeletePermission && canDel && (
//                       <button
//                         onClick={() => onDelete(template.id)}
//                         className="text-red-500 hover:text-red-700"
//                         title="Delete"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     )}
//                     {hasDeletePermission && !canDel && template.status !== 'ARCHIVED' && (
//                       <button
//                         disabled
//                         className="text-gray-300 cursor-not-allowed"
//                         title={getDeleteDisabledReason(template)}
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     )}
//                   </div>
//                 </td>
//                 </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default KpiTemplateList;




// // components/KpiTemplateList.tsx

// import React from 'react';
// import { Eye, Edit, Copy, Power, PowerOff, Trash2, RotateCcw, AlertTriangle, Archive } from 'lucide-react';
// import type { KpiResponse } from '../types/kpiTypes';

// interface KpiTemplateListProps {
//   templates: KpiResponse[];
//   isLoading: boolean;
//   onEditCurrent: (id: number) => void;
//   onCreateNewVersion: (id: number) => void;
//   onView: (id: number) => void;
//   onDelete: (id: number) => void;
//   onActivate: (id: number) => void;
//   onDeactivate: (id: number) => void;
//   onRestore: (id: number, name: string) => void;
//   hasCreatePermission: boolean;
//   hasDeletePermission: boolean;
// }

// const KpiTemplateList: React.FC<KpiTemplateListProps> = ({
//   templates,
//   isLoading,
//   onEditCurrent,
//   onCreateNewVersion,
//   onView,
//   onDelete,
//   onActivate,
//   onDeactivate,
//   onRestore,
//   hasCreatePermission,
//   hasDeletePermission,
// }) => {
//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-8">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (templates.length === 0) {
//     return (
//       <div className="text-center py-8 text-gray-500">
//         No KPI templates found. Click "Create Template" to add one.
//       </div>
//     );
//   }

//   return (
//     <div className="overflow-x-auto">
//       <table className="min-w-full divide-y divide-gray-200">
//         <thead className="bg-gray-50">
//           <tr>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Version</th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total KPIs</th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Weight</th>
//             <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created By</th>
//             <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
//           </tr>
//         </thead>
//         <tbody className="bg-white divide-y divide-gray-200">
//           {templates.map((template) => {
//             const isArchived = template.status === 'ARCHIVED';
//             const hasResults = template.hasResults === true;
            
//             return (
//               <tr key={template.id} className="hover:bg-gray-50">
//                 {/* ==================== NAME COLUMN WITH BADGES ==================== */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm font-medium text-gray-900">{template.name}</div>
//                   <div className="flex flex-wrap gap-1 mt-1">
//                     {/* ✅ Show "Has KPI values" badge when hasResults = true */}
//                     {hasResults && !isArchived && (
//                       <span className="inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
//                         <AlertTriangle className="w-3 h-3" />
//                         Has KPI values
//                       </span>
//                     )}
//                     {isArchived && (
//                       <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
//                         <Archive className="w-3 h-3" />
//                         Archived
//                       </span>
//                     )}
//                   </div>
//                 </td>
                
//                 {/* Version */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">v{template.version}</div>
//                 </td>
                
//                 {/* Status */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   {template.status === 'ACTIVE' && <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">● Active</span>}
//                   {template.status === 'INACTIVE' && <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">● Inactive</span>}
//                   {template.status === 'ARCHIVED' && <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">● Archived</span>}
//                 </td>
                
//                 {/* Total KPIs */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">{template.totalKpis}</div>
//                 </td>
                
//                 {/* Total Weight */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="flex items-center gap-1">
//                     <span className={`text-sm font-medium ${(template.totalWeight ?? 0) === 100 ? 'text-green-600' : 'text-red-600'}`}>
//                       {(template.totalWeight ?? 0)}%
//                     </span>
//                     {(template.totalWeight ?? 0) !== 100 && (
//                       <span title="Total weight must be 100%">
//                         <AlertTriangle className="w-4 h-4 text-red-500" />
//                       </span>
//                     )}
//                   </div>
//                 </td>
                
//                 {/* Created By */}
//                 <td className="px-6 py-4 whitespace-nowrap">
//                   <div className="text-sm text-gray-500">{template.createdByAdminName}</div>
//                 </td>
                
//                 {/* ==================== ACTIONS COLUMN ==================== */}
//                 <td className="px-6 py-2 whitespace-nowrap text-right">
//                   <div className="flex items-center justify-end ">
                    
//                     {/* 1. VIEW BUTTON - Always visible */}
//                     <button
//                       onClick={() => onView(template.id)}
//                       className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
//                       title="View Details"
//                     >
//                       <Eye className="w-4 h-4" />
//                     </button>
                    
//                     {/* ============ ARCHIVED TEMPLATES ============ */}
//                     {isArchived && hasCreatePermission && (
//                       <button
//                         onClick={() => onRestore(template.id, template.name)}
//                         className="p-1 text-green-600 hover:text-green-800 transition-colors"
//                         title="Restore from Archive"
//                       >
//                         <RotateCcw className="w-4 h-4" />
//                       </button>
//                     )}
                    
//                     {/* ============ NON-ARCHIVED TEMPLATES ============ */}
//                     {!isArchived && (
//                       <>
//                         {/* 2. EDIT BUTTON - GRAY & DISABLED when hasResults = true */}
//                         {hasCreatePermission && (
//                           hasResults ? (
//                             <button
//                               disabled
//                               className="p-1 text-gray-300 cursor-not-allowed"
//                               title="Cannot edit - KPI values already exist. Use 'Create New Version'"
//                             >
//                               <Edit className="w-4 h-4" />
//                             </button>
//                           ) : (
//                             <button
//                               onClick={() => onEditCurrent(template.id)}
//                               className="p-1 text-blue-500 hover:text-blue-700 transition-colors"
//                               title="Edit Current Version"
//                             >
//                               <Edit className="w-4 h-4" />
//                             </button>
//                           )
//                         )}
                        
//                         {/* 3. CLONE BUTTON - ORANGE when hasResults = true (Recommended) */}
//                         {hasCreatePermission && (
//                           <button
//                             onClick={() => onCreateNewVersion(template.id)}
//                             className={`p-1 transition-colors relative ${
//                               hasResults 
//                                 ? 'text-orange-500 hover:text-orange-700 font-medium' 
//                                 : 'text-purple-500 hover:text-purple-700'
//                             }`}
//                             title={hasResults ? "Create New Version (Recommended)" : "Create New Version"}
//                           >
//                             <Copy className="w-4 h-4" />
                            
//                           </button>
//                         )}
                        
//                         {/* 4. ACTIVATE BUTTON - Only for INACTIVE templates */}
//                         {hasCreatePermission && template.status === 'INACTIVE' && (
//                           <button
//                             onClick={() => onActivate(template.id)}
//                             className="p-1 text-green-500 hover:text-green-700 transition-colors"
//                             title="Activate Template"
//                           >
//                             <Power className="w-4 h-4" />
//                           </button>
//                         )}
                        
//                         {/* 5. DEACTIVATE BUTTON - Only for ACTIVE templates */}
//                         {hasCreatePermission && template.status === 'ACTIVE' && (
//                           hasResults ? (
//                             <button
//                               disabled
//                               className="p-1 text-gray-300 cursor-not-allowed"
//                               title="Cannot deactivate - Template has KPI values"
//                             >
//                               <PowerOff className="w-4 h-4" />
//                             </button>
//                           ) : (
//                             <button
//                               onClick={() => onDeactivate(template.id)}
//                               className="p-1 text-yellow-500 hover:text-yellow-700 transition-colors"
//                               title="Deactivate Template"
//                             >
//                               <PowerOff className="w-4 h-4" />
//                             </button>
//                           )
//                         )}
                        
//                         {/* 6. DELETE BUTTON - Only if no results */}
//                         {hasDeletePermission && !hasResults && (
//                           <button
//                             onClick={() => onDelete(template.id)}
//                             className="p-1 text-red-500 hover:text-red-700 transition-colors"
//                             title="Delete Template"
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </button>
//                         )}
//                       </>
//                     )}
//                   </div>
//                 </td>
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default KpiTemplateList;



// components/KpiTemplateList.tsx

import React from 'react';
import { Eye, Edit, Copy, Power, PowerOff, Trash2, RotateCcw, AlertTriangle, Archive } from 'lucide-react';
import type { KpiResponse } from '../types/kpiTypes';
import { formatDate } from '../utils/dateUtils';
interface KpiTemplateListProps {
  templates?: KpiResponse[];
  isLoading?: boolean;
  onEditCurrent: (id: number) => void;
  onCreateNewVersion: (id: number) => void;
  onView: (id: number) => void;
  onDelete: (id: number) => void;
  onActivate: (id: number) => void;
  onDeactivate: (id: number) => void;
  onRestore: (id: number, name: string) => void;
  hasCreatePermission: boolean;
  hasDeletePermission: boolean;
  startIndex?: number;
}

const KpiTemplateList: React.FC<KpiTemplateListProps> = ({
  templates = [],
  isLoading = false,
  onEditCurrent,
  onCreateNewVersion,
  onView,
  onDelete,
  onActivate,
  onDeactivate,
  onRestore,
  hasCreatePermission,
  hasDeletePermission,
  startIndex = 0,
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!templates || templates.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No KPI templates found.
      </div>
    );
  }

 

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {/* Row Number Column - Added */}
            <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
              NO
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Template Name
            </th>
            {/* Version Column - CENTER aligned */}
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
              Version
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
              Status
            </th>
            {/* Total KPIs - RIGHT aligned */}
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
              Total KPIs
            </th>
            {/* Total Weight - RIGHT aligned */}
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
              Total Weight
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created By
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
              Created At
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {templates.map((template, index) => {
            const isArchived = template?.status === 'ARCHIVED';
            const hasResults = template?.hasResults === true;
            const rowNumber = startIndex + index + 1;
            
            return (
              <tr key={template?.id || index} className="hover:bg-gray-50 transition-colors duration-150">
                {/* Row Number Column - CENTER aligned */}
                <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                  {rowNumber}
                </td>
                
                {/* Template Name with Badges - LEFT aligned */}
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-gray-900">{template?.name || 'Unknown'}</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {hasResults && !isArchived && (
                      <span className="inline-flex items-center gap-1 text-xs text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" />
                        Has KPI values
                      </span>
                    )}
                    {isArchived && (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                        <Archive className="w-3 h-3" />
                        Archived
                      </span>
                    )}
                  </div>
                </td>
                
                {/* Version Column - CENTER aligned */}
                <td className="px-4 py-4 whitespace-nowrap text-center">
                  <span className="inline-flex items-center justify-center px-2 py-1 rounded-md bg-gray-100 text-gray-700 font-mono text-xs">
                    v{template?.version || 1}
                  </span>
                </td>
                
                {/* Status Column - LEFT aligned */}
                <td className="px-4 py-4 whitespace-nowrap">
                  {template?.status === 'ACTIVE' && (
                    <span className="inline-flex items-center px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1"></span>
                      Active
                    </span>
                  )}
                  {template?.status === 'INACTIVE' && (
                    <span className="inline-flex items-center px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1"></span>
                      Inactive
                    </span>
                  )}
                  {template?.status === 'ARCHIVED' && (
                    <span className="inline-flex items-center px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-500 mr-1"></span>
                      Archived
                    </span>
                  )}
                </td>
                
                {/* Total KPIs Column - RIGHT aligned */}
                <td className="px-4 py-4 whitespace-nowrap text-right">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 text-blue-600 font-semibold text-sm">
                    {template?.totalKpis || 0}
                  </span>
                </td>
                
                {/* Total Weight Column - RIGHT aligned */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex flex-col items-end">
                    <span className={`text-sm font-bold ${(template?.totalWeight ?? 0) === 100 ? 'text-green-600' : 'text-red-600'}`}>
                      {(template?.totalWeight ?? 0)}%
                    </span>
                    {(template?.totalWeight ?? 0) !== 100 && (
                      <span className="text-xs text-red-500 mt-0.5">Invalid</span>
                    )}
                    
                  </div>
                </td>
                
                {/* Created By - LEFT aligned */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-700">{template?.createdByAdminName || 'System'}</div>
                </td>
                
                {/* Created At - RIGHT aligned */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
  <div className="text-sm text-gray-500">
    {formatDate(template?.createdAt)}</div>
</td>
                {/* Actions - RIGHT aligned */}
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onView(template?.id)}
                      className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    
                    {isArchived && hasCreatePermission && (
                      <button
                        onClick={() => onRestore(template?.id, template?.name || 'template')}
                        className="p-1 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                        title="Restore from Archive"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                    
                    {!isArchived && (
                      <>
                        {hasCreatePermission && (
                          hasResults ? (
                            <button
                              disabled
                              className="p-1 text-gray-300  rounded-lg"
                              title="Cannot edit "
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => onEditCurrent(template?.id)}
                              className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit Current Version"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )
                        )}
                        
                        {hasCreatePermission && (
                          <button
                            onClick={() => onCreateNewVersion(template?.id)}
                            className={`p-1 rounded-lg transition-colors relative ${
                              hasResults 
                                ? 'text-orange-600 hover:text-orange-800 hover:bg-orange-50' 
                                : 'text-purple-600 hover:text-purple-800 hover:bg-purple-50'
                            }`}
                            title={hasResults ? "Create New Version (Recommended)" : "Create New Version"}
                          >
                            <Copy className="w-4 h-4" />
                            
                          </button>
                        )}
                        
                        {hasCreatePermission && template?.status === 'INACTIVE' && (
                          <button
                            onClick={() => onActivate(template?.id)}
                            className="p-1 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                            title="Activate Template"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        )}
                        
                        {hasCreatePermission && template?.status === 'ACTIVE' && (
                          hasResults ? (
                            <button
                              disabled
                              className="p-1 text-gray-300 rounded-lg"
                              title="Cannot deactivate"
                            >
                              <PowerOff className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => onDeactivate(template?.id)}
                              className="p-1 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50 rounded-lg transition-colors"
                              title="Deactivate Template"
                            >
                              <PowerOff className="w-4 h-4" />
                            </button>
                          )
                        )}
                        
                        {hasDeletePermission && !hasResults && template?.status !== 'ARCHIVED' && (
                          <button
                            onClick={() => onDelete(template?.id)}
                            className="p-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Template"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default KpiTemplateList;