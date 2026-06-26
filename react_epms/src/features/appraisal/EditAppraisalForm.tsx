
// import React, { useState, useEffect, useCallback } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   Save,
//   X,
//   Loader2,
//   AlertTriangle,
//   ArrowLeft,
//   FileText,
//   Layers,
//   Info,
//   Eye,
//   GitBranch,
//   History,
//   Calculator,
//   Star,
//   Settings,
//   Plus,
//   Trash2,
//   GripVertical,
//   Edit2,
//   ChevronDown,
//   ChevronRight,
//   User,
//   MessageSquare,
//   Calendar,
//   CheckCircle,
//   Lock,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import FormulaSelector from "../../components/FormulaSelector";
// import SignatureComponent from "../../components/SignatureComponent";
// import {
//   useGetAppraisalFormByIdQuery,
//   useUpdateAppraisalFormMutation,
// } from "./appraisalApi";
// import type { Section } from "./appraisalTypes";

// // ==================== PERMISSION CONSTANTS ====================
// // Based on your database permissions
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE", // id: 8 - Create appraisal forms and cycles
//   READ: "Appraisal:READ", // id: 9,10,11 - View appraisals
//   UPDATE: "Appraisal:UPDATE", // id: 12 - Update forms and evaluate team members
//   DELETE: "Appraisal:DELETE", // id: 13 - Delete appraisals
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

// // ==================== DATE PICKER COMPONENT ====================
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

// // ==================== MANUAL RATING SCALE BUILDER ====================
// const ManualRatingScaleBuilder: React.FC<{
//   ratingScale: Record<string, string>;
//   onChange: (scale: Record<string, string>) => void;
// }> = ({ ratingScale, onChange }) => {
//   const [editingKey, setEditingKey] = useState<string | null>(null);
//   const inputRef = React.useRef<HTMLInputElement>(null);

//   React.useEffect(() => {
//     if (editingKey !== null && inputRef.current) {
//       inputRef.current.focus();
//     }
//   }, [editingKey]);

//   const getSortedRatings = useCallback(() => {
//     return Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => b - a);
//   }, [ratingScale]);

//   const addLevel = () => {
//     const ratings = getSortedRatings();
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     const newScale = {
//       ...ratingScale,
//       [newRating.toString()]: `Level ${newRating}`,
//     };
//     onChange(newScale);
//     setEditingKey(newRating.toString());
//   };

//   const removeLevel = (rating: string) => {
//     const ratings = getSortedRatings();
//     if (ratings.length <= 2) {
//       alert("Rating scale must have at least 2 levels");
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     onChange(newScale);
//   };

//   const updateLabel = (rating: string, label: string) => {
//     const newScale = { ...ratingScale, [rating]: label };
//     onChange(newScale);
//   };

//   const ratings = getSortedRatings();

//   return (
//     <div className="space-y-4">
//       <div className="flex justify-between items-center mb-4">
//         <label className="text-sm font-medium text-gray-700">
//           Rating Scale Levels (Marks)
//         </label>
//         <button
//           type="button"
//           onClick={addLevel}
//           className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//         >
//           <Plus className="w-3.5 h-3.5" /> Add Level
//         </button>
//       </div>

//       <div className="space-y-3">
//         {ratings.map((rating) => (
//           <div key={rating} className="border rounded-lg p-3 bg-white group">
//             <div className="flex items-center gap-3">
//               <div className="w-24">
//                 <span className="font-medium text-gray-700">Mark {rating}</span>
//               </div>
//               <div className="flex-1">
//                 {editingKey === rating.toString() ? (
//                   <input
//                     ref={inputRef}
//                     type="text"
//                     defaultValue={ratingScale[rating.toString()]}
//                     onBlur={(e) => {
//                       updateLabel(rating.toString(), e.target.value);
//                       setEditingKey(null);
//                     }}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter") {
//                         updateLabel(
//                           rating.toString(),
//                           (e.target as HTMLInputElement).value,
//                         );
//                         setEditingKey(null);
//                       }
//                     }}
//                     className="w-full px-3 py-2 text-sm border border-[#044f76] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                   />
//                 ) : (
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm text-gray-700">
//                       {ratingScale[rating.toString()]}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() => setEditingKey(rating.toString())}
//                       className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                     >
//                       <Edit2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 )}
//               </div>
//               <button
//                 type="button"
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
//           <p className="text-xs mt-1">
//             Click "Add Level" to start building your rating scale
//           </p>
//         </div>
//       )}

//       <div className="mt-4 pt-4 border-t">
//         <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//           <Eye className="w-4 h-4" /> Preview (Marks & Labels)
//         </h4>
//         <div className="flex flex-wrap gap-2">
//           {ratings.map((rating) => (
//             <div
//               key={rating}
//               className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gray-100"
//             >
//               <div className="font-bold text-lg">{rating}</div>
//               <div className="text-xs font-medium">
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
//     if (editingSectionIndex !== null && sectionInputRef.current) {
//       sectionInputRef.current.focus();
//     }
//   }, [editingSectionIndex]);
//   React.useEffect(() => {
//     if (editingCriteriaKey !== null && criteriaInputRef.current) {
//       criteriaInputRef.current.focus();
//     }
//   }, [editingCriteriaKey]);

//   const toggleSection = (index: number) => {
//     const newExpanded = new Set(expandedSections);
//     if (newExpanded.has(index)) {
//       newExpanded.delete(index);
//     } else {
//       newExpanded.add(index);
//     }
//     setExpandedSections(newExpanded);
//   };

//   const addSection = () => {
//     const newSection: Section = {
//       sectionName: `New Section ${sections.length + 1}`,
//       criteria: [{ criteriaName: "New Criteria", sortOrder: 0 }],
//     };
//     onChange([...sections, newSection]);
//     setExpandedSections(new Set([...expandedSections, sections.length]));
//     setEditingSectionIndex(sections.length);
//   };

//   const removeSection = (index: number) => {
//     const newSections = [...sections];
//     newSections.splice(index, 1);
//     onChange(newSections);
//     const newExpanded = new Set(expandedSections);
//     newExpanded.delete(index);
//     setExpandedSections(newExpanded);
//     if (editingSectionIndex === index) {
//       setEditingSectionIndex(null);
//     }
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
//     const newCriteria = [...newSections[sectionIndex].criteria];
//     newCriteria.splice(criteriaIndex, 1);
//     newSections[sectionIndex] = {
//       ...newSections[sectionIndex],
//       criteria: newCriteria,
//     };
//     onChange(newSections);
//     if (editingCriteriaKey === `${sectionIndex}-${criteriaIndex}`) {
//       setEditingCriteriaKey(null);
//     }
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

//   const startEditingSection = (index: number) => setEditingSectionIndex(index);
//   const startEditingCriteria = (sectionIndex: number, criteriaIndex: number) =>
//     setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);

//   return (
//     <div className="space-y-4">
//       {sections.length === 0 && (
//         <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
//           <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//           <p className="font-medium">No sections added yet</p>
//           <p className="text-xs mt-1">
//             Click "Add Section" to start building your form
//           </p>
//         </div>
//       )}

//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden shadow-sm"
//         >
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center space-x-3 flex-1">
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
//               <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
//               {editingSectionIndex === sectionIdx ? (
//                 <input
//                   ref={sectionInputRef}
//                   type="text"
//                   defaultValue={section.sectionName}
//                   onBlur={(e) => updateSectionName(sectionIdx, e.target.value)}
//                   className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1"
//                 />
//               ) : (
//                 <div className="flex items-center gap-2 group flex-1">
//                   <span className="font-medium text-gray-800">
//                     {section.sectionName}
//                   </span>
//                   <button
//                     onClick={() => startEditingSection(sectionIdx)}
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
//               onClick={() => removeSection(sectionIdx)}
//               className="text-red-500 hover:text-red-700 p-1"
//             >
//               <Trash2 className="w-4 h-4" />
//             </button>
//           </div>

//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2 bg-white">
//               {section.criteria.map((criteria, criteriaIdx) => {
//                 const isEditing =
//                   editingCriteriaKey === `${sectionIdx}-${criteriaIdx}`;
//                 return (
//                   <div
//                     key={criteriaIdx}
//                     className="flex items-center space-x-3 group"
//                   >
//                     <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
//                     {isEditing ? (
//                       <input
//                         ref={criteriaInputRef}
//                         type="text"
//                         defaultValue={criteria.criteriaName}
//                         onBlur={(e) =>
//                           updateCriteriaName(
//                             sectionIdx,
//                             criteriaIdx,
//                             e.target.value,
//                           )
//                         }
//                         className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1"
//                       />
//                     ) : (
//                       <>
//                         <span className="flex-1 text-sm text-gray-700">
//                           {criteria.criteriaName}
//                         </span>
//                         <button
//                           onClick={() =>
//                             startEditingCriteria(sectionIdx, criteriaIdx)
//                           }
//                           className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
//                         >
//                           <Edit2 className="w-3.5 h-3.5" />
//                         </button>
//                       </>
//                     )}
//                     <button
//                       onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
//                       className="text-red-400 hover:text-red-600"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 );
//               })}
//               <button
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
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center justify-center gap-2"
//       >
//         <Plus className="w-4 h-4" /> Add Section
//       </button>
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

//         {/* Employee Information */}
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

//         {/* Rating Scale */}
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

//         {/* Evaluation Sections */}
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

//         {/* Comments */}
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

//         {/* Signatures */}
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

//         {/* Review Section */}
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

// // ==================== MAIN EDIT COMPONENT ====================
// const EditAppraisalForm: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const navigate = useNavigate();
//   const formId = Number(id);

//   const { user, isLoading: authLoading } = useSelector(
//     (state: RootState) => state.auth,
//   );

//   const [sections, setSections] = useState<Section[]>([]);
//   const [originalSections, setOriginalSections] = useState<Section[]>([]);
//   const [originalName, setOriginalName] = useState<string>("");
//   const [ratingScale, setRatingScale] =
//     useState<Record<string, string>>(DEFAULT_RATING_SCALE);
//   const [originalRatingScale, setOriginalRatingScale] = useState<Record<
//     string,
//     string
//   > | null>(null);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [originalFormulaId, setOriginalFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [previewMode, setPreviewMode] = useState(false);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [showScaleBuilder, setShowScaleBuilder] = useState(false);
//   const [pendingData, setPendingData] = useState<FormData | null>(null);

//   const {
//     data: form,
//     isLoading: isLoadingForm,
//     error: formError,
//   } = useGetAppraisalFormByIdQuery(formId, { skip: !formId });

//   const [updateForm] = useUpdateAppraisalFormMutation();

//   const {
//     register,
//     handleSubmit,
//     setValue,
//     watch,
//     formState: { errors },
//   } = useForm<FormData>({
//     resolver: zodResolver(formSchema),
//     defaultValues: { name: "" },
//   });

//   const watchName = watch("name");

//   // ==================== PERMISSION CHECK ====================
//   // ✅ FIXED: Users with Appraisal:CREATE OR Appraisal:UPDATE can edit
//   const canEditForm = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN") return true;
//     const permissions = user.permissions || [];
//     return (
//       permissions.includes(APPRAISAL_PERMISSIONS.CREATE) ||
//       permissions.includes(APPRAISAL_PERMISSIONS.UPDATE)
//     );
//   };

//   // Load form data
//   useEffect(() => {
//     if (form) {
//       setValue("name", form.name);
//       setSections(form.sections || []);
//       setOriginalSections(JSON.parse(JSON.stringify(form.sections || [])));
//       setOriginalName(form.name);

//       let loadedScale: Record<string, string> = DEFAULT_RATING_SCALE;
//       if (form.ratingScale) {
//         if (typeof form.ratingScale === "object") {
//           const keys = Object.keys(form.ratingScale);
//           if (keys.length > 0 && keys.every((k) => !isNaN(Number(k)))) {
//             loadedScale = form.ratingScale as Record<string, string>;
//           } else if (form.ratingScale.levels) {
//             const newScale: Record<string, string> = {};
//             (
//               form.ratingScale.levels as Array<{
//                 rating: number;
//                 label: string;
//               }>
//             ).forEach((level) => {
//               newScale[level.rating.toString()] = level.label;
//             });
//             loadedScale = newScale;
//           }
//         }
//       }
//       setRatingScale(loadedScale);
//       setOriginalRatingScale(loadedScale);
//       setSelectedFormulaId(form.formulaConfigId);
//       setOriginalFormulaId(form.formulaConfigId);
//     }
//   }, [form, setValue]);

//   // Check if sections have changed
//   const hasSectionsChanged = useCallback((): boolean => {
//     if (sections.length !== originalSections.length) return true;
//     for (let i = 0; i < sections.length; i++) {
//       const currentSection = sections[i];
//       const originalSection = originalSections[i];
//       if (!originalSection) return true;
//       if (currentSection.sectionName !== originalSection.sectionName)
//         return true;
//       if (currentSection.criteria.length !== originalSection.criteria.length)
//         return true;
//       for (let j = 0; j < currentSection.criteria.length; j++) {
//         if (
//           currentSection.criteria[j].criteriaName !==
//           originalSection.criteria[j].criteriaName
//         ) {
//           return true;
//         }
//       }
//     }
//     return false;
//   }, [sections, originalSections]);

//   // Check if rating scale has changed
//   const hasRatingScaleChanged = useCallback((): boolean => {
//     if (!originalRatingScale) return false;
//     const currentKeys = Object.keys(ratingScale).sort();
//     const originalKeys = Object.keys(originalRatingScale).sort();
//     if (currentKeys.length !== originalKeys.length) return true;
//     for (const key of currentKeys) {
//       if (ratingScale[key] !== originalRatingScale[key]) return true;
//     }
//     return false;
//   }, [ratingScale, originalRatingScale]);

//   // Check if any changes exist
//   const hasUnsavedChanges = (): boolean => {
//     const nameChanged = watchName !== originalName;
//     const sectionsChanged = hasSectionsChanged();
//     const formulaChanged = selectedFormulaId !== originalFormulaId;
//     const scaleChanged = hasRatingScaleChanged();
//     return nameChanged || sectionsChanged || formulaChanged || scaleChanged;
//   };

//   const onSubmit = (data: FormData) => {
//     if (sections.length === 0) {
//       setToast({ message: "Please add at least one section", type: "error" });
//       return;
//     }
//     for (const section of sections) {
//       if (section.criteria.length === 0) {
//         setToast({
//           message: `Section "${section.sectionName}" must have at least one criteria`,
//           type: "error",
//         });
//         return;
//       }
//     }
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     setPendingData(data);
//     setShowConfirmModal(true);
//   };

//   const handleConfirmUpdate = async () => {
//     if (!pendingData || !form) return;
//     setIsSubmitting(true);
//     setShowConfirmModal(false);
//     try {
//       await updateForm({
//         id: formId,
//         data: {
//           name: pendingData.name,
//           ratingScale: ratingScale,
//           sections: sections,
//           formulaConfigId: selectedFormulaId,
//         },
//       }).unwrap();
//       setToast({
//         message: `Form updated successfully! New version v${form.version + 1} created.`,
//         type: "success",
//       });
//       setTimeout(() => navigate("/appraisal/forms"), 2000);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to update form",
//         type: "error",
//       });
//     } finally {
//       setIsSubmitting(false);
//       setPendingData(null);
//     }
//   };

//   const totalCriteria = sections.reduce((acc, s) => acc + s.criteria.length, 0);

//   // ==================== CONDITIONAL RETURNS ====================

//   if (authLoading || isLoadingForm) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   // ACCESS DENIED UI - Check edit permission (CREATE or UPDATE)
//   if (!canEditForm()) {
//     return (
//       <div className="max-w-2xl mx-auto mt-10 px-4">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
//           <p className="text-red-600 mt-1">
//             You don't have permission to edit appraisal forms.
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

//   if (formError || !form) {
//     return (
//       <div className="max-w-2xl mx-auto mt-10">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
//           <h2 className="text-lg font-semibold text-red-700">Form Not Found</h2>
//           <p className="text-red-600 mt-1">
//             The appraisal form you're looking for doesn't exist or has been
//             deleted.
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

//   // ==================== MAIN RENDER ====================
//   return (
//     <div className="max-w-6xl mx-auto px-4 py-6">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}

//       {/* Header */}
//       <div className="flex items-center justify-between mb-6">
//         <button
//           onClick={() => navigate("/appraisal/forms")}
//           className="flex items-center gap-2 text-gray-500 hover:text-[#044f76]"
//         >
//           <ArrowLeft className="w-5 h-5" /> Back to Forms
//         </button>
//         <div className="flex gap-3">
//           <button
//             onClick={() => navigate(`/appraisal/forms/${formId}/versions`)}
//             className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
//           >
//             <History className="w-4 h-4" /> Versions
//           </button>
//           <button
//             onClick={() => setPreviewMode(!previewMode)}
//             className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
//           >
//             <Eye className="w-4 h-4" />{" "}
//             {previewMode ? "Edit Mode" : "Preview Mode"}
//           </button>
//         </div>
//       </div>

//       {/* Title */}
//       <div className="mb-6">
//         <div className="flex items-center gap-3 mb-2">
//           <FileText className="w-8 h-8 text-[#044f76]" />
//           <h1 className="text-2xl font-bold text-gray-800">
//             Edit Appraisal Form
//           </h1>
//           <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">
//             Current Version v{form.version}
//           </span>
//         </div>
//         <p className="text-gray-500 ml-11">
//           Editing this form will create a new version. Previous version will be
//           preserved.
//         </p>
//       </div>

//       {/* Version Warning */}
//       <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3">
//         <GitBranch className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
//         <div>
//           <p className="text-sm font-medium text-blue-800">Version Control</p>
//           <p className="text-sm text-blue-700">
//             Your changes will create <strong>Version {form.version + 1}</strong>
//             . Active appraisal cycles will continue using{" "}
//             <strong>Version {form.version}</strong>.
//           </p>
//         </div>
//       </div>

//       {previewMode ? (
//         <GoogleFormPreview
//           watchName={watchName || form.name}
//           sections={sections}
//           ratingScale={ratingScale}
//           onBack={() => setPreviewMode(false)}
//         />
//       ) : (
//         <div className="space-y-6">
//           {/* Basic Info */}
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="border-b bg-gray-50 px-6 py-4">
//               <h2 className="font-semibold text-gray-800 flex items-center gap-2">
//                 <Info className="w-4 h-4" /> Basic Information
//               </h2>
//             </div>
//             <div className="p-6 space-y-5">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Form Name <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   {...register("name")}
//                   className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-all"
//                 />
//                 {errors.name && (
//                   <p className="mt-1 text-sm text-red-500">
//                     {errors.name.message}
//                   </p>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale Card */}
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="border-b bg-gray-50 px-6 py-4 flex justify-between items-center">
//               <div className="flex items-center gap-2">
//                 <Star className="w-5 h-5 text-amber-500" />
//                 <h2 className="font-semibold text-gray-800">
//                   Rating Scale (Marks)
//                 </h2>
//                 <span className="text-xs text-gray-400">
//                   ({Object.keys(ratingScale).length} levels)
//                 </span>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setShowScaleBuilder(!showScaleBuilder)}
//                 className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//               >
//                 <Settings className="w-4 h-4" />
//                 {showScaleBuilder ? "Hide Builder" : "Edit Marks"}
//               </button>
//             </div>
//             <div className="p-6">
//               {showScaleBuilder ? (
//                 <ManualRatingScaleBuilder
//                   ratingScale={ratingScale}
//                   onChange={setRatingScale}
//                 />
//               ) : (
//                 <div>
//                   <div className="flex flex-wrap gap-2">
//                     {Object.keys(ratingScale)
//                       .map(Number)
//                       .sort((a, b) => b - a)
//                       .map((rating) => (
//                         <div
//                           key={rating}
//                           className="px-3 py-2 rounded-lg text-center min-w-[70px] bg-gray-100"
//                         >
//                           <div className="font-bold">{rating}</div>
//                           <div className="text-xs">
//                             {ratingScale[rating.toString()]}
//                           </div>
//                         </div>
//                       ))}
//                   </div>
//                   <button
//                     type="button"
//                     onClick={() => setShowScaleBuilder(true)}
//                     className="mt-3 text-sm text-[#044f76] hover:underline"
//                   >
//                     Edit Rating Marks →
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Formula Selector Card */}
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="border-b bg-gray-50 px-6 py-4">
//               <h2 className="font-semibold text-gray-800 flex items-center gap-2">
//                 <Calculator className="w-4 h-4" /> Calculation Formula
//               </h2>
//             </div>
//             <div className="p-6">
//               <FormulaSelector
//                 value={selectedFormulaId}
//                 onChange={(formulaId) => setSelectedFormulaId(formulaId)}
//               />
//               {form.formulaConfigName && originalFormulaId && (
//                 <div className="mt-3 p-2 bg-green-50 rounded-lg text-xs border border-green-200">
//                   <span className="font-medium text-green-700">
//                     Current Formula:
//                   </span>{" "}
//                   {form.formulaConfigName}
//                   <code className="block text-gray-600 mt-1 font-mono text-xs break-all">
//                     {form.formulaExpression}
//                   </code>
//                 </div>
//               )}
//               <p className="text-xs text-gray-400 mt-2">
//                 💡 Select a formula to automatically calculate scores.
//               </p>
//             </div>
//           </div>

//           {/* Sections Builder */}
//           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
//             <div className="border-b bg-gray-50 px-6 py-4 flex justify-between items-center">
//               <div>
//                 <h2 className="font-semibold text-gray-800 flex items-center gap-2">
//                   <Layers className="w-4 h-4" /> Form Sections & Criteria
//                 </h2>
//                 <p className="text-sm text-gray-500 mt-0.5">
//                   Add, edit, or delete sections and criteria
//                 </p>
//               </div>
//               <div className="flex items-center gap-2">
//                 <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
//                   {sections.length} Sections
//                 </span>
//                 <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
//                   {totalCriteria} Criteria
//                 </span>
//               </div>
//             </div>
//             <div className="p-6">
//               <DynamicFormBuilder sections={sections} onChange={setSections} />
//             </div>
//           </div>

//           {/* Actions */}
//           <div className="flex justify-end gap-3 pt-4 border-t">
//             <button
//               type="button"
//               onClick={() => navigate("/appraisal/forms")}
//               className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
//             >
//               <X className="w-4 h-4" /> Cancel
//             </button>
//             <button
//               type="button"
//               onClick={handleSubmit(onSubmit)}
//               disabled={isSubmitting || !hasUnsavedChanges()}
//               className={`px-5 py-2.5 rounded-lg transition-colors flex items-center gap-2 ${hasUnsavedChanges() ? "bg-[#044f76] text-white hover:bg-[#033a58]" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`}
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               <span>
//                 {isSubmitting
//                   ? "Creating New Version..."
//                   : hasUnsavedChanges()
//                     ? "Create New Version"
//                     : "No Changes"}
//               </span>
//             </button>
//           </div>

//           {hasUnsavedChanges() && !isSubmitting && (
//             <div className="text-center text-sm text-blue-600 flex items-center justify-center gap-1">
//               <Info className="w-3 h-3" /> You have unsaved changes. Creating a
//               new version will preserve the current version.
//             </div>
//           )}
//           {!hasUnsavedChanges() && !isSubmitting && (
//             <div className="text-center text-sm text-gray-500 flex items-center justify-center gap-1">
//               <Info className="w-3 h-3" /> No changes detected. Update button is
//               disabled.
//             </div>
//           )}
//         </div>
//       )}

//       {/* Confirmation Modal */}
//       {showConfirmModal && pendingData && form && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl max-w-md w-full mx-4 overflow-hidden">
//             <div className="bg-blue-50 px-6 py-4 border-b">
//               <div className="flex items-center gap-3">
//                 <GitBranch className="w-6 h-6 text-blue-600" />
//                 <h3 className="text-lg font-semibold text-gray-800">
//                   Create New Version
//                 </h3>
//               </div>
//             </div>
//             <div className="p-6">
//               <div className="mb-4">
//                 <p className="text-gray-700 mb-2">
//                   Are you sure you want to create a new version of this form?
//                 </p>
//                 <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
//                   <div className="flex justify-between">
//                     <span className="text-gray-500">Current Version:</span>
//                     <span className="font-medium text-gray-800">
//                       v{form.version}
//                     </span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-500">New Version:</span>
//                     <span className="font-medium text-blue-600">
//                       v{form.version + 1}
//                     </span>
//                   </div>
//                   <div className="border-t pt-2 mt-1">
//                     <p className="text-gray-500">
//                       Changes will be saved to new version
//                     </p>
//                   </div>
//                 </div>
//               </div>
//               <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
//                 <p className="text-sm text-yellow-700 flex items-start gap-2">
//                   <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
//                   <span>
//                     <strong>Note:</strong> Version {form.version} will be
//                     preserved. Active appraisal cycles will continue using
//                     Version {form.version}.
//                   </span>
//                 </p>
//               </div>
//               <div className="flex justify-end gap-3">
//                 <button
//                   onClick={() => {
//                     setShowConfirmModal(false);
//                     setPendingData(null);
//                   }}
//                   className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleConfirmUpdate}
//                   className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
//                 >
//                   <GitBranch className="w-4 h-4" /> Create New Version
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default EditAppraisalForm;


import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  Save,
  X,
  Loader2,
  AlertTriangle,
  ArrowLeft,
  FileText,
  Layers,
  Info,
  Eye,
  GitBranch,
  History,
  Calculator,
  Star,
  Settings,
  Plus,
  Trash2,
  GripVertical,
  Edit2,
  ChevronDown,
  ChevronRight,
  User,
  Calendar,
  CheckCircle,
  Lock,
  ArrowRight,
  LayoutDashboard,
  Sliders,
  Sparkles,
} from "lucide-react";
import Toast from "../../components/Toast";
import FormulaSelector from "../../components/FormulaSelector";
import {
  useGetAppraisalFormByIdQuery,
  useUpdateAppraisalFormMutation,
} from "./appraisalApi";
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

// ==================== STEPS ====================
const STEPS = [
  { id: 1, label: "Basic Info", icon: FileText },
  { id: 2, label: "Sections & Criteria", icon: LayoutDashboard },
  { id: 3, label: "Rating Scale", icon: Sliders },
  { id: 4, label: "Formula & Settings", icon: Calculator },
  { id: 5, label: "Preview", icon: Eye },
];

// ==================== MANUAL RATING SCALE BUILDER ====================
const ManualRatingScaleBuilder: React.FC<{
  ratingScale: Record<string, string>;
  onChange: (scale: Record<string, string>) => void;
}> = ({ ratingScale, onChange }) => {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (editingKey !== null && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingKey]);

  const getSortedRatings = useCallback(() => {
    return Object.keys(ratingScale)
      .map(Number)
      .sort((a, b) => b - a);
  }, [ratingScale]);

  const addLevel = () => {
    const ratings = getSortedRatings();
    const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
    const newRating = maxRating + 1;
    const newScale = {
      ...ratingScale,
      [newRating.toString()]: `Level ${newRating}`,
    };
    onChange(newScale);
    setEditingKey(newRating.toString());
  };

  const removeLevel = (rating: string) => {
    const ratings = getSortedRatings();
    if (ratings.length <= 2) {
      alert("Rating scale must have at least 2 levels");
      return;
    }
    const newScale = { ...ratingScale };
    delete newScale[rating];
    onChange(newScale);
  };

  const updateLabel = (rating: string, label: string) => {
    const newScale = { ...ratingScale, [rating]: label };
    onChange(newScale);
  };

  const ratings = getSortedRatings();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <label className="text-sm font-medium text-gray-700">
          Rating Scale Levels (Marks)
        </label>
        <button
          type="button"
          onClick={addLevel}
          className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Level
        </button>
      </div>

      <div className="space-y-3">
        {ratings.map((rating) => (
          <div key={rating} className="border rounded-lg p-3 bg-white group">
            <div className="flex items-center gap-3">
              <div className="w-24">
                <span className="font-medium text-gray-700">Mark {rating}</span>
              </div>
              <div className="flex-1">
                {editingKey === rating.toString() ? (
                  <input
                    ref={inputRef}
                    type="text"
                    defaultValue={ratingScale[rating.toString()]}
                    onBlur={(e) => {
                      updateLabel(rating.toString(), e.target.value);
                      setEditingKey(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        updateLabel(
                          rating.toString(),
                          (e.target as HTMLInputElement).value,
                        );
                        setEditingKey(null);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#044f76] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#044f76]"
                  />
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">
                      {ratingScale[rating.toString()]}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingKey(rating.toString())}
                      className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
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
          <p className="text-xs mt-1">
            Click "Add Level" to start building your rating scale
          </p>
        </div>
      )}

      <div className="mt-4 pt-4 border-t">
        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
          <Eye className="w-4 h-4" /> Preview (Marks & Labels)
        </h4>
        <div className="flex flex-wrap gap-2">
          {ratings.map((rating) => (
            <div
              key={rating}
              className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gray-100"
            >
              <div className="font-bold text-lg">{rating}</div>
              <div className="text-xs font-medium">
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
    if (editingSectionIndex !== null && sectionInputRef.current) {
      sectionInputRef.current.focus();
    }
  }, [editingSectionIndex]);

  React.useEffect(() => {
    if (editingCriteriaKey !== null && criteriaInputRef.current) {
      criteriaInputRef.current.focus();
    }
  }, [editingCriteriaKey]);

  const toggleSection = (index: number) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedSections(newExpanded);
  };

  const addSection = () => {
    const newSection: Section = {
      sectionName: `New Section ${sections.length + 1}`,
      criteria: [{ criteriaName: "New Criteria", sortOrder: 0 }],
    };
    onChange([...sections, newSection]);
    setExpandedSections(new Set([...expandedSections, sections.length]));
    setEditingSectionIndex(sections.length);
  };

  const removeSection = (index: number) => {
    const newSections = [...sections];
    newSections.splice(index, 1);
    onChange(newSections);
    const newExpanded = new Set(expandedSections);
    newExpanded.delete(index);
    setExpandedSections(newExpanded);
    if (editingSectionIndex === index) {
      setEditingSectionIndex(null);
    }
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
    const newCriteria = [...newSections[sectionIndex].criteria];
    newCriteria.splice(criteriaIndex, 1);
    newSections[sectionIndex] = {
      ...newSections[sectionIndex],
      criteria: newCriteria,
    };
    onChange(newSections);
    if (editingCriteriaKey === `${sectionIndex}-${criteriaIndex}`) {
      setEditingCriteriaKey(null);
    }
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

  const startEditingSection = (index: number) => setEditingSectionIndex(index);
  const startEditingCriteria = (sectionIndex: number, criteriaIndex: number) =>
    setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);

  const totalCriteria = sections.reduce((acc, s) => acc + s.criteria.length, 0);

  return (
    <div className="space-y-4">
      {sections.length === 0 && (
        <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
          <Layers className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">No sections added yet</p>
          <p className="text-xs mt-1">
            Click "Add Section" to start building your form
          </p>
        </div>
      )}

      {sections.map((section, sectionIdx) => (
        <div
          key={sectionIdx}
          className="border border-gray-200 rounded-lg overflow-hidden shadow-sm"
        >
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
            <div className="flex items-center space-x-3 flex-1">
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
              <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
              {editingSectionIndex === sectionIdx ? (
                <input
                  ref={sectionInputRef}
                  type="text"
                  defaultValue={section.sectionName}
                  onBlur={(e) => updateSectionName(sectionIdx, e.target.value)}
                  className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1"
                />
              ) : (
                <div className="flex items-center gap-2 group flex-1">
                  <span className="font-medium text-gray-800">
                    {section.sectionName}
                  </span>
                  <button
                    onClick={() => startEditingSection(sectionIdx)}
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
              onClick={() => removeSection(sectionIdx)}
              className="text-red-500 hover:text-red-700 p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {expandedSections.has(sectionIdx) && (
            <div className="p-4 space-y-2 bg-white">
              {section.criteria.map((criteria, criteriaIdx) => {
                const isEditing =
                  editingCriteriaKey === `${sectionIdx}-${criteriaIdx}`;
                return (
                  <div
                    key={criteriaIdx}
                    className="flex items-center space-x-3 group"
                  >
                    <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                    {isEditing ? (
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
                        className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1"
                      />
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-gray-700">
                          {criteria.criteriaName}
                        </span>
                        <button
                          onClick={() =>
                            startEditingCriteria(sectionIdx, criteriaIdx)
                          }
                          className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              <button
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
        onClick={addSection}
        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" /> Add Section
      </button>

      {sections.length > 0 && (
        <div className="flex justify-end">
          <span className="text-sm text-gray-500">
            Total: {sections.length} sections, {totalCriteria} criteria
          </span>
        </div>
      )}
    </div>
  );
};

// ==================== PREVIEW MODE ====================
const PreviewModeComponent: React.FC<{
  watchName: string;
  sections: Section[];
  ratingScale: Record<string, string>;
  formulaConfigName?: string;
  formulaExpression?: string;
  onBack: () => void;
}> = ({
  watchName,
  sections,
  ratingScale,
  formulaConfigName,
  formulaExpression,
  onBack,
}) => {
  const ratings = Object.keys(ratingScale)
    .map(Number)
    .sort((a, b) => b - a);
  const maxRating = ratings.length > 0 ? Math.max(...ratings) : 5;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="border-b bg-gray-50 px-6 py-4">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Form Preview: {watchName}
          </h2>
          <p className="text-sm text-gray-500">Preview of new version</p>
        </div>
        <div className="p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">
              Rating Scale ({maxRating}-Point)
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {ratings.map((rating) => (
                <div
                  key={rating}
                  className="px-2 py-1 rounded text-center min-w-[60px] bg-gray-100"
                >
                  <div className="font-bold">{rating}</div>
                  <div className="text-xs">{ratingScale[rating.toString()]}</div>
                </div>
              ))}
            </div>
          </div>

          {formulaConfigName && (
            <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-purple-600" />
                <p className="text-sm font-medium text-purple-800">
                  Calculation Formula
                </p>
              </div>
              <p className="text-sm font-medium text-gray-800">
                {formulaConfigName}
              </p>
              <code className="text-xs text-gray-600 block mt-1">
                {formulaExpression}
              </code>
            </div>
          )}

          {sections.map((section, idx) => (
            <div key={idx} className="mb-6 border rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b">
                <h3 className="font-medium text-gray-800">
                  {section.sectionName}
                </h3>
                <p className="text-xs text-gray-400">
                  {section.criteria.length} criteria
                </p>
              </div>
              <div className="p-4">
                <ul className="space-y-2">
                  {section.criteria.map((criteria, cIdx) => (
                    <li
                      key={cIdx}
                      className="flex items-start gap-2 text-sm text-gray-600"
                    >
                      <span className="text-[#044f76] font-medium">
                        {cIdx + 1}.
                      </span>
                      <span>{criteria.criteriaName}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
          {sections.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <Layers className="w-12 h-12 mx-auto mb-2" />
              <p>No sections added yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN EDIT COMPONENT ====================
const EditAppraisalForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const formId = Number(id);

  const { user } = useSelector((state: RootState) => state.auth);

  const [currentStep, setCurrentStep] = useState(1);
  const [sections, setSections] = useState<Section[]>([]);
  const [originalSections, setOriginalSections] = useState<Section[]>([]);
  const [originalName, setOriginalName] = useState<string>("");
  const [ratingScale, setRatingScale] =
    useState<Record<string, string>>(DEFAULT_RATING_SCALE);
  const [originalRatingScale, setOriginalRatingScale] = useState<Record<
    string,
    string
  > | null>(null);
  const [selectedFormulaId, setSelectedFormulaId] = useState<
    number | undefined
  >(undefined);
  const [originalFormulaId, setOriginalFormulaId] = useState<
    number | undefined
  >(undefined);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showScaleBuilder, setShowScaleBuilder] = useState(false);
  const [pendingData, setPendingData] = useState<FormData | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const {
    data: form,
    isLoading: isLoadingForm,
    error: formError,
  } = useGetAppraisalFormByIdQuery(formId, { skip: !formId });

  const [updateForm] = useUpdateAppraisalFormMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors: formErrors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const watchName = watch("name");

  // ==================== PERMISSION CHECK ====================
  const canEditForm = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN") return true;
    const permissions = user.permissions || [];
    return (
      permissions.includes(APPRAISAL_PERMISSIONS.CREATE) ||
      permissions.includes(APPRAISAL_PERMISSIONS.UPDATE)
    );
  };

  // Load form data
  useEffect(() => {
    if (form) {
      setValue("name", form.name);
      setSections(form.sections || []);
      setOriginalSections(JSON.parse(JSON.stringify(form.sections || [])));
      setOriginalName(form.name);

      let loadedScale: Record<string, string> = DEFAULT_RATING_SCALE;
      if (form.ratingScale) {
        if (typeof form.ratingScale === "object") {
          const keys = Object.keys(form.ratingScale);
          if (keys.length > 0 && keys.every((k) => !isNaN(Number(k)))) {
            loadedScale = form.ratingScale as Record<string, string>;
          } else if (form.ratingScale.levels) {
            const newScale: Record<string, string> = {};
            (
              form.ratingScale.levels as Array<{
                rating: number;
                label: string;
              }>
            ).forEach((level) => {
              newScale[level.rating.toString()] = level.label;
            });
            loadedScale = newScale;
          }
        }
      }
      setRatingScale(loadedScale);
      setOriginalRatingScale(loadedScale);
      setSelectedFormulaId(form.formulaConfigId);
      setOriginalFormulaId(form.formulaConfigId);
    }
  }, [form, setValue]);

  // ==================== VALIDATION ====================
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};
    if (step === 1 && !watchName?.trim()) newErrors.name = "Form name is required";
    if (step === 2 && sections.length === 0) newErrors.sections = "At least one section is required";
    if (step === 3 && Object.keys(ratingScale).length < 2) newErrors.ratingScale = "At least 2 rating levels are required";
    if (step === 4 && !selectedFormulaId) newErrors.formula = "Please select a scoring formula";
    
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

  // ==================== CHANGE DETECTION ====================
  const hasSectionsChanged = useCallback((): boolean => {
    if (sections.length !== originalSections.length) return true;
    for (let i = 0; i < sections.length; i++) {
      const currentSection = sections[i];
      const originalSection = originalSections[i];
      if (!originalSection) return true;
      if (currentSection.sectionName !== originalSection.sectionName)
        return true;
      if (currentSection.criteria.length !== originalSection.criteria.length)
        return true;
      for (let j = 0; j < currentSection.criteria.length; j++) {
        if (
          currentSection.criteria[j].criteriaName !==
          originalSection.criteria[j].criteriaName
        ) {
          return true;
        }
      }
    }
    return false;
  }, [sections, originalSections]);

  const hasRatingScaleChanged = useCallback((): boolean => {
    if (!originalRatingScale) return false;
    const currentKeys = Object.keys(ratingScale).sort();
    const originalKeys = Object.keys(originalRatingScale).sort();
    if (currentKeys.length !== originalKeys.length) return true;
    for (const key of currentKeys) {
      if (ratingScale[key] !== originalRatingScale[key]) return true;
    }
    return false;
  }, [ratingScale, originalRatingScale]);

  const hasUnsavedChanges = (): boolean => {
    const nameChanged = watchName !== originalName;
    const sectionsChanged = hasSectionsChanged();
    const formulaChanged = selectedFormulaId !== originalFormulaId;
    const scaleChanged = hasRatingScaleChanged();
    return nameChanged || sectionsChanged || formulaChanged || scaleChanged;
  };

  // ==================== SUBMIT ====================
  const onSubmit = (data: FormData) => {
    if (sections.length === 0) {
      setToast({ message: "Please add at least one section", type: "error" });
      return;
    }
    for (const section of sections) {
      if (section.criteria.length === 0) {
        setToast({
          message: `Section "${section.sectionName}" must have at least one criteria`,
          type: "error",
        });
        return;
      }
    }
    if (Object.keys(ratingScale).length < 2) {
      setToast({
        message: "Rating scale must have at least 2 levels",
        type: "error",
      });
      return;
    }
    setPendingData(data);
    setShowConfirmModal(true);
  };

  const handleConfirmUpdate = async () => {
    if (!pendingData || !form) return;
    setIsSubmitting(true);
    setShowConfirmModal(false);
    try {
      await updateForm({
        id: formId,
        data: {
          name: pendingData.name,
          ratingScale: ratingScale,
          sections: sections,
          formulaConfigId: selectedFormulaId,
        },
      }).unwrap();
      setToast({
        message: `Form updated successfully! New version v${form.version + 1} created.`,
        type: "success",
      });
      setTimeout(() => navigate("/appraisal/forms"), 2000);
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to update form",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
      setPendingData(null);
    }
  };

  const totalCriteria = sections.reduce((acc, s) => acc + s.criteria.length, 0);
  const previewSections = sections.filter(s => s.sectionName.trim());
  const previewRatingScale = Object.entries(ratingScale)
    .filter(([_, label]) => label.trim())
    .map(([value, label]) => ({ value: Number(value), label }));

  // ==================== CONDITIONAL RETURNS ====================
  if (isLoadingForm) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  if (!canEditForm()) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to edit appraisal forms.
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

  if (formError || !form) {
    return (
      <div className="max-w-2xl mx-auto mt-10">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Form Not Found</h2>
          <p className="text-red-600 mt-1">
            The appraisal form you're looking for doesn't exist or has been
            deleted.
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

  // ==================== MAIN RENDER ====================
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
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
              Edit Appraisal Form
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              Modify form structure - Version {form.version}
            </p>
          </div>
          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-medium ml-auto">
            Current Version v{form.version}
          </span>
        </div>

        {/* Version Warning */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
          <GitBranch className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-blue-700">
            Your changes will create <strong>Version {form.version + 1}</strong>.
            Active appraisal cycles will continue using Version {form.version}.
          </p>
        </div>

        {/* Step Progress */}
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
                <span className="text-sm font-medium hidden sm:inline">{step.label}</span>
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

      {/* Step Content */}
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
                  Set the name of the form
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
                onChange={() => {
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all ${
                  errors.name || formErrors.name
                    ? "border-red-500 bg-red-50"
                    : "border-gray-300"
                }`}
                placeholder="e.g., Annual Performance Appraisal 2026"
              />
              {(errors.name || formErrors.name) && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />{" "}
                  {errors.name || formErrors.name?.message}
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
                    Sections & Criteria
                  </h2>
                  <p className="text-sm text-gray-500">
                    Define sections and evaluation criteria
                  </p>
                </div>
              </div>
            </div>
            <DynamicFormBuilder sections={sections} onChange={setSections} />
            {errors.sections && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> {errors.sections}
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
                    Rating Scale
                  </h2>
                  <p className="text-sm text-gray-500">
                    Define the rating levels
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowScaleBuilder(!showScaleBuilder)}
                className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
              >
                <Settings className="w-4 h-4" />
                {showScaleBuilder ? "Hide Builder" : "Edit Marks"}
              </button>
            </div>

            {showScaleBuilder ? (
              <ManualRatingScaleBuilder
                ratingScale={ratingScale}
                onChange={setRatingScale}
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
                        className="px-3 py-2 rounded-lg text-center min-w-[70px] bg-gray-100"
                      >
                        <div className="font-bold">{rating}</div>
                        <div className="text-xs">
                          {ratingScale[rating.toString()]}
                        </div>
                      </div>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowScaleBuilder(true)}
                  className="mt-3 text-sm text-[#044f76] hover:underline"
                >
                  Edit Rating Marks →
                </button>
              </div>
            )}
            {errors.ratingScale && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> {errors.ratingScale}
              </p>
            )}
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
                  Configure scoring formula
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
              {selectedFormulaId && form.formulaConfigName && (
                <div className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-sm font-medium text-purple-800 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Current Formula: {form.formulaConfigName}
                  </p>
                  <code className="text-xs text-purple-600 block mt-1 font-mono">
                    {form.formulaExpression}
                  </code>
                </div>
              )}
              {errors.formula && (
                <p className="mt-1.5 text-sm text-red-500 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" /> {errors.formula}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-2">
                💡 Select a formula to automatically calculate scores. If no
                formula is selected, the system will use the default calculation.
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
                  <span className="text-[#044f76] font-medium">
                    {form.formulaConfigName || "Default"}
                  </span>
                </p>
              </div>
              <div className="border rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">
                  Statistics
                </h4>
                <p className="text-sm">
                  Sections: {previewSections.length} sections
                </p>
                <p className="text-sm mt-1">
                  Criteria: {totalCriteria} items
                </p>
                <p className="text-sm mt-1">
                  Rating Levels: {previewRatingScale.length}
                </p>
              </div>
            </div>

            {selectedFormulaId && form.formulaConfigName && (
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                <h4 className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2">
                  <Calculator className="w-4 h-4" />
                  Selected Formula: {form.formulaConfigName}
                </h4>
                <p className="text-sm text-purple-700 font-mono bg-white rounded-lg p-3">
                  {form.formulaExpression}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Sections & Criteria
              </h4>
              <div className="space-y-4">
                {sections.map((section, idx) => (
                  <div key={idx} className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 border-b">
                      <span className="font-medium text-gray-800">
                        {section.sectionName}
                      </span>
                      <span className="ml-2 text-xs text-gray-400">
                        ({section.criteria.length} criteria)
                      </span>
                    </div>
                    <div className="p-3">
                      <ul className="space-y-1">
                        {section.criteria.map((c, cIdx) => (
                          <li key={cIdx} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className="text-[#044f76]">{cIdx + 1}.</span>
                            <span>{c.criteriaName}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
                {sections.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No sections added yet
                  </p>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Rating Scale
              </h4>
              <div className="flex gap-2 flex-wrap">
                {previewRatingScale.map((r, i) => (
                  <div
                    key={r.value}
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      i === 0
                        ? "bg-red-100 text-red-700"
                        : i === previewRatingScale.length - 1
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {r.value} = {r.label}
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
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting || !hasUnsavedChanges()}
                className={`px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-sm ${
                  hasUnsavedChanges()
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {isSubmitting ? "Saving..." : "Create New Version"}
              </button>
            )}
          </div>
        </div>

        {hasUnsavedChanges() && currentStep === 5 && (
          <div className="text-center text-sm text-blue-600 flex items-center justify-center gap-1 mt-4">
            <Info className="w-3 h-3" />
            You have unsaved changes. Creating a new version will preserve the
            current version.
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && pendingData && form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full mx-4 overflow-hidden">
            <div className="bg-blue-50 px-6 py-4 border-b">
              <div className="flex items-center gap-3">
                <GitBranch className="w-6 h-6 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">
                  Create New Version
                </h3>
              </div>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  Are you sure you want to create a new version of this form?
                </p>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Current Version:</span>
                    <span className="font-medium text-gray-800">
                      v{form.version}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">New Version:</span>
                    <span className="font-medium text-blue-600">
                      v{form.version + 1}
                    </span>
                  </div>
                  <div className="border-t pt-2 mt-1">
                    <p className="text-gray-500">
                      Changes will be saved to new version
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-700 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Note:</strong> Version {form.version} will be
                    preserved. Active appraisal cycles will continue using
                    Version {form.version}.
                  </span>
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    setPendingData(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmUpdate}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <GitBranch className="w-4 h-4" />
                  Create New Version
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditAppraisalForm;