// // pages/KpiAssignmentEdit.tsx
// import React, { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { Save, AlertCircle, ChevronUp, ChevronDown, Trash2, Plus, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import {
//   useGetKpiAssignmentForEditQuery,
//   useEditKpiAssignmentMutation,
// } from '../services/kpiApi';
// import {
//   useGetCategoriesQuery,
//   useGetUnitsQuery,
// } from '../services/kpiApi';
// import type { CustomKpiDetail } from '../types/kpiTypes';
// import Toast from '../components/Toast';

// interface KpiDetailForm extends CustomKpiDetail {
//   detailId?: string;
// }

// const createEmptyKpiDetail = (sortOrder: number): KpiDetailForm => ({
//   kpiName: '',
//   categoryName: '',
//   targetValue: null as any,
//   unitName: '',
//   weightPercent: null as any,
//   priorityLevel: 'MEDIUM',
//   sortOrder,
// });

// const normalizeSortOrder = (details: KpiDetailForm[]): KpiDetailForm[] =>
//   details.map((detail, index) => ({
//     ...detail,
//     sortOrder: index + 1,
//   }));

// const parseNumberInput = (value: string): number | null => {
//   if (value === '') return null;
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : null;
// };

// const formatDisplayValue = (value: number | null | undefined): string => {
//   if (value === null || value === undefined) return '';
//   return value.toString();
// };

// const validateAndLimitInput = (value: string): number => {
//   let numValue = parseFloat(value);
//   if (isNaN(numValue)) return 0;
//   if (numValue > 100) return 100;
//   if (numValue < 0) return 0;
//   return numValue;
// };

// const KpiAssignmentEdit: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const assignmentId = Number(id);

//   // Permission check
//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const role = user?.role || 'USER';
  
//   const hasEditPermission = role === 'ADMIN' || 
//                             permissions.includes('CREATE') || 
//                             permissions.includes('KPI:CREATE') ||
//                             permissions.includes('CREATE_TEAM_KPI');

//   // Toast state
//   const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

//   // Helper function to show toast
//   const showToast = (message: string, type: 'success' | 'error' | 'info') => {
//     setToast({ message, type });
//   };

//   // Fetch assignment data
//   const { data: assignmentData, isLoading: isLoadingAssignment, error: assignmentError, refetch: refetchAssignment } = 
//     useGetKpiAssignmentForEditQuery(assignmentId, { skip: !assignmentId });

//   // Fetch categories and units for dropdowns
//   const { data: categories = [] } = useGetCategoriesQuery();
//   const { data: units = [] } = useGetUnitsQuery();

//   const [editAssignment, { isLoading: isSaving }] = useEditKpiAssignmentMutation();

//   const [kpiDetails, setKpiDetails] = useState<KpiDetailForm[]>([]);
//   const [originalDetails, setOriginalDetails] = useState<KpiDetailForm[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [saveSuccess, setSaveSuccess] = useState(false);

//   useEffect(() => {
//     if (assignmentData) {
//       if (assignmentData.customDetails && assignmentData.customDetails.length > 0) {
//         const details = assignmentData.customDetails.map((detail, idx) => ({
//           ...detail,
//           targetValue: detail.targetValue ?? null,
//           weightPercent: detail.weightPercent ?? null,
//           sortOrder: detail.sortOrder ?? idx + 1,
//         }));
//         setKpiDetails(normalizeSortOrder(details));
//         setOriginalDetails(normalizeSortOrder([...details]));
//       } else {
//         setKpiDetails([createEmptyKpiDetail(1)]);
//         setOriginalDetails([createEmptyKpiDetail(1)]);
//       }
//       setIsLoading(false);
//     }
//   }, [assignmentData]);

//   useEffect(() => {
//     if (!hasEditPermission && !isLoadingAssignment) {
//       showToast('You do not have permission to edit assignments', 'error');
//       navigate('/kpi/assign');
//     }
//   }, [hasEditPermission, isLoadingAssignment, navigate]);

//   // Auto hide success message after 3 seconds
//   useEffect(() => {
//     if (saveSuccess) {
//       const timer = setTimeout(() => setSaveSuccess(false), 3000);
//       return () => clearTimeout(timer);
//     }
//   }, [saveSuccess]);

//   const hasChanges = () => {
//     // Check if KPI details changed
//     if (kpiDetails.length !== originalDetails.length) return true;
    
//     for (let i = 0; i < kpiDetails.length; i++) {
//       const current = kpiDetails[i];
//       const original = originalDetails[i];
      
//       if (current.kpiName !== original.kpiName) return true;
//       if (current.categoryName !== original.categoryName) return true;
//       if (current.targetValue !== original.targetValue) return true;
//       if (current.unitName !== original.unitName) return true;
//       if (current.weightPercent !== original.weightPercent) return true;
//       if (current.priorityLevel !== original.priorityLevel) return true;
//     }
//     return false;
//   };

//   const totalWeight = kpiDetails.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);
//   const isTotalWeightValid = totalWeight === 100;
//   const isFormValid = kpiDetails.length > 0 && isTotalWeightValid;

//   const addKpiRow = () => {
//     setKpiDetails((current) => [...current, createEmptyKpiDetail(current.length + 1)]);
//   };

//   const removeKpiRow = (index: number) => {
//     setKpiDetails((current) => {
//       const filtered = current.filter((_, rowIndex) => rowIndex !== index);
//       return filtered.length > 0 ? normalizeSortOrder(filtered) : [createEmptyKpiDetail(1)];
//     });
//   };

//   const updateKpiDetail = (index: number, field: keyof KpiDetailForm, value: any) => {
//     setKpiDetails((current) =>
//       current.map((detail, rowIndex) =>
//         rowIndex === index ? { ...detail, [field]: value } : detail
//       )
//     );
//   };

//   const moveRow = (index: number, direction: 'up' | 'down') => {
//     const targetIndex = direction === 'up' ? index - 1 : index + 1;
//     if (targetIndex < 0 || targetIndex >= kpiDetails.length) return;

//     setKpiDetails((current) => {
//       const updated = [...current];
//       [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
//       return normalizeSortOrder(updated);
//     });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!isFormValid) {
//       setError('Total weight must be exactly 100%');
//       return;
//     }
    
//     setError(null);
    
//     const requestData: any = {
//       assignmentId,
//       customDetails: kpiDetails.map(detail => ({
//         kpiName: detail.kpiName,
//         categoryName: detail.categoryName,
//         targetValue: detail.targetValue || 0,
//         unitName: detail.unitName,
//         weightPercent: detail.weightPercent || 0,
//         priorityLevel: detail.priorityLevel,
//         sortOrder: detail.sortOrder,
//       })),
//     };
    
//     try {
//       await editAssignment({ assignmentId, data: requestData }).unwrap();
//       setSaveSuccess(true);
//       setOriginalDetails(normalizeSortOrder([...kpiDetails]));
//       showToast('Assignment updated successfully', 'success');
      
//       // Refetch data to get updated values
//       await refetchAssignment();
      
//       window.scrollTo({ top: 0, behavior: 'smooth' });
//     } catch (err: any) {
//       setError(err?.data?.message || 'Failed to update assignment');
//       showToast(err?.data?.message || 'Failed to update assignment', 'error');
//     }
//   };

//   // Navigate back to assignments list
//   const handleBack = () => {
//     navigate('/kpi/assign');
//   };

//   // Loading state
//   if (isLoadingAssignment || isLoading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   // Error state
//   if (assignmentError || !assignmentData) {
//     return (
//       <div className="flex h-64 flex-col items-center justify-center">
//         <AlertCircle className="h-12 w-12 text-red-500" />
//         <p className="mt-4 text-gray-600">Failed to load assignment data</p>
//         <button
//           onClick={handleBack}
//           className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
//         >
//           Back to Assignments
//         </button>
//       </div>
//     );
//   }

//   // Display template name (read-only, no edit)
//   const displayTemplateName = assignmentData?.templateName || '';

//   return (
//     <div className="space-y-6">
//       {/* Toast Notification */}
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header with back arrow */}
//       <div className="flex items-center gap-4">
//         <button
//           onClick={handleBack}
//           className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
//           title="Back to Assignments"
//         >
//           <ArrowLeft className="h-5 w-5" />
//         </button>
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Edit Assignment</h1>
//           <p className="mt-1 text-sm text-gray-500">
//             Template: <span className="font-medium">{displayTemplateName}</span>
//           </p>
//         </div>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         {/* Success Message Banner (inline) */}
//         {saveSuccess && (
//           <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700 border border-green-200">
//             <div className="flex items-center gap-2">
//               <CheckCircle className="h-4 w-4" />
//               Assignment updated successfully!
//             </div>
//           </div>
//         )}

//         {/* Info Banner */}
//         <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700 border border-blue-200">
//           <p>
//             <strong>Note:</strong> Changes made here will only affect this specific assignment.
//             The original KPI template will remain unchanged.
//           </p>
//         </div>

//         {/* KPI Details Table */}
//         <div className="rounded-lg border border-gray-200 bg-white p-4">
//           <div className="mb-3 flex items-center justify-between">
//             <label className="text-sm font-medium text-gray-700">
//               KPI Details <span className="text-red-500">*</span>
//             </label>
//             <button
//               type="button"
//               onClick={addKpiRow}
//               className="flex items-center gap-1 rounded-lg border border-blue-600 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50"
//             >
//               <Plus className="h-4 w-4" />
//               Add KPI
//             </button>
//           </div>

//           {error && (
//             <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
//               {error}
//             </div>
//           )}

//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200 border border-gray-300">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">KPI Name</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Category</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Target</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Unit</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Weight %</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Priority</th>
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-200">
//                 {kpiDetails.map((kpi, index) => (
//                   <tr key={index}>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <input
//                         type="text"
//                         value={kpi.kpiName}
//                         onChange={(e) => updateKpiDetail(index, 'kpiName', e.target.value)}
//                         className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
//                         placeholder="KPI name"
//                         required
//                       />
//                     </td>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <select
//                         value={kpi.categoryName || ''}
//                         onChange={(e) => updateKpiDetail(index, 'categoryName', e.target.value)}
//                         className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
//                         required
//                       >
//                         <option value="">Select Category</option>
//                         {categories.map((cat) => (
//                           <option key={cat.id} value={cat.name}>
//                             {cat.name}
//                           </option>
//                         ))}
//                       </select>
//                     </td>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <input
//                         type="number"
//                         step="0.01"
//                         min="0"
//                         value={formatDisplayValue(kpi.targetValue)}
//                         onChange={(e) => {
//                           const rawValue = e.target.value;
//                           if (rawValue === '') {
//                             updateKpiDetail(index, 'targetValue', null);
//                           } else {
//                             let numValue = parseFloat(rawValue);
//                             if (!isNaN(numValue) && numValue >= 0) {
//                               updateKpiDetail(index, 'targetValue', numValue);
//                             }
//                           }
//                         }}
//                         onKeyDown={(e) => {
//                           const key = e.key;
//                           const controlKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
                          
//                           if (controlKeys.includes(key)) return;
                          
//                           if (key === '-' || key === '+' || key === 'e' || key === 'E') {
//                             e.preventDefault();
//                             return;
//                           }
                          
//                           if (!/^[0-9.]$/.test(key)) {
//                             e.preventDefault();
//                             return;
//                           }
                          
//                           const input = e.target as HTMLInputElement;
//                           const start = input.selectionStart || 0;
//                           const end = input.selectionEnd || 0;
//                           const currentValue = input.value;
//                           const newValueStr = currentValue.substring(0, start) + key + currentValue.substring(end);
                          
//                           if (key === '.' && currentValue.includes('.')) {
//                             e.preventDefault();
//                             return;
//                           }
//                         }}
//                         onPaste={(e) => {
//                           e.preventDefault();
//                           const pastedText = e.clipboardData.getData('text');
//                           const cleanedText = pastedText.replace(/[^0-9.]/g, '');
//                           let numValue = parseFloat(cleanedText);
//                           if (!isNaN(numValue) && numValue >= 0) {
//                             updateKpiDetail(index, 'targetValue', numValue);
//                           }
//                         }}
//                         className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm"
//                         placeholder="Target"
//                         required
//                       />
//                     </td>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <select
//                         value={kpi.unitName || ''}
//                         onChange={(e) => updateKpiDetail(index, 'unitName', e.target.value)}
//                         className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
//                         required
//                       >
//                         <option value="">Select Unit</option>
//                         {units.map((unit) => (
//                           <option key={unit.id} value={unit.name}>
//                             {unit.name}
//                           </option>
//                         ))}
//                       </select>
//                     </td>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <input
//                         type="number"
//                         step="0.1"
//                         min="0"
//                         max="100"
//                         value={formatDisplayValue(kpi.weightPercent)}
//                         onChange={(e) => {
//                           const rawValue = e.target.value;
//                           if (rawValue === '') {
//                             updateKpiDetail(index, 'weightPercent', null);
//                           } else {
//                             let numValue = validateAndLimitInput(rawValue);
//                             updateKpiDetail(index, 'weightPercent', numValue);
//                           }
//                         }}
//                         onKeyDown={(e) => {
//                           const key = e.key;
//                           const currentValue = kpi.weightPercent || 0;
//                           const controlKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
                          
//                           if (controlKeys.includes(key)) return;
                          
//                           if (key === '-' || key === '+' || key === 'e' || key === 'E') {
//                             e.preventDefault();
//                             return;
//                           }
                          
//                           if (!/^[0-9.]$/.test(key)) {
//                             e.preventDefault();
//                             return;
//                           }
                          
//                           const input = e.target as HTMLInputElement;
//                           const start = input.selectionStart || 0;
//                           const end = input.selectionEnd || 0;
//                           const currentInputValue = input.value;
//                           const newValueStr = currentInputValue.substring(0, start) + key + currentInputValue.substring(end);
                          
//                           if (key === '.' && currentValue.toString().includes('.')) {
//                             e.preventDefault();
//                             return;
//                           }
                          
//                           const numericStr = newValueStr.split('.')[0];
//                           if (numericStr.length > 0) {
//                             const potentialValue = parseInt(numericStr, 10);
//                             if (potentialValue > 100) {
//                               e.preventDefault();
//                               return;
//                             }
//                           }
                          
//                           if (currentValue === 100 && key === '.') {
//                             e.preventDefault();
//                             return;
//                           }
//                         }}
//                         onPaste={(e) => {
//                           e.preventDefault();
//                           const pastedText = e.clipboardData.getData('text');
//                           const cleanedText = pastedText.replace(/[^0-9.]/g, '');
//                           let numValue = parseFloat(cleanedText);
//                           if (!isNaN(numValue)) {
//                             if (numValue > 100) numValue = 100;
//                             if (numValue < 0) numValue = 0;
//                             updateKpiDetail(index, 'weightPercent', numValue);
//                           }
//                         }}
//                         className="w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm"
//                         placeholder="Weight"
//                         required
//                       />
//                     </td>
//                     <td className="px-3 py-2 border border-gray-300">
//                       <select
//                         value={kpi.priorityLevel || 'MEDIUM'}
//                         onChange={(e) =>
//                           updateKpiDetail(index, 'priorityLevel', e.target.value as any)
//                         }
//                         className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
//                       >
//                         <option value="CRITICAL">Critical</option>
//                         <option value="HIGH">High</option>
//                         <option value="MEDIUM">Medium</option>
//                         <option value="LOWER">Lower</option>
//                       </select>
//                     </td>
//                     <td className="px-3 py-2 text-center border border-gray-300">
//                       <div className="flex items-center justify-center gap-1">
//                         <button
//                           type="button"
//                           onClick={() => moveRow(index, 'up')}
//                           className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
//                           disabled={index === 0}
//                         >
//                           <ChevronUp className="h-4 w-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => moveRow(index, 'down')}
//                           className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
//                           disabled={index === kpiDetails.length - 1}
//                         >
//                           <ChevronDown className="h-4 w-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => removeKpiRow(index)}
//                           className="p-1 text-red-500 hover:text-red-700"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//               <tfoot>
//                 <tr className="bg-gray-50">
//                   <td colSpan={4} className="px-3 py-2 text-right font-medium border border-gray-300">Total Weight:</td>
//                   <td className="px-3 py-2 border border-gray-300">
//                     <span className={`font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
//                       {totalWeight}%
//                     </span>
//                   </td>
//                   <td colSpan={2} className="border border-gray-300"></td>
//                 </tr>
//               </tfoot>
//             </table>
//           </div>
//           {!isTotalWeightValid && (
//             <p className="mt-2 text-sm text-red-600">Total weight must be exactly 100%</p>
//           )}
//         </div>

//         {/* Action Buttons - Cancel and Save */}
//         <div className="flex justify-end gap-3 border-t pt-4">
//           <button
//             type="button"
//             onClick={handleBack}
//             className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={!hasChanges() || !isFormValid || isSaving}
//             className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
//           >
//             {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
//             {isSaving ? 'Saving...' : 'Save Changes'}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default KpiAssignmentEdit;


// pages/KpiAssignmentEdit.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, AlertCircle, ChevronUp, ChevronDown, Trash2, Plus, Loader2, ArrowLeft, CheckCircle, Lock } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import {
  useGetKpiAssignmentForEditQuery,
  useEditKpiAssignmentMutation,
} from '../services/kpiApi';
import {
  useGetCategoriesQuery,
  useGetUnitsQuery,
} from '../services/kpiApi';
import type { CustomKpiDetail } from '../types/kpiTypes';
import Toast from '../components/Toast';

interface KpiDetailForm extends CustomKpiDetail {
  detailId?: string;
}

const createEmptyKpiDetail = (sortOrder: number): KpiDetailForm => ({
  kpiName: '',
  categoryName: '',
  targetValue: null as any,
  unitName: '',
  weightPercent: null as any,
  priorityLevel: 'MEDIUM',
  sortOrder,
});

const normalizeSortOrder = (details: KpiDetailForm[]): KpiDetailForm[] =>
  details.map((detail, index) => ({
    ...detail,
    sortOrder: index + 1,
  }));

const parseNumberInput = (value: string): number | null => {
  if (value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const formatDisplayValue = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '';
  return value.toString();
};

const validateAndLimitInput = (value: string): number => {
  let numValue = parseFloat(value);
  if (isNaN(numValue)) return 0;
  if (numValue > 100) return 100;
  if (numValue < 0) return 0;
  return numValue;
};

const KpiAssignmentEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const assignmentId = Number(id);

  // Permission check
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  const role = user?.role || 'USER';
  
  const hasEditPermission = role === 'ADMIN' || 
                            permissions.includes('CREATE') || 
                            permissions.includes('KPI:CREATE') ||
                            permissions.includes('CREATE_TEAM_KPI');

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Helper function to show toast
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
  };

  // Fetch assignment data
  const { data: assignmentData, isLoading: isLoadingAssignment, error: assignmentError, refetch: refetchAssignment } = 
    useGetKpiAssignmentForEditQuery(assignmentId, { skip: !assignmentId });

  // Fetch categories and units for dropdowns
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: units = [] } = useGetUnitsQuery();

  const [editAssignment, { isLoading: isSaving }] = useEditKpiAssignmentMutation();

  const [kpiDetails, setKpiDetails] = useState<KpiDetailForm[]>([]);
  const [originalDetails, setOriginalDetails] = useState<KpiDetailForm[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // ✅ Check if assignment has results (read-only mode)
  const [hasResult, setHasResult] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  useEffect(() => {
    if (assignmentData) {
      // ✅ Check hasResult from API response
      const hasResults = assignmentData.hasResult === true;
      setHasResult(hasResults);
      setIsReadOnly(hasResults);
      
      if (assignmentData.customDetails && assignmentData.customDetails.length > 0) {
        const details = assignmentData.customDetails.map((detail, idx) => ({
          ...detail,
          targetValue: detail.targetValue ?? null,
          weightPercent: detail.weightPercent ?? null,
          sortOrder: detail.sortOrder ?? idx + 1,
        }));
        setKpiDetails(normalizeSortOrder(details));
        setOriginalDetails(normalizeSortOrder([...details]));
      } else {
        setKpiDetails([createEmptyKpiDetail(1)]);
        setOriginalDetails([createEmptyKpiDetail(1)]);
      }
      setIsLoading(false);
    }
  }, [assignmentData]);

  useEffect(() => {
    if (!hasEditPermission && !isLoadingAssignment) {
      showToast('You do not have permission to edit assignments', 'error');
      navigate('/kpi/assign');
    }
  }, [hasEditPermission, isLoadingAssignment, navigate]);

  // Auto hide success message after 3 seconds
  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => setSaveSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);

  const hasChanges = () => {
    if (isReadOnly) return false; // ✅ Can't edit if read-only
    
    if (kpiDetails.length !== originalDetails.length) return true;
    
    for (let i = 0; i < kpiDetails.length; i++) {
      const current = kpiDetails[i];
      const original = originalDetails[i];
      
      if (current.kpiName !== original.kpiName) return true;
      if (current.categoryName !== original.categoryName) return true;
      if (current.targetValue !== original.targetValue) return true;
      if (current.unitName !== original.unitName) return true;
      if (current.weightPercent !== original.weightPercent) return true;
      if (current.priorityLevel !== original.priorityLevel) return true;
    }
    return false;
  };

  const totalWeight = kpiDetails.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);
  const isTotalWeightValid = totalWeight === 100;
  const isFormValid = kpiDetails.length > 0 && isTotalWeightValid && !isReadOnly;

  const addKpiRow = () => {
    if (isReadOnly) return; // ✅ Prevent add if read-only
    setKpiDetails((current) => [...current, createEmptyKpiDetail(current.length + 1)]);
  };

  const removeKpiRow = (index: number) => {
    if (isReadOnly) return; // ✅ Prevent remove if read-only
    setKpiDetails((current) => {
      const filtered = current.filter((_, rowIndex) => rowIndex !== index);
      return filtered.length > 0 ? normalizeSortOrder(filtered) : [createEmptyKpiDetail(1)];
    });
  };

  const updateKpiDetail = (index: number, field: keyof KpiDetailForm, value: any) => {
    if (isReadOnly) return; // ✅ Prevent update if read-only
    setKpiDetails((current) =>
      current.map((detail, rowIndex) =>
        rowIndex === index ? { ...detail, [field]: value } : detail
      )
    );
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if (isReadOnly) return; // ✅ Prevent move if read-only
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= kpiDetails.length) return;

    setKpiDetails((current) => {
      const updated = [...current];
      [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
      return normalizeSortOrder(updated);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // ✅ Prevent submit if read-only
    if (isReadOnly) {
      showToast('Cannot edit - Results already exist for this assignment', 'error');
      return;
    }
    
    if (!isFormValid) {
      setError('Total weight must be exactly 100%');
      return;
    }
    
    setError(null);
    
    const requestData: any = {
      assignmentId,
      customDetails: kpiDetails.map(detail => ({
        kpiName: detail.kpiName,
        categoryName: detail.categoryName,
        targetValue: detail.targetValue || 0,
        unitName: detail.unitName,
        weightPercent: detail.weightPercent || 0,
        priorityLevel: detail.priorityLevel,
        sortOrder: detail.sortOrder,
      })),
    };
    
    try {
      await editAssignment({ assignmentId, data: requestData }).unwrap();
      setSaveSuccess(true);
      setOriginalDetails(normalizeSortOrder([...kpiDetails]));
      showToast('Assignment updated successfully', 'success');
      
      await refetchAssignment();
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.data?.message || 'Failed to update assignment');
      showToast(err?.data?.message || 'Failed to update assignment', 'error');
    }
  };

  const handleBack = () => {
    navigate('/kpi/assign');
  };

  // Loading state
  if (isLoadingAssignment || isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Error state
  if (assignmentError || !assignmentData) {
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="mt-4 text-gray-600">Failed to load assignment data</p>
        <button
          onClick={handleBack}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  const displayTemplateName = assignmentData?.templateName || '';

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header with back arrow */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          title="Back to Assignments"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isReadOnly ? 'View Assignment' : 'Edit Assignment'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Template: <span className="font-medium">{displayTemplateName}</span>
          </p>
        </div>
      </div>

      {/* ✅ Read-only Warning Banner */}
      {isReadOnly && (
        <div className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-700 border border-yellow-200 flex items-center gap-3">
          <Lock className="h-5 w-5" />
          <div>
            <strong>Read-Only Mode</strong>
            <p className="mt-1">
              This assignment already has submitted KPI results and cannot be edited.
              Only the status (Active/Inactive) can be changed from the assignments list page.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Success Message Banner */}
        {saveSuccess && (
          <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700 border border-green-200">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Assignment updated successfully!
            </div>
          </div>
        )}

        {/* Info Banner - Hide if read-only */}
        {!isReadOnly && (
          <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700 border border-blue-200">
            <p>
              <strong>Note:</strong> Changes made here will only affect this specific assignment.
              The original KPI template will remain unchanged.
            </p>
          </div>
        )}

        {/* KPI Details Table */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              KPI Details <span className="text-red-500">*</span>
            </label>
            {!isReadOnly && (
              <button
                type="button"
                onClick={addKpiRow}
                className="flex items-center gap-1 rounded-lg border border-blue-600 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
                Add KPI
              </button>
            )}
          </div>

          {error && (
            <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">KPI Name</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Category</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Target</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Unit</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Weight %</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Priority</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 border border-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {kpiDetails.map((kpi, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2 border border-gray-300">
                      <input
                        type="text"
                        value={kpi.kpiName}
                        onChange={(e) => updateKpiDetail(index, 'kpiName', e.target.value)}
                        disabled={isReadOnly}
                        className={`w-full rounded border px-2 py-1 text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                        placeholder="KPI name"
                        required
                      />
                    </td>
                    <td className="px-3 py-2 border border-gray-300">
                      <select
                        value={kpi.categoryName || ''}
                        onChange={(e) => updateKpiDetail(index, 'categoryName', e.target.value)}
                        disabled={isReadOnly}
                        className={`w-full rounded border px-2 py-1 text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2 border border-gray-300">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formatDisplayValue(kpi.targetValue)}
                        onChange={(e) => {
                          const rawValue = e.target.value;
                          if (rawValue === '') {
                            updateKpiDetail(index, 'targetValue', null);
                          } else {
                            let numValue = parseFloat(rawValue);
                            if (!isNaN(numValue) && numValue >= 0) {
                              updateKpiDetail(index, 'targetValue', numValue);
                            }
                          }
                        }}
                        disabled={isReadOnly}
                        className={`w-24 rounded border px-2 py-1 text-right text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                        placeholder="Target"
                        required
                      />
                    </td>
                    <td className="px-3 py-2 border border-gray-300">
                      <select
                        value={kpi.unitName || ''}
                        onChange={(e) => updateKpiDetail(index, 'unitName', e.target.value)}
                        disabled={isReadOnly}
                        className={`w-full rounded border px-2 py-1 text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                        required
                      >
                        <option value="">Select Unit</option>
                        {units.map((unit) => (
                          <option key={unit.id} value={unit.name}>
                            {unit.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2 border border-gray-300">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={formatDisplayValue(kpi.weightPercent)}
                        onChange={(e) => {
                          const rawValue = e.target.value;
                          if (rawValue === '') {
                            updateKpiDetail(index, 'weightPercent', null);
                          } else {
                            let numValue = validateAndLimitInput(rawValue);
                            updateKpiDetail(index, 'weightPercent', numValue);
                          }
                        }}
                        disabled={isReadOnly}
                        className={`w-20 rounded border px-2 py-1 text-right text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                        placeholder="Weight"
                        required
                      />
                    </td>
                    <td className="px-3 py-2 border border-gray-300">
                      <select
                        value={kpi.priorityLevel || 'MEDIUM'}
                        onChange={(e) => updateKpiDetail(index, 'priorityLevel', e.target.value as any)}
                        disabled={isReadOnly}
                        className={`w-full rounded border px-2 py-1 text-sm ${
                          isReadOnly ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
                        }`}
                      >
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOWER">Lower</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-center border border-gray-300">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveRow(index, 'up')}
                          disabled={index === 0 || isReadOnly}
                          className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(index, 'down')}
                          disabled={index === kpiDetails.length - 1 || isReadOnly}
                          className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeKpiRow(index)}
                          disabled={isReadOnly}
                          className="p-1 text-red-500 hover:text-red-700 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan={4} className="px-3 py-2 text-right font-medium border border-gray-300">Total Weight:</td>
                  <td className="px-3 py-2 border border-gray-300">
                    <span className={`font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
                      {totalWeight}%
                    </span>
                  </td>
                  <td colSpan={2} className="border border-gray-300"></td>
                </tr>
              </tfoot>
            </table>
          </div>
          {!isTotalWeightValid && !isReadOnly && (
            <p className="mt-2 text-sm text-red-600">Total weight must be exactly 100%</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 border-t pt-4">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
          {!isReadOnly && (
            <button
              type="submit"
              disabled={!hasChanges() || !isFormValid || isSaving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default KpiAssignmentEdit;