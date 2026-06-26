// import React from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { ArrowLeft, Clock, Copy, Edit, Eye } from 'lucide-react';
// import { useGetKpiTemplateByIdQuery, useGetKpiVersionHistoryQuery } from '../services/kpiApi';
// import StatusBadge from '../components/StatusBadge';
// import type { KpiDetail, KpiResponse } from '../types/kpiTypes';

// const KpiTemplateDetailPage: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const templateId = Number(id);

//   const { data: template, isLoading } = useGetKpiTemplateByIdQuery(templateId, {
//     skip: !templateId,
//   });
//   const { data: versionHistory = [] } = useGetKpiVersionHistoryQuery(templateId, {
//     skip: !templateId,
//   });

//   const handleEditCurrent = () => {
//     navigate(`/kpi/templates/edit/${templateId}?mode=current`);
//   };
  
//   const handleClone = () => {
//     navigate(`/kpi/templates/edit/${templateId}?mode=clone`);
//   };

//   const handleBack = () => {
//     navigate('/kpi/templates');
//   };

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (!template) {
//     return (
//       <div className="py-12 text-center">
//         <h2 className="text-xl font-semibold text-gray-700">Template Not Found</h2>
//         <p className="mt-2 text-gray-500">The template you&apos;re looking for doesn&apos;t exist.</p>
//         <button
//           onClick={handleBack}
//           className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
//         >
//           Back to Templates
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={handleBack}
//             className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
//           >
//             <ArrowLeft className="h-5 w-5" />
//           </button>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">{template.name}</h1>
//             <div className="mt-1 flex items-center gap-3">
//               <p className="text-sm text-gray-500">Version v{template.version}</p>
//               <StatusBadge status={template.status} />
//               {template.isLatest && (
//                 <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">Latest</span>
//               )}
//             </div>
//           </div>
//         </div>
//         <div className="flex gap-3">
//           <button
//             onClick={handleEditCurrent}
//             className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
//           >
//             <Edit className="h-4 w-4" />
//             Edit Current Version
//           </button>
//           <button
//             onClick={handleClone}
//             className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
//           >
//             <Copy className="h-4 w-4" />
//             Clone to New Version
//           </button>
//         </div>
//       </div>

//       {versionHistory.length > 1 && (
//         <div className="rounded-lg border bg-white p-4 shadow">
//           <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
//             <Clock className="h-4 w-4" />
//             Version History
//           </h3>
//           <div className="space-y-2">
//             {versionHistory.map((version: KpiResponse) => (
//               <div
//                 key={version.id}
//                 className="flex items-center justify-between border-b py-2 last:border-0"
//               >
//                 <div className="flex items-center gap-3">
//                   <span className="text-sm font-medium">v{version.version}</span>
//                   {version.isLatest && (
//                     <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
//                       Current
//                     </span>
//                   )}
//                   <span className="text-sm text-gray-500">{version.name}</span>
//                   <span className="text-xs text-gray-400">
//                     {new Date(version.createdAt).toLocaleDateString()}
//                   </span>
//                 </div>
//                 <button
//                   onClick={() => navigate(`/kpi/templates/detail/${version.id}`)}
//                   className="text-gray-500 transition-colors hover:text-blue-600"
//                   title="View this version"
//                 >
//                   <Eye className="h-4 w-4" />
//                 </button>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Total KPIs</p>
//           <p className="text-2xl font-bold text-gray-900">{template.totalKpis}</p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Total Weight</p>
//           <p
//             className={`text-2xl font-bold ${
//               template.totalWeight === 100 ? 'text-green-600' : 'text-red-600'
//             }`}
//           >
//             {template.totalWeight}%
//           </p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Created By</p>
//           <p className="text-lg font-medium text-gray-900">{template.createdByAdminName}</p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Created At</p>
//           <p className="text-lg font-medium text-gray-900">
//             {new Date(template.createdAt).toLocaleDateString()}
//           </p>
//         </div>
//       </div>

//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
//         <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
//           <h2 className="text-lg font-semibold text-gray-900">KPI Details</h2>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   KPI Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Category
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Target
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Unit
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Weight %
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Priority
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Sort Order
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200 bg-white">
//               {template.kpiDetails && template.kpiDetails.length > 0 ? (
//                 template.kpiDetails.map((detail: KpiDetail, index: number) => (
//                   <tr key={`${detail.kpiName}-${detail.sortOrder ?? index}`} className="hover:bg-gray-50">
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{detail.kpiName}</td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.categoryName}
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.targetValue}
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{detail.unitName}</td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
//                       <span className={detail.weightPercent ? 'text-green-600' : 'text-gray-600'}>
//                         {detail.weightPercent}%
//                       </span>
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4">
//                       <span
//                         className={`inline-flex rounded-full px-2 py-1 text-xs font-medium
//                           ${detail.priorityLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' : ''}
//                           ${detail.priorityLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' : ''}
//                           ${detail.priorityLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : ''}
//                           ${detail.priorityLevel === 'LOWER' ? 'bg-green-100 text-green-800' : ''}`}
//                       >
//                         {detail.priorityLevel || 'MEDIUM'}
//                       </span>
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.sortOrder || index + 1}
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
//                     No KPI details found for this template.
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KpiTemplateDetailPage;



// import React from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { ArrowLeft, Clock, Copy, Edit, Eye, AlertCircle, Lock } from 'lucide-react';
// import { useGetKpiTemplateByIdQuery, useGetKpiVersionHistoryQuery } from '../services/kpiApi';
// import StatusBadge from '../components/StatusBadge';
// import type { KpiDetail, KpiResponse } from '../types/kpiTypes';

// const KpiTemplateDetailPage: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const templateId = Number(id);

//   const { data: template, isLoading } = useGetKpiTemplateByIdQuery(templateId, {
//     skip: !templateId,
//   });
//   const { data: versionHistory = [] } = useGetKpiVersionHistoryQuery(templateId, {
//     skip: !templateId,
//   });

//   // ✅ Check if template can be edited
//   const canEditCurrentVersion = () => {
//     if (!template) return false;
    
//     // Cannot edit if has results (any cycle)
//     if (template.hasResults) return false;
    
//     // Cannot edit if locked (in active cycle)
//     if (template.status === 'LOCKED') return false;
    
//     // Cannot edit if archived
//     if (template.status === 'ARCHIVED') return false;
    
//     return true;
//   };
  
//   // ✅ Check if can create new version
//   const canCreateNewVersion = () => {
//     if (!template) return false;
//     // Can always create new version except for archived
//     return template.status !== 'ARCHIVED';
//   };
  
//   // ✅ Get warning message
//   const getWarningMessage = () => {
//     if (!template) return null;
    
//     if (template.hasResults) {
//       return {
//         type: 'warning',
//         icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
//         message: 'This template has KPI values recorded and cannot be edited. Use "Clone to New Version" to make changes.'
//       };
//     }
    
//     if (template.status === 'LOCKED') {
//       return {
//         type: 'info',
//         icon: <Lock className="h-5 w-5 text-blue-500" />,
//         message: 'This template is currently used in an active appraisal cycle and cannot be edited.'
//       };
//     }
    
//     return null;
//   };

//   const handleEditCurrent = () => {
//     navigate(`/kpi/templates/edit/${templateId}?mode=current`);
//   };
  
//   const handleClone = () => {
//     navigate(`/kpi/templates/edit/${templateId}?mode=clone`);
//   };

//   const handleBack = () => {
//     navigate('/kpi/templates');
//   };

//   if (isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (!template) {
//     return (
//       <div className="py-12 text-center">
//         <h2 className="text-xl font-semibold text-gray-700">Template Not Found</h2>
//         <p className="mt-2 text-gray-500">The template you&apos;re looking for doesn&apos;t exist.</p>
//         <button
//           onClick={handleBack}
//           className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
//         >
//           Back to Templates
//         </button>
//       </div>
//     );
//   }

//   const warning = getWarningMessage();

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={handleBack}
//             className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
//           >
//             <ArrowLeft className="h-5 w-5" />
//           </button>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">{template.name}</h1>
//             <div className="mt-1 flex items-center gap-3">
//               <p className="text-sm text-gray-500">Version v{template.version}</p>
//               <StatusBadge status={template.status} />
//               {template.isLatest && (
//                 <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">Latest</span>
//               )}
//             </div>
//           </div>
//         </div>
//         <div className="flex gap-3">
//           {/* ✅ Edit button - only show if allowed */}
//           {canEditCurrentVersion() && (
//             <button
//               onClick={handleEditCurrent}
//               className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
//             >
//               <Edit className="h-4 w-4" />
//               Edit Current Version
//             </button>
//           )}
          
//           {/* ✅ Clone button - always show (except archived) */}
//           {canCreateNewVersion() && (
//             <button
//               onClick={handleClone}
//               className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
//             >
//               <Copy className="h-4 w-4" />
//               Clone to New Version
//             </button>
//           )}
//         </div>
//       </div>

//       {/* ✅ Warning message when cannot edit */}
//       {warning && (
//         <div className={`rounded-lg p-4 ${
//           warning.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' : 'bg-blue-50 border border-blue-200'
//         }`}>
//           <div className="flex items-start gap-3">
//             {warning.icon}
//             <p className={`text-sm ${
//               warning.type === 'warning' ? 'text-yellow-700' : 'text-blue-700'
//             }`}>
//               {warning.message}
//             </p>
//           </div>
//         </div>
//       )}

//       {versionHistory.length > 1 && (
//         <div className="rounded-lg border bg-white p-4 shadow">
//           <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
//             <Clock className="h-4 w-4" />
//             Version History
//           </h3>
//           <div className="space-y-2">
//             {versionHistory.map((version: KpiResponse) => (
//               <div
//                 key={version.id}
//                 className="flex items-center justify-between border-b py-2 last:border-0"
//               >
//                 <div className="flex items-center gap-3">
//                   <span className="text-sm font-medium">v{version.version}</span>
//                   {version.isLatest && (
//                     <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
//                       Current
//                     </span>
//                   )}
//                   <span className="text-sm text-gray-500">{version.name}</span>
//                   <span className="text-xs text-gray-400">
//                     {new Date(version.createdAt).toLocaleDateString()}
//                   </span>
//                 </div>
//                 <button
//                   onClick={() => navigate(`/kpi/templates/detail/${version.id}`)}
//                   className="text-gray-500 transition-colors hover:text-blue-600"
//                   title="View this version"
//                 >
//                   <Eye className="h-4 w-4" />
//                 </button>
//               </div>
//             ))}
//           </div>
//         </div>
//       )}

//       <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Total KPIs</p>
//           <p className="text-2xl font-bold text-gray-900">{template.totalKpis}</p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Total Weight</p>
//           <p
//             className={`text-2xl font-bold ${
//               template.totalWeight === 100 ? 'text-green-600' : 'text-red-600'
//             }`}
//           >
//             {template.totalWeight}%
//           </p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Created By</p>
//           <p className="text-lg font-medium text-gray-900">{template.createdByAdminName}</p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
//           <p className="text-sm text-gray-500">Created At</p>
//           <p className="text-lg font-medium text-gray-900">
//             {new Date(template.createdAt).toLocaleDateString()}
//           </p>
//         </div>
//       </div>

//       <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
//         <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
//           <h2 className="text-lg font-semibold text-gray-900">KPI Details</h2>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   KPI Name
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Category
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Target
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Unit
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Weight %
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Priority
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
//                   Sort Order
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200 bg-white">
//               {template.kpiDetails && template.kpiDetails.length > 0 ? (
//                 template.kpiDetails.map((detail: KpiDetail, index: number) => (
//                   <tr key={`${detail.kpiName}-${detail.sortOrder ?? index}`} className="hover:bg-gray-50">
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{detail.kpiName}</td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.categoryName}
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.targetValue}
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{detail.unitName}</td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm font-medium">
//                       <span className={detail.weightPercent ? 'text-green-600' : 'text-gray-600'}>
//                         {detail.weightPercent}%
//                       </span>
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4">
//                       <span
//                         className={`inline-flex rounded-full px-2 py-1 text-xs font-medium
//                           ${detail.priorityLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' : ''}
//                           ${detail.priorityLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' : ''}
//                           ${detail.priorityLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : ''}
//                           ${detail.priorityLevel === 'LOWER' ? 'bg-green-100 text-green-800' : ''}`}
//                       >
//                         {detail.priorityLevel || 'MEDIUM'}
//                       </span>
//                     </td>
//                     <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
//                       {detail.sortOrder || index + 1}
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
//                     No KPI details found for this template.
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//            </table>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KpiTemplateDetailPage;


import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Copy, Edit, Eye, AlertCircle, Lock } from 'lucide-react';
import { useGetKpiTemplateByIdQuery, useGetKpiVersionHistoryQuery } from '../services/kpiApi';
import StatusBadge from '../components/StatusBadge';
import type { KpiDetail, KpiResponse } from '../types/kpiTypes';

const KpiTemplateDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const templateId = Number(id);

  const { data: template, isLoading } = useGetKpiTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const { data: versionHistory = [] } = useGetKpiVersionHistoryQuery(templateId, {
    skip: !templateId,
  });

  // Debug log
  useEffect(() => {
    if (template) {
      console.log('🔍 Template Detail Debug:', {
        name: template.name,
        hasResults: template.hasResults,
        status: template.status,
        canEdit: !template.hasResults && template.status !== 'ARCHIVED'
      });
    }
  }, [template]);

  // ✅ Check if template can be edited
  const canEdit = () => {
    if (!template) return false;
    // Use template.hasResults directly - it's already boolean
    if (template.hasResults) return false;
    if (template.status === 'ARCHIVED') return false;
    return true;
  };
  
  // ✅ Check if can create new version
  const canCreateNewVersion = () => {
    if (!template) return false;
    return template.status !== 'ARCHIVED';
  };

  const handleEditCurrent = () => {
    if (!canEdit()) return;
    navigate(`/kpi/templates/edit/${templateId}?mode=current`);
  };
  
  const handleCreateNewVersion = () => {
    if (!canCreateNewVersion()) return;
    navigate(`/kpi/templates/edit/${templateId}?mode=clone`);
  };

  const handleBack = () => {
    //navigate('/kpi/templates');
    navigate (-1); // Go back to previous page instead of hardcoding the path
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-semibold text-gray-700">Template Not Found</h2>
        <p className="mt-2 text-gray-500">The template you&apos;re looking for doesn&apos;t exist.</p>
        <button
          onClick={handleBack}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Back to Templates
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{template.name}</h1>
            <div className="mt-1 flex items-center gap-3">
              <p className="text-sm text-gray-500">Version v{template.version}</p>
              <StatusBadge status={template.status} />
              {template.isLatest && (
                <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">Latest</span>
              )}
              {template.hasResults && (
                <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                  Has KPI values
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-3">
          {/* Edit Current Version Button */}
          <button
            onClick={handleEditCurrent}
            disabled={!canEdit()}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-white transition-colors ${
              !canEdit() 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
            title={!canEdit() && template.hasResults 
              ? 'Cannot edit - KPI values already exist. Use Create New Version.' 
              : 'Edit the current version'}
          >
            <Edit className="h-4 w-4" />
            Edit Current Version
          </button>
          
          {/* Create New Version Button */}
          <button
            onClick={handleCreateNewVersion}
            disabled={!canCreateNewVersion()}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-white transition-colors ${
              !canCreateNewVersion() 
                ? 'bg-gray-400 cursor-not-allowed' 
                : template.hasResults 
                  ? 'bg-orange-600 hover:bg-orange-700' 
                  : 'bg-green-600 hover:bg-green-700'
            }`}
            title={!canCreateNewVersion() 
              ? 'Cannot create - Template is archived' 
              : template.hasResults 
                ? 'KPI values exist. Create a new version to make changes.' 
                : 'Create a new version'}
          >
            <Copy className="h-4 w-4" />
            Create New Version
            {template.hasResults && (
              <span className="ml-1 text-xs bg-white/20 px-1.5 py-0.5 rounded">
                Recommended
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Warning for templates with results */}
      {template.hasResults && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <p className="text-sm text-yellow-700 font-medium">
                KPI values have been recorded for this template.
              </p>
              <p className="text-xs text-yellow-600 mt-1">
                The current version cannot be edited. Use "Create New Version" to make changes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Archived Warning */}
      {template.status === 'ARCHIVED' && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-gray-500 mt-0.5" />
            <p className="text-sm text-gray-600">
              This template is archived and cannot be edited or modified.
            </p>
          </div>
        </div>
      )}

      {/* Version History */}
      {versionHistory.length > 1 && (
        <div className="rounded-lg border bg-white p-4 shadow">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
            <Clock className="h-4 w-4" />
            Version History
          </h3>
          <div className="space-y-2">
            {versionHistory.map((version: KpiResponse) => (
              <div
                key={version.id}
                className="flex items-center justify-between border-b py-2 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">v{version.version}</span>
                  {version.isLatest && (
                    <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
                      Current
                    </span>
                  )}
                  <span className="text-sm text-gray-500">{version.name}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(version.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() => navigate(`/kpi/templates/detail/${version.id}`)}
                  className="text-gray-500 transition-colors hover:text-blue-600"
                  title="View this version"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
          <p className="text-sm text-gray-500">Total KPIs</p>
          <p className="text-2xl font-bold text-gray-900">{template.totalKpis}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
          <p className="text-sm text-gray-500">Total Weight</p>
          <p
            className={`text-2xl font-bold ${
              template.totalWeight === 100 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {template.totalWeight}%
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
          <p className="text-sm text-gray-500">Created By</p>
          <p className="text-lg font-medium text-gray-900">{template.createdByAdminName}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow">
          <p className="text-sm text-gray-500">Created At</p>
          <p className="text-lg font-medium text-gray-900">
            {new Date(template.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* KPI Details Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
        <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">KPI Details</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  KPI Name
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Category
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Target
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Unit
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Weight %
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  Priority
                </th>
                
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {template.kpiDetails && template.kpiDetails.length > 0 ? (
                template.kpiDetails.map((detail: KpiDetail, index: number) => (
                  <tr key={`${detail.kpiName}-${detail.sortOrder ?? index}`} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{detail.kpiName}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{detail.categoryName}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 text-right">{detail.targetValue}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">{detail.unitName}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-right">
                      <span className={detail.weightPercent ? 'text-green-600' : 'text-gray-600'}>
                        {detail.weightPercent}%
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium
                          ${detail.priorityLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' : ''}
                          ${detail.priorityLevel === 'HIGH' ? 'bg-orange-100 text-orange-800' : ''}
                          ${detail.priorityLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : ''}
                          ${detail.priorityLevel === 'LOWER' ? 'bg-green-100 text-green-800' : ''}`}
                      >
                        {detail.priorityLevel || 'MEDIUM'}
                      </span>
                    </td>
                    
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No KPI details found for this template.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default KpiTemplateDetail;