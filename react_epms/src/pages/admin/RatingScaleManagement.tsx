// // src/pages/admin/RatingScaleManagement.tsx
// import React, { useState, useEffect } from "react";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   useGetRatingScalesQuery,
//   useCreateRatingScaleMutation,
//   useUpdateRatingScaleMutation,
//   useDeleteRatingScaleMutation,
//   useGetAllRatingScalesByTypeQuery,
//   useCheckDeleteStatusQuery,
//   type RatingScaleDTO,
// } from "../../services/ratingScaleService";
// import {formatDate} from "../../utils/dateUtils";
// import Toast from "../../components/Toast";
// import {
//   Plus,
//   Edit,
//   Trash2,
//   Star,
//   ChevronDown,
//   ChevronUp,
//   AlertTriangle,
//   CheckCircle,
//   XCircle,
//   Loader2,
//   Eye,
//   EyeOff,
//   GripVertical,
// } from "lucide-react";

// type ScaleType = "KPI" | "APPRAISAL" | "FEEDBACK_360" | "FINAL_REPORT" | "Self Assessment";

// interface RangeItem {
//   id: string;
//   label: string;
//   min?: number;
//   max?: number;
//   rating?: number;
//   description?: string;
//   promotion?: string;
//   recommendation?: string;
// }

// interface RatingScaleFormData {
//   name: string;
//   type: ScaleType;
//   isDefault: boolean;
//   ranges: RangeItem[];
// }

// interface ToastState {
//   message: string;
//   type: "success" | "error" | "info";
// }

// const SCALE_TYPES: { value: ScaleType; label: string; description: string }[] = [
//   { value: "KPI", label: "KPI", description: "Key Performance Indicator scale (0-100)" },
//   { value: "APPRAISAL", label: "Appraisal", description: "Performance appraisal scale with descriptions" },
//   { value: "Self Assessment", label: "Self Assessment", description: "Self-assessment scale with descriptions (same structure as Appraisal)" },
//   { value: "FEEDBACK_360", label: "360 Feedback", description: "360-degree feedback scale (1-5)" },
//   { value: "FINAL_REPORT", label: "Final Report", description: "Final report scale with promotion recommendations" },
// ];

// const isRatingBased = (type: string) => type === "FINAL_REPORT";

// const getDefaultRanges = (type: ScaleType): RangeItem[] => {
//   switch (type) {
//     case "KPI":
//       return [
//         { id: "1", label: "Outstanding", min: 86, max: 100 },
//         { id: "2", label: "Good", min: 71, max: 85 },
//         { id: "3", label: "Meet Requirement", min: 60, max: 70 },
//         { id: "4", label: "Needs Improvement", min: 40, max: 59 },
//         { id: "5", label: "Unsatisfactory", min: 0, max: 39 },
//       ];
//     case "APPRAISAL":
//     case "Self Assessment":
//       return [
//         { id: "1", label: "Outstanding", min: 86, max: 100, description: "Performance exceptional and far exceeds expectations" },
//         { id: "2", label: "Good", min: 71, max: 85, description: "Performance is consistent. Clearly meets essential requirements" },
//         { id: "3", label: "Meet Requirement", min: 60, max: 70, description: "Performance is satisfactory. Meets requirements of the job" },
//         { id: "4", label: "Needs Improvement", min: 40, max: 59, description: "Performance is inconsistent. Supervision and training required" },
//         { id: "5", label: "Unsatisfactory", min: 0, max: 39, description: "Performance does not meet the minimum requirement" },
//       ];
//     case "FEEDBACK_360":
//       return [
//         { id: "1", label: "Excellent", min: 4.5, max: 5 },
//         { id: "2", label: "Good", min: 3.5, max: 4.4 },
//         { id: "3", label: "Meet Requirement", min: 2.5, max: 3.4 },
//         { id: "4", label: "Needs Improvement", min: 1.5, max: 2.4 },
//         { id: "5", label: "Unsatisfactory", min: 1, max: 1.4 },
//       ];
//     case "FINAL_REPORT":
//       return [
//         { id: "1", label: "Excellent", rating: 5, promotion: "Strongly Recommended" },
//         { id: "2", label: "Good", rating: 4, promotion: "Eligible" },
//         { id: "3", label: "Meet Requirement", rating: 3, promotion: "Possible" },
//         { id: "4", label: "Needs Improvement", rating: 2, promotion: "Not Eligible" },
//         { id: "5", label: "Unsatisfactory", rating: 1, promotion: "Not Eligible" },
//       ];
//     default:
//       return [];
//   }
// };

// const RatingScaleManagement: React.FC = () => {
//   const user = useSelector((state: RootState) => state.auth.user);
//   const userPermissions = user?.permissions || [];

//   const [toast, setToast] = useState<ToastState | null>(null);

//   const isAdmin = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
//     return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
//   };

//   const canCreate = (): boolean => {
//     if (isAdmin()) return true;
//     return userPermissions.includes("Rating:CREATE");
//   };
//   const canUpdate = (): boolean => {
//     if (isAdmin()) return true;
//     return userPermissions.includes("Rating:UPDATE");
//   };
//   const canDelete = (): boolean => {
//     if (isAdmin()) return true;
//     return userPermissions.includes("Rating:DELETE");
//   };

//   const [selectedType, setSelectedType] = useState<ScaleType>("KPI");
//   const [showForm, setShowForm] = useState(false);
//   const [editingScale, setEditingScale] = useState<RatingScaleDTO | null>(null);
//   const [showAllVersions, setShowAllVersions] = useState(false);
//   const [expandedScale, setExpandedScale] = useState<number | null>(null);
//   const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
//   const [deleteStatus, setDeleteStatus] = useState<any>(null);
//   const [showScaleDefinition, setShowScaleDefinition] = useState<number | null>(null);

//   const [formData, setFormData] = useState<RatingScaleFormData>({
//     name: "",
//     type: "KPI",
//     isDefault: false,
//     ranges: getDefaultRanges("KPI"),
//   });

//   const { data: allScales, isLoading, refetch } = useGetRatingScalesQuery();
//   const { data: scalesByType, refetch: refetchByType } = useGetAllRatingScalesByTypeQuery(selectedType, {
//     skip: !selectedType,
//   });
//   const { data: deleteStatusData } = useCheckDeleteStatusQuery(deleteConfirm || 0, {
//     skip: !deleteConfirm,
//   });

//   const [createScale, { isLoading: isCreating }] = useCreateRatingScaleMutation();
//   const [updateScale, { isLoading: isUpdating }] = useUpdateRatingScaleMutation();
//   const [deleteScale, { isLoading: isDeleting }] = useDeleteRatingScaleMutation();

//   const currentScales = showAllVersions ? scalesByType : scalesByType?.filter(s => s.isDefault) || [];

//   useEffect(() => {
//     if (deleteStatusData) setDeleteStatus(deleteStatusData);
//   }, [deleteStatusData]);

//   const handleTypeChange = (type: ScaleType) => {
//     setSelectedType(type);
//     setShowAllVersions(false);
//     if (!editingScale) {
//       setShowForm(false);
//     }
//   };

//   const resetForm = () => {
//     setFormData({ name: "", type: "KPI", isDefault: false, ranges: getDefaultRanges("KPI") });
//     setEditingScale(null);
//     setShowForm(false);
//   };

//   const handleCreate = () => {
//     resetForm();
//     setFormData(prev => ({ ...prev, type: selectedType, ranges: getDefaultRanges(selectedType) }));
//     setShowForm(true);
//   };

//   const handleEdit = (scale: RatingScaleDTO) => {
//     setEditingScale(scale);
//     let ranges: RangeItem[] = [];
//     try {
//       const def = JSON.parse(scale.scaleDefinition);
//       const rawRanges = def.ranges || (Array.isArray(def) ? def : []);
//       ranges = rawRanges.map((r: any, idx: number) => ({
//         id: String(idx + 1),
//         label: r.label || "",
//         min: r.min,
//         max: r.max,
//         rating: r.rating,
//         description: r.description,
//         promotion: r.promotion,
//         recommendation: r.recommendation,
//       }));
//     } catch {
//       ranges = getDefaultRanges(scale.type as ScaleType);
//     }
//     setFormData({
//       name: scale.name,
//       type: scale.type as ScaleType,
//       isDefault: scale.isDefault,
//       ranges,
//     });
//     setShowForm(true);
//   };

//   const addRange = () => {
//     const newId = String(Date.now());
//     if (isRatingBased(formData.type)) {
//       setFormData(prev => ({
//         ...prev,
//         ranges: [...prev.ranges, { id: newId, label: "", rating: prev.ranges.length + 1, promotion: "" }],
//       }));
//     } else {
//       setFormData(prev => ({
//         ...prev,
//         ranges: [...prev.ranges, { id: newId, label: "", min: 0, max: 0 }],
//       }));
//     }
//   };

//   const removeRange = (id: string) => {
//     if (formData.ranges.length <= 1) return;
//     setFormData(prev => ({ ...prev, ranges: prev.ranges.filter(r => r.id !== id) }));
//   };

//   const updateRange = (id: string, field: string, value: any) => {
//     setFormData(prev => ({
//       ...prev,
//       ranges: prev.ranges.map(r => r.id === id ? { ...r, [field]: value } : r),
//     }));
//   };

//   const rangesToJson = (): string => {
//     const ranges = formData.ranges.map(({ id, ...rest }) => rest);
//     return JSON.stringify({ ranges });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!formData.name.trim()) {
//       setToast({ message: "Name is required", type: "error" });
//       return;
//     }
//     const scaleDefinition = rangesToJson();
//     try {
//       if (editingScale) {
//         await updateScale({
//           id: editingScale.id,
//           data: { name: formData.name, type: formData.type, scaleDefinition, isDefault: formData.isDefault },
//         }).unwrap();
//         setToast({ message: "Rating scale updated successfully", type: "success" });
//       } else {
//         await createScale({
//           name: formData.name, type: formData.type, scaleDefinition, isDefault: formData.isDefault,
//         }).unwrap();
//         setToast({ message: "Rating scale created successfully", type: "success" });
//       }
//       resetForm();
//       refetch();
//       refetchByType();
//     } catch (error: any) {
//       setToast({ message: error?.data?.message || error?.data?.error || "Operation failed", type: "error" });
//     }
//   };

//   const handleDelete = async (id: number) => {
//     if (!deleteStatus?.canDelete) {
//       setToast({ message: `Cannot delete: Used in ${deleteStatus?.usedInTables?.join(", ")}`, type: "error" });
//       setDeleteConfirm(null);
//       setDeleteStatus(null);
//       return;
//     }
//     try {
//       await deleteScale(id).unwrap();
//       setToast({ message: "Rating scale deleted successfully", type: "success" });
//       setDeleteConfirm(null);
//       setDeleteStatus(null);
//       refetch();
//       refetchByType();
//     } catch (error: any) {
//       setToast({ message: error?.data?.message || error?.data?.error || "Delete failed", type: "error" });
//     }
//   };

//   const confirmDelete = (id: number) => {
//     setDeleteConfirm(id);
//     setDeleteStatus(null);
//   };

//   const parseScaleDefinition = (definition: string) => {
//     try {
//       const parsed = JSON.parse(definition);
//       return parsed.ranges || parsed;
//     } catch {
//       return null;
//     }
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
//           <h2 className="text-xl font-semibold text-gray-800">Rating Scale Management</h2>
//           <p className="text-sm text-gray-500 mt-1">
//             Configure rating scales for KPI, Appraisal, Self Assessment, 360 Feedback, and Final Report
//           </p>
//         </div>
//         {canCreate() && !showForm && (
//           <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors">
//             <Plus className="w-4 h-4" /> Add New Scale
//           </button>
//         )}
//       </div>

//       {/* Type Selector */}
//       <div className="flex flex-wrap gap-2 mb-6">
//         {SCALE_TYPES.map((type) => (
//           <button
//             key={type.value}
//             onClick={() => handleTypeChange(type.value)}
//             className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//               selectedType === type.value
//                 ? "bg-[#044f76] text-white"
//                 : "bg-gray-100 text-gray-600 hover:bg-gray-200"
//             }`}
//             title={type.description}
//           >
//             {type.label}
//           </button>
//         ))}
//         <label className="flex items-center gap-2 ml-auto text-sm text-gray-600">
//           <input type="checkbox" checked={showAllVersions} onChange={(e) => setShowAllVersions(e.target.checked)} className="rounded border-gray-300" />
//           Show all versions
//         </label>
//       </div>

//       {/* Visual Create/Edit Form */}
//       {showForm && (
//         <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
//           <h3 className="text-lg font-semibold mb-4">
//             {editingScale ? "Edit Rating Scale" : "Create New Rating Scale"}
//           </h3>
//           <form onSubmit={handleSubmit} className="space-y-6">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
//                 <input
//                   type="text"
//                   value={formData.name}
//                   onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                   className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                   required
//                   placeholder="e.g., Self Assessment Rating Scale"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
//                 <select
//                   value={formData.type}
//                   onChange={(e) => {
//                     const newType = e.target.value as ScaleType;
//                     setFormData({ ...formData, type: newType, ranges: getDefaultRanges(newType) });
//                   }}
//                   className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
//                   disabled={!!editingScale}
//                 >
//                   {SCALE_TYPES.map((type) => (
//                     <option key={type.value} value={type.value}>{type.label}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {/* Visual Range Editor */}
//             <div>
//               <div className="flex items-center justify-between mb-3">
//                 <label className="block text-sm font-medium text-gray-700">
//                   Ranges <span className="text-red-500">*</span>
//                 </label>
//                 <button type="button" onClick={addRange} className="text-xs text-[#044f76] hover:underline flex items-center gap-1">
//                   <Plus className="w-3 h-3" /> Add Range
//                 </button>
//               </div>
              
//               <div className="space-y-3">
//                 {formData.ranges.map((range, idx) => (
//                   <div key={range.id} className="bg-white border rounded-lg p-3 flex items-start gap-3 group">
//                     <GripVertical className="w-4 h-4 text-gray-300 mt-2 flex-shrink-0" />
//                     <span className="text-xs text-gray-400 mt-2 w-6">{idx + 1}.</span>
                    
//                     <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-2">
//                       <div>
//                         <label className="text-xs text-gray-500">Label *</label>
//                         <input
//                           type="text"
//                           value={range.label}
//                           onChange={(e) => updateRange(range.id, "label", e.target.value)}
//                           className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                           placeholder="e.g., Outstanding"
//                           required
//                         />
//                       </div>

//                       {isRatingBased(formData.type) ? (
//                         <>
//                           <div>
//                             <label className="text-xs text-gray-500">Rating</label>
//                             <input
//                               type="number"
//                               value={range.rating || ""}
//                               onChange={(e) => updateRange(range.id, "rating", Number(e.target.value))}
//                               className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                               min={1} max={5}
//                             />
//                           </div>
//                           <div className="md:col-span-2">
//                             <label className="text-xs text-gray-500">Promotion</label>
//                             <input
//                               type="text"
//                               value={range.promotion || ""}
//                               onChange={(e) => updateRange(range.id, "promotion", e.target.value)}
//                               className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                               placeholder="e.g., Strongly Recommended"
//                             />
//                           </div>
//                         </>
//                       ) : (
//                         <>
//                           <div>
//                             <label className="text-xs text-gray-500">Min</label>
//                             <input
//                               type="number"
//                               value={range.min ?? ""}
//                               onChange={(e) => updateRange(range.id, "min", parseFloat(e.target.value) || 0)}
//                               className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                               step="0.1"
//                             />
//                           </div>
//                           <div>
//                             <label className="text-xs text-gray-500">Max</label>
//                             <input
//                               type="number"
//                               value={range.max ?? ""}
//                               onChange={(e) => updateRange(range.id, "max", parseFloat(e.target.value) || 0)}
//                               className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                               step="0.1"
//                             />
//                           </div>
//                         </>
//                       )}

//                       {(formData.type === "APPRAISAL" || formData.type === "Self Assessment") && (
//                         <div className="md:col-span-2">
//                           <label className="text-xs text-gray-500">Description</label>
//                           <input
//                             type="text"
//                             value={range.description || ""}
//                             onChange={(e) => updateRange(range.id, "description", e.target.value)}
//                             className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
//                             placeholder="Optional description"
//                           />
//                         </div>
//                       )}
//                     </div>

//                     <button
//                       type="button"
//                       onClick={() => removeRange(range.id)}
//                       className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all opacity-0 group-hover:opacity-100 flex-shrink-0"
//                       disabled={formData.ranges.length <= 1}
//                     >
//                       <Trash2 className="w-4 h-4" />
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center gap-2">
//               <input
//                 type="checkbox"
//                 id="isDefault"
//                 checked={formData.isDefault}
//                 onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
//                 className="rounded border-gray-300"
//               />
//               <label htmlFor="isDefault" className="text-sm text-gray-700">
//                 Set as default scale for this type
//               </label>
//             </div>

//             <div className="flex gap-3 pt-2">
//               <button
//                 type="submit"
//                 disabled={isCreating || isUpdating}
//                 className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors disabled:opacity-50 flex items-center gap-2"
//               >
//                 {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
//                 {editingScale ? "Update" : "Create"}
//               </button>
//               <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
//                 Cancel
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* Delete Confirmation Modal */}
//       {deleteConfirm && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
//             <div className="flex items-center gap-3 mb-4">
//               <AlertTriangle className="w-6 h-6 text-yellow-500" />
//               <h3 className="text-lg font-semibold">Confirm Delete</h3>
//             </div>

//             {!deleteStatus ? (
//               <div className="flex items-center gap-2 text-gray-600 mb-4">
//                 <Loader2 className="w-4 h-4 animate-spin" />
//                 Checking dependencies...
//               </div>
//             ) : deleteStatus.canDelete ? (
//               <div className="mb-4">
//                 <div className="flex items-center gap-2 text-green-600 mb-2">
//                   <CheckCircle className="w-5 h-5" />
//                   <span className="font-medium">Safe to delete</span>
//                 </div>
//                 <p className="text-gray-600">
//                   Are you sure you want to delete "<strong>{deleteStatus.name}</strong>"?
//                 </p>
//                 <p className="text-sm text-gray-500 mt-1">This action cannot be undone.</p>
//               </div>
//             ) : (
//               <div className="mb-4">
//                 <div className="flex items-center gap-2 text-red-600 mb-2">
//                   <XCircle className="w-5 h-5" />
//                   <span className="font-medium">Cannot Delete</span>
//                 </div>
//                 <p className="text-gray-600">
//                   This scale is being used in:{" "}
//                   <strong>{deleteStatus.usedInTables?.join(", ")}</strong>
//                 </p>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Please remove all references before deleting this scale.
//                 </p>
//               </div>
//             )}

//             <div className="flex gap-3 justify-end mt-6">
//               <button
//                 onClick={() => { setDeleteConfirm(null); setDeleteStatus(null); }}
//                 className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
//               >
//                 Cancel
//               </button>
//               {deleteStatus?.canDelete && (
//                 <button
//                   onClick={() => handleDelete(deleteConfirm)}
//                   disabled={isDeleting}
//                   className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
//                 >
//                   {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
//                   Delete
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Scales List */}
//       <div className="space-y-4">
//         {currentScales?.length === 0 && (
//           <div className="text-center py-12 text-gray-500">
//             <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//             <p className="text-lg">No rating scales found for {selectedType}</p>
//             {canCreate() && (
//               <button onClick={handleCreate} className="mt-2 text-[#044f76] hover:underline font-medium">
//                 Create one now
//               </button>
//             )}
//           </div>
//         )}

//         {currentScales?.map((scale) => (
//           <div key={scale.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
//             <div className="flex items-start justify-between">
//               <div className="flex-1">
//                 <div className="flex items-center gap-2">
//                   <h4 className="font-semibold text-gray-800">{scale.name}</h4>
//                   {scale.isDefault && (
//                     <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full flex items-center gap-1">
//                       <Star className="w-3 h-3" /> Default
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Type: <span className="font-medium">{scale.type}</span> | Created by:{" "}
//                   <span className="font-medium">{scale.createdByAdminName}</span> |{" "}
//                   {formatDate(scale.createdAt)}
//                 </p>
//               </div>

//               <div className="flex items-center gap-2">
//                 <button
//                   onClick={() => setShowScaleDefinition(showScaleDefinition === scale.id ? null : scale.id)}
//                   className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
//                   title="View raw JSON"
//                 >
//                   {showScaleDefinition === scale.id ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//                 </button>

//                 {canUpdate() && (
//                   <button onClick={() => handleEdit(scale)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit">
//                     <Edit className="w-4 h-4" />
//                   </button>
//                 )}

//                 {canDelete() && (
//                   <button onClick={() => confirmDelete(scale.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete">
//                     <Trash2 className="w-4 h-4" />
//                   </button>
//                 )}

//                 <button
//                   onClick={() => setExpandedScale(expandedScale === scale.id ? null : scale.id)}
//                   className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
//                   title={expandedScale === scale.id ? "Collapse" : "Expand"}
//                 >
//                   {expandedScale === scale.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//                 </button>
//               </div>
//             </div>

//             {/* Raw JSON View */}
//             {showScaleDefinition === scale.id && (
//               <div className="mt-3 p-3 bg-gray-900 rounded-lg">
//                 <pre className="text-xs text-green-400 overflow-x-auto max-h-60 overflow-y-auto">
//                   {formatJson(scale.scaleDefinition)}
//                 </pre>
//               </div>
//             )}

//             {/* Expanded Ranges Table */}
//             {expandedScale === scale.id && (
//               <div className="mt-4 border-t pt-4">
//                 <h5 className="text-sm font-semibold text-gray-700 mb-2">Scale Ranges</h5>
//                 <div className="overflow-x-auto">
//                   <table className="w-full text-sm border">
//                     <thead>
//                       <tr className="bg-gray-50">
//                         <th className="text-left px-3 py-2 text-gray-600 font-medium">Label</th>
//                         {isRatingBased(scale.type) ? (
//                           <th className="text-left px-3 py-2 text-gray-600 font-medium">Rating</th>
//                         ) : (
//                           <>
//                             <th className="text-left px-3 py-2 text-gray-600 font-medium">Min</th>
//                             <th className="text-left px-3 py-2 text-gray-600 font-medium">Max</th>
//                           </>
//                         )}
//                         {(scale.type === "APPRAISAL" || scale.type === "Self Assessment") && (
//                           <th className="text-left px-3 py-2 text-gray-600 font-medium">Description</th>
//                         )}
//                         {scale.type === "FINAL_REPORT" && (
//                           <th className="text-left px-3 py-2 text-gray-600 font-medium">Promotion</th>
//                         )}
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {parseScaleDefinition(scale.scaleDefinition)?.map((range: any, idx: number) => (
//                         <tr key={idx} className="border-t hover:bg-gray-50">
//                           <td className="px-3 py-2 font-medium">{range.label}</td>
//                           {isRatingBased(scale.type) ? (
//                             <td className="px-3 py-2">{range.rating}</td>
//                           ) : (
//                             <>
//                               <td className="px-3 py-2">{range.min}</td>
//                               <td className="px-3 py-2">{range.max}</td>
//                             </>
//                           )}
//                           {(scale.type === "APPRAISAL" || scale.type === "Self Assessment") && (
//                             <td className="px-3 py-2 text-gray-500 text-xs max-w-xs">{range.description}</td>
//                           )}
//                           {scale.type === "FINAL_REPORT" && (
//                             <td className="px-3 py-2">
//                               <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
//                                 range.promotion?.includes("Recommended")
//                                   ? "bg-green-100 text-green-700"
//                                   : range.promotion === "Eligible"
//                                   ? "bg-blue-100 text-blue-700"
//                                   : range.promotion === "Possible"
//                                   ? "bg-yellow-100 text-yellow-700"
//                                   : "bg-red-100 text-red-700"
//                               }`}>
//                                 {range.promotion}
//                               </span>
//                             </td>
//                           )}
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default RatingScaleManagement;

// src/pages/admin/RatingScaleManagement.tsx
import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  useGetRatingScalesQuery,
  useCreateRatingScaleMutation,
  useUpdateRatingScaleMutation,
  useDeleteRatingScaleMutation,
  useGetAllRatingScalesByTypeQuery,
  useCheckDeleteStatusQuery,
  type RatingScaleDTO,
} from "../../services/ratingScaleService";
import { formatDate } from "../../utils/dateUtils";
import Toast from "../../components/Toast";
import {
  Plus,
  Edit,
  Trash2,
  Star,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  GripVertical,
} from "lucide-react";

type ScaleType = "KPI" | "APPRAISAL" | "FEEDBACK_360" | "FINAL_REPORT" | "Self Assessment";

interface RangeItem {
  id: string;
  label: string;
  min?: number;
  max?: number;
  description?: string;
  promotion?: string;
}

interface RatingScaleFormData {
  name: string;
  type: ScaleType;
  isDefault: boolean;
  ranges: RangeItem[];
}

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

const SCALE_TYPES: { value: ScaleType; label: string; description: string }[] = [
  { value: "KPI", label: "KPI", description: "Key Performance Indicator scale (0-100)" },
  { value: "APPRAISAL", label: "Appraisal", description: "Performance appraisal scale with descriptions" },
  { value: "Self Assessment", label: "Self Assessment", description: "Self-assessment scale with descriptions (same structure as Appraisal)" },
  { value: "FEEDBACK_360", label: "360 Feedback", description: "360-degree feedback scale (1-5)" },
  { value: "FINAL_REPORT", label: "Final Report", description: "Final report scale with min/max ranges and promotion recommendations" },
];

const getDefaultRanges = (type: ScaleType): RangeItem[] => {
  switch (type) {
    case "KPI":
      return [
        { id: "1", label: "Outstanding", min: 86, max: 100 },
        { id: "2", label: "Good", min: 71, max: 85 },
        { id: "3", label: "Meet Requirement", min: 60, max: 70 },
        { id: "4", label: "Needs Improvement", min: 40, max: 59 },
        { id: "5", label: "Unsatisfactory", min: 0, max: 39 },
      ];
    case "APPRAISAL":
    case "Self Assessment":
      return [
        { id: "1", label: "Outstanding", min: 86, max: 100, description: "Performance exceptional and far exceeds expectations" },
        { id: "2", label: "Good", min: 71, max: 85, description: "Performance is consistent. Clearly meets essential requirements" },
        { id: "3", label: "Meet Requirement", min: 60, max: 70, description: "Performance is satisfactory. Meets requirements of the job" },
        { id: "4", label: "Needs Improvement", min: 40, max: 59, description: "Performance is inconsistent. Supervision and training required" },
        { id: "5", label: "Unsatisfactory", min: 0, max: 39, description: "Performance does not meet the minimum requirement" },
      ];
    case "FEEDBACK_360":
      return [
        { id: "1", label: "Excellent", min: 4.5, max: 5 },
        { id: "2", label: "Good", min: 3.5, max: 4.4 },
        { id: "3", label: "Meet Requirement", min: 2.5, max: 3.4 },
        { id: "4", label: "Needs Improvement", min: 1.5, max: 2.4 },
        { id: "5", label: "Unsatisfactory", min: 1, max: 1.4 },
      ];
    case "FINAL_REPORT":
      return [
        { id: "1", label: "Outstanding", min: 86, max: 100, promotion: "Strongly Recommended" },
        { id: "2", label: "Good", min: 71, max: 85, promotion: "Eligible" },
        { id: "3", label: "Meet Requirement", min: 60, max: 70, promotion: "Possible" },
        { id: "4", label: "Needs Improvement", min: 40, max: 59, promotion: "Not Eligible" },
        { id: "5", label: "Unsatisfactory", min: 0, max: 39, promotion: "Not Eligible" },
      ];
    default:
      return [];
  }
};

const RatingScaleManagement: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const userPermissions = user?.permissions || [];

  const [toast, setToast] = useState<ToastState | null>(null);

  const isAdmin = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || (user.role as any)?.role === "ADMIN") return true;
    return userPermissions.includes("ROLE_ADMIN") || userPermissions.includes("ADMIN");
  };

  const canCreate = (): boolean => {
    if (isAdmin()) return true;
    return userPermissions.includes("Rating:CREATE");
  };
  const canUpdate = (): boolean => {
    if (isAdmin()) return true;
    return userPermissions.includes("Rating:UPDATE");
  };
  const canDelete = (): boolean => {
    if (isAdmin()) return true;
    return userPermissions.includes("Rating:DELETE");
  };

  const [selectedType, setSelectedType] = useState<ScaleType>("KPI");
  const [showForm, setShowForm] = useState(false);
  const [editingScale, setEditingScale] = useState<RatingScaleDTO | null>(null);
  const [showAllVersions, setShowAllVersions] = useState(false);
  const [expandedScale, setExpandedScale] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [deleteStatus, setDeleteStatus] = useState<any>(null);

  const [formData, setFormData] = useState<RatingScaleFormData>({
    name: "",
    type: "KPI",
    isDefault: false,
    ranges: getDefaultRanges("KPI"),
  });

  const { data: allScales, isLoading, refetch } = useGetRatingScalesQuery();
  const { data: scalesByType, refetch: refetchByType } = useGetAllRatingScalesByTypeQuery(selectedType, {
    skip: !selectedType,
  });
  const { data: deleteStatusData } = useCheckDeleteStatusQuery(deleteConfirm || 0, {
    skip: !deleteConfirm,
  });

  const [createScale, { isLoading: isCreating }] = useCreateRatingScaleMutation();
  const [updateScale, { isLoading: isUpdating }] = useUpdateRatingScaleMutation();
  const [deleteScale, { isLoading: isDeleting }] = useDeleteRatingScaleMutation();

  const currentScales = showAllVersions ? scalesByType : scalesByType?.filter(s => s.isDefault) || [];

  useEffect(() => {
    if (deleteStatusData) setDeleteStatus(deleteStatusData);
  }, [deleteStatusData]);

  const handleTypeChange = (type: ScaleType) => {
    setSelectedType(type);
    setShowAllVersions(false);
    if (!editingScale) {
      setShowForm(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", type: "KPI", isDefault: false, ranges: getDefaultRanges("KPI") });
    setEditingScale(null);
    setShowForm(false);
  };

  const handleCreate = () => {
    resetForm();
    setFormData(prev => ({ ...prev, type: selectedType, ranges: getDefaultRanges(selectedType) }));
    setShowForm(true);
  };

  const handleEdit = (scale: RatingScaleDTO) => {
    setEditingScale(scale);
    let ranges: RangeItem[] = [];
    try {
      const def = JSON.parse(scale.scaleDefinition);
      const rawRanges = def.ranges || (Array.isArray(def) ? def : []);
      ranges = rawRanges.map((r: any, idx: number) => ({
        id: String(idx + 1),
        label: r.label || "",
        min: r.min,
        max: r.max,
        description: r.description,
        promotion: r.promotion,
      }));
    } catch {
      ranges = getDefaultRanges(scale.type as ScaleType);
    }
    setFormData({
      name: scale.name,
      type: scale.type as ScaleType,
      isDefault: scale.isDefault,
      ranges,
    });
    setShowForm(true);
  };

  const addRange = () => {
    const newId = String(Date.now());
    setFormData(prev => ({
      ...prev,
      ranges: [...prev.ranges, { id: newId, label: "", min: 0, max: 0 }],
    }));
  };

  const removeRange = (id: string) => {
    if (formData.ranges.length <= 1) return;
    setFormData(prev => ({ ...prev, ranges: prev.ranges.filter(r => r.id !== id) }));
  };

  const updateRange = (id: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      ranges: prev.ranges.map(r => r.id === id ? { ...r, [field]: value } : r),
    }));
  };

  const rangesToJson = (): string => {
    const ranges = formData.ranges.map(({ id, ...rest }) => rest);
    return JSON.stringify({ ranges });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setToast({ message: "Name is required", type: "error" });
      return;
    }
    const scaleDefinition = rangesToJson();
    try {
      if (editingScale) {
        await updateScale({
          id: editingScale.id,
          data: { name: formData.name, type: formData.type, scaleDefinition, isDefault: formData.isDefault },
        }).unwrap();
        setToast({ message: "Rating scale updated successfully", type: "success" });
      } else {
        await createScale({
          name: formData.name, type: formData.type, scaleDefinition, isDefault: formData.isDefault,
        }).unwrap();
        setToast({ message: "Rating scale created successfully", type: "success" });
      }
      resetForm();
      refetch();
      refetchByType();
    } catch (error: any) {
      setToast({ message: error?.data?.message || error?.data?.error || "Operation failed", type: "error" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!deleteStatus?.canDelete) {
      setToast({ message: `Cannot delete: Used in ${deleteStatus?.usedInTables?.join(", ")}`, type: "error" });
      setDeleteConfirm(null);
      setDeleteStatus(null);
      return;
    }
    try {
      await deleteScale(id).unwrap();
      setToast({ message: "Rating scale deleted successfully", type: "success" });
      setDeleteConfirm(null);
      setDeleteStatus(null);
      refetch();
      refetchByType();
    } catch (error: any) {
      setToast({ message: error?.data?.message || error?.data?.error || "Delete failed", type: "error" });
    }
  };

  const confirmDelete = (id: number) => {
    setDeleteConfirm(id);
    setDeleteStatus(null);
  };

  const parseScaleDefinition = (definition: string, type: string) => {
    try {
      const parsed = JSON.parse(definition);
      let ranges = parsed.ranges || parsed;
      
      if (type === "KPI" || type === "APPRAISAL" || type === "Self Assessment" || type === "FINAL_REPORT") {
        ranges = [...ranges].sort((a: any, b: any) => b.min - a.min);
      } else if (type === "FEEDBACK_360") {
        ranges = [...ranges].sort((a: any, b: any) => b.max - a.max);
      }
      
      return ranges;
    } catch {
      return null;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Rating Scale Management</h2>
          <p className="text-sm text-gray-500 mt-1">
            Configure rating scales for KPI, Appraisal, Self Assessment, 360 Feedback, and Final Report
          </p>
        </div>
        {canCreate() && !showForm && (
          <button onClick={handleCreate} className="flex items-center gap-2 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors">
            <Plus className="w-4 h-4" /> Add New Scale
          </button>
        )}
      </div>

      {/* Type Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {SCALE_TYPES.map((type) => (
          <button
            key={type.value}
            onClick={() => handleTypeChange(type.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === type.value
                ? "bg-[#044f76] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            title={type.description}
          >
            {type.label}
          </button>
        ))}
        <label className="flex items-center gap-2 ml-auto text-sm text-gray-600">
          <input type="checkbox" checked={showAllVersions} onChange={(e) => setShowAllVersions(e.target.checked)} className="rounded border-gray-300" />
          Show all versions
        </label>
      </div>

      {/* Visual Create/Edit Form */}
      {showForm && (
        <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
          <h3 className="text-lg font-semibold mb-4">
            {editingScale ? "Edit Rating Scale" : "Create New Rating Scale"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                  required
                  placeholder="e.g., Final Report Rating Scale"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    const newType = e.target.value as ScaleType;
                    setFormData({ ...formData, type: newType, ranges: getDefaultRanges(newType) });
                  }}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-transparent"
                  disabled={!!editingScale}
                >
                  {SCALE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Visual Range Editor */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  Ranges <span className="text-red-500">*</span>
                </label>
                <button type="button" onClick={addRange} className="text-xs text-[#044f76] hover:underline flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Add Range
                </button>
              </div>
              
              <div className="space-y-3">
                {formData.ranges.map((range, idx) => (
                  <div key={range.id} className="bg-white border rounded-lg p-3 flex items-start gap-3 group">
                    <GripVertical className="w-4 h-4 text-gray-300 mt-2 flex-shrink-0" />
                    <span className="text-xs text-gray-400 mt-2 w-6">{idx + 1}.</span>
                    
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <label className="text-xs text-gray-500">Label *</label>
                        <input
                          type="text"
                          value={range.label}
                          onChange={(e) => updateRange(range.id, "label", e.target.value)}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
                          placeholder="e.g., Outstanding"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Min</label>
                        <input
                          type="number"
                          value={range.min ?? ""}
                          onChange={(e) => updateRange(range.id, "min", parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
                          step="0.1"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500">Max</label>
                        <input
                          type="number"
                          value={range.max ?? ""}
                          onChange={(e) => updateRange(range.id, "max", parseFloat(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
                          step="0.1"
                        />
                      </div>
                      {(formData.type === "APPRAISAL" || formData.type === "Self Assessment") && (
                        <div className="col-span-2">
                          <label className="text-xs text-gray-500">Description</label>
                          <textarea
                            value={range.description || ""}
                            onChange={(e) => updateRange(range.id, "description", e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent resize-none"
                            placeholder="Optional description"
                            rows={2}
                          />
                        </div>
                      )}
                      {formData.type === "FINAL_REPORT" && (
                        <div className="col-span-2">
                          <label className="text-xs text-gray-500">Promotion Recommendation</label>
                          <select
                            value={range.promotion || ""}
                            onChange={(e) => updateRange(range.id, "promotion", e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border rounded focus:ring-1 focus:ring-[#044f76] focus:border-transparent"
                          >
                            <option value="">Select Promotion</option>
                            <option value="Strongly Recommended">Strongly Recommended</option>
                            <option value="Eligible">Eligible</option>
                            <option value="Possible">Possible</option>
                            <option value="Not Eligible">Not Eligible</option>
                          </select>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeRange(range.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all opacity-0 group-hover:opacity-100 flex-shrink-0"
                      disabled={formData.ranges.length <= 1}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="isDefault" className="text-sm text-gray-700">
                Set as default scale for this type
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isCreating || isUpdating}
                className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {(isCreating || isUpdating) && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingScale ? "Update" : "Create"}
              </button>
              <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-yellow-500" />
              <h3 className="text-lg font-semibold">Confirm Delete</h3>
            </div>

            {!deleteStatus ? (
              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking dependencies...
              </div>
            ) : deleteStatus.canDelete ? (
              <div className="mb-4">
                <div className="flex items-center gap-2 text-green-600 mb-2">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Safe to delete</span>
                </div>
                <p className="text-gray-600">
                  Are you sure you want to delete "<strong>{deleteStatus.name}</strong>"?
                </p>
                <p className="text-sm text-gray-500 mt-1">This action cannot be undone.</p>
              </div>
            ) : (
              <div className="mb-4">
                <div className="flex items-center gap-2 text-red-600 mb-2">
                  <XCircle className="w-5 h-5" />
                  <span className="font-medium">Cannot Delete</span>
                </div>
                <p className="text-gray-600">
                  This scale is being used in:{" "}
                  <strong>{deleteStatus.usedInTables?.join(", ")}</strong>
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Please remove all references before deleting this scale.
                </p>
              </div>
            )}

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => { setDeleteConfirm(null); setDeleteStatus(null); }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              {deleteStatus?.canDelete && (
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                >
                  {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scales List */}
      <div className="space-y-4">
        {currentScales?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-lg">No rating scales found for {selectedType}</p>
            {canCreate() && (
              <button onClick={handleCreate} className="mt-2 text-[#044f76] hover:underline font-medium">
                Create one now
              </button>
            )}
          </div>
        )}

        {currentScales?.map((scale) => (
          <div key={scale.id} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-gray-800">{scale.name}</h4>
                  {scale.isDefault && (
                    <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" /> Default
                    </span>
                  )}
                  {/* Warning/Lock badges */}
                  {scale.editBlockReason && scale.editBlockReason.includes("Warning") && (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Active Cycle
                    </span>
                  )}
                  {scale.canEdit === false && scale.editBlockReason && !scale.editBlockReason.includes("Warning") && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Type: <span className="font-medium">{scale.type}</span> | Created by:{" "}
                  <span className="font-medium">{scale.createdByAdminName}</span> |{" "}
                  {formatDate(scale.createdAt)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Edit Button with conditional styling */}
                {canUpdate() && (
                  scale.canEdit !== false ? (
                    <button 
                      onClick={() => handleEdit(scale)} 
                      className={`p-1.5 rounded transition-colors ${
                        scale.editBlockReason && scale.editBlockReason.includes("Warning")
                          ? "text-amber-600 hover:bg-amber-50"
                          : "text-blue-600 hover:bg-blue-50"
                      }`} 
                      title={scale.editBlockReason || "Edit"}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      className="p-1.5 text-gray-400 cursor-not-allowed rounded" 
                      title={scale.editBlockReason || "Cannot edit this rating scale"}
                      disabled
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )
                )}

                {/* Delete Button with conditional styling */}
                {canDelete() && (
                  scale.canDelete !== false ? (
                    <button 
                      onClick={() => confirmDelete(scale.id)} 
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" 
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      className="p-1.5 text-gray-400 cursor-not-allowed rounded" 
                      title="Cannot delete: This rating scale is being used"
                      disabled
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                )}

                <button
                  onClick={() => setExpandedScale(expandedScale === scale.id ? null : scale.id)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                  title={expandedScale === scale.id ? "Collapse" : "Expand"}
                >
                  {expandedScale === scale.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expanded Ranges Table */}
            {expandedScale === scale.id && (
              <div className="mt-4 border-t pt-4">
                <h5 className="text-sm font-semibold text-gray-700 mb-3">Scale Ranges</h5>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border rounded-lg">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-3 text-gray-600 font-medium">Label</th>
                        <th className="text-left px-4 py-3 text-gray-600 font-medium">Min</th>
                        <th className="text-left px-4 py-3 text-gray-600 font-medium">Max</th>
                        {scale.type === "FINAL_REPORT" && (
                          <th className="text-left px-4 py-3 text-gray-600 font-medium">Promotion</th>
                        )}
                        {(scale.type === "APPRAISAL" || scale.type === "Self Assessment") && (
                          <th className="text-left px-4 py-3 text-gray-600 font-medium">Description</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const ranges = parseScaleDefinition(scale.scaleDefinition, scale.type);
                        if (!ranges) return null;
                        return ranges.map((range: any, idx: number) => (
                          <tr key={idx} className="border-t hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-800">{range.label}</td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-mono font-medium">
                                {range.min}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-mono font-medium">
                                {range.max}
                              </span>
                            </td>
                            {scale.type === "FINAL_REPORT" && (
                              <td className="px-4 py-3">
                                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                                  range.promotion === "Strongly Recommended" ? "bg-green-100 text-green-700" :
                                  range.promotion === "Eligible" ? "bg-blue-100 text-blue-700" :
                                  range.promotion === "Possible" ? "bg-yellow-100 text-yellow-700" :
                                  "bg-red-100 text-red-700"
                                }`}>
                                  {range.promotion || "-"}
                                </span>
                              </td>
                            )}
                            {(scale.type === "APPRAISAL" || scale.type === "Self Assessment") && (
                              <td className="px-4 py-3 text-gray-500 text-sm max-w-md leading-relaxed">
                                {range.description || "-"}
                              </td>
                            )}
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RatingScaleManagement;