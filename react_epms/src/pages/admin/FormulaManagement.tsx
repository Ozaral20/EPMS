// import React, { useState } from "react";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import { 
//   Plus, Edit, Trash2, Eye, CheckCircle,
//   Play, Save, X, Calculator, 
//   AlertCircle,
//   Star, Loader2, ChevronDown, ChevronUp
// } from "lucide-react";
// import { 
//   useGetFormulasByModuleQuery, 
//   useCreateFormulaMutation, 
//   useUpdateFormulaMutation, 
//   useSetActiveFormulaMutation, 
//   useDeleteFormulaMutation, 
//   useTestFormulaMutation,
//   type FormulaConfigDTO 
// } from "../../services/formulaService";
// import Toast from "../../components/Toast";
// import ConfirmationModal from "../../components/ConfirmationModal";

// type ModuleType = "FEEDBACK_360" | "KPI" | "APPRAISAL" | "SELF_ASSESSMENT";

// interface FormulaManagementProps {
//   canManage: boolean;
// }

// interface ModalState {
//   isOpen: boolean;
//   type: "delete" | "activate" | null;
//   formulaId?: number;
//   formulaName?: string;
// }

// const MODULES: { value: ModuleType; label: string; description: string }[] = [
//   { value: "FEEDBACK_360", label: "360 Feedback", description: "360-degree feedback calculation" },
//   { value: "KPI", label: "KPI", description: "Key Performance Indicator calculation" },
//   { value: "APPRAISAL", label: "Appraisal", description: "Performance appraisal calculation" },
//   { value: "SELF_ASSESSMENT", label: "Self Assessment", description: "Self-assessment calculation" },
// ];

// const FormulaManagement: React.FC<FormulaManagementProps> = ({ canManage }) => {
//   const user = useSelector((state: RootState) => state.auth.user);
//   const userPermissions = user?.permissions || [];

//   const [selectedModule, setSelectedModule] = useState<ModuleType>("FEEDBACK_360");
//   const [isFormOpen, setIsFormOpen] = useState(false);
//   const [editingFormula, setEditingFormula] = useState<FormulaConfigDTO | null>(null);
//   const [expandedFormula, setExpandedFormula] = useState<number | null>(null);
//   const [showRawFormula, setShowRawFormula] = useState<number | null>(null);
//   const [testResult, setTestResult] = useState<number | null>(null);
//   const [testVariables, setTestVariables] = useState<string>(JSON.stringify({
//     totalPoints: 42,
//     totalQuestions: 8,
//     maxRating: 5
//   }, null, 2));
//   const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
//   const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null });
  
//   // Form state
//   const [formData, setFormData] = useState<Partial<FormulaConfigDTO>>({
//     name: "",
//     formula: "",
//     description: "",
//     variables: {},
//     isDefault: false,
//     isActive: false,
//     maxRating: 5,
//     minScore: 0,
//     maxScore: 100,
//     clampMin: 0,
//     clampMax: 100,
//     decimalPlaces: 1
//   });
  
//   const [formErrors, setFormErrors] = useState<Record<string, string>>({});

//   const isAdmin = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
//     return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
//   };

//   const canCreate = (): boolean => isAdmin() || userPermissions.includes("Formula:CREATE");
//   const canUpdate = (): boolean => isAdmin() || userPermissions.includes("Formula:UPDATE");
//   const canDelete = (): boolean => isAdmin() || userPermissions.includes("Formula:DELETE");
  
//   const { data: formulas, isLoading, refetch } = useGetFormulasByModuleQuery(selectedModule);
//   const [createFormula, { isLoading: isCreating }] = useCreateFormulaMutation();
//   const [updateFormula, { isLoading: isUpdating }] = useUpdateFormulaMutation();
//   const [setActiveFormula] = useSetActiveFormulaMutation();
//   const [deleteFormula, { isLoading: isDeleting }] = useDeleteFormulaMutation();
//   const [testFormula] = useTestFormulaMutation();
  
//   const getModuleLabel = (value: string) => MODULES.find(m => m.value === value)?.label || value;
  
//   const closeModal = () => setModal({ isOpen: false, type: null });
  
//   const handleTestFormula = async () => {
//     try {
//       const variables = JSON.parse(testVariables);
//       const result = await testFormula({
//         formula: formData.formula || "",
//         variables
//       }).unwrap();
//       setTestResult(result);
//       setToast({ message: `Test result: ${result}%`, type: "success" });
//     } catch (error) {
//       setToast({ message: "Invalid formula or variables", type: "error" });
//     }
//   };
  
//   const handleSaveFormula = async () => {
//     const errors: Record<string, string> = {};
//     if (!formData.name?.trim()) errors.name = "Name is required";
//     if (!formData.formula?.trim()) errors.formula = "Formula is required";
    
//     if (Object.keys(errors).length > 0) {
//       setFormErrors(errors);
//       return;
//     }
    
//     const payload = {
//       ...formData,
//       moduleType: editingFormula ? formData.moduleType : selectedModule,
//       name: formData.name?.trim(),
//       formula: formData.formula?.trim(),
//     };
    
//     try {
//       if (editingFormula) {
//         await updateFormula({ id: editingFormula.id, data: payload }).unwrap();
//         setToast({ message: "Formula updated successfully", type: "success" });
//       } else {
//         await createFormula(payload).unwrap();
//         setToast({ message: "Formula created successfully", type: "success" });
//       }
//       resetForm();
//       refetch();
//     } catch (err: any) {
//       setToast({ message: err.data?.message || "Operation failed", type: "error" });
//     }
//   };
  
//   const handleActivate = (id: number, name: string) => {
//     setModal({ isOpen: true, type: "activate", formulaId: id, formulaName: name });
//   };
  
//   const confirmActivate = async () => {
//     if (!modal.formulaId) return;
//     try {
//       await setActiveFormula(modal.formulaId).unwrap();
//       setToast({ message: `Formula "${modal.formulaName}" activated`, type: "success" });
//       refetch();
//       closeModal();
//     } catch (err: any) {
//       setToast({ message: err.data?.message || "Activation failed", type: "error" });
//     }
//   };
  
//   const handleDelete = (id: number, name: string) => {
//     setModal({ isOpen: true, type: "delete", formulaId: id, formulaName: name });
//   };
  
//   const confirmDelete = async () => {
//     if (!modal.formulaId) return;
//     try {
//       await deleteFormula(modal.formulaId).unwrap();
//       setToast({ message: `Formula "${modal.formulaName}" deleted`, type: "success" });
//       refetch();
//       closeModal();
//     } catch (err: any) {
//       setToast({ message: err.data?.message || "Delete failed", type: "error" });
//     }
//   };
  
//   const handleEdit = (formula: FormulaConfigDTO) => {
//     setEditingFormula(formula);
//     setFormData({
//       moduleType: formula.moduleType,
//       name: formula.name,
//       formula: formula.formula,
//       description: formula.description || "",
//       variables: formula.variables || {},
//       isDefault: formula.isDefault,
//       isActive: formula.isActive,
//       maxRating: formula.maxRating,
//       minScore: formula.minScore,
//       maxScore: formula.maxScore,
//       clampMin: formula.clampMin,
//       clampMax: formula.clampMax,
//       decimalPlaces: formula.decimalPlaces
//     });
//     setTestVariables(JSON.stringify({
//       totalPoints: 42,
//       totalQuestions: 8,
//       maxRating: formula.maxRating || 5
//     }, null, 2));
//     setIsFormOpen(true);
//   };
  
//   const handleNewFormula = () => {
//     setEditingFormula(null);
//     setFormData({
//       name: "",
//       formula: "",
//       description: "",
//       variables: {},
//       isDefault: false,
//       isActive: false,
//       maxRating: 5,
//       minScore: 0,
//       maxScore: 100,
//       clampMin: 0,
//       clampMax: 100,
//       decimalPlaces: 1
//     });
//     setFormErrors({});
//     setTestResult(null);
//     setIsFormOpen(true);
//   };
  
//   const resetForm = () => {
//     setEditingFormula(null);
//     setFormErrors({});
//     setTestResult(null);
//     setIsFormOpen(false);
//   };

//   const formatJson = (json: string) => {
//     try {
//       return JSON.stringify(JSON.parse(json), null, 2);
//     } catch {
//       return json;
//     }
//   };
  
//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
//       </div>
//     );
//   }
  
//   return (
//     <div className="p-6">
//       {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

//       {/* Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
//         <div>
//           <h2 className="text-xl font-semibold text-gray-800">Formula Configuration</h2>
//           <p className="text-sm text-gray-500 mt-1">
//             Manage calculation formulas for different modules
//           </p>
//         </div>
//         {canCreate() && !isFormOpen && (
//           <button
//             onClick={handleNewFormula}
//             className="flex items-center gap-2 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors"
//           >
//             <Plus className="w-4 h-4" /> New Formula
//           </button>
//         )}
//       </div>
      
//       {/* Module Selector */}
//       <div className="flex flex-wrap gap-2 mb-6">
//         {MODULES.map(module => (
//           <button
//             key={module.value}
//             onClick={() => {
//               setSelectedModule(module.value);
//               if (!isFormOpen) resetForm();
//             }}
//             className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//               selectedModule === module.value
//                 ? "bg-[#044f76] text-white"
//                 : "bg-gray-100 text-gray-600 hover:bg-gray-200"
//             }`}
//             title={module.description}
//           >
//             {module.label}
//           </button>
//         ))}
//       </div>
      
//       {/* Create/Edit Form */}
//       {isFormOpen && (
//         <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
//           <h3 className="text-lg font-semibold mb-4">
//             {editingFormula ? `Edit Formula - ${getModuleLabel(formData.moduleType || "")}` : `New Formula - ${getModuleLabel(selectedModule)}`}
//           </h3>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {/* Name */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
//               <input
//                 type="text"
//                 value={formData.name}
//                 onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                 className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${formErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
//                 placeholder="e.g., Standard Percentage"
//               />
//               {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
//             </div>
            
//             {/* Module Type - Only show when editing */}
//             {editingFormula ? (
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
//                 <input
//                   type="text"
//                   value={getModuleLabel(formData.moduleType || "")}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-600"
//                 />
//               </div>
//             ) : (
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
//                 <input
//                   type="text"
//                   value={getModuleLabel(selectedModule)}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-600"
//                 />
//               </div>
//             )}
            
//             {/* Formula */}
//             <div className="md:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Formula *</label>
//               <textarea
//                 value={formData.formula}
//                 onChange={(e) => setFormData({ ...formData, formula: e.target.value })}
//                 rows={3}
//                 className={`w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${formErrors.formula ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
//                 placeholder="(totalPoints / (totalQuestions * maxRating)) * 100"
//               />
//               {formErrors.formula && <p className="text-xs text-red-500 mt-1">{formErrors.formula}</p>}
//               <p className="text-xs text-gray-500 mt-1">
//                 Available variables: totalPoints, totalQuestions, maxRating
//               </p>
//             </div>
            
//             {/* Description */}
//             <div className="md:col-span-2">
//               <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
//               <textarea
//                 value={formData.description}
//                 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                 rows={2}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                 placeholder="Describe what this formula does..."
//               />
//             </div>
            
//             {/* Max Rating */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Max Rating</label>
//               <input
//                 type="number"
//                 value={formData.maxRating}
//                 onChange={(e) => setFormData({ ...formData, maxRating: parseInt(e.target.value) || 5 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                 min={1}
//               />
//             </div>
            
//             {/* Decimal Places */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Decimal Places</label>
//               <input
//                 type="number"
//                 value={formData.decimalPlaces}
//                 onChange={(e) => setFormData({ ...formData, decimalPlaces: parseInt(e.target.value) || 1 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                 min={1} max={4}
//               />
//             </div>
            
//             {/* Clamping */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Clamp Min</label>
//               <input
//                 type="number"
//                 value={formData.clampMin}
//                 onChange={(e) => setFormData({ ...formData, clampMin: parseInt(e.target.value) || 0 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">Clamp Max</label>
//               <input
//                 type="number"
//                 value={formData.clampMax}
//                 onChange={(e) => setFormData({ ...formData, clampMax: parseInt(e.target.value) || 100 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//               />
//             </div>
            
//             {/* Flags */}
//             <div className="flex gap-6">
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={formData.isDefault || false}
//                   onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
//                   className="rounded border-gray-300 w-4 h-4"
//                 />
//                 <span className="text-sm text-gray-700">Set as Default</span>
//               </label>
//               <label className="flex items-center gap-2 cursor-pointer">
//                 <input
//                   type="checkbox"
//                   checked={formData.isActive || false}
//                   onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
//                   className="rounded border-gray-300 w-4 h-4"
//                 />
//                 <span className="text-sm text-gray-700">Set as Active</span>
//               </label>
//             </div>
//           </div>
          
//           {/* Test Section */}
//           <div className="mt-6 pt-4 border-t border-gray-200">
//             <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
//               <Play className="w-4 h-4" /> Test Formula
//             </h4>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm text-gray-600 mb-1">Test Variables (JSON)</label>
//                 <textarea
//                   value={testVariables}
//                   onChange={(e) => setTestVariables(e.target.value)}
//                   rows={4}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                 />
//               </div>
//               <div className="flex flex-col">
//                 <label className="block text-sm text-gray-600 mb-1">Test Result</label>
//                 <div className="bg-gray-100 rounded-lg p-3 flex-1 flex items-center justify-center border">
//                   {testResult !== null ? (
//                     <span className="text-2xl font-bold text-[#044f76]">{testResult}%</span>
//                   ) : (
//                     <span className="text-gray-400">Click "Run Test" to see result</span>
//                   )}
//                 </div>
//                 <button
//                   onClick={handleTestFormula}
//                   className="mt-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm flex items-center gap-2 justify-center"
//                 >
//                   <Play className="w-4 h-4" /> Run Test
//                 </button>
//               </div>
//             </div>
//           </div>
          
//           {/* Actions */}
//           <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
//             <button
//               onClick={resetForm}
//               className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             <button
//               onClick={handleSaveFormula}
//               disabled={isCreating || isUpdating}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] disabled:opacity-50 flex items-center gap-2"
//             >
//               {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
//               <Save className="w-4 h-4" />
//               {editingFormula ? "Update Formula" : "Create Formula"}
//             </button>
//           </div>
//         </div>
//       )}
      
//       {/* Formula List */}
//       {formulas && formulas.length > 0 ? (
//         <div className="space-y-4">
//           {formulas.map((formula) => (
//             <div key={formula.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
//               <div className="flex items-start justify-between">
//                 <div className="flex-1">
//                   <div className="flex items-center gap-2 mb-1">
//                     <h4 className="font-semibold text-gray-800">{formula.name}</h4>
//                     {formula.isActive && (
//                       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">
//                         <CheckCircle className="w-3 h-3" /> Active
//                       </span>
//                     )}
//                     {formula.isDefault && (
//                       <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">
//                         <Star className="w-3 h-3" /> Default
//                       </span>
//                     )}
//                   </div>
//                   {formula.description && (
//                     <p className="text-sm text-gray-500 mb-2">{formula.description}</p>
//                   )}
//                   <code className="text-xs bg-gray-100 px-2 py-1 rounded block font-mono text-gray-700 mb-2">
//                     {formula.formula}
//                   </code>
//                   <div className="text-xs text-gray-400 flex gap-3">
//                     <span>Max Rating: {formula.maxRating}</span>
//                     <span>Clamp: {formula.clampMin}-{formula.clampMax}</span>
//                     <span>Decimals: {formula.decimalPlaces}</span>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center gap-2 ml-4">
//                   <button
//                     onClick={() => setShowRawFormula(showRawFormula === formula.id ? null : formula.id)}
//                     className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
//                     title="View raw data"
//                   >
//                     <Eye className="w-4 h-4" />
//                   </button>

//                   {canUpdate() && (
//                     <button
//                       onClick={() => handleEdit(formula)}
//                       className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
//                       title="Edit"
//                     >
//                       <Edit className="w-4 h-4" />
//                     </button>
//                   )}

//                   {canUpdate() && !formula.isActive && (
//                     <button
//                       onClick={() => handleActivate(formula.id!, formula.name)}
//                       className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
//                       title="Activate"
//                     >
//                       <Play className="w-4 h-4" />
//                     </button>
//                   )}

//                   {canDelete() && !formula.isActive && (
//                     <button
//                       onClick={() => handleDelete(formula.id!, formula.name)}
//                       className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
//                       title="Delete"
//                     >
//                       <Trash2 className="w-4 h-4" />
//                     </button>
//                   )}

//                   <button
//                     onClick={() => setExpandedFormula(expandedFormula === formula.id ? null : formula.id)}
//                     className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
//                     title={expandedFormula === formula.id ? "Collapse" : "Expand"}
//                   >
//                     {expandedFormula === formula.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//                   </button>
//                 </div>
//               </div>

//               {/* Raw JSON View */}
//               {showRawFormula === formula.id && (
//                 <div className="mt-3 p-3 bg-gray-900 rounded-lg">
//                   <pre className="text-xs text-green-400 overflow-x-auto max-h-60 overflow-y-auto">
//                     {formatJson(JSON.stringify(formula, null, 2))}
//                   </pre>
//                 </div>
//               )}

//               {/* Expanded Details */}
//               {expandedFormula === formula.id && (
//                 <div className="mt-4 border-t pt-4">
//                   <h5 className="text-sm font-semibold text-gray-700 mb-2">Formula Details</h5>
//                   <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Module:</span>
//                       <span className="font-medium ml-1">{getModuleLabel(formula.moduleType)}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Min Score:</span>
//                       <span className="font-medium ml-1">{formula.minScore}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Max Score:</span>
//                       <span className="font-medium ml-1">{formula.maxScore}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Max Rating:</span>
//                       <span className="font-medium ml-1">{formula.maxRating}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Decimals:</span>
//                       <span className="font-medium ml-1">{formula.decimalPlaces}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Clamp Min:</span>
//                       <span className="font-medium ml-1">{formula.clampMin}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Clamp Max:</span>
//                       <span className="font-medium ml-1">{formula.clampMax}</span>
//                     </div>
//                     <div className="p-2 bg-gray-50 rounded">
//                       <span className="text-gray-500">Status:</span>
//                       <span className="font-medium ml-1">
//                         {formula.isActive ? "Active" : "Inactive"}
//                         {formula.isDefault ? " (Default)" : ""}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       ) : (
//         <div className="text-center py-12 text-gray-500">
//           <Calculator className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="text-lg">No formulas found for {getModuleLabel(selectedModule)}</p>
//           {canCreate() && (
//             <button
//               onClick={handleNewFormula}
//               className="mt-2 text-[#044f76] hover:underline font-medium"
//             >
//               Create your first formula
//             </button>
//           )}
//         </div>
//       )}
      
//       {/* Confirmation Modals */}
//       <ConfirmationModal
//         isOpen={modal.isOpen && modal.type === "activate"}
//         title="Activate Formula"
//         message={`Are you sure you want to activate "${modal.formulaName}"?`}
//         details={["This will deactivate the currently active formula for this module", "All new calculations will use this formula"]}
//         confirmText="Activate"
//         confirmVariant="success"
//         onConfirm={confirmActivate}
//         onCancel={closeModal}
//       />
      
//       <ConfirmationModal
//         isOpen={modal.isOpen && modal.type === "delete"}
//         title="Delete Formula"
//         message={`Are you sure you want to delete "${modal.formulaName}"?`}
//         details={["This action cannot be undone", "Active formulas cannot be deleted"]}
//         confirmText="Delete"
//         confirmVariant="danger"
//         onConfirm={confirmDelete}
//         onCancel={closeModal}
//       />
//     </div>
//   );
// };

// export default FormulaManagement;

// src/pages/admin/FormulaManagement.tsx
import React, { useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { 
  Plus, Edit, Trash2, Eye, CheckCircle,
  Play, Save, Calculator, 
  Star, Loader2, ChevronDown, ChevronUp
} from "lucide-react";
import { 
  useGetFormulasByModuleQuery, 
  useCreateFormulaMutation, 
  useUpdateFormulaMutation, 
  useSetActiveFormulaMutation, 
  useDeleteFormulaMutation, 
  useTestFormulaMutation,
  type FormulaConfigDTO 
} from "../../services/formulaService";
import Toast from "../../components/Toast";
import ConfirmationModal from "../../components/ConfirmationModal";

type ModuleType = "FEEDBACK_360" | "KPI" | "APPRAISAL" | "SELF_ASSESSMENT";

interface FormulaManagementProps {
  canManage: boolean;
}

interface ModalState {
  isOpen: boolean;
  type: "delete" | "activate" | null;
  formulaId?: number;
  formulaName?: string;
}

const MODULES: { value: ModuleType; label: string; description: string }[] = [
  { value: "FEEDBACK_360", label: "360 Feedback", description: "360-degree feedback calculation" },
  { value: "KPI", label: "KPI", description: "Key Performance Indicator calculation" },
  { value: "APPRAISAL", label: "Appraisal", description: "Performance appraisal calculation" },
  { value: "SELF_ASSESSMENT", label: "Self Assessment", description: "Self-assessment calculation" },
];

const FormulaManagement: React.FC<FormulaManagementProps> = ({ canManage }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const userPermissions = user?.permissions || [];

  const [selectedModule, setSelectedModule] = useState<ModuleType>("FEEDBACK_360");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFormula, setEditingFormula] = useState<FormulaConfigDTO | null>(null);
  const [expandedFormula, setExpandedFormula] = useState<number | null>(null);
  const [showRawFormula, setShowRawFormula] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<number | null>(null);
  const [testVariables, setTestVariables] = useState<string>(JSON.stringify({
    totalPoints: 42,
    totalQuestions: 8,
    maxRating: 5
  }, null, 2));
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null });
  
  // Form state
  const [formData, setFormData] = useState<Partial<FormulaConfigDTO>>({
    name: "",
    formula: "",
    description: "",
    variables: {},
    isDefault: false,
    isActive: false,
    maxRating: 5,
    minScore: 0,
    maxScore: 100,
    clampMin: 0,
    clampMax: 100,
    decimalPlaces: 1
  });
  
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const isAdmin = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
    return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
  };

  const canCreate = (): boolean => isAdmin() || userPermissions.includes("Formula:CREATE");
  const canUpdate = (): boolean => isAdmin() || userPermissions.includes("Formula:UPDATE");
  const canDelete = (): boolean => isAdmin() || userPermissions.includes("Formula:DELETE");
  
  const { data: formulas, isLoading, refetch } = useGetFormulasByModuleQuery(selectedModule);
  const [createFormula, { isLoading: isCreating }] = useCreateFormulaMutation();
  const [updateFormula, { isLoading: isUpdating }] = useUpdateFormulaMutation();
  const [setActiveFormula] = useSetActiveFormulaMutation();
  const [deleteFormula, { isLoading: isDeleting }] = useDeleteFormulaMutation();
  const [testFormula] = useTestFormulaMutation();
  
  const getModuleLabel = (value: string) => MODULES.find(m => m.value === value)?.label || value;
  
  const closeModal = () => setModal({ isOpen: false, type: null });
  
  const handleTestFormula = async () => {
    try {
      const variables = JSON.parse(testVariables);
      const result = await testFormula({
        formula: formData.formula || "",
        variables
      }).unwrap();
      setTestResult(result);
      setToast({ message: `Test result: ${result}%`, type: "success" });
    } catch (error: any) {
      setToast({ message: error?.data?.message || "Invalid formula or variables", type: "error" });
    }
  };
  
  const handleSaveFormula = async () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = "Name is required";
    if (!formData.formula?.trim()) errors.formula = "Formula is required";
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    const payload = {
      ...formData,
      moduleType: editingFormula ? formData.moduleType : selectedModule,
      name: formData.name?.trim(),
      formula: formData.formula?.trim(),
    };
    
    try {
      if (editingFormula) {
        await updateFormula({ id: editingFormula.id, data: payload }).unwrap();
        setToast({ message: "Formula updated successfully", type: "success" });
      } else {
        await createFormula(payload).unwrap();
        setToast({ message: "Formula created successfully", type: "success" });
      }
      resetForm();
      refetch();
    } catch (err: any) {
      setToast({ message: err.data?.message || "Operation failed", type: "error" });
    }
  };
  
  const handleActivate = (id: number, name: string) => {
    setModal({ isOpen: true, type: "activate", formulaId: id, formulaName: name });
  };
  
  const confirmActivate = async () => {
    if (!modal.formulaId) return;
    try {
      await setActiveFormula(modal.formulaId).unwrap();
      setToast({ message: `Formula "${modal.formulaName}" activated`, type: "success" });
      refetch();
      closeModal();
    } catch (err: any) {
      setToast({ message: err.data?.message || "Activation failed", type: "error" });
    }
  };
  
  const handleDelete = (id: number, name: string) => {
    setModal({ isOpen: true, type: "delete", formulaId: id, formulaName: name });
  };
  
  const confirmDelete = async () => {
    if (!modal.formulaId) return;
    try {
      await deleteFormula(modal.formulaId).unwrap();
      setToast({ message: `Formula "${modal.formulaName}" deleted`, type: "success" });
      refetch();
      closeModal();
    } catch (err: any) {
      setToast({ message: err.data?.message || "Delete failed", type: "error" });
    }
  };
  
  const handleEdit = (formula: FormulaConfigDTO) => {
    setEditingFormula(formula);
    setFormData({
      moduleType: formula.moduleType,
      name: formula.name,
      formula: formula.formula,
      description: formula.description || "",
      variables: formula.variables || {},
      isDefault: formula.isDefault,
      isActive: formula.isActive,
      maxRating: formula.maxRating || 5,
      minScore: formula.minScore || 0,
      maxScore: formula.maxScore || 100,
      clampMin: formula.clampMin || 0,
      clampMax: formula.clampMax || 100,
      decimalPlaces: formula.decimalPlaces || 1
    });
    setTestVariables(JSON.stringify({
      totalPoints: 42,
      totalQuestions: 8,
      maxRating: formula.maxRating || 5
    }, null, 2));
    setIsFormOpen(true);
  };
  
  const handleNewFormula = () => {
    setEditingFormula(null);
    setFormData({
      name: "",
      formula: "",
      description: "",
      variables: {},
      isDefault: false,
      isActive: false,
      maxRating: 5,
      minScore: 0,
      maxScore: 100,
      clampMin: 0,
      clampMax: 100,
      decimalPlaces: 1
    });
    setFormErrors({});
    setTestResult(null);
    setTestVariables(JSON.stringify({
      totalPoints: 42,
      totalQuestions: 8,
      maxRating: 5
    }, null, 2));
    setIsFormOpen(true);
  };
  
  const resetForm = () => {
    setEditingFormula(null);
    setFormErrors({});
    setTestResult(null);
    setIsFormOpen(false);
  };
  
  // ✅ CRITICAL FIX: When switching modules, close the edit form if it belongs to a different module
  const handleModuleChange = (module: ModuleType) => {
    // If form is open for editing and the formula's module doesn't match the new selected module, close the form
    if (isFormOpen && editingFormula && editingFormula.moduleType !== module) {
      resetForm();
    }
    // If form is open for creating (no editingFormula), close it too since it was meant for the previous module
    if (isFormOpen && !editingFormula) {
      resetForm();
    }
    setSelectedModule(module);
  };

  const formatJson = (json: string) => {
    try {
      return JSON.stringify(JSON.parse(json), null, 2);
    } catch {
      return json;
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
      </div>
    );
  }
  
  const formTitle = editingFormula 
    ? `Edit Formula - ${getModuleLabel(formData.moduleType || "")}`
    : `New Formula - ${getModuleLabel(selectedModule)}`;
  
  return (
    <div className="p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Formula Configuration</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage calculation formulas for different modules
          </p>
        </div>
        {canCreate() && !isFormOpen && (
          <button
            onClick={handleNewFormula}
            className="flex items-center gap-2 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors"
          >
            <Plus className="w-4 h-4" /> New Formula
          </button>
        )}
      </div>
      
      {/* Module Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {MODULES.map(module => (
          <button
            key={module.value}
            onClick={() => handleModuleChange(module.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedModule === module.value
                ? "bg-[#044f76] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            title={module.description}
          >
            {module.label}
          </button>
        ))}
      </div>
      
      {/* Create/Edit Form */}
      {isFormOpen && (
        <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
          <h3 className="text-lg font-semibold mb-4">{formTitle}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${formErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                placeholder="e.g., Standard Percentage"
              />
              {formErrors.name && <p className="text-xs text-red-500 mt-1">{formErrors.name}</p>}
            </div>
            
            {/* Module Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
              <input
                type="text"
                value={editingFormula ? getModuleLabel(formData.moduleType || "") : getModuleLabel(selectedModule)}
                disabled
                className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-600"
              />
            </div>
            
            {/* Formula */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Formula *</label>
              <textarea
                value={formData.formula}
                onChange={(e) => setFormData({ ...formData, formula: e.target.value })}
                rows={3}
                className={`w-full px-3 py-2 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-[#044f76] focus:border-transparent ${formErrors.formula ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                placeholder="(totalPoints / (totalQuestions * maxRating)) * 100"
              />
              {formErrors.formula && <p className="text-xs text-red-500 mt-1">{formErrors.formula}</p>}
              <p className="text-xs text-gray-500 mt-1">
                Available variables: totalPoints, totalQuestions, maxRating
              </p>
            </div>
            
            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                placeholder="Describe what this formula does..."
              />
            </div>
            
            {/* Max Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Rating</label>
              <input
                type="number"
                value={formData.maxRating}
                onChange={(e) => setFormData({ ...formData, maxRating: parseInt(e.target.value) || 5 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                min={1}
              />
            </div>
            
            {/* Decimal Places */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Decimal Places</label>
              <input
                type="number"
                value={formData.decimalPlaces}
                onChange={(e) => setFormData({ ...formData, decimalPlaces: parseInt(e.target.value) || 1 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                min={0} max={4}
              />
            </div>
            
            {/* Clamping */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Clamp Min</label>
              <input
                type="number"
                value={formData.clampMin}
                onChange={(e) => setFormData({ ...formData, clampMin: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Clamp Max</label>
              <input
                type="number"
                value={formData.clampMax}
                onChange={(e) => setFormData({ ...formData, clampMax: parseInt(e.target.value) || 100 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
              />
            </div>
            
            {/* Flags */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isDefault || false}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="rounded border-gray-300 w-4 h-4"
                />
                <span className="text-sm text-gray-700">Set as Default</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive || false}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-gray-300 w-4 h-4"
                />
                <span className="text-sm text-gray-700">Set as Active</span>
              </label>
            </div>
          </div>
          
          {/* Test Section */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
              <Play className="w-4 h-4" /> Test Formula
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Test Variables (JSON)</label>
                <textarea
                  value={testVariables}
                  onChange={(e) => setTestVariables(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                />
              </div>
              <div className="flex flex-col">
                <label className="block text-sm text-gray-600 mb-1">Test Result</label>
                <div className="bg-gray-100 rounded-lg p-3 flex-1 flex items-center justify-center border">
                  {testResult !== null ? (
                    <span className="text-2xl font-bold text-[#044f76]">{testResult}%</span>
                  ) : (
                    <span className="text-gray-400">Click "Run Test" to see result</span>
                  )}
                </div>
                <button
                  onClick={handleTestFormula}
                  className="mt-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm flex items-center gap-2 justify-center"
                >
                  <Play className="w-4 h-4" /> Run Test
                </button>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={resetForm}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveFormula}
              disabled={isCreating || isUpdating}
              className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] disabled:opacity-50 flex items-center gap-2"
            >
              {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
              <Save className="w-4 h-4" />
              {editingFormula ? "Update Formula" : "Create Formula"}
            </button>
          </div>
        </div>
      )}
      
      {/* Formula List */}
      {formulas && formulas.length > 0 ? (
        <div className="space-y-4">
          {formulas.map((formula) => (
            <div key={formula.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-800">{formula.name}</h4>
                    {formula.isActive && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    )}
                    {formula.isDefault && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">
                        <Star className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                  {formula.description && (
                    <p className="text-sm text-gray-500 mb-2">{formula.description}</p>
                  )}
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded block font-mono text-gray-700 mb-2">
                    {formula.formula}
                  </code>
                  <div className="text-xs text-gray-400 flex gap-3">
                    <span>Max Rating: {formula.maxRating}</span>
                    <span>Clamp: {formula.clampMin}-{formula.clampMax}</span>
                    <span>Decimals: {formula.decimalPlaces}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <button
                    onClick={() => setShowRawFormula(showRawFormula === formula.id ? null : formula.id)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                    title="View raw data"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {canUpdate() && (
                    <button
                      onClick={() => handleEdit(formula)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}

                  {canUpdate() && !formula.isActive && (
                    <button
                      onClick={() => handleActivate(formula.id!, formula.name)}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                      title="Activate"
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  )}

                  {canDelete() && !formula.isActive && (
                    <button
                      onClick={() => handleDelete(formula.id!, formula.name)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => setExpandedFormula(expandedFormula === formula.id ? null : formula.id)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                    title={expandedFormula === formula.id ? "Collapse" : "Expand"}
                  >
                    {expandedFormula === formula.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Raw JSON View */}
              {showRawFormula === formula.id && (
                <div className="mt-3 p-3 bg-gray-900 rounded-lg">
                  <pre className="text-xs text-green-400 overflow-x-auto max-h-60 overflow-y-auto">
                    {formatJson(JSON.stringify(formula, null, 2))}
                  </pre>
                </div>
              )}

              {/* Expanded Details */}
              {expandedFormula === formula.id && (
                <div className="mt-4 border-t pt-4">
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Formula Details</h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Module:</span>
                      <span className="font-medium ml-1">{getModuleLabel(formula.moduleType)}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Min Score:</span>
                      <span className="font-medium ml-1">{formula.minScore}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Max Score:</span>
                      <span className="font-medium ml-1">{formula.maxScore}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Max Rating:</span>
                      <span className="font-medium ml-1">{formula.maxRating}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Decimals:</span>
                      <span className="font-medium ml-1">{formula.decimalPlaces}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Clamp Min:</span>
                      <span className="font-medium ml-1">{formula.clampMin}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Clamp Max:</span>
                      <span className="font-medium ml-1">{formula.clampMax}</span>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <span className="text-gray-500">Status:</span>
                      <span className="font-medium ml-1">
                        {formula.isActive ? "Active" : "Inactive"}
                        {formula.isDefault ? " (Default)" : ""}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          <Calculator className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg">No formulas found for {getModuleLabel(selectedModule)}</p>
          {canCreate() && (
            <button
              onClick={handleNewFormula}
              className="mt-2 text-[#044f76] hover:underline font-medium"
            >
              Create your first formula
            </button>
          )}
        </div>
      )}
      
      {/* Confirmation Modals */}
      <ConfirmationModal
        isOpen={modal.isOpen && modal.type === "activate"}
        title="Activate Formula"
        message={`Are you sure you want to activate "${modal.formulaName}"?`}
        details={["This will deactivate the currently active formula for this module", "All new calculations will use this formula"]}
        confirmText="Activate"
        confirmVariant="success"
        onConfirm={confirmActivate}
        onCancel={closeModal}
      />
      
      <ConfirmationModal
        isOpen={modal.isOpen && modal.type === "delete"}
        title="Delete Formula"
        message={`Are you sure you want to delete "${modal.formulaName}"?`}
        details={["This action cannot be undone", "Active formulas cannot be deleted"]}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onCancel={closeModal}
      />
    </div>
  );
};

export default FormulaManagement;