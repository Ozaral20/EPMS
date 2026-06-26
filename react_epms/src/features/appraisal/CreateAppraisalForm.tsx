// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Layers,
//   Info,
//   CheckCircle,
//   AlertCircle,
//   ArrowLeft,
//   Plus,
//   Star,
//   Trash2,
//   GripVertical,
//   ChevronDown,
//   ChevronRight,
//   Edit2,
//   User,
//   Eye,
//   Calculator,
//   Settings,
//   Calendar,
//   Lock,
//   ArrowRight,
//   LayoutDashboard,
//   Sliders,
//   Sparkles,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import FormulaSelector from "../../components/FormulaSelector";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useCreateAppraisalFormMutation } from "./appraisalApi";
// import type { Section } from "./appraisalTypes";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
//   READ: "Appraisal:READ",
//   UPDATE: "Appraisal:UPDATE",
//   DELETE: "Appraisal:DELETE",
// } as const;

// // ==================== SCHEMA ====================
// const formSchema = z.object({
//   name: z
//     .string()
//     .min(1, "Form name is required")
//     .max(100, "Form name must be less than 100 characters"),
// });
// type FormData = z.infer<typeof formSchema>;

// // ==================== DEFAULT VALUES ====================
// const DEFAULT_RATING_SCALE: Record<string, string> = {
//   "5": "Excellent",
//   "4": "Very Good",
//   "3": "Good",
//   "2": "Fair",
//   "1": "Poor",
// };

// const DEFAULT_SECTIONS: Section[] = [
//   {
//     sectionName: "Job Knowledge / Technical Skills",
//     criteria: [
//       { criteriaName: "Process relevant knowledge of work", sortOrder: 1 },
//       {
//         criteriaName:
//           "Knowledge/technical competence/skill in the area of specialization",
//         sortOrder: 2,
//       },
//       {
//         criteriaName: "Accomplish the Personal Business Objectives",
//         sortOrder: 3,
//       },
//     ],
//   },
//   {
//     sectionName: "Accountability",
//     criteria: [
//       { criteriaName: "Committed to work", sortOrder: 1 },
//       { criteriaName: "Plans and organizes work effectively", sortOrder: 2 },
//       { criteriaName: "Proactive and takes initiative", sortOrder: 3 },
//       {
//         criteriaName: "Has a sense of urgency in acting on work matters",
//         sortOrder: 4,
//       },
//       { criteriaName: "Willing to Learn", sortOrder: 5 },
//     ],
//   },
//   {
//     sectionName: "Problem Solving & Supervision",
//     criteria: [
//       {
//         criteriaName: "Helps resolve staff problems related to work",
//         sortOrder: 1,
//       },
//       { criteriaName: "Handles problem situations effectively", sortOrder: 2 },
//       {
//         criteriaName: "Is a positive role model for other staff",
//         sortOrder: 3,
//       },
//       {
//         criteriaName: "Effectively supervises the work of subordinates",
//         sortOrder: 4,
//       },
//       { criteriaName: "Develops team members", sortOrder: 5 },
//     ],
//   },
//   {
//     sectionName: "Innovative",
//     criteria: [
//       {
//         criteriaName: "Shows originality and creativity in thinking",
//         sortOrder: 1,
//       },
//       { criteriaName: "Meets challenges with resourcefulness", sortOrder: 2 },
//       {
//         criteriaName: "Generates suggestions for improving work",
//         sortOrder: 3,
//       },
//       {
//         criteriaName: "Develops innovative approaches and ideas",
//         sortOrder: 4,
//       },
//     ],
//   },
//   {
//     sectionName: "Team Work",
//     criteria: [
//       { criteriaName: "Able to work independently", sortOrder: 1 },
//       { criteriaName: "Willing to work with others in a team", sortOrder: 2 },
//       {
//         criteriaName: "Share information and/or skills with colleague",
//         sortOrder: 3,
//       },
//     ],
//   },
//   {
//     sectionName: "Quality Work",
//     criteria: [
//       { criteriaName: "Understands the company's norms", sortOrder: 1 },
//       {
//         criteriaName: "Is accurate, thorough and careful with work performed",
//         sortOrder: 2,
//       },
//       { criteriaName: "Sustain the company's quality", sortOrder: 3 },
//       {
//         criteriaName: "Seeks to continually improve processes and work methods",
//         sortOrder: 4,
//       },
//     ],
//   },
//   {
//     sectionName: "Loyalty",
//     criteria: [
//       { criteriaName: "Able to work with minimum supervision", sortOrder: 1 },
//       {
//         criteriaName: "Is trustworthy, responsible, and reliable",
//         sortOrder: 2,
//       },
//       {
//         criteriaName: "Is willing to accept new responsibilities",
//         sortOrder: 3,
//       },
//     ],
//   },
//   {
//     sectionName: "Attendance / Rule and Regulations / Compliance",
//     criteria: [
//       { criteriaName: "Has good attendance", sortOrder: 1 },
//       {
//         criteriaName: "Observation of office's rule and regulation",
//         sortOrder: 2,
//       },
//       {
//         criteriaName: "Meets all compliance requirements without deductions",
//         sortOrder: 3,
//       },
//     ],
//   },
// ];

// // ==================== STEPS ====================
// const STEPS = [
//   { id: 1, label: "Basic Info", icon: FileText },
//   { id: 2, label: "Sections & Criteria", icon: LayoutDashboard },
//   { id: 3, label: "Rating Scale", icon: Sliders },
//   { id: 4, label: "Formula & Settings", icon: Calculator },
//   { id: 5, label: "Preview", icon: Eye },
// ];

// // ==================== CONFIRM MODAL ====================
// const ConfirmModal: React.FC<{
//   isOpen: boolean;
//   onClose: () => void;
//   onConfirm: () => void;
//   formName: string;
//   sectionsCount: number;
//   criteriaCount: number;
//   ratingLevelsCount: number;
//   isCreating: boolean;
// }> = ({
//   isOpen,
//   onClose,
//   onConfirm,
//   formName,
//   sectionsCount,
//   criteriaCount,
//   ratingLevelsCount,
//   isCreating,
// }) => {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//       <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
//         <div className="p-6">
//           <div className="flex items-center gap-3 mb-4">
//             <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
//               <CheckCircle className="w-6 h-6 text-green-600" />
//             </div>
//             <h3 className="text-xl font-semibold text-gray-800">
//               Confirm Creation
//             </h3>
//           </div>
//           <p className="text-gray-600 mb-4">
//             Please review the form details before creating:
//           </p>
//           <div className="bg-gray-50 rounded-xl p-4 space-y-2 mb-6">
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-gray-500">Form Name:</span>
//               <span className="text-sm font-medium text-gray-800">
//                 {formName || "(Not set)"}
//               </span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-gray-500">Sections:</span>
//               <span className="text-sm font-medium text-gray-800">
//                 {sectionsCount}
//               </span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-gray-500">Criteria:</span>
//               <span className="text-sm font-medium text-gray-800">
//                 {criteriaCount}
//               </span>
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-gray-500">Rating Levels:</span>
//               <span className="text-sm font-medium text-gray-800">
//                 {ratingLevelsCount}
//               </span>
//             </div>
//           </div>
//           <div className="flex gap-3">
//             <button
//               onClick={onClose}
//               disabled={isCreating}
//               className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
//             >
//               Cancel
//             </button>
//             <button
//               onClick={onConfirm}
//               disabled={isCreating}
//               className="flex-1 px-4 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
//             >
//               {isCreating ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isCreating ? "Creating..." : "Confirm Create"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== MANUAL RATING SCALE BUILDER ====================
// const ManualRatingScaleBuilder: React.FC<{
//   ratingScale: Record<string, string>;
//   onChange: (scale: Record<string, string>) => void;
// }> = ({ ratingScale, onChange }) => {
//   const [editingKey, setEditingKey] = useState<string | null>(null);
//   const inputRef = React.useRef<HTMLInputElement>(null);

//   React.useEffect(() => {
//     if (editingKey !== null && inputRef.current) inputRef.current.focus();
//   }, [editingKey]);

//   const getSortedRatings = () =>
//     Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => b - a);

//   const addLevel = () => {
//     const ratings = getSortedRatings();
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     onChange({ ...ratingScale, [maxRating + 1]: `Level ${maxRating + 1}` });
//     setEditingKey((maxRating + 1).toString());
//   };

//   const removeLevel = (rating: string) => {
//     if (getSortedRatings().length <= 2) {
//       alert("Rating scale must have at least 2 levels");
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     onChange(newScale);
//   };

//   const ratings = getSortedRatings();

//   return (
//     <div className="space-y-4">
//       <div className="flex justify-between items-center">
//         <label className="text-sm font-medium text-gray-700">
//           Rating Scale Levels
//         </label>
//         <button
//           type="button"
//           onClick={addLevel}
//           className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//         >
//           <Plus className="w-3.5 h-3.5" /> Add Level
//         </button>
//       </div>
//       <div className="space-y-2">
//         {ratings.map((rating) => (
//           <div key={rating} className="border rounded-lg p-3 bg-white group">
//             <div className="flex items-center gap-3">
//               <div className="w-20">
//                 <span className="font-medium text-gray-700">Mark {rating}</span>
//               </div>
//               <div className="flex-1">
//                 {editingKey === rating.toString() ? (
//                   <input
//                     ref={inputRef}
//                     type="text"
//                     defaultValue={ratingScale[rating.toString()]}
//                     onBlur={(e) => {
//                       onChange({ ...ratingScale, [rating]: e.target.value });
//                       setEditingKey(null);
//                     }}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter") {
//                         onChange({
//                           ...ratingScale,
//                           [rating]: (e.target as HTMLInputElement).value,
//                         });
//                         setEditingKey(null);
//                       }
//                     }}
//                     className="w-full px-3 py-2 text-sm border border-[#044f76] rounded-lg"
//                   />
//                 ) : (
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm text-gray-700">
//                       {ratingScale[rating.toString()]}
//                     </span>
//                     <button
//                       onClick={() => setEditingKey(rating.toString())}
//                       className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
//                     >
//                       <Edit2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 )}
//               </div>
//               <button
//                 onClick={() => removeLevel(rating.toString())}
//                 className="text-red-400 hover:text-red-600"
//               >
//                 <Trash2 className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         ))}
//       </div>
//       {ratings.length === 0 && (
//         <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
//           <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="font-medium">No rating levels added yet</p>
//         </div>
//       )}
//       <div className="pt-4 border-t">
//         <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//           <Eye className="w-4 h-4" /> Preview
//         </h4>
//         <div className="flex flex-wrap gap-2">
//           {ratings.map((rating) => (
//             <div
//               key={rating}
//               className="px-3 py-2 rounded-lg text-center min-w-[70px] bg-gray-100"
//             >
//               <div className="font-bold text-lg">{rating}</div>
//               <div className="text-xs text-gray-600">
//                 {ratingScale[rating.toString()]}
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== DYNAMIC FORM BUILDER ====================
// const DynamicFormBuilder: React.FC<{
//   sections: Section[];
//   onChange: (sections: Section[]) => void;
// }> = ({ sections, onChange }) => {
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(sections.map((_, idx) => idx)),
//   );
//   const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
//     null,
//   );
//   const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
//     null,
//   );
//   const sectionInputRef = React.useRef<HTMLInputElement>(null);
//   const criteriaInputRef = React.useRef<HTMLInputElement>(null);

//   React.useEffect(() => {
//     if (editingSectionIndex !== null && sectionInputRef.current)
//       sectionInputRef.current.focus();
//   }, [editingSectionIndex]);
//   React.useEffect(() => {
//     if (editingCriteriaKey !== null && criteriaInputRef.current)
//       criteriaInputRef.current.focus();
//   }, [editingCriteriaKey]);

//   const toggleSection = (index: number) => {
//     setExpandedSections((prev) => {
//       const newExpanded = new Set(prev);
//       if (newExpanded.has(index)) newExpanded.delete(index);
//       else newExpanded.add(index);
//       return newExpanded;
//     });
//   };

//   const addSection = () => {
//     const newSection: Section = {
//       sectionName: `New Section ${sections.length + 1}`,
//       criteria: [{ criteriaName: "New Criteria", sortOrder: 0 }],
//     };
//     onChange([...sections, newSection]);
//     setExpandedSections((prev) => new Set([...prev, sections.length]));
//     setEditingSectionIndex(sections.length);
//   };

//   const removeSection = (index: number) => {
//     const newSections = sections.filter((_, i) => i !== index);
//     onChange(newSections);
//     setExpandedSections((prev) => {
//       const newExpanded = new Set(prev);
//       newExpanded.delete(index);
//       return newExpanded;
//     });
//     if (editingSectionIndex === index) setEditingSectionIndex(null);
//   };

//   const updateSectionName = (index: number, name: string) => {
//     const newSections = [...sections];
//     newSections[index] = { ...newSections[index], sectionName: name };
//     onChange(newSections);
//     setEditingSectionIndex(null);
//   };

//   const addCriteria = (sectionIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria = {
//       criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
//       sortOrder: newSections[sectionIndex].criteria.length,
//     };
//     newSections[sectionIndex] = {
//       ...newSections[sectionIndex],
//       criteria: [...newSections[sectionIndex].criteria, newCriteria],
//     };
//     onChange(newSections);
//     setEditingCriteriaKey(
//       `${sectionIndex}-${newSections[sectionIndex].criteria.length - 1}`,
//     );
//   };

//   const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria = newSections[sectionIndex].criteria.filter(
//       (_, i) => i !== criteriaIndex,
//     );
//     newSections[sectionIndex] = {
//       ...newSections[sectionIndex],
//       criteria: newCriteria,
//     };
//     onChange(newSections);
//     if (editingCriteriaKey === `${sectionIndex}-${criteriaIndex}`)
//       setEditingCriteriaKey(null);
//   };

//   const updateCriteriaName = (
//     sectionIndex: number,
//     criteriaIndex: number,
//     name: string,
//   ) => {
//     const newSections = [...sections];
//     const newCriteria = [...newSections[sectionIndex].criteria];
//     newCriteria[criteriaIndex] = {
//       ...newCriteria[criteriaIndex],
//       criteriaName: name,
//     };
//     newSections[sectionIndex] = {
//       ...newSections[sectionIndex],
//       criteria: newCriteria,
//     };
//     onChange(newSections);
//     setEditingCriteriaKey(null);
//   };

//   const previewCriteriaCount = sections.reduce(
//     (acc, s) => acc + s.criteria.length,
//     0,
//   );

//   return (
//     <div className="space-y-4">
//       {sections.length === 0 && (
//         <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
//           <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="font-medium">No sections added yet</p>
//           <p className="text-xs">
//             Click "Add Section" to start building your form
//           </p>
//         </div>
//       )}
//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden"
//         >
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center gap-3 flex-1">
//               <button
//                 type="button"
//                 onClick={() => toggleSection(sectionIdx)}
//                 className="text-gray-500 hover:text-gray-700"
//               >
//                 {expandedSections.has(sectionIdx) ? (
//                   <ChevronDown className="w-4 h-4" />
//                 ) : (
//                   <ChevronRight className="w-4 h-4" />
//                 )}
//               </button>
//               <GripVertical className="w-4 h-4 text-gray-400" />
//               {editingSectionIndex === sectionIdx ? (
//                 <input
//                   ref={sectionInputRef}
//                   type="text"
//                   defaultValue={section.sectionName}
//                   onBlur={(e) => updateSectionName(sectionIdx, e.target.value)}
//                   className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none"
//                 />
//               ) : (
//                 <div className="flex items-center gap-2 group flex-1">
//                   <span className="font-medium text-gray-800">
//                     {section.sectionName}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => setEditingSectionIndex(sectionIdx)}
//                     className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
//                   >
//                     <Edit2 className="w-3 h-3" />
//                   </button>
//                 </div>
//               )}
//               <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
//                 ({section.criteria.length} criteria)
//               </span>
//             </div>
//             <button
//               type="button"
//               onClick={() => removeSection(sectionIdx)}
//               className="text-red-500 hover:text-red-700 p-1"
//             >
//               <Trash2 className="w-4 h-4" />
//             </button>
//           </div>
//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2">
//               {section.criteria.map((criteria, criteriaIdx) => (
//                 <div
//                   key={criteriaIdx}
//                   className="flex items-center gap-3 group"
//                 >
//                   <GripVertical className="w-4 h-4 text-gray-400" />
//                   {editingCriteriaKey === `${sectionIdx}-${criteriaIdx}` ? (
//                     <input
//                       ref={criteriaInputRef}
//                       type="text"
//                       defaultValue={criteria.criteriaName}
//                       onBlur={(e) =>
//                         updateCriteriaName(
//                           sectionIdx,
//                           criteriaIdx,
//                           e.target.value,
//                         )
//                       }
//                       className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none"
//                     />
//                   ) : (
//                     <>
//                       <span className="flex-1 text-sm text-gray-700">
//                         {criteria.criteriaName}
//                       </span>
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setEditingCriteriaKey(`${sectionIdx}-${criteriaIdx}`)
//                         }
//                         className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
//                       >
//                         <Edit2 className="w-3.5 h-3.5" />
//                       </button>
//                     </>
//                   )}
//                   <button
//                     type="button"
//                     onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
//                     className="text-red-400 hover:text-red-600"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </button>
//                 </div>
//               ))}
//               <button
//                 type="button"
//                 onClick={() => addCriteria(sectionIdx)}
//                 className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//               >
//                 <Plus className="w-3.5 h-3.5" /> Add Criteria
//               </button>
//             </div>
//           )}
//         </div>
//       ))}
//       <button
//         type="button"
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center justify-center gap-2"
//       >
//         <Plus className="w-4 h-4" /> Add Section
//       </button>
//       <p className="text-sm text-gray-400 text-center pt-2">
//         {sections.length} sections, {previewCriteriaCount} criteria defined
//       </p>
//     </div>
//   );
// };

// // ==================== DATE PICKER ====================
// const DatePicker: React.FC<{
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
// }> = ({ value, onChange, placeholder = "DD-MM-YYYY" }) => {
//   return (
//     <div className="relative">
//       <input
//         type="text"
//         value={value}
//         onChange={(e) => onChange(e.target.value)}
//         placeholder={placeholder}
//         className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none focus:ring-1 focus:ring-[#044f76] pr-10"
//       />
//       <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
//     </div>
//   );
// };

// // ==================== GOOGLE FORM PREVIEW ====================
// const GoogleFormPreview: React.FC<{
//   watchName: string;
//   sections: Section[];
//   ratingScale: Record<string, string>;
//   onBack: () => void;
// }> = ({ watchName, sections, ratingScale, onBack }) => {
//   const ratings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => b - a);
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<string, number>
//   >({});
//   const [appraiseeSignature, setAppraiseeSignature] = useState<string>("");
//   const [appraiseeSignatureType, setAppraiseeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [appraiserSignature, setAppraiserSignature] = useState<string>("");
//   const [appraiserSignatureType, setAppraiserSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [hrSignature, setHrSignature] = useState<string>("");
//   const [hrSignatureType, setHrSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [assessmentDate, setAssessmentDate] = useState<string>("");
//   const [effectiveDate, setEffectiveDate] = useState<string>("");
//   const [appraiseeDate, setAppraiseeDate] = useState<string>("");
//   const [appraiserDate, setAppraiserDate] = useState<string>("");
//   const [hrDate, setHrDate] = useState<string>("");
//   const [reviewDate, setReviewDate] = useState<string>("");
//   const [hrDesignation, setHrDesignation] = useState<string>("");

//   const handleRatingSelect = (criteriaKey: string, rating: number) => {
//     setSelectedRatings((prev) => ({ ...prev, [criteriaKey]: rating }));
//   };

//   const handleSignatureChange = (
//     data: string,
//     type: "UPLOAD" | "DRAW" | "TYPE",
//     setData: React.Dispatch<React.SetStateAction<string>>,
//     setType: React.Dispatch<React.SetStateAction<"UPLOAD" | "DRAW" | "TYPE">>,
//   ) => {
//     setData(data);
//     setType(type);
//   };

//   let globalCounter = 0;
//   const getNumber = () => ++globalCounter;

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-3xl mx-auto px-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Edit
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         <div className="bg-white rounded-t-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6 pb-4 border-b border-gray-100">
//             <div className="flex items-center justify-between">
//               <h1 className="text-2xl font-medium text-gray-800">
//                 {watchName || "Untitled Form"}
//               </h1>
//               <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
//             </div>
//             <p className="text-sm text-gray-500 mt-2">* Required field</p>
//           </div>
//         </div>

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-4 flex items-center gap-2">
//               <User className="w-4 h-4 text-gray-400" /> Employee Information
//             </h2>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department
//                 </label>
//                 <input
//                   type="text"
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <DatePicker
//                   value={assessmentDate}
//                   onChange={setAssessmentDate}
//                   placeholder="DD-MM-YYYY"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Effective Date
//                 </label>
//                 <DatePicker
//                   value={effectiveDate}
//                   onChange={setEffectiveDate}
//                   placeholder="DD-MM-YYYY"
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//               <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//             </h2>
//             <div className="flex flex-wrap gap-3">
//               {ratings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScale[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {sections.map((section, sectionIdx) => {
//           globalCounter = 0;
//           return (
//             <div
//               key={sectionIdx}
//               className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6"
//             >
//               <div className="p-6">
//                 <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
//                   {section.sectionName}
//                 </h2>
//                 <div className="space-y-6">
//                   {section.criteria.map((criteria, criteriaIdx) => {
//                     const criteriaKey = `${sectionIdx}-${criteriaIdx}`;
//                     const currentRating = selectedRatings[criteriaKey];
//                     return (
//                       <div
//                         key={criteriaIdx}
//                         className="border-b border-gray-100 pb-4 last:border-0"
//                       >
//                         <div className="flex items-start gap-3 mb-3">
//                           <span className="text-sm font-medium text-gray-500 min-w-[30px]">
//                             {getNumber()}.
//                           </span>
//                           <label className="text-sm font-medium text-gray-800 flex-1">
//                             {criteria.criteriaName}
//                             <span className="text-red-500 ml-1">*</span>
//                           </label>
//                         </div>
//                         <div className="flex flex-wrap gap-4 ml-8">
//                           {ratings.map((rating) => (
//                             <button
//                               key={rating}
//                               type="button"
//                               onClick={() =>
//                                 handleRatingSelect(criteriaKey, rating)
//                               }
//                               className="flex items-center gap-2 group"
//                             >
//                               <div
//                                 className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${currentRating === rating ? "border-[#044f76] bg-[#044f76]" : "border-gray-400 group-hover:border-[#044f76]"}`}
//                               >
//                                 {currentRating === rating && (
//                                   <CheckCircle className="w-4 h-4 text-white" />
//                                 )}
//                               </div>
//                               <span
//                                 className={`text-sm ${currentRating === rating ? "text-[#044f76] font-medium" : "text-gray-600"}`}
//                               >
//                                 {rating}
//                               </span>
//                             </button>
//                           ))}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>
//           );
//         })}

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-4">
//               Additional Comments
//             </h2>
//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Other remarks:
//               </label>
//               <textarea
//                 rows={3}
//                 placeholder="Your answer"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//               />
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Appraiser's Comment for Discussion:
//               </label>
//               <textarea
//                 rows={3}
//                 placeholder="Your answer"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//               />
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
//               Signatures
//             </h2>
//             <div className="mb-8">
//               <h3 className="text-sm font-semibold text-gray-700 mb-3">
//                 Appraisee
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <SignatureComponent
//                   label="Signature"
//                   signerType="APPRAISEE"
//                   value={appraiseeSignature}
//                   signatureType={appraiseeSignatureType}
//                   onChange={(data, type) =>
//                     handleSignatureChange(
//                       data,
//                       type,
//                       setAppraiseeSignature,
//                       setAppraiseeSignatureType,
//                     )
//                   }
//                   onClear={() => {
//                     setAppraiseeSignature("");
//                     setAppraiseeSignatureType("UPLOAD");
//                   }}
//                 />
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Date <span className="text-red-500">*</span>
//                   </label>
//                   <DatePicker
//                     value={appraiseeDate}
//                     onChange={setAppraiseeDate}
//                     placeholder="DD-MM-YYYY"
//                   />
//                 </div>
//               </div>
//             </div>
//             <div className="mb-8">
//               <h3 className="text-sm font-semibold text-gray-700 mb-3">
//                 Appraiser
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <SignatureComponent
//                   label="Signature"
//                   signerType="APPRAISER"
//                   value={appraiserSignature}
//                   signatureType={appraiserSignatureType}
//                   onChange={(data, type) =>
//                     handleSignatureChange(
//                       data,
//                       type,
//                       setAppraiserSignature,
//                       setAppraiserSignatureType,
//                     )
//                   }
//                   onClear={() => {
//                     setAppraiserSignature("");
//                     setAppraiserSignatureType("UPLOAD");
//                   }}
//                 />
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Date <span className="text-red-500">*</span>
//                   </label>
//                   <DatePicker
//                     value={appraiserDate}
//                     onChange={setAppraiserDate}
//                     placeholder="DD-MM-YYYY"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
//               Review
//             </h2>
//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Review by
//               </label>
//               <input
//                 type="text"
//                 placeholder="Name"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//               />
//             </div>
//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Review Date
//               </label>
//               <DatePicker
//                 value={reviewDate}
//                 onChange={setReviewDate}
//                 placeholder="DD-MM-YYYY"
//               />
//             </div>
//             <div className="mb-8">
//               <h3 className="text-sm font-semibold text-gray-700 mb-3">
//                 HR Approval
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <SignatureComponent
//                   label="HR Signature"
//                   signerType="HR"
//                   value={hrSignature}
//                   signatureType={hrSignatureType}
//                   onChange={(data, type) =>
//                     handleSignatureChange(
//                       data,
//                       type,
//                       setHrSignature,
//                       setHrSignatureType,
//                     )
//                   }
//                   onClear={() => {
//                     setHrSignature("");
//                     setHrSignatureType("UPLOAD");
//                   }}
//                 />
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Date <span className="text-red-500">*</span>
//                     </label>
//                     <DatePicker
//                       value={hrDate}
//                       onChange={setHrDate}
//                       placeholder="DD-MM-YYYY"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Designation <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       placeholder="e.g., HR Manager"
//                       value={hrDesignation}
//                       onChange={(e) => setHrDesignation(e.target.value)}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                     />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-end mt-6">
//           <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2">
//             <Save className="w-4 h-4" /> Submit
//           </button>
//         </div>
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== MAIN COMPONENT ====================
// // ==================== MAIN COMPONENT ====================
// const CreateAppraisalForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { user } = useSelector(
//     (state: RootState) => state.auth,
//   );

//   const [sections, setSections] = useState<Section[]>(DEFAULT_SECTIONS);
//   const [ratingScale, setRatingScale] =
//     useState<Record<string, string>>(DEFAULT_RATING_SCALE);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [previewMode, setPreviewMode] = useState(false);
//   const [showScaleBuilder, setShowScaleBuilder] = useState(false);
//   const [currentStep, setCurrentStep] = useState(1);
//   const [errors, setErrors] = useState<Record<string, string>>({});
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [formDataToSubmit, setFormDataToSubmit] = useState<FormData | null>(null);

//   const {
//     register,
//     handleSubmit,
//     watch,
//     formState: { errors: formErrors },
//   } = useForm<FormData>({
//     resolver: zodResolver(formSchema),
//     defaultValues: { name: "" },
//   });

//   const watchName = watch("name");
//   const [createForm, { isLoading: isCreating }] = useCreateAppraisalFormMutation();

//   const canCreateForm = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN") return true;
//     const permissions = user.permissions || [];
//     return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
//   };

//   // Check permission on mount
//   useEffect(() => {
//     if (!canCreateForm()) {
//       setToast({
//         message: "You don't have permission to create appraisal forms",
//         type: "error",
//       });
//       setTimeout(() => navigate("/appraisal/forms"), 1500);
//     }
//   }, [user, navigate]);

//   const validateStep = (step: number): boolean => {
//     const newErrors: Record<string, string> = {};
//     if (step === 1 && !watchName) {
//       newErrors.name = "Form name is required";
//     }
//     if (step === 2 && sections.length === 0) {
//       newErrors.sections = "At least one section is required";
//     }
//     for (const section of sections) {
//       if (section.criteria.length === 0) {
//         newErrors.criteria = `Section "${section.sectionName}" must have at least one criteria`;
//         break;
//       }
//     }
//     if (step === 3 && Object.keys(ratingScale).length < 2) {
//       newErrors.ratingScale = "Rating scale must have at least 2 levels";
//     }
//     if (step === 4 && !selectedFormulaId) {
//       newErrors.formula = "Please select a scoring formula";
//     }
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const nextStep = () => {
//     if (validateStep(currentStep) && currentStep < 5) {
//       setCurrentStep(currentStep + 1);
//     }
//   };

//   const prevStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const onFormSubmit = (data: FormData) => {
//     if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4)) {
//       setToast({ message: "Please complete all required fields", type: "error" });
//       return;
//     }
//     setFormDataToSubmit(data);
//     setShowConfirmModal(true);
//   };

//   const handleConfirmCreate = async () => {
//     if (!formDataToSubmit) return;
    
//     try {
//       await createForm({
//         name: formDataToSubmit.name,
//         ratingScale,
//         sections,
//         formulaConfigId: selectedFormulaId,
//       }).unwrap();
//       setToast({
//         message: "Appraisal form created successfully!",
//         type: "success",
//       });
//       setShowConfirmModal(false);
//       setTimeout(() => navigate("/appraisal/forms"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to create form",
//         type: "error",
//       });
//       setShowConfirmModal(false);
//     }
//   };

//   const totalCriteria = sections.reduce((acc, s) => acc + s.criteria.length, 0);

//   // ACCESS DENIED UI - check if user exists and has permission
//   if (!user || !canCreateForm()) {
//     return (
//       <div className="max-w-2xl mx-auto mt-10 px-4">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
//           <p className="text-red-600 mt-1">
//             You don't have permission to create appraisal forms.
//           </p>
//           <button
//             onClick={() => navigate("/appraisal/forms")}
//             className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]"
//           >
//             Back to Forms
//           </button>
//         </div>
//       </div>
//     );
//   }

//   if (previewMode) {
//     return (
//       <GoogleFormPreview
//         watchName={watchName}
//         sections={sections}
//         ratingScale={ratingScale}
//         onBack={() => setPreviewMode(false)}
//       />
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       <ConfirmModal
//         isOpen={showConfirmModal}
//         onClose={() => {
//           setShowConfirmModal(false);
//           setFormDataToSubmit(null);
//         }}
//         onConfirm={handleConfirmCreate}
//         formName={formDataToSubmit?.name || ""}
//         sectionsCount={sections.length}
//         criteriaCount={totalCriteria}
//         ratingLevelsCount={Object.keys(ratingScale).length}
//         isCreating={isCreating}
//       />

//       <div className="mb-8">
//         <div className="flex items-center gap-3 mb-4">
//           <button
//             onClick={() => navigate("/appraisal/forms")}
//             className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5 text-gray-600" />
//           </button>
//           <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
//             <FileText className="w-6 h-6 text-white" />
//           </div>
//           <div>
//             <h1 className="text-2xl font-bold text-gray-800">
//               Create Appraisal Form
//             </h1>
//             <p className="text-gray-500 text-sm mt-0.5">
//               Build your custom performance evaluation form
//             </p>
//           </div>
//         </div>

//         <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-1">
//           {STEPS.map((step, index) => (
//             <React.Fragment key={step.id}>
//               <button
//                 onClick={() => {
//                   if (step.id < currentStep || validateStep(currentStep)) {
//                     setCurrentStep(step.id);
//                   }
//                 }}
//                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
//                   currentStep === step.id
//                     ? "bg-[#044f76] text-white shadow-sm"
//                     : currentStep > step.id
//                     ? "text-[#044f76] hover:bg-blue-50"
//                     : "text-gray-400"
//                 }`}
//               >
//                 <step.icon className="w-4 h-4" />
//                 <span className="text-sm font-medium hidden sm:inline">
//                   {step.label}
//                 </span>
//               </button>
//               {index < STEPS.length - 1 && (
//                 <div
//                   className={`flex-1 h-0.5 mx-2 ${
//                     currentStep > step.id ? "bg-[#044f76]" : "bg-gray-200"
//                   }`}
//                 />
//               )}
//             </React.Fragment>
//           ))}
//         </div>
//       </div>

//       <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//         {/* Step 1: Basic Info */}
//         {currentStep === 1 && (
//           <div className="space-y-6">
//             <div className="flex items-center gap-3 pb-4 border-b">
//               <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
//                 <FileText className="w-5 h-5 text-blue-600" />
//               </div>
//               <div>
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Basic Information
//                 </h2>
//                 <p className="text-sm text-gray-500">
//                   Set the name and description
//                 </p>
//               </div>
//             </div>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                 Form Name <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 {...register("name")}
//                 className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${
//                   errors.name || formErrors.name
//                     ? "border-red-500 bg-red-50"
//                     : "border-gray-300"
//                 }`}
//                 placeholder="e.g., Annual Performance Appraisal 2026"
//               />
//               {(errors.name || formErrors.name) && (
//                 <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
//                   <AlertCircle className="w-4 h-4" />{" "}
//                   {errors.name || formErrors.name?.message}
//                 </p>
//               )}
//               {watchName && !errors.name && !formErrors.name && (
//                 <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1">
//                   <CheckCircle className="w-3 h-3" /> Form name: {watchName}
//                 </p>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 2: Sections & Criteria */}
//         {currentStep === 2 && (
//           <div className="space-y-6">
//             <div className="flex items-center justify-between pb-4 border-b">
//               <div className="flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
//                   <LayoutDashboard className="w-5 h-5 text-indigo-600" />
//                 </div>
//                 <div>
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     Form Sections & Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Add, edit, or delete sections and criteria
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-3">
//                 <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
//                   {sections.length} Sections
//                 </span>
//                 <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
//                   {totalCriteria} Criteria
//                 </span>
//               </div>
//             </div>
//             <DynamicFormBuilder sections={sections} onChange={setSections} />
//             {errors.sections && (
//               <p className="text-sm text-red-500 flex items-center gap-1">
//                 <AlertCircle className="w-4 h-4" /> {errors.sections}
//               </p>
//             )}
//             {errors.criteria && (
//               <p className="text-sm text-red-500 flex items-center gap-1">
//                 <AlertCircle className="w-4 h-4" /> {errors.criteria}
//               </p>
//             )}
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="space-y-6">
//             <div className="flex items-center justify-between pb-4 border-b">
//               <div className="flex items-center gap-3">
//                 <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
//                   <Sliders className="w-5 h-5 text-amber-600" />
//                 </div>
//                 <div>
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     Rating Scale (Marks)
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Define the rating levels and labels
//                   </p>
//                 </div>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setShowScaleBuilder(!showScaleBuilder)}
//                 className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 transition-all shadow-sm"
//               >
//                 <Settings className="w-4 h-4" />
//                 {showScaleBuilder ? "Hide Builder" : "Edit Marks"}
//               </button>
//             </div>
//             {showScaleBuilder ? (
//               <ManualRatingScaleBuilder
//                 ratingScale={ratingScale}
//                 onChange={setRatingScale}
//               />
//             ) : (
//               <div>
//                 <div className="flex flex-wrap gap-2">
//                   {Object.keys(ratingScale)
//                     .map(Number)
//                     .sort((a, b) => b - a)
//                     .map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-4 py-3 rounded-lg text-center min-w-[80px] bg-gray-100"
//                       >
//                         <div className="font-bold text-lg">{rating}</div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => setShowScaleBuilder(true)}
//                   className="mt-4 text-sm text-[#044f76] hover:underline"
//                 >
//                   Edit Rating Marks →
//                 </button>
//               </div>
//             )}
//             {errors.ratingScale && (
//               <p className="text-sm text-red-500 flex items-center gap-1">
//                 <AlertCircle className="w-4 h-4" /> {errors.ratingScale}
//               </p>
//             )}
//             <div className="bg-gray-50 rounded-xl p-4">
//               <h4 className="text-sm font-medium text-gray-600 mb-3">
//                 Rating Scale Preview
//               </h4>
//               <div className="flex gap-2 flex-wrap">
//                 {Object.keys(ratingScale)
//                   .map(Number)
//                   .sort((a, b) => b - a)
//                   .map((rating, i, arr) => (
//                     <div
//                       key={rating}
//                       className={`px-3 py-1.5 rounded-full text-sm font-medium ${
//                         i === 0
//                           ? "bg-red-100 text-red-700"
//                           : i === arr.length - 1
//                           ? "bg-green-100 text-green-700"
//                           : "bg-gray-200 text-gray-700"
//                       }`}
//                     >
//                       {rating} - {ratingScale[rating.toString()]}
//                     </div>
//                   ))}
//               </div>
//               <p className="text-xs text-gray-400 mt-3">
//                 💡 These are the marks users can select. The final percentage
//                 score will be calculated using the formula below.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Formula & Settings */}
//         {currentStep === 4 && (
//           <div className="space-y-6">
//             <div className="flex items-center gap-3 pb-4 border-b">
//               <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
//                 <Calculator className="w-5 h-5 text-purple-600" />
//               </div>
//               <div>
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Formula & Settings
//                 </h2>
//                 <p className="text-sm text-gray-500">
//                   Configure scoring formula and form options
//                 </p>
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Scoring Formula <span className="text-red-500">*</span>
//               </label>
//               <FormulaSelector
//                 value={selectedFormulaId}
//                 onChange={(formulaId) => {
//                   setSelectedFormulaId(formulaId);
//                   if (errors.formula) setErrors({ ...errors, formula: "" });
//                 }}
//               />
//               {errors.formula && (
//                 <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
//                   <AlertCircle className="w-4 h-4" /> {errors.formula}
//                 </p>
//               )}
//               {selectedFormulaId && (
//                 <div className="mt-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
//                   <p className="text-sm font-medium text-purple-800 flex items-center gap-2">
//                     <Sparkles className="w-4 h-4" />Selected Formula:
//                   </p>
//                   <p className="text-sm text-purple-600 mt-1">
//                     The selected formula will calculate the final percentage
//                     score.
//                   </p>
//                 </div>
//               )}
//               <p className="text-xs text-gray-400 mt-2">
//                 💡 The formula will calculate the final percentage score. This
//                 percentage will then be matched with the rating scales table's
//                 scale_definition to determine the performance level.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Preview */}
//         {currentStep === 5 && (
//           <div className="space-y-6">
//             <div className="flex items-center gap-3 pb-4 border-b">
//               <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
//                 <Eye className="w-5 h-5 text-teal-600" />
//               </div>
//               <div>
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Review & Confirm
//                 </h2>
//                 <p className="text-sm text-gray-500">
//                   Review your form before saving
//                 </p>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div className="border rounded-xl p-4">
//                 <h4 className="text-sm font-semibold text-gray-700 mb-3">
//                   Basic Info
//                 </h4>
//                 <p className="text-sm">
//                   <span className="text-gray-500">Name:</span>{" "}
//                   {watchName || "(not set)"}
//                 </p>
//                 <p className="text-sm mt-1">
//                   <span className="text-gray-500">Formula:</span>{" "}
//                   {selectedFormulaId ? (
//                     <span className="text-[#044f76] font-medium">
//                       Selected Formula
//                     </span>
//                   ) : (
//                     <span className="text-gray-400">Not selected</span>
//                   )}
//                 </p>
//               </div>
//               <div className="border rounded-xl p-4">
//                 <h4 className="text-sm font-semibold text-gray-700 mb-3">
//                   Form Structure
//                 </h4>
//                 <p className="text-sm">
//                   Sections: {sections.length} sections
//                 </p>
//                 <p className="text-sm mt-1">
//                   Criteria: {totalCriteria} items
//                 </p>
//                 <p className="text-sm mt-1">
//                   Rating Levels: {Object.keys(ratingScale).length}
//                 </p>
//               </div>
//             </div>

//             <div>
//               <h4 className="text-sm font-semibold text-gray-700 mb-3">
//                 Sections & Criteria ({sections.length} sections, {totalCriteria}{" "}
//                 criteria)
//               </h4>
//               <div className="space-y-4">
//                 {sections.map((section, idx) => (
//                   <div key={idx} className="border rounded-xl p-4">
//                     <h5 className="font-medium text-gray-800 mb-2">
//                       {section.sectionName}
//                     </h5>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
//                       {section.criteria.map((criteria, cIdx) => (
//                         <div
//                           key={cIdx}
//                           className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
//                         >
//                           <span className="w-5 h-5 bg-[#044f76] text-white rounded-full flex items-center justify-center text-xs font-bold">
//                             {cIdx + 1}
//                           </span>
//                           <span className="text-sm text-gray-700">
//                             {criteria.criteriaName}
//                           </span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div>
//               <h4 className="text-sm font-semibold text-gray-700 mb-3">
//                 Rating Scale
//               </h4>
//               <div className="flex gap-2 flex-wrap">
//                 {Object.keys(ratingScale)
//                   .map(Number)
//                   .sort((a, b) => b - a)
//                   .map((rating, i, arr) => (
//                     <div
//                       key={rating}
//                       className={`px-4 py-2 rounded-full text-sm font-medium ${
//                         i === 0
//                           ? "bg-red-100 text-red-700"
//                           : i === arr.length - 1
//                           ? "bg-green-100 text-green-700"
//                           : "bg-gray-200 text-gray-700"
//                       }`}
//                     >
//                       {rating} = {ratingScale[rating.toString()]}
//                     </div>
//                   ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation */}
//         <div className="flex justify-between mt-8 pt-6 border-t">
//           <button
//             onClick={prevStep}
//             disabled={currentStep === 1}
//             className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"
//           >
//             <ArrowLeft className="w-4 h-4" />
//             Previous
//           </button>
//           <div className="flex gap-3">
//             <button
//               onClick={() => navigate("/appraisal/forms")}
//               className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//             {currentStep < 5 ? (
//               <button
//                 onClick={nextStep}
//                 className="px-4 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] flex items-center gap-2 shadow-sm"
//               >
//                 Next
//                 <ArrowRight className="w-4 h-4" />
//               </button>
//             ) : (
//               <button
//                 onClick={handleSubmit(onFormSubmit)}
//                 className="px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center gap-2 shadow-sm"
//               >
//                 <Save className="w-4 h-4" />
//                 Create Form
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CreateAppraisalForm;

// src/features/appraisal/CreateAppraisalForm.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  Save,
  X,
  Loader2,
  FileText,
  Layers,
  Info,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Plus,
  Star,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Edit2,
  User,
  Eye,
  Calculator,
  Settings,
  Calendar,
  Lock,
  ArrowRight,
  LayoutDashboard,
  Sliders,
  Sparkles,
} from "lucide-react";
import Toast from "../../components/Toast";
import FormulaSelector from "../../components/FormulaSelector";
import SignatureComponent from "../../components/SignatureComponent";
import { useCreateAppraisalFormMutation } from "./appraisalApi";
import type { Section } from "./appraisalTypes";

// ==================== PERMISSION CONSTANTS ====================
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  READ: "Appraisal:READ",
  UPDATE: "Appraisal:UPDATE",
  DELETE: "Appraisal:DELETE",
} as const;

// ==================== SCHEMA ====================
const formSchema = z.object({
  name: z
    .string()
    .min(1, "Form name is required")
    .max(100, "Form name must be less than 100 characters"),
});
type FormData = z.infer<typeof formSchema>;

// ==================== DEFAULT VALUES ====================
const DEFAULT_RATING_SCALE: Record<string, string> = {
  "5": "Excellent",
  "4": "Very Good",
  "3": "Good",
  "2": "Fair",
  "1": "Poor",
};

const DEFAULT_SECTIONS: Section[] = [
  {
    sectionName: "Job Knowledge / Technical Skills",
    criteria: [
      { criteriaName: "Process relevant knowledge of work", sortOrder: 1 },
      {
        criteriaName:
          "Knowledge/technical competence/skill in the area of specialization",
        sortOrder: 2,
      },
      {
        criteriaName: "Accomplish the Personal Business Objectives",
        sortOrder: 3,
      },
    ],
  },
  {
    sectionName: "Accountability",
    criteria: [
      { criteriaName: "Committed to work", sortOrder: 1 },
      { criteriaName: "Plans and organizes work effectively", sortOrder: 2 },
      { criteriaName: "Proactive and takes initiative", sortOrder: 3 },
      {
        criteriaName: "Has a sense of urgency in acting on work matters",
        sortOrder: 4,
      },
      { criteriaName: "Willing to Learn", sortOrder: 5 },
    ],
  },
  {
    sectionName: "Problem Solving & Supervision",
    criteria: [
      {
        criteriaName: "Helps resolve staff problems related to work",
        sortOrder: 1,
      },
      { criteriaName: "Handles problem situations effectively", sortOrder: 2 },
      {
        criteriaName: "Is a positive role model for other staff",
        sortOrder: 3,
      },
      {
        criteriaName: "Effectively supervises the work of subordinates",
        sortOrder: 4,
      },
      { criteriaName: "Develops team members", sortOrder: 5 },
    ],
  },
  {
    sectionName: "Innovative",
    criteria: [
      {
        criteriaName: "Shows originality and creativity in thinking",
        sortOrder: 1,
      },
      { criteriaName: "Meets challenges with resourcefulness", sortOrder: 2 },
      {
        criteriaName: "Generates suggestions for improving work",
        sortOrder: 3,
      },
      {
        criteriaName: "Develops innovative approaches and ideas",
        sortOrder: 4,
      },
    ],
  },
  {
    sectionName: "Team Work",
    criteria: [
      { criteriaName: "Able to work independently", sortOrder: 1 },
      { criteriaName: "Willing to work with others in a team", sortOrder: 2 },
      {
        criteriaName: "Share information and/or skills with colleague",
        sortOrder: 3,
      },
    ],
  },
  {
    sectionName: "Quality Work",
    criteria: [
      { criteriaName: "Understands the company's norms", sortOrder: 1 },
      {
        criteriaName: "Is accurate, thorough and careful with work performed",
        sortOrder: 2,
      },
      { criteriaName: "Sustain the company's quality", sortOrder: 3 },
      {
        criteriaName: "Seeks to continually improve processes and work methods",
        sortOrder: 4,
      },
    ],
  },
  {
    sectionName: "Loyalty",
    criteria: [
      { criteriaName: "Able to work with minimum supervision", sortOrder: 1 },
      {
        criteriaName: "Is trustworthy, responsible, and reliable",
        sortOrder: 2,
      },
      {
        criteriaName: "Is willing to accept new responsibilities",
        sortOrder: 3,
      },
    ],
  },
  {
    sectionName: "Attendance / Rule and Regulations / Compliance",
    criteria: [
      { criteriaName: "Has good attendance", sortOrder: 1 },
      {
        criteriaName: "Observation of office's rule and regulation",
        sortOrder: 2,
      },
      {
        criteriaName: "Meets all compliance requirements without deductions",
        sortOrder: 3,
      },
    ],
  },
];

// ==================== STEPS ====================
const STEPS = [
  { id: 1, label: "Basic Info", icon: FileText },
  { id: 2, label: "Sections & Criteria", icon: LayoutDashboard },
  { id: 3, label: "Rating Scale", icon: Sliders },
  { id: 4, label: "Formula & Settings", icon: Calculator },
  { id: 5, label: "Preview", icon: Eye },
];

// ==================== CONFIRM MODAL ====================
const ConfirmModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  formName: string;
  sectionsCount: number;
  criteriaCount: number;
  ratingLevelsCount: number;
  isCreating: boolean;
}> = ({
  isOpen,
  onClose,
  onConfirm,
  formName,
  sectionsCount,
  criteriaCount,
  ratingLevelsCount,
  isCreating,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">
              Confirm Creation
            </h3>
          </div>
          <p className="text-gray-600 mb-4">
            Please review the form details before creating:
          </p>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 mb-6">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Form Name:</span>
              <span className="text-sm font-medium text-gray-800">
                {formName || "(Not set)"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Sections:</span>
              <span className="text-sm font-medium text-gray-800">
                {sectionsCount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Criteria:</span>
              <span className="text-sm font-medium text-gray-800">
                {criteriaCount}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Rating Levels:</span>
              <span className="text-sm font-medium text-gray-800">
                {ratingLevelsCount}
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isCreating}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isCreating}
              className="flex-1 px-4 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isCreating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isCreating ? "Creating..." : "Confirm Create"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== MANUAL RATING SCALE BUILDER ====================
const ManualRatingScaleBuilder: React.FC<{
  ratingScale: Record<string, string>;
  onChange: (scale: Record<string, string>) => void;
  onError?: (message: string) => void; // ✅ Add this
}> = ({ ratingScale, onChange, onError }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (editingKey !== null && inputRef.current) inputRef.current.focus();
  }, [editingKey]);

  const getSortedRatings = () =>
    Object.keys(ratingScale)
      .map(Number)
      .sort((a, b) => b - a);

  const addLevel = () => {
    const ratings = getSortedRatings();
    const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
    onChange({ ...ratingScale, [maxRating + 1]: `Level ${maxRating + 1}` });
    setEditingKey((maxRating + 1).toString());
  };

  const removeLevel = (rating: string) => {
    if (getSortedRatings().length <= 2) {
      // ✅ Call onError callback to show toast
      if (onError) {
        onError("Rating scale must have at least 2 levels");
      }
      return;
    }
    const newScale = { ...ratingScale };
    delete newScale[rating];
    onChange(newScale);
  };

  const ratings = getSortedRatings();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700">
          Rating Scale Levels
        </label>
        <button
          type="button"
          onClick={addLevel}
          className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Level
        </button>
      </div>
      <div className="space-y-2">
        {ratings.map((rating) => (
          <div key={rating} className="border rounded-lg p-3 bg-white group">
            <div className="flex items-center gap-3">
              <div className="w-20">
                <span className="font-medium text-gray-700">Mark {rating}</span>
              </div>
              <div className="flex-1">
                {editingKey === rating.toString() ? (
                  <input
                    ref={inputRef}
                    type="text"
                    defaultValue={ratingScale[rating.toString()]}
                    onBlur={(e) => {
                      onChange({ ...ratingScale, [rating]: e.target.value });
                      setEditingKey(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        onChange({
                          ...ratingScale,
                          [rating]: (e.target as HTMLInputElement).value,
                        });
                        setEditingKey(null);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#044f76] rounded-lg"
                  />
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">
                      {ratingScale[rating.toString()]}
                    </span>
                    <button
                      onClick={() => setEditingKey(rating.toString())}
                      className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={() => removeLevel(rating.toString())}
                className="text-red-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {ratings.length === 0 && (
        <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
          <Star className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No rating levels added yet</p>
        </div>
      )}
      <div className="pt-4 border-t">
        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
          <Eye className="w-4 h-4" /> Preview
        </h4>
        <div className="flex flex-wrap gap-2">
          {ratings.map((rating) => (
            <div
              key={rating}
              className="px-3 py-2 rounded-lg text-center min-w-[70px] bg-gray-100"
            >
              <div className="font-bold text-lg">{rating}</div>
              <div className="text-xs text-gray-600">
                {ratingScale[rating.toString()]}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ==================== DYNAMIC FORM BUILDER ====================
const DynamicFormBuilder: React.FC<{
  sections: Section[];
  onChange: (sections: Section[]) => void;
}> = ({ sections, onChange }) => {
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set(sections.map((_, idx) => idx)),
  );
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
    null,
  );
  const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
    null,
  );
  const sectionInputRef = React.useRef<HTMLInputElement>(null);
  const criteriaInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (editingSectionIndex !== null && sectionInputRef.current)
      sectionInputRef.current.focus();
  }, [editingSectionIndex]);
  React.useEffect(() => {
    if (editingCriteriaKey !== null && criteriaInputRef.current)
      criteriaInputRef.current.focus();
  }, [editingCriteriaKey]);

  const toggleSection = (index: number) => {
    setExpandedSections((prev) => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(index)) newExpanded.delete(index);
      else newExpanded.add(index);
      return newExpanded;
    });
  };

  const addSection = () => {
    const newSection: Section = {
      sectionName: `New Section ${sections.length + 1}`,
      criteria: [{ criteriaName: "New Criteria", sortOrder: 0 }],
    };
    onChange([...sections, newSection]);
    setExpandedSections((prev) => new Set([...prev, sections.length]));
    setEditingSectionIndex(sections.length);
  };

  const removeSection = (index: number) => {
    const newSections = sections.filter((_, i) => i !== index);
    onChange(newSections);
    setExpandedSections((prev) => {
      const newExpanded = new Set(prev);
      newExpanded.delete(index);
      return newExpanded;
    });
    if (editingSectionIndex === index) setEditingSectionIndex(null);
  };

  const updateSectionName = (index: number, name: string) => {
    const newSections = [...sections];
    newSections[index] = { ...newSections[index], sectionName: name };
    onChange(newSections);
    setEditingSectionIndex(null);
  };

  const addCriteria = (sectionIndex: number) => {
    const newSections = [...sections];
    const newCriteria = {
      criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
      sortOrder: newSections[sectionIndex].criteria.length,
    };
    newSections[sectionIndex] = {
      ...newSections[sectionIndex],
      criteria: [...newSections[sectionIndex].criteria, newCriteria],
    };
    onChange(newSections);
    setEditingCriteriaKey(
      `${sectionIndex}-${newSections[sectionIndex].criteria.length - 1}`,
    );
  };

  const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
    const newSections = [...sections];
    const newCriteria = newSections[sectionIndex].criteria.filter(
      (_, i) => i !== criteriaIndex,
    );
    newSections[sectionIndex] = {
      ...newSections[sectionIndex],
      criteria: newCriteria,
    };
    onChange(newSections);
    if (editingCriteriaKey === `${sectionIndex}-${criteriaIndex}`)
      setEditingCriteriaKey(null);
  };

  const updateCriteriaName = (
    sectionIndex: number,
    criteriaIndex: number,
    name: string,
  ) => {
    const newSections = [...sections];
    const newCriteria = [...newSections[sectionIndex].criteria];
    newCriteria[criteriaIndex] = {
      ...newCriteria[criteriaIndex],
      criteriaName: name,
    };
    newSections[sectionIndex] = {
      ...newSections[sectionIndex],
      criteria: newCriteria,
    };
    onChange(newSections);
    setEditingCriteriaKey(null);
  };

  const previewCriteriaCount = sections.reduce(
    (acc, s) => acc + s.criteria.length,
    0,
  );

  return (
    <div className="space-y-4">
      {sections.length === 0 && (
        <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
          <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No sections added yet</p>
          <p className="text-xs">
            Click "Add Section" to start building your form
          </p>
        </div>
      )}
      {sections.map((section, sectionIdx) => (
        <div
          key={sectionIdx}
          className="border border-gray-200 rounded-lg overflow-hidden"
        >
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
            <div className="flex items-center gap-3 flex-1">
              <button
                type="button"
                onClick={() => toggleSection(sectionIdx)}
                className="text-gray-500 hover:text-gray-700"
              >
                {expandedSections.has(sectionIdx) ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
              <GripVertical className="w-4 h-4 text-gray-400" />
              {editingSectionIndex === sectionIdx ? (
                <input
                  ref={sectionInputRef}
                  type="text"
                  defaultValue={section.sectionName}
                  onBlur={(e) => updateSectionName(sectionIdx, e.target.value)}
                  className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none"
                />
              ) : (
                <div className="flex items-center gap-2 group flex-1">
                  <span className="font-medium text-gray-800">
                    {section.sectionName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingSectionIndex(sectionIdx)}
                    className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              )}
              <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                ({section.criteria.length} criteria)
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeSection(sectionIdx)}
              className="text-red-500 hover:text-red-700 p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          {expandedSections.has(sectionIdx) && (
            <div className="p-4 space-y-2">
              {section.criteria.map((criteria, criteriaIdx) => (
                <div
                  key={criteriaIdx}
                  className="flex items-center gap-3 group"
                >
                  <GripVertical className="w-4 h-4 text-gray-400" />
                  {editingCriteriaKey === `${sectionIdx}-${criteriaIdx}` ? (
                    <input
                      ref={criteriaInputRef}
                      type="text"
                      defaultValue={criteria.criteriaName}
                      onBlur={(e) =>
                        updateCriteriaName(
                          sectionIdx,
                          criteriaIdx,
                          e.target.value,
                        )
                      }
                      className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none"
                    />
                  ) : (
                    <>
                      <span className="flex-1 text-sm text-gray-700">
                        {criteria.criteriaName}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingCriteriaKey(`${sectionIdx}-${criteriaIdx}`)
                        }
                        className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
                    className="text-red-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addCriteria(sectionIdx)}
                className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Criteria
              </button>
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={addSection}
        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" /> Add Section
      </button>
      <p className="text-sm text-gray-400 text-center pt-2">
        {sections.length} sections, {previewCriteriaCount} criteria defined
      </p>
    </div>
  );
};

// ==================== DATE PICKER ====================
const DatePicker: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = "DD-MM-YYYY" }) => {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none focus:ring-1 focus:ring-[#044f76] pr-10"
      />
      <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
};

// ==================== GOOGLE FORM PREVIEW ====================
const GoogleFormPreview: React.FC<{
  watchName: string;
  sections: Section[];
  ratingScale: Record<string, string>;
  onBack: () => void;
}> = ({ watchName, sections, ratingScale, onBack }) => {
  const ratings = Object.keys(ratingScale)
    .map(Number)
    .sort((a, b) => b - a);
  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, number>
  >({});
  const [appraiseeSignature, setAppraiseeSignature] = useState<string>("");
  const [appraiseeSignatureType, setAppraiseeSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [appraiserSignature, setAppraiserSignature] = useState<string>("");
  const [appraiserSignatureType, setAppraiserSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [hrSignature, setHrSignature] = useState<string>("");
  const [hrSignatureType, setHrSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [assessmentDate, setAssessmentDate] = useState<string>("");
  const [effectiveDate, setEffectiveDate] = useState<string>("");
  const [appraiseeDate, setAppraiseeDate] = useState<string>("");
  const [appraiserDate, setAppraiserDate] = useState<string>("");
  const [hrDate, setHrDate] = useState<string>("");
  const [reviewDate, setReviewDate] = useState<string>("");
  const [hrDesignation, setHrDesignation] = useState<string>("");

  const handleRatingSelect = (criteriaKey: string, rating: number) => {
    setSelectedRatings((prev) => ({ ...prev, [criteriaKey]: rating }));
  };

  const handleSignatureChange = (
    data: string,
    type: "UPLOAD" | "DRAW" | "TYPE",
    setData: React.Dispatch<React.SetStateAction<string>>,
    setType: React.Dispatch<React.SetStateAction<"UPLOAD" | "DRAW" | "TYPE">>,
  ) => {
    setData(data);
    setType(type);
  };

  let globalCounter = 0;
  const getNumber = () => ++globalCounter;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Edit
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
            <Eye className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">
              Preview Mode
            </span>
          </div>
        </div>

        <div className="bg-white rounded-t-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6 pb-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-medium text-gray-800">
                {watchName || "Untitled Form"}
              </h1>
              <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
            </div>
            <p className="text-sm text-gray-500 mt-2">* Required field</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" /> Employee Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Position
                </label>
                <input
                  type="text"
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assessment Date
                </label>
                <DatePicker
                  value={assessmentDate}
                  onChange={setAssessmentDate}
                  placeholder="DD-MM-YYYY"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Effective Date
                </label>
                <DatePicker
                  value={effectiveDate}
                  onChange={setEffectiveDate}
                  placeholder="DD-MM-YYYY"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" /> Rating Scale
            </h2>
            <div className="flex flex-wrap gap-3">
              {ratings.map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-amber-700">
                      {rating}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {ratingScale[rating.toString()]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {sections.map((section, sectionIdx) => {
          globalCounter = 0;
          return (
            <div
              key={sectionIdx}
              className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6"
            >
              <div className="p-6">
                <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
                  {section.sectionName}
                </h2>
                <div className="space-y-6">
                  {section.criteria.map((criteria, criteriaIdx) => {
                    const criteriaKey = `${sectionIdx}-${criteriaIdx}`;
                    const currentRating = selectedRatings[criteriaKey];
                    return (
                      <div
                        key={criteriaIdx}
                        className="border-b border-gray-100 pb-4 last:border-0"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <span className="text-sm font-medium text-gray-500 min-w-[30px]">
                            {getNumber()}.
                          </span>
                          <label className="text-sm font-medium text-gray-800 flex-1">
                            {criteria.criteriaName}
                            <span className="text-red-500 ml-1">*</span>
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-4 ml-8">
                          {ratings.map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() =>
                                handleRatingSelect(criteriaKey, rating)
                              }
                              className="flex items-center gap-2 group"
                            >
                              <div
                                className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${currentRating === rating ? "border-[#044f76] bg-[#044f76]" : "border-gray-400 group-hover:border-[#044f76]"}`}
                              >
                                {currentRating === rating && (
                                  <CheckCircle className="w-4 h-4 text-white" />
                                )}
                              </div>
                              <span
                                className={`text-sm ${currentRating === rating ? "text-[#044f76] font-medium" : "text-gray-600"}`}
                              >
                                {rating}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4">
              Additional Comments
            </h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Other remarks:
              </label>
              <textarea
                rows={3}
                placeholder="Your answer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Appraiser's Comment for Discussion:
              </label>
              <textarea
                rows={3}
                placeholder="Your answer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Signatures
            </h2>
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Appraisee
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="Signature"
                  signerType="APPRAISEE"
                  value={appraiseeSignature}
                  signatureType={appraiseeSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setAppraiseeSignature,
                      setAppraiseeSignatureType,
                    )
                  }
                  onClear={() => {
                    setAppraiseeSignature("");
                    setAppraiseeSignatureType("UPLOAD");
                  }}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <DatePicker
                    value={appraiseeDate}
                    onChange={setAppraiseeDate}
                    placeholder="DD-MM-YYYY"
                  />
                </div>
              </div>
            </div>
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Appraiser
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="Signature"
                  signerType="APPRAISER"
                  value={appraiserSignature}
                  signatureType={appraiserSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setAppraiserSignature,
                      setAppraiserSignatureType,
                    )
                  }
                  onClear={() => {
                    setAppraiserSignature("");
                    setAppraiserSignatureType("UPLOAD");
                  }}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <DatePicker
                    value={appraiserDate}
                    onChange={setAppraiserDate}
                    placeholder="DD-MM-YYYY"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Review
            </h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review by
              </label>
              <input
                type="text"
                placeholder="Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Date
              </label>
              <DatePicker
                value={reviewDate}
                onChange={setReviewDate}
                placeholder="DD-MM-YYYY"
              />
            </div>
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                HR Approval
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="HR Signature"
                  signerType="HR"
                  value={hrSignature}
                  signatureType={hrSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setHrSignature,
                      setHrSignatureType,
                    )
                  }
                  onClear={() => {
                    setHrSignature("");
                    setHrSignatureType("UPLOAD");
                  }}
                />
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <DatePicker
                      value={hrDate}
                      onChange={setHrDate}
                      placeholder="DD-MM-YYYY"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., HR Manager"
                      value={hrDesignation}
                      onChange={(e) => setHrDesignation(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2">
            <Save className="w-4 h-4" /> Submit
          </button>
        </div>
        <div className="text-center text-xs text-gray-400 py-6">
          Powered by ACE Data Systems Ltd.
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
// ==================== MAIN COMPONENT ====================
const CreateAppraisalForm: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [sections, setSections] = useState<Section[]>(DEFAULT_SECTIONS);
  const [ratingScale, setRatingScale] =
    useState<Record<string, string>>(DEFAULT_RATING_SCALE);
  const [selectedFormulaId, setSelectedFormulaId] = useState<
    number | undefined
  >(undefined);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [showScaleBuilder, setShowScaleBuilder] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [formDataToSubmit, setFormDataToSubmit] = useState<FormData | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors: formErrors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const watchName = watch("name");
  const [createForm, { isLoading: isCreating }] =
    useCreateAppraisalFormMutation();

  const canCreateForm = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN") return true;
    const permissions = user.permissions || [];
    return permissions.includes(APPRAISAL_PERMISSIONS.CREATE);
  };

  // Check permission on mount
  useEffect(() => {
    if (!canCreateForm()) {
      setToast({
        message: "You don't have permission to create appraisal forms",
        type: "error",
      });
      setTimeout(() => navigate("/appraisal/forms"), 1500);
    }
  }, [user, navigate]);

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (step === 1 && !watchName) {
      newErrors.name = "Form name is required";
    }
    if (step === 2 && sections.length === 0) {
      newErrors.sections = "At least one section is required";
    }
    for (const section of sections) {
      if (section.criteria.length === 0) {
        newErrors.criteria = `Section "${section.sectionName}" must have at least one criteria`;
        break;
      }
    }
    if (step === 3 && Object.keys(ratingScale).length < 2) {
      newErrors.ratingScale = "Rating scale must have at least 2 levels";
    }
    if (step === 4 && !selectedFormulaId) {
      newErrors.formula = "Please select a scoring formula";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const onFormSubmit = (data: FormData) => {
    if (
      !validateStep(1) ||
      !validateStep(2) ||
      !validateStep(3) ||
      !validateStep(4)
    ) {
      setToast({
        message: "Please complete all required fields",
        type: "error",
      });
      return;
    }
    setFormDataToSubmit(data);
    setShowConfirmModal(true);
  };

  const handleConfirmCreate = async () => {
    if (!formDataToSubmit) return;

    try {
      await createForm({
        name: formDataToSubmit.name,
        ratingScale,
        sections,
        formulaConfigId: selectedFormulaId,
      }).unwrap();
      setToast({
        message: "Appraisal form created successfully!",
        type: "success",
      });
      setShowConfirmModal(false);
      setTimeout(() => navigate("/appraisal/forms"), 1500);
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to create form",
        type: "error",
      });
      setShowConfirmModal(false);
    }
  };

  const totalCriteria = sections.reduce((acc, s) => acc + s.criteria.length, 0);

  // ACCESS DENIED UI - check if user exists and has permission
  if (!user || !canCreateForm()) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to create appraisal forms.
          </p>
          <button
            onClick={() => navigate("/appraisal/forms")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]"
          >
            Back to Forms
          </button>
        </div>
      </div>
    );
  }

  if (previewMode) {
    return (
      <GoogleFormPreview
        watchName={watchName}
        sections={sections}
        ratingScale={ratingScale}
        onBack={() => setPreviewMode(false)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setFormDataToSubmit(null);
        }}
        onConfirm={handleConfirmCreate}
        formName={formDataToSubmit?.name || ""}
        sectionsCount={sections.length}
        criteriaCount={totalCriteria}
        ratingLevelsCount={Object.keys(ratingScale).length}
        isCreating={isCreating}
      />

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate("/appraisal/forms")}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Create Appraisal Form
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Build your custom performance evaluation form
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-1">
          {STEPS.map((step, index) => (
            <React.Fragment key={step.id}>
              <button
                onClick={() => {
                  if (step.id < currentStep || validateStep(currentStep)) {
                    setCurrentStep(step.id);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
                  currentStep === step.id
                    ? "bg-[#044f76] text-white shadow-sm"
                    : currentStep > step.id
                      ? "text-[#044f76] hover:bg-blue-50"
                      : "text-gray-400"
                }`}
              >
                <step.icon className="w-4 h-4" />
                <span className="text-sm font-medium hidden sm:inline">
                  {step.label}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 ${
                    currentStep > step.id ? "bg-[#044f76]" : "bg-gray-200"
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Basic Information
                </h2>
                <p className="text-sm text-gray-500">
                  Set the name and description
                </p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Form Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register("name")}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${
                  errors.name || formErrors.name
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300"
                }`}
                placeholder="e.g., Annual Performance Appraisal 2026"
              />
              {(errors.name || formErrors.name) && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />{" "}
                  {errors.name || formErrors.name?.message}
                </p>
              )}
              {watchName && !errors.name && !formErrors.name && (
                <p className="mt-1.5 text-xs text-green-600 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Form name: {watchName}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Sections & Criteria */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Form Sections & Criteria
                  </h2>
                  <p className="text-sm text-gray-500">
                    Add, edit, or delete sections and criteria
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  {sections.length} Sections
                </span>
                <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  {totalCriteria} Criteria
                </span>
              </div>
            </div>
            <DynamicFormBuilder sections={sections} onChange={setSections} />
            {errors.sections && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> {errors.sections}
              </p>
            )}
            {errors.criteria && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> {errors.criteria}
              </p>
            )}
          </div>
        )}

        {/* Step 3: Rating Scale */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Sliders className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    Rating Scale (Marks)
                  </h2>
                  <p className="text-sm text-gray-500">
                    Define the rating levels and labels
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowScaleBuilder(!showScaleBuilder)}
                className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] flex items-center gap-2 transition-all shadow-sm"
              >
                <Settings className="w-4 h-4" />
                {showScaleBuilder ? "Hide Builder" : "Edit Marks"}
              </button>
            </div>
            {showScaleBuilder ? (
              <ManualRatingScaleBuilder
                ratingScale={ratingScale}
                onChange={setRatingScale}
                onError={(message) => {
                  // ✅ Show toast when error occurs
                  setToast({
                    message: message,
                    type: "error",
                  });
                }}
              />
            ) : (
              <div>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(ratingScale)
                    .map(Number)
                    .sort((a, b) => b - a)
                    .map((rating) => (
                      <div
                        key={rating}
                        className="px-4 py-3 rounded-lg text-center min-w-[80px] bg-gray-100"
                      >
                        <div className="font-bold text-lg">{rating}</div>
                        <div className="text-xs text-gray-600">
                          {ratingScale[rating.toString()]}
                        </div>
                      </div>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowScaleBuilder(true)}
                  className="mt-4 text-sm text-[#044f76] hover:underline"
                >
                  Edit Rating Marks →
                </button>
              </div>
            )}
            {errors.ratingScale && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> {errors.ratingScale}
              </p>
            )}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-sm font-medium text-gray-600 mb-3">
                Rating Scale Preview
              </h4>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(ratingScale)
                  .map(Number)
                  .sort((a, b) => b - a)
                  .map((rating, i, arr) => (
                    <div
                      key={rating}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                        i === 0
                          ? "bg-red-100 text-red-700"
                          : i === arr.length - 1
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {rating} - {ratingScale[rating.toString()]}
                    </div>
                  ))}
              </div>
              <p className="text-xs text-gray-400 mt-3">
                💡 These are the marks users can select. The final percentage
                score will be calculated using the formula below.
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Formula & Settings */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Formula & Settings
                </h2>
                <p className="text-sm text-gray-500">
                  Configure scoring formula and form options
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scoring Formula <span className="text-red-500">*</span>
              </label>
              <FormulaSelector
                value={selectedFormulaId}
                onChange={(formulaId) => {
                  setSelectedFormulaId(formulaId);
                  if (errors.formula) setErrors({ ...errors, formula: "" });
                }}
              />
              {errors.formula && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> {errors.formula}
                </p>
              )}
              {selectedFormulaId && (
                <div className="mt-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
                  <p className="text-sm font-medium text-purple-800 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Selected Formula:
                  </p>
                  <p className="text-sm text-purple-600 mt-1">
                    The selected formula will calculate the final percentage
                    score.
                  </p>
                </div>
              )}
              <p className="text-xs text-gray-400 mt-2">
                💡 The formula will calculate the final percentage score. This
                percentage will then be matched with the rating scales table's
                scale_definition to determine the performance level.
              </p>
            </div>
          </div>
        )}

        {/* Step 5: Preview */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b">
              <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                <Eye className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Review & Confirm
                </h2>
                <p className="text-sm text-gray-500">
                  Review your form before saving
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Basic Info
                </h4>
                <p className="text-sm">
                  <span className="text-gray-500">Name:</span>{" "}
                  {watchName || "(not set)"}
                </p>
                <p className="text-sm mt-1">
                  <span className="text-gray-500">Formula:</span>{" "}
                  {selectedFormulaId ? (
                    <span className="text-[#044f76] font-medium">
                      Selected Formula
                    </span>
                  ) : (
                    <span className="text-gray-400">Not selected</span>
                  )}
                </p>
              </div>
              <div className="border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Form Structure
                </h4>
                <p className="text-sm">Sections: {sections.length} sections</p>
                <p className="text-sm mt-1">Criteria: {totalCriteria} items</p>
                <p className="text-sm mt-1">
                  Rating Levels: {Object.keys(ratingScale).length}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Sections & Criteria ({sections.length} sections, {totalCriteria}{" "}
                criteria)
              </h4>
              <div className="space-y-4">
                {sections.map((section, idx) => (
                  <div key={idx} className="border rounded-xl p-4">
                    <h5 className="font-medium text-gray-800 mb-2">
                      {section.sectionName}
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {section.criteria.map((criteria, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
                        >
                          <span className="w-5 h-5 bg-[#044f76] text-white rounded-full flex items-center justify-center text-xs font-bold">
                            {cIdx + 1}
                          </span>
                          <span className="text-sm text-gray-700">
                            {criteria.criteriaName}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Rating Scale
              </h4>
              <div className="flex gap-2 flex-wrap">
                {Object.keys(ratingScale)
                  .map(Number)
                  .sort((a, b) => b - a)
                  .map((rating, i, arr) => (
                    <div
                      key={rating}
                      className={`px-4 py-2 rounded-full text-sm font-medium ${
                        i === 0
                          ? "bg-red-100 text-red-700"
                          : i === arr.length - 1
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {rating} = {ratingScale[rating.toString()]}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/appraisal/forms")}
              className="px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            {currentStep < 5 ? (
              <button
                onClick={nextStep}
                className="px-4 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] flex items-center gap-2 shadow-sm"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit(onFormSubmit)}
                className="px-6 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4" />
                Create Form
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAppraisalForm;
