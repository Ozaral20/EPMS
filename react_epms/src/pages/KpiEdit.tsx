// // pages/KpiEdit.tsx
// import React, { useEffect, useState } from 'react';
// import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
// import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
// import { useDispatch, useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import type { KpiDetail, TemplateRequest, KpiResponse } from '../types/kpiTypes';
// import {
//   useCloneKpiTemplateMutation,
//   useGetCategoriesQuery,
//   useGetKpiTemplateByIdQuery,
//   useGetUnitsQuery,
//   useUpdateKpiCurrentVersionMutation,
//   useUpdateKpiTemplateMutation,
// } from '../services/kpiApi';
// import KpiTemplateForm from '../components/KpiTemplateForm';
// import { setCurrentTemplate } from '../features/kpi/kpiSlice';
// import Toast from '../components/Toast';

// const KpiEdit: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const dispatch = useDispatch();
//   const templateId = Number(id);

//   // ✅ Toast state
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

//   const mode = searchParams.get('mode');
//   const isEditingCurrent = mode === 'current';
//   const isCloneMode = mode === 'clone';

//   const { data: template, isLoading: isLoadingTemplate } = useGetKpiTemplateByIdQuery(templateId, {
//     skip: !templateId,
//   });
//   const { data: categories = [] } = useGetCategoriesQuery();
//   const { data: units = [] } = useGetUnitsQuery();

//   const [updateTemplate, { isLoading: isUpdating }] = useUpdateKpiTemplateMutation();
//   const [updateCurrentVersion, { isLoading: isUpdatingCurrent }] =
//     useUpdateKpiCurrentVersionMutation();
//   const [cloneTemplate, { isLoading: isCloneSubmitting }] = useCloneKpiTemplateMutation();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const adminId = user?.id;
//   const isLoading = isUpdating || isUpdatingCurrent || isCloneSubmitting;

//   // ✅ Helper function to show toast
//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//   };

//   useEffect(() => {
//     if (template) {
//       // ✅ Convert KpiResponse to KpiTemplate format for Redux
//       const templateForRedux = {
//         id: template.id,
//         name: template.name,
//         version: template.version,
//         status: template.status as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED',
//         isLatest: template.isLatest ?? false,
//         createdByAdminName: template.createdByAdminName,
//         createdAt: template.createdAt,
//         totalKpis: template.totalKpis,
//         totalWeight: template.totalWeight ?? 0,
//         kpiDetails: template.kpiDetails,
//         assignedCycleId: template.assignedCycleId,
//         assignedCycleName: template.assignedCycleName,
//       };
//       dispatch(setCurrentTemplate(templateForRedux));
//     }
//   }, [dispatch, template]);

//   const handleSubmit = async (data: { name: string; kpiDetails: KpiDetail[] }) => {
//     if (!adminId) {
//       showToast('Admin not found. Please login again.', 'error');
//       return;
//     }

//     const requestData: TemplateRequest = {
//       name: data.name,
//       createdByAdminId: adminId,
//       kpiDetails: data.kpiDetails.map((detail) => ({
//         kpiName: detail.kpiName,
//         categoryName: detail.categoryName,
//         targetValue: detail.targetValue,
//         unitName: detail.unitName,
//         weightPercent: detail.weightPercent,
//         priorityLevel: detail.priorityLevel,
//         sortOrder: detail.sortOrder,
//       })),
//     };

//     try {
//       let successMessage = '';
      
//       if (isEditingCurrent) {
//         const result = await updateCurrentVersion({ id: templateId, data: requestData }).unwrap();
//         successMessage = result.message || 'Template updated successfully';
//       } else if (isCloneMode) {
//         const result = await cloneTemplate({ id: templateId, newName: data.name }).unwrap();
//         successMessage = result.message || 'Template cloned successfully';
//       } else {
//         const result = await updateTemplate({ id: templateId, data: requestData }).unwrap();
//         successMessage = result.message || 'New version created successfully';
//       }

//       showToast(successMessage, 'success');
      
//       // ✅ Navigate after short delay to show toast
//       setTimeout(() => {
//         navigate('/kpi/templates');
//       }, 1500);
//     } catch (error: any) {
//       console.error('Operation failed:', error);
//       const errorMessage = error?.data?.message || 'Operation failed';
//       showToast(errorMessage, 'error');
//     }
//   };

//   const handleCancel = () => {
//     navigate('/kpi/templates');
//   };

//   if (isLoadingTemplate) {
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
//         <p className="mt-2 text-gray-500">The template you're looking for doesn't exist.</p>
//         <button
//           onClick={() => navigate('/kpi/templates')}
//           className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
//         >
//           Back to Templates
//         </button>
//       </div>
//     );
//   }

//   // Prepare initial data
//   const initialData = {
//     name: isCloneMode ? `${template.name} (Clone)` : template.name,
//     kpiDetails: template.kpiDetails || [],
//   };

//   const getTitle = () => {
//     if (isEditingCurrent) return 'Edit Current Version';
//     if (isCloneMode) return 'Clone to New Version';
//     return 'Create New Version';
//   };

//   const getButtonText = () => {
//     if (isLoading) return 'Saving...';
//     if (isEditingCurrent) return 'Save Changes';
//     return 'Create New Version';
//   };

//   const getDescription = () => {
//     if (isEditingCurrent) {
//       return `Editing current version: ${template.name} (v${template.version}) - Version will remain the same`;
//     }
//     if (isCloneMode) {
//       return `Cloning from: ${template.name} (v${template.version}) -> New version will be v${template.version + 1}`;
//     }
//     return `Creating new version from: ${template.name} (v${template.version}) -> v${template.version + 1}`;
//   };

//   return (
//     <div className="space-y-6">
//       {/* ✅ Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Warning for editing current version */}
//       {isEditingCurrent && (
//         <div className="mb-4 flex items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
//           <AlertCircle className="mt-0.5 h-4 w-4 text-yellow-600" />
//           <div className="text-sm text-yellow-700">
//             <strong>Editing current version.</strong> This will NOT create a new version. Previous
//             appraisal data will NOT be affected.
//           </div>
//         </div>
//       )}

//       {/* Info for clone mode */}
//       {isCloneMode && (
//         <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
//           <AlertCircle className="mt-0.5 h-4 w-4 text-blue-600" />
//           <div className="text-sm text-blue-700">
//             <strong>Cloning template.</strong> Review the data below and click "Create New
//             Version" to save as a new version. All KPI details will be copied.
//           </div>
//         </div>
//       )}

//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={handleCancel}
//             className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
//           >
//             <ArrowLeft className="h-5 w-5" />
//           </button>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">{getTitle()}</h1>
//             <p className="mt-1 text-sm text-gray-500">{getDescription()}</p>
//           </div>
//         </div>
//         <button
//           form="kpi-template-form"
//           type="submit"
//           disabled={isLoading}
//           className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
//         >
//           <Save className="h-4 w-4" />
//           {getButtonText()}
//         </button>
//       </div>

//       {/* Form */}
//       <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
//         <KpiTemplateForm
//           id="kpi-template-form"
//           initialData={initialData}
//           categories={categories}
//           units={units}
//           isLoading={isLoading}
//           onSubmit={handleSubmit}
//           onCancel={handleCancel}
//         />
//       </div>
//     </div>
//   );
// };

// export default KpiEdit;

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import type { KpiDetail, TemplateRequest } from '../types/kpiTypes';
import {
  useUpdateKpiTemplateMutation,        // ✅ For creating new version (clone)
  useGetCategoriesQuery,
  useGetKpiTemplateByIdQuery,
  useGetUnitsQuery,
  useUpdateKpiCurrentVersionMutation,   // ✅ For editing current version
} from '../services/kpiApi';
import KpiTemplateForm from '../components/KpiTemplateForm';
import { setCurrentTemplate } from '../features/kpi/kpiSlice';
import Toast from '../components/Toast';

const KpiEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const templateId = Number(id);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const mode = searchParams.get('mode');
  const isEditingCurrent = mode === 'current';     // Edit current version
  const isCreatingNewVersion = !isEditingCurrent;  // Create new version (clone)

  const { data: template, isLoading: isLoadingTemplate } = useGetKpiTemplateByIdQuery(templateId, {
    skip: !templateId,
  });
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: units = [] } = useGetUnitsQuery();

  // ✅ updateCurrentVersion - for editing current version in place
  const [updateCurrentVersion, { isLoading: isUpdatingCurrent }] = useUpdateKpiCurrentVersionMutation();
  
  // ✅ updateTemplate - for creating new version (clone)
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateKpiTemplateMutation();

  const user = useSelector((state: RootState) => state.auth.user);
  const adminId = user?.id;
  const isLoading = isUpdatingCurrent || isUpdating;

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (template) {
      const templateForRedux = {
        id: template.id,
        name: template.name,
        version: template.version,
        status: template.status as 'ACTIVE' | 'INACTIVE' | 'ARCHIVED' | 'LOCKED',
        isLatest: template.isLatest ?? false,
        createdByAdminName: template.createdByAdminName,
        createdAt: template.createdAt,
        totalKpis: template.totalKpis,
        totalWeight: template.totalWeight ?? 0,
        kpiDetails: template.kpiDetails,
        assignedCycleId: template.assignedCycleId,
        assignedCycleName: template.assignedCycleName,
      };
      dispatch(setCurrentTemplate(templateForRedux));
    }
  }, [dispatch, template]);

  const handleSubmit = async (data: { name: string; kpiDetails: KpiDetail[] }) => {
    if (!adminId) {
      showToast('Admin not found. Please login again.', 'error');
      return;
    }

    // Validate at least one KPI
    if (!data.kpiDetails || data.kpiDetails.length === 0) {
      showToast('Please add at least one KPI detail.', 'error');
      return;
    }

    // Validate duplicate KPI names
    const kpiNames = data.kpiDetails.map(d => d.kpiName);
    const uniqueNames = new Set(kpiNames);
    if (uniqueNames.size !== kpiNames.length) {
      showToast('Duplicate KPI names are not allowed in the same template.', 'error');
      return;
    }

    // Validate total weight
    const totalWeight = data.kpiDetails.reduce((sum, detail) => sum + (detail.weightPercent || 0), 0);
    if (totalWeight !== 100) {
      showToast(`Total weight must be exactly 100%. Current total: ${totalWeight}%`, 'error');
      return;
    }

    // Check if trying to edit current version that has results
    if (isEditingCurrent && template?.hasResults) {
      showToast(
        'Cannot edit current version because KPI values have already been recorded. Please use "Create New Version" instead.',
        'error'
      );
      return;
    }

    const requestData: TemplateRequest = {
      name: data.name,
      createdByAdminId: adminId,
      kpiDetails: data.kpiDetails.map((detail) => ({
        kpiName: detail.kpiName,
        categoryName: detail.categoryName,
        targetValue: detail.targetValue,
        unitName: detail.unitName,
        weightPercent: detail.weightPercent,
        priorityLevel: detail.priorityLevel,
        sortOrder: detail.sortOrder,
      })),
    };

    try {
      let successMessage = '';
      
      if (isEditingCurrent) {
        // ✅ Edit current version in place
        const result = await updateCurrentVersion({ id: templateId, data: requestData }).unwrap();
        successMessage = result.message || 'Template updated successfully';
      } else {
        // ✅ Create new version (clone) - uses updateTemplate which creates new version
        const result = await updateTemplate({ id: templateId, data: requestData }).unwrap();
        successMessage = result.message || 'New version created successfully';
      }

      showToast(successMessage, 'success');
      
      setTimeout(() => {
        navigate('/kpi/templates');
      }, 1500);
    } catch (error: any) {
      console.error('Operation failed:', error);
      const errorMessage = error?.data?.message || 'Operation failed';
      showToast(errorMessage, 'error');
    }
  };

  const handleCancel = () => {
    navigate('/kpi/templates');
  };

  if (isLoadingTemplate) {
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
        <p className="mt-2 text-gray-500">The template you're looking for doesn't exist.</p>
        <button
          // onClick={() => navigate('/kpi/templates')}
          onClick={() => navigate(-1)}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          Back to Templates
        </button>
      </div>
    );
  }

  const initialData = {
    name: isCreatingNewVersion ? `${template.name} (New Version)` : template.name,
    kpiDetails: template.kpiDetails || [],
  };

  const getTitle = () => {
    if (isEditingCurrent) return 'Edit Current Version';
    return 'Create New Version';
  };

  const getButtonText = () => {
    if (isLoading) return 'Saving...';
    if (isEditingCurrent) return 'Save Changes';
    return 'Create New Version';
  };

  const getDescription = () => {
    if (isEditingCurrent) {
      return `Editing current version: ${template.name} (v${template.version}) - Version will remain the same`;
    }
    return `Creating new version from: ${template.name} (v${template.version}) -> New version will be v${template.version + 1}`;
  };

  const canEditCurrent = !template.hasResults && template.status !== 'LOCKED' && template.status !== 'ARCHIVED';

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Warning for editing current version */}
      {isEditingCurrent && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
          <AlertCircle className="mt-0.5 h-4 w-4 text-yellow-600" />
          <div className="text-sm text-yellow-700">
            <strong>Editing current version.</strong> This will NOT create a new version. Previous
            appraisal data will NOT be affected.
          </div>
        </div>
      )}

      {/* Warning when cannot edit current version */}
      {isEditingCurrent && !canEditCurrent && template.hasResults && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <AlertCircle className="mt-0.5 h-4 w-4 text-red-600" />
          <div className="text-sm text-red-700">
            <strong>Cannot edit current version.</strong> This template has KPI values recorded.
            Please use "Create New Version" instead.
          </div>
        </div>
      )}

      {/* Info for creating new version */}
      {isCreatingNewVersion && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3">
          <AlertCircle className="mt-0.5 h-4 w-4 text-blue-600" />
          <div className="text-sm text-blue-700">
            <strong>Creating new version.</strong> Review the data below and click "Create New
            Version" to save as a new version. All KPI details will be copied.
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{getTitle()}</h1>
            <p className="mt-1 text-sm text-gray-500">{getDescription()}</p>
          </div>
        </div>
        <button
          form="kpi-template-form"
          type="submit"
          disabled={isLoading || (isEditingCurrent && !canEditCurrent)}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {getButtonText()}
        </button>
      </div>

      {/* Form */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
        <KpiTemplateForm
          id="kpi-template-form"
          initialData={initialData}
          categories={categories}
          units={units}
          isLoading={isLoading}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default KpiEdit;