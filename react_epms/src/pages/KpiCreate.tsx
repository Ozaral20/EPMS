// // pages/KpiCreate.tsx
// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { ArrowLeft, Save } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {
//   useCreateKpiTemplateMutation,
//   useGetCategoriesQuery,
//   useGetUnitsQuery,
// } from '../services/kpiApi';
// import KpiTemplateForm from '../components/KpiTemplateForm';
// import Toast from '../components/Toast';  // ✅ ADD TOAST

// const KpiCreate: React.FC = () => {
//   const navigate = useNavigate();
  
//   // ✅ Toast state
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
//   // Queries
//   const { data: categories = [] } = useGetCategoriesQuery();
//   const { data: units = [] } = useGetUnitsQuery();
  
//   // Mutation
//   const [createTemplate, { isLoading: isCreating }] = useCreateKpiTemplateMutation();

//   const user = useSelector((state: RootState) => state.auth.user);
//   const adminId = user?.id;

//   // ✅ Helper function to show toast
//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//   };

//   const handleSubmit = async (data: { name: string; kpiDetails: any[] }) => {
//     if (!adminId) {
//       showToast('Admin not found. Please login again.', 'error');
//       return;
//     }

//     // Validate at least one KPI
//     if (!data.kpiDetails || data.kpiDetails.length === 0) {
//       showToast('Please add at least one KPI detail.', 'error');
//       return;
//     }

//     // Validate total weight
//     const totalWeight = data.kpiDetails.reduce((sum, detail) => sum + (detail.weightPercent || 0), 0);
//     if (totalWeight !== 100) {
//       showToast(`Total weight must be exactly 100%. Current total: ${totalWeight}%`, 'error');
//       return;
//     }

//     try {
//       const requestData = {
//         name: data.name,
//         createdByAdminId: adminId,
//         kpiDetails: data.kpiDetails.map(detail => ({
//           kpiName: detail.kpiName,
//           categoryName: detail.categoryName,
//           targetValue: detail.targetValue,
//           unitName: detail.unitName,
//           weightPercent: detail.weightPercent,
//           priorityLevel: detail.priorityLevel,
//           sortOrder: detail.sortOrder,
//         })),
//       };
      
//       const result = await createTemplate(requestData).unwrap();
//       showToast(`Template "${result.name}" created successfully!`, 'success');
      
//       // ✅ Navigate after short delay to show toast
//       setTimeout(() => {
//         navigate('/kpi/templates');
//       }, 1500);
//     } catch (error: any) {
//       console.error('Creation failed:', error);
//       const errorMessage = error?.data?.message || 'Failed to create template';
//       showToast(errorMessage, 'error');
//     }
//   };

//   const handleCancel = () => {
//     navigate('/kpi/templates');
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

//       {/* Header */}
//       <div className="flex justify-between items-center">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={handleCancel}
//             className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" />
//           </button>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-900">Create KPI Template</h1>
//             <p className="text-sm text-gray-500 mt-1">
//               Create a new KPI template for positions, departments, or employees
//             </p>
//           </div>
//         </div>
//         <button
//           form="kpi-template-form"
//           type="submit"
//           disabled={isCreating}
//           className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//         >
//           <Save className="w-4 h-4" />
//           {isCreating ? 'Creating...' : 'Create Template'}
//         </button>
//       </div>

//       {/* Form */}
//       <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
//         <KpiTemplateForm
//           id="kpi-template-form"
//           categories={categories}
//           units={units}
//           isLoading={isCreating}
//           onSubmit={handleSubmit}
//           onCancel={handleCancel}
//         />
//       </div>
//     </div>
//   );
// };

// export default KpiCreate;

// pages/KpiCreate.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, FileText } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {
  useCreateKpiTemplateMutation,
  useGetCategoriesQuery,
  useGetUnitsQuery,
} from '../services/kpiApi';
import KpiTemplateForm from '../components/KpiTemplateForm';
import Toast from '../components/Toast';

const KpiCreate: React.FC = () => {
  const navigate = useNavigate();
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Queries
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: units = [] } = useGetUnitsQuery();
  
  // Mutation
  const [createTemplate, { isLoading: isCreating }] = useCreateKpiTemplateMutation();

  const user = useSelector((state: RootState) => state.auth.user);
  const adminId = user?.id;

  // Helper function to show toast
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  const handleSubmit = async (data: { name: string; kpiDetails: any[] }) => {
    if (!adminId) {
      showToast('Admin not found. Please login again.', 'error');
      return;
    }

    // Validate at least one KPI
    if (!data.kpiDetails || data.kpiDetails.length === 0) {
      showToast('Please add at least one KPI detail.', 'error');
      return;
    }

    // Validate total weight
    const totalWeight = data.kpiDetails.reduce((sum, detail) => sum + (detail.weightPercent || 0), 0);
    if (totalWeight !== 100) {
      showToast(`Total weight must be exactly 100%. Current total: ${totalWeight}%`, 'error');
      return;
    }

    try {
      const requestData = {
        name: data.name,
        createdByAdminId: adminId,
        kpiDetails: data.kpiDetails.map(detail => ({
          kpiName: detail.kpiName,
          categoryName: detail.categoryName,
          targetValue: detail.targetValue,
          unitName: detail.unitName,
          weightPercent: detail.weightPercent,
          priorityLevel: detail.priorityLevel,
          sortOrder: detail.sortOrder,
        })),
      };
      
      const result = await createTemplate(requestData).unwrap();
      showToast(`Template "${result.name}" created successfully!`, 'success');
      
      // Navigate after short delay to show toast
      setTimeout(() => {
        navigate('/kpi/templates');
      }, 1500);
    } catch (error: any) {
      console.error('Creation failed:', error);
      const errorMessage = error?.data?.message || 'Failed to create template';
      showToast(errorMessage, 'error');
    }
  };

  const handleCancel = () => {
    navigate('/kpi/templates');
  };

  return (
    <div className="space-y-6 p-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              Create KPI Template
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Create a new KPI template for positions, departments, or employees
            </p>
          </div>
        </div>
        <button
          form="kpi-template-form"
          type="submit"
          disabled={isCreating}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Save className="w-4 h-4" />
          {isCreating ? 'Creating...' : 'Create Template'}
        </button>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <KpiTemplateForm
          id="kpi-template-form"
          categories={categories}
          units={units}
          isLoading={isCreating}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </div>
  );
};

export default KpiCreate;