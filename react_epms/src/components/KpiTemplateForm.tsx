// import React, { useEffect, useState } from 'react';
// import { ChevronDown, ChevronUp, Plus, Trash2, Info, CalendarDays } from 'lucide-react';
// import type { Category, KpiDetail, Unit, CycleOption } from '../types/kpiTypes';
// import { useSelector } from 'react-redux';
// import type { RootState } from '../app/store';
// import { useGetKpiCycleOptionsQuery } from '../services/kpiApi';

// interface KpiTemplateFormProps {
//   id?: string;
//   initialData?: {
//     name: string;
//     kpiDetails: KpiDetail[];
//     assignedCycleName?: string;
//     assignedCycleId?: number;
//   };
//   categories: Category[];
//   units: Unit[];
//   isLoading: boolean;
//   onSubmit: (data: { name: string; kpiDetails: KpiDetail[] }) => void;
//   onCancel: () => void;
// }

// // Extended type for form handling with null values
// interface KpiDetailForm extends Omit<KpiDetail, 'targetValue' | 'weightPercent'> {
//   targetValue: number | null;
//   weightPercent: number | null;
// }

// const createEmptyKpiDetail = (sortOrder: number): KpiDetailForm => ({
//   kpiName: '',
//   categoryName: '',
//   targetValue: null,
//   unitName: '',
//   weightPercent: null,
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

// const KpiTemplateForm: React.FC<KpiTemplateFormProps> = ({
//   id,
//   initialData,
//   categories,
//   units,
//   isLoading,
//   onSubmit,
//   onCancel,
// }) => {
//   const user = useSelector((state: RootState) => state.auth.user);
//   const permissions = user?.permissions || [];
//   const role = user?.role || 'USER';
  
//   const hasCreatePermission = role === 'ADMIN' || 
//                               permissions.includes('CREATE') || 
//                               permissions.includes('CREATE_TEAM_KPI') ||
//                               permissions.includes('KPI:CREATE');
  
//   const isReadOnly = !hasCreatePermission;

//   const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
//   const currentActiveCycle = cycleOptions.find(cycle => cycle.status === 'ACTIVE');

//   const [name, setName] = useState(initialData?.name || '');
//   const [kpiDetails, setKpiDetails] = useState<KpiDetailForm[]>([createEmptyKpiDetail(1)]);

//   useEffect(() => {
//     setName(initialData?.name || '');

//     if (initialData?.kpiDetails && initialData.kpiDetails.length > 0) {
//       setKpiDetails(normalizeSortOrder(initialData.kpiDetails.map(detail => ({
//         ...detail,
//         targetValue: detail.targetValue ?? null,
//         weightPercent: detail.weightPercent ?? null,
//       }))));
//       return;
//     }

//     setKpiDetails([createEmptyKpiDetail(1)]);
//   }, [initialData]);

//   const addKpiRow = () => {
//     if (isReadOnly) return;
//     setKpiDetails((current) => [...current, createEmptyKpiDetail(current.length + 1)]);
//   };

//   const removeKpiRow = (index: number) => {
//     if (isReadOnly) return;
//     setKpiDetails((current) => {
//       const filtered = current.filter((_, rowIndex) => rowIndex !== index);
//       return filtered.length > 0 ? normalizeSortOrder(filtered) : [createEmptyKpiDetail(1)];
//     });
//   };

//   const updateKpiDetail = <K extends keyof KpiDetailForm>(
//     index: number,
//     field: K,
//     value: KpiDetailForm[K]
//   ) => {
//     if (isReadOnly) return;
//     setKpiDetails((current) =>
//       current.map((detail, rowIndex) =>
//         rowIndex === index ? { ...detail, [field]: value } : detail
//       )
//     );
//   };

//   const moveRow = (index: number, direction: 'up' | 'down') => {
//     if (isReadOnly) return;
//     setKpiDetails((current) => {
//       const targetIndex = direction === 'up' ? index - 1 : index + 1;

//       if (targetIndex < 0 || targetIndex >= current.length) {
//         return current;
//       }

//       const updated = [...current];
//       [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
//       return normalizeSortOrder(updated);
//     });
//   };

//   const totalWeight = kpiDetails.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);
//   const isTotalWeightValid = totalWeight === 100;
//   const isFormValid = name.trim() !== '' && kpiDetails.length > 0 && isTotalWeightValid;

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     if (isReadOnly) return;
//     if (!isFormValid) return;

//     // Convert null values to 0 before submitting
//     const submitData: KpiDetail[] = normalizeSortOrder(kpiDetails.map(detail => ({
//       ...detail,
//       targetValue: detail.targetValue ?? 0,
//       weightPercent: detail.weightPercent ?? 0,
//     }))) as KpiDetail[];

//     onSubmit({
//       name: name.trim(),
//       kpiDetails: submitData,
//     });
//   };

//   if (isReadOnly && initialData) {
//     return (
//       <div className="space-y-6">
//         <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-yellow-700 text-sm">
//           You are in view-only mode. You do not have permission to edit this template.
//         </div>
//         <KpiTemplateFormReadOnly
//           name={name}
//           kpiDetails={kpiDetails}
//           totalWeight={totalWeight}
//           isTotalWeightValid={isTotalWeightValid}
//           onCancel={onCancel}
//         />
//       </div>
//     );
//   }

//   return (
//     <form id={id} onSubmit={handleSubmit} className="space-y-6">
//       {!initialData && currentActiveCycle && (
//         <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
//           <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
//           <div className="text-sm text-blue-700">
//             <span className="font-medium">Auto-Assign Active Cycle:</span> This template will be automatically 
//             assigned to the current active cycle <strong>{currentActiveCycle.name}</strong> 
//             ({currentActiveCycle.startDate} to {currentActiveCycle.endDate}).
//           </div>
//         </div>
//       )}

//       {initialData && initialData.assignedCycleName && (
//         <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
//           <CalendarDays className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
//           <div className="text-sm text-green-700">
//             <span className="font-medium">Assigned to Cycle:</span> This template is currently assigned to 
//             <strong> {initialData.assignedCycleName}</strong>. Updating it may affect the assigned cycle.
//           </div>
//         </div>
//       )}

//       {!initialData && !currentActiveCycle && (
//         <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
//           <Info className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
//           <div className="text-sm text-yellow-700">
//             <span className="font-medium">No Active Cycle:</span> There is no active appraisal cycle. 
//             Please create an active cycle first, or this template will not be automatically assigned.
//           </div>
//         </div>
//       )}

//       <div>
//         <label className="mb-1 block text-sm font-medium text-gray-700">
//           Template Name <span className="text-red-500">*</span>
//         </label>
//         <input
//           type="text"
//           value={name}
//           onChange={(e) => setName(e.target.value)}
//           disabled={isReadOnly}
//           className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
//           placeholder="e.g., Software Engineer KPI Template"
//           required
//         />
//       </div>

//       <div>
//         <div className="mb-3 flex items-center justify-between">
//           <label className="block text-sm font-medium text-gray-700">
//             KPI Details <span className="text-red-500">*</span>
//           </label>
//           {!isReadOnly && (
//             <button
//               type="button"
//               onClick={addKpiRow}
//               className="flex items-center gap-1 rounded-lg border border-blue-600 px-3 py-1 text-sm text-blue-600 hover:bg-blue-50"
//             >
//               <Plus className="h-4 w-4" />
//               Add KPI
//             </button>
//           )}
//         </div>

//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200 border">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">KPI Name</th>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Category</th>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Target</th>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Unit</th>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Weight %</th>
//                 <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Priority</th>
//                 {!isReadOnly && (
//                   <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Actions</th>
//                 )}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {kpiDetails.map((kpi, index) => (
//                 <tr key={index}>
//                   <td className="px-3 py-2">
//                     <input
//                       type="text"
//                       value={kpi.kpiName}
//                       onChange={(e) => updateKpiDetail(index, 'kpiName', e.target.value)}
//                       disabled={isReadOnly}
//                       className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
//                       placeholder="KPI name"
//                       required
//                     />
//                   </td>
//                   <td className="px-3 py-2">
//                     <select
//                       value={kpi.categoryName || ''}
//                       onChange={(e) => updateKpiDetail(index, 'categoryName', e.target.value)}
//                       disabled={isReadOnly}
//                       className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
//                       required
//                     >
//                       <option value="">Select Category</option>
//                       {categories.map((cat) => (
//                         <option key={cat.id} value={cat.name}>
//                           {cat.name}
//                         </option>
//                       ))}
//                     </select>
//                   </td>
//                   <td className="px-3 py-2">
//   <input
//     type="number"
//     step="0.01"
//     min="0"
//     max="100"
//     value={formatDisplayValue(kpi.targetValue)}
//     onChange={(e) => {
//       let value = e.target.value;
//       let parsedValue = parseNumberInput(value);
      
//       // Apply min and max limits
//       if (parsedValue !== null) {
//         if (parsedValue > 100) {
//           parsedValue = 100;
//         }
//         if (parsedValue < 0) {
//           parsedValue = 0;
//         }
//       }
      
//       updateKpiDetail(index, 'targetValue', parsedValue);
//     }}
//     onKeyDown={(e) => {
//       const key = e.key;
//       const currentValue = kpi.targetValue || 0;
      
//       // Allow control keys
//       const controlKeys = [
//         'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 
//         'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
//       ];
      
//       if (controlKeys.includes(key)) {
//         return;
//       }
      
//       // Prevent minus sign
//       if (key === '-' || key === '_') {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent plus sign
//       if (key === '+' || key === '=') {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent 'e' and 'E' (exponential notation)
//       if (key === 'e' || key === 'E') {
//         e.preventDefault();
//         return;
//       }
      
//       // Allow only numbers (0-9) and decimal point
//       if (!/^[0-9.]$/.test(key)) {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent multiple decimal points
//       const currentValueStr = currentValue.toString();
//       if (key === '.' && currentValueStr.includes('.')) {
//         e.preventDefault();
//         return;
//       }
      
//       // Check if typing would exceed 100
//       if (/^[0-9]$/.test(key)) {
//         // Get the current input element to check the full value including cursor position
//         const input = e.target as HTMLInputElement;
//         const start = input.selectionStart || 0;
//         const end = input.selectionEnd || 0;
//         const currentInputValue = input.value;
        
//         // Calculate new value if key is typed
//         let newValueStr = currentInputValue.substring(0, start) + key + currentInputValue.substring(end);
        
//         // Remove any existing decimal point for integer comparison
//         const numericStr = newValueStr.split('.')[0];
//         if (numericStr.length > 0) {
//           const potentialValue = parseInt(numericStr, 10);
//           if (potentialValue > 100) {
//             e.preventDefault();
//             return;
//           }
//         }
//       }
      
//       // Prevent typing a decimal point when current value is already 100
//       if (currentValue === 100 && key === '.') {
//         e.preventDefault();
//         return;
//       }
//     }}
//     onPaste={(e) => {
//       // Handle paste events to prevent invalid values
//       e.preventDefault();
//       const pastedText = e.clipboardData.getData('text');
//       // Only allow numbers and decimal point
//       const cleanedText = pastedText.replace(/[^0-9.]/g, '');
//       let numValue = parseFloat(cleanedText);
//       if (!isNaN(numValue)) {
//         if (numValue > 100) numValue = 100;
//         if (numValue < 0) numValue = 0;
//         updateKpiDetail(index, 'targetValue', numValue);
//       }
//     }}
//     disabled={isReadOnly}
//     className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm disabled:bg-gray-100"
//     placeholder="Target"
//   />
// </td>
//                   <td className="px-3 py-2" >
//                     <select
//                       value={kpi.unitName || ''}
//                       onChange={(e) => updateKpiDetail(index, 'unitName', e.target.value)}
//                       disabled={isReadOnly}
//                       className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
//                       required
//                     >
//                       <option value="">Select Unit</option>
//                       {units.map((unit) => (
//                         <option key={unit.id} value={unit.name}>
//                           {unit.name}
//                         </option>
//                       ))}
//                     </select>
//                   </td>
//                   <td className="px-3 py-2">
//   <input
//     type="number"
//     step="0.1"
//     min="0"
//     max="100"
//     value={formatDisplayValue(kpi.weightPercent)}
//     onChange={(e) => {
//       let value = e.target.value;
//       let parsedValue = parseNumberInput(value);
      
//       // Apply min and max limits
//       if (parsedValue !== null) {
//         if (parsedValue > 100) {
//           parsedValue = 100;
//         }
//         if (parsedValue < 0) {
//           parsedValue = 0;
//         }
//       }
      
//       updateKpiDetail(index, 'weightPercent', parsedValue);
//     }}
//     onKeyDown={(e) => {
//       const key = e.key;
//       const currentValue = kpi.weightPercent || 0;
      
//       // Allow control keys
//       const controlKeys = [
//         'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 
//         'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
//       ];
      
//       if (controlKeys.includes(key)) {
//         return;
//       }
      
//       // Prevent minus sign
//       if (key === '-' || key === '_') {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent plus sign
//       if (key === '+' || key === '=') {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent 'e' and 'E' (exponential notation)
//       if (key === 'e' || key === 'E') {
//         e.preventDefault();
//         return;
//       }
      
//       // Allow only numbers (0-9) and decimal point
//       if (!/^[0-9.]$/.test(key)) {
//         e.preventDefault();
//         return;
//       }
      
//       // Prevent multiple decimal points
//       const currentValueStr = currentValue.toString();
//       if (key === '.' && currentValueStr.includes('.')) {
//         e.preventDefault();
//         return;
//       }
      
//       // Check if typing would exceed 100
//       if (/^[0-9]$/.test(key)) {
//         const input = e.target as HTMLInputElement;
//         const start = input.selectionStart || 0;
//         const end = input.selectionEnd || 0;
//         const currentInputValue = input.value;
        
//         let newValueStr = currentInputValue.substring(0, start) + key + currentInputValue.substring(end);
//         const numericStr = newValueStr.split('.')[0];
//         if (numericStr.length > 0) {
//           const potentialValue = parseInt(numericStr, 10);
//           if (potentialValue > 100) {
//             e.preventDefault();
//             return;
//           }
//         }
//       }
//       // Prevent typing a decimal point when current value is already 100
//       if (currentValue === 100 && key === '.') {
//         e.preventDefault();
//         return;
//       }
//     }}
//     onPaste={(e) => {
//       e.preventDefault();
//       const pastedText = e.clipboardData.getData('text');
//       const cleanedText = pastedText.replace(/[^0-9.]/g, '');
//       let numValue = parseFloat(cleanedText);
//       if (!isNaN(numValue)) {
//         if (numValue > 100) numValue = 100;
//         if (numValue < 0) numValue = 0;
//         updateKpiDetail(index, 'weightPercent', numValue);
//       }
//     }}
//     disabled={isReadOnly}
//     className="w-20 rounded border border-gray-300 px-2 py-1 text-right text-sm disabled:bg-gray-100"
//     placeholder="Weight"
//   />
// </td>
//                   <td className="px-3 py-2">
//                     <select
//                       value={kpi.priorityLevel || 'MEDIUM'}
//                       onChange={(e) =>
//                         updateKpiDetail(
//                           index,
//                           'priorityLevel',
//                           e.target.value as KpiDetailForm['priorityLevel']
//                         )
//                       }
//                       disabled={isReadOnly}
//                       className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
//                     >
//                       <option value="CRITICAL">Critical</option>
//                       <option value="HIGH">High</option>
//                       <option value="MEDIUM">Medium</option>
//                       <option value="LOWER">Lower</option>
//                     </select>
//                   </td>
//                   {!isReadOnly && (
//                     <td className="px-3 py-2 text-center">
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
//                   )}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       <div className="mt-3 flex justify-end">
//         <div className={`text-sm font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
//           Total Weight: {totalWeight}% {!isTotalWeightValid && '(Must be 100%)'}
//         </div>
//       </div>

//       <div className="flex justify-end gap-3 border-t pt-4">
//         <button
//           type="button"
//           onClick={onCancel}
//           className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
//         >
//           Cancel
//         </button>
//         {!isReadOnly && (
//           <button
//             type="submit"
//             disabled={!isFormValid || isLoading}
//             className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
//           >
//             {isLoading ? 'Saving...' : initialData ? 'Update Template' : 'Create Template'}
//           </button>
//         )}
//       </div>
//     </form>
//   );
// };

// // Read-only version of the form
// const KpiTemplateFormReadOnly: React.FC<{
//   name: string;
//   kpiDetails: KpiDetailForm[];
//   totalWeight: number;
//   isTotalWeightValid: boolean;
//   onCancel: () => void;
// }> = ({ name, kpiDetails, totalWeight, isTotalWeightValid, onCancel }) => {
//   return (
//     <div className="space-y-6">
//       <div>
//         <label className="mb-1 block text-sm font-medium text-gray-700">Template Name</label>
//         <input
//           type="text"
//           value={name}
//           disabled
//           className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-gray-100 text-gray-500"
//         />
//       </div>

//       <div>
//         <label className="mb-1 block text-sm font-medium text-gray-700">KPI Details</label>
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200 border">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">KPI Name</th>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Category</th>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Target</th>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Unit</th>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Weight %</th>
//                 <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Priority</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-200">
//               {kpiDetails.map((kpi, index) => (
//                 <tr key={index}>
//                   <td className="px-3 py-2">
//                     <input type="text" value={kpi.kpiName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                   <td className="px-3 py-2">
//                     <input type="text" value={kpi.categoryName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                   <td className="px-3 py-2">
//                     <input type="text" value={formatDisplayValue(kpi.targetValue)} disabled className="w-24 rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                   <td className="px-3 py-2">
//                     <input type="text" value={kpi.unitName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                   <td className="px-3 py-2">
//                     <input type="text" value={kpi.weightPercent ? `${kpi.weightPercent}%` : ''} disabled className="w-20 rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                   <td className="px-3 py-2">
//                     <input type="text" value={kpi.priorityLevel} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//         <div className="mt-3 flex justify-end">
//           <div className={`text-sm font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
//             Total Weight: {totalWeight}% {!isTotalWeightValid && '(Must be 100%)'}
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-end gap-3 border-t pt-4">
//         <button
//           type="button"
//           onClick={onCancel}
//           className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
//         >
//           Back
//         </button>
//       </div>
//     </div>
//   );
// };

// export default KpiTemplateForm;

import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, Info, CalendarDays, HelpCircle } from 'lucide-react';
import type { Category, KpiDetail, Unit, CycleOption } from '../types/kpiTypes';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { useGetKpiCycleOptionsQuery } from '../services/kpiApi';

interface KpiTemplateFormProps {
  id?: string;
  initialData?: {
    name: string;
    kpiDetails: KpiDetail[];
    assignedCycleName?: string;
    assignedCycleId?: number;
  };
  categories: Category[];
  units: Unit[];
  isLoading: boolean;
  onSubmit: (data: { name: string; kpiDetails: KpiDetail[] }) => void;
  onCancel: () => void;
}

// Priority Level Type
type PriorityLevel = 'LOWER' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | '';

// Extended type for form handling with null values
interface KpiDetailForm extends Omit<KpiDetail, 'targetValue' | 'weightPercent' | 'priorityLevel'> {
  targetValue: number | null;
  weightPercent: number | null;
  priorityLevel: PriorityLevel;
}

const createEmptyKpiDetail = (sortOrder: number): KpiDetailForm => ({
  kpiName: '',
  categoryName: '',
  targetValue: null,
  unitName: '',
  weightPercent: null,
  priorityLevel: '',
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

// Helper function to calculate priority from weight
const getPriorityFromWeight = (weight: number | null): PriorityLevel => {
  if (weight === null || weight === 0) return '';
  if (weight >= 1 && weight <= 5) return 'LOWER';
  if (weight >= 6 && weight <= 10) return 'MEDIUM';
  if (weight >= 11 && weight <= 19) return 'HIGH';
  if (weight >= 20 && weight <= 35) return 'CRITICAL';
  return '';
};

// Priority Badge Component
const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
  const config: Record<string, { class: string; icon: string; label: string }> = {
    CRITICAL: { class: 'bg-red-100 text-red-800', icon: '🔴', label: 'Critical' },
    HIGH: { class: 'bg-orange-100 text-orange-800', icon: '🟠', label: 'High' },
    MEDIUM: { class: 'bg-yellow-100 text-yellow-800', icon: '🟡', label: 'Medium' },
    LOWER: { class: 'bg-green-100 text-green-800', icon: '🟢', label: 'Lower' },
  };

  const defaultConfig = { class: 'bg-gray-100 text-gray-600', icon: '⚪', label: 'Not Set' };
  const { class: bgClass, icon, label } = config[priority] || defaultConfig;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${bgClass}`}>
      <span>{icon}</span> {label}
    </span>
  );
};

// Weight Guide Popup Component
const WeightGuidePopup: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden border border-gray-200" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center px-5 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <span className="text-lg">📊</span> Weight to Priority Guide
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-200 rounded-full transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3">
                <span className="text-xl">🟢</span>
                <span className="font-medium text-gray-700">Lower</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono bg-green-100 px-2 py-1 rounded">1% - 5%</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-3">
                <span className="text-xl">🟡</span>
                <span className="font-medium text-gray-700">Medium</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono bg-yellow-100 px-2 py-1 rounded">6% - 10%</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-3">
                <span className="text-xl">🟠</span>
                <span className="font-medium text-gray-700">High</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono bg-orange-100 px-2 py-1 rounded">11% - 19%</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <span className="text-xl">🔴</span>
                <span className="font-medium text-gray-700">Critical</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono bg-red-100 px-2 py-1 rounded">20% - 35%</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700">
              <span className="font-semibold">📌 Note:</span> Weight must be between 1% and 35%. 
              Total weight must equal 100% to submit.
            </p>
          </div>
        </div>

        <div className="flex justify-end px-5 py-3 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

const KpiTemplateForm: React.FC<KpiTemplateFormProps> = ({
  id,
  initialData,
  categories,
  units,
  isLoading,
  onSubmit,
  onCancel,
}) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const permissions = user?.permissions || [];
  const role = user?.role || 'USER';
  
  const hasCreatePermission = role === 'ADMIN' || 
                              permissions.includes('CREATE') || 
                              permissions.includes('CREATE_TEAM_KPI') ||
                              permissions.includes('KPI:CREATE');
  
  const isReadOnly = !hasCreatePermission;

  const { data: cycleOptions = [] } = useGetKpiCycleOptionsQuery();
  const currentActiveCycle = cycleOptions.find(cycle => cycle.status === 'ACTIVE');

  const [name, setName] = useState(initialData?.name || '');
  const [kpiDetails, setKpiDetails] = useState<KpiDetailForm[]>([createEmptyKpiDetail(1)]);
  const [isGuidePopupOpen, setIsGuidePopupOpen] = useState(false);

  useEffect(() => {
    setName(initialData?.name || '');

    if (initialData?.kpiDetails && initialData.kpiDetails.length > 0) {
      setKpiDetails(normalizeSortOrder(initialData.kpiDetails.map(detail => ({
        ...detail,
        targetValue: detail.targetValue ?? null,
        weightPercent: detail.weightPercent ?? null,
        priorityLevel: (detail.priorityLevel as PriorityLevel) || getPriorityFromWeight(detail.weightPercent ?? null),
      }))));
      return;
    }

    setKpiDetails([createEmptyKpiDetail(1)]);
  }, [initialData]);

  const addKpiRow = () => {
    if (isReadOnly) return;
    setKpiDetails((current) => [...current, createEmptyKpiDetail(current.length + 1)]);
  };

  const removeKpiRow = (index: number) => {
    if (isReadOnly) return;
    setKpiDetails((current) => {
      const filtered = current.filter((_, rowIndex) => rowIndex !== index);
      return filtered.length > 0 ? normalizeSortOrder(filtered) : [createEmptyKpiDetail(1)];
    });
  };

  const updateKpiDetail = <K extends keyof KpiDetailForm>(
    index: number,
    field: K,
    value: KpiDetailForm[K]
  ) => {
    if (isReadOnly) return;
    setKpiDetails((current) =>
      current.map((detail, rowIndex) => {
        if (rowIndex !== index) return detail;
        
        const updatedDetail = { ...detail, [field]: value };
        
        // If weightPercent is updated, auto-calculate priorityLevel
        if (field === 'weightPercent') {
          const newPriority = getPriorityFromWeight(value as number | null);
          updatedDetail.priorityLevel = newPriority;
        }
        
        return updatedDetail;
      })
    );
  };

  const moveRow = (index: number, direction: 'up' | 'down') => {
    if (isReadOnly) return;
    setKpiDetails((current) => {
      const targetIndex = direction === 'up' ? index - 1 : index + 1;

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }

      const updated = [...current];
      [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
      return normalizeSortOrder(updated);
    });
  };

  const totalWeight = kpiDetails.reduce((sum, kpi) => sum + (kpi.weightPercent || 0), 0);
  const isTotalWeightValid = totalWeight === 100;
  
  // Check if any weight is invalid (outside 1-35 range)
  const hasInvalidWeight = kpiDetails.some(kpi => {
    const weight = kpi.weightPercent;
    if (weight === null) return false;
    return weight < 1 || weight > 35;
  });
  
  const isFormValid = name.trim() !== '' && 
                      kpiDetails.length > 0 && 
                      isTotalWeightValid && 
                      !hasInvalidWeight;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isReadOnly) return;
    if (!isFormValid) return;

    // Convert null values to 0 before submitting
    const submitData: KpiDetail[] = normalizeSortOrder(kpiDetails.map(detail => ({
      kpiName: detail.kpiName,
      categoryName: detail.categoryName,
      targetValue: detail.targetValue ?? 0,
      unitName: detail.unitName,
      weightPercent: detail.weightPercent ?? 0,
      priorityLevel: getPriorityFromWeight(detail.weightPercent) || 'MEDIUM',
      sortOrder: detail.sortOrder,
      kpiDescription: detail.kpiDescription,
    }))) as KpiDetail[];

    onSubmit({
      name: name.trim(),
      kpiDetails: submitData,
    });
  };

  if (isReadOnly && initialData) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-yellow-700 text-sm">
          You are in view-only mode. You do not have permission to edit this template.
        </div>
        <KpiTemplateFormReadOnly
          name={name}
          kpiDetails={kpiDetails}
          totalWeight={totalWeight}
          isTotalWeightValid={isTotalWeightValid}
          onCancel={onCancel}
        />
      </div>
    );
  }

  return (
    <form id={id} onSubmit={handleSubmit} className="space-y-6">
      {/* Weight Guide Popup */}
      <WeightGuidePopup isOpen={isGuidePopupOpen} onClose={() => setIsGuidePopupOpen(false)} />

      {!initialData && currentActiveCycle && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-blue-700">
            <span className="font-medium">Auto-Assign Active Cycle:</span> This template will be automatically 
            assigned to the current active cycle <strong>{currentActiveCycle.name}</strong> 
            ({currentActiveCycle.startDate} to {currentActiveCycle.endDate}).
          </div>
        </div>
      )}

      {initialData && initialData.assignedCycleName && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
          <CalendarDays className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-green-700">
            <span className="font-medium">Assigned to Cycle:</span> This template is currently assigned to 
            <strong> {initialData.assignedCycleName}</strong>. Updating it may affect the assigned cycle.
          </div>
        </div>
      )}

      {!initialData && !currentActiveCycle && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
          <Info className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-yellow-700">
            <span className="font-medium">No Active Cycle:</span> There is no active appraisal cycle. 
            Please create an active cycle first, or this template will not be automatically assigned.
          </div>
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Template Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isReadOnly}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          placeholder="e.g., Software Engineer KPI Template"
          required
        />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            KPI Details <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            {/* Help Button with Popup */}
            <button
              type="button"
              onClick={() => setIsGuidePopupOpen(true)}
              className="flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
              title="View weight to priority guide"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Guide
            </button>
            
            {/* Add KPI Button */}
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
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">KPI Name</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Category</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Target</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Unit</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Weight %</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Priority</th>
                {!isReadOnly && (
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {kpiDetails.map((kpi, index) => {
                const calculatedPriority = getPriorityFromWeight(kpi.weightPercent);
                const displayPriority = kpi.priorityLevel || calculatedPriority;
                const isWeightInvalid = kpi.weightPercent !== null && (kpi.weightPercent < 1 || kpi.weightPercent > 35);
                
                return (
                  <tr key={index}>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={kpi.kpiName}
                        onChange={(e) => updateKpiDetail(index, 'kpiName', e.target.value)}
                        disabled={isReadOnly}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
                        placeholder="KPI name"
                        required
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={kpi.categoryName || ''}
                        onChange={(e) => updateKpiDetail(index, 'categoryName', e.target.value)}
                        disabled={isReadOnly}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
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
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formatDisplayValue(kpi.targetValue)}
                        onChange={(e) => {
                          let value = e.target.value;
                          let parsedValue = parseNumberInput(value);
                          
                          if (parsedValue !== null) {
                            if (parsedValue > 100) parsedValue = 100;
                            if (parsedValue < 0) parsedValue = 0;
                          }
                          
                          updateKpiDetail(index, 'targetValue', parsedValue);
                        }}
                        disabled={isReadOnly}
                        className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm disabled:bg-gray-100"
                        placeholder="Target"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        value={kpi.unitName || ''}
                        onChange={(e) => updateKpiDetail(index, 'unitName', e.target.value)}
                        disabled={isReadOnly}
                        className="w-full rounded border border-gray-300 px-2 py-1 text-sm disabled:bg-gray-100"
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
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-1">
                        <input
                          type="number"
                          step="1"
                          min="1"
                          max="35"
                          value={formatDisplayValue(kpi.weightPercent)}
                          onChange={(e) => {
                            let value = e.target.value;
                            let parsedValue = parseNumberInput(value);
                            
                            if (parsedValue !== null) {
                              if (parsedValue > 35) parsedValue = 35;
                              if (parsedValue < 1) parsedValue = 1;
                            }
                            
                            updateKpiDetail(index, 'weightPercent', parsedValue);
                          }}
                          disabled={isReadOnly}
                          className={`w-20 rounded border px-2 py-1 text-right text-sm disabled:bg-gray-100 ${
                            isWeightInvalid ? 'border-red-500 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="Weight"
                        />
                        {isWeightInvalid && (
                          <span className="text-xs text-red-500">Must be 1-35</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <PriorityBadge priority={displayPriority} />
                    </td>
                    {!isReadOnly && (
                      <td className="px-3 py-2 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveRow(index, 'up')}
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                            disabled={index === 0}
                          >
                            <ChevronUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveRow(index, 'down')}
                            className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                            disabled={index === kpiDetails.length - 1}
                          >
                            <ChevronDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeKpiRow(index)}
                            className="p-1 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 flex justify-between items-center">
        {hasInvalidWeight && (
          <div className="text-sm text-red-600">
            ⚠️ Each weight must be between 1% and 35%
          </div>
        )}
        <div className={`text-sm font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
          Total Weight: {totalWeight}% {!isTotalWeightValid && '(Must be 100%)'}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        {!isReadOnly && (
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : initialData ? 'Update Template' : 'Create Template'}
          </button>
        )}
      </div>
    </form>
  );
};

// Read-only version of the form
const KpiTemplateFormReadOnly: React.FC<{
  name: string;
  kpiDetails: KpiDetailForm[];
  totalWeight: number;
  isTotalWeightValid: boolean;
  onCancel: () => void;
}> = ({ name, kpiDetails, totalWeight, isTotalWeightValid, onCancel }) => {
  const getPriorityFromWeight = (weight: number | null): PriorityLevel => {
    if (weight === null || weight === 0) return '';
    if (weight >= 1 && weight <= 5) return 'LOWER';
    if (weight >= 6 && weight <= 10) return 'MEDIUM';
    if (weight >= 11 && weight <= 19) return 'HIGH';
    if (weight >= 20 && weight <= 35) return 'CRITICAL';
    return '';
  };

  const PriorityBadgeReadOnly: React.FC<{ priority: PriorityLevel }> = ({ priority }) => {
    const config: Record<string, { class: string; icon: string; label: string }> = {
      CRITICAL: { class: 'bg-red-100 text-red-800', icon: '🔴', label: 'Critical' },
      HIGH: { class: 'bg-orange-100 text-orange-800', icon: '🟠', label: 'High' },
      MEDIUM: { class: 'bg-yellow-100 text-yellow-800', icon: '🟡', label: 'Medium' },
      LOWER: { class: 'bg-green-100 text-green-800', icon: '🟢', label: 'Lower' },
    };
    const defaultConfig = { class: 'bg-gray-100 text-gray-600', icon: '⚪', label: 'Not Set' };
    const { class: bgClass, icon, label } = config[priority] || defaultConfig;

    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${bgClass}`}>
        <span>{icon}</span> {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Template Name</label>
        <input
          type="text"
          value={name}
          disabled
          className="w-full rounded-lg border border-gray-300 px-3 py-2 bg-gray-100 text-gray-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">KPI Details</label>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">KPI Name</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Category</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Target</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Unit</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Weight %</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {kpiDetails.map((kpi, index) => {
                const calculatedPriority = getPriorityFromWeight(kpi.weightPercent);
                const displayPriority = kpi.priorityLevel || calculatedPriority;
                
                return (
                  <tr key={index}>
                    <td className="px-3 py-2">
                      <input type="text" value={kpi.kpiName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
                    </td>
                    <td className="px-3 py-2">
                      <input type="text" value={kpi.categoryName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
                    </td>
                    <td className="px-3 py-2">
                      <input type="text" value={formatDisplayValue(kpi.targetValue)} disabled className="w-24 rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
                    </td>
                    <td className="px-3 py-2">
                      <input type="text" value={kpi.unitName} disabled className="w-full rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
                    </td>
                    <td className="px-3 py-2">
                      <input type="text" value={kpi.weightPercent ? `${kpi.weightPercent}%` : ''} disabled className="w-20 rounded border border-gray-300 px-2 py-1 text-sm bg-gray-100" />
                    </td>
                    <td className="px-3 py-2">
                      <PriorityBadgeReadOnly priority={displayPriority} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex justify-end">
          <div className={`text-sm font-medium ${isTotalWeightValid ? 'text-green-600' : 'text-red-600'}`}>
            Total Weight: {totalWeight}% {!isTotalWeightValid && '(Must be 100%)'}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default KpiTemplateForm;