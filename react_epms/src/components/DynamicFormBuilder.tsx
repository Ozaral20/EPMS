// // src/components/DynamicFormBuilder.tsx

// import React, { useState } from "react";
// import {
//   Plus,
//   Trash2,
//   GripVertical,
//   ChevronDown,
//   ChevronRight,
// } from "lucide-react";
// import type { Section, Criteria } from "../features/appraisal/appraisalTypes";

// interface DynamicFormBuilderProps {
//   sections: Section[];
//   onChange: (sections: Section[]) => void;
// }

// const DynamicFormBuilder: React.FC<DynamicFormBuilderProps> = ({
//   sections,
//   onChange,
// }) => {
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(sections.map((_, idx) => idx)),
//   );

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
//   };

//   const removeSection = (index: number) => {
//     const newSections = sections.filter((_, i) => i !== index);
//     onChange(newSections);
//     const newExpanded = new Set(expandedSections);
//     newExpanded.delete(index);
//     setExpandedSections(newExpanded);
//   };

//   const updateSectionName = (index: number, name: string) => {
//     const newSections = [...sections];
//     newSections[index].sectionName = name;
//     onChange(newSections);
//   };

//   const addCriteria = (sectionIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria: Criteria = {
//       criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
//       sortOrder: newSections[sectionIndex].criteria.length,
//     };
//     newSections[sectionIndex].criteria.push(newCriteria);
//     onChange(newSections);
//   };

//   const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria = newSections[
//       sectionIndex
//     ].criteria.filter((_, i) => i !== criteriaIndex);
//     onChange(newSections);
//   };

//   const updateCriteriaName = (
//     sectionIndex: number,
//     criteriaIndex: number,
//     name: string,
//   ) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria[criteriaIndex].criteriaName = name;
//     onChange(newSections);
//   };

//   return (
//     <div className="space-y-4">
//       {/* Section List */}
//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden"
//         >
//           {/* Section Header */}
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center space-x-3 flex-1">
//               <button
//                 type="button"
//                 onClick={() => toggleSection(sectionIdx)}
//                 className="text-gray-500"
//               >
//                 {expandedSections.has(sectionIdx) ? (
//                   <ChevronDown className="w-4 h-4" />
//                 ) : (
//                   <ChevronRight className="w-4 h-4" />
//                 )}
//               </button>
//               <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
//               <input
//                 type="text"
//                 value={section.sectionName}
//                 onChange={(e) => updateSectionName(sectionIdx, e.target.value)}
//                 className="font-medium text-gray-800 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#044f76] focus:outline-none px-1 py-0.5"
//                 placeholder="Section Name"
//               />
//               <span className="text-xs text-gray-400">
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

//           {/* Section Content (Criteria List) */}
//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2">
//               {section.criteria.map((criteria, criteriaIdx) => (
//                 <div key={criteriaIdx} className="flex items-center space-x-3">
//                   <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
//                   <input
//                     type="text"
//                     value={criteria.criteriaName}
//                     onChange={(e) =>
//                       updateCriteriaName(
//                         sectionIdx,
//                         criteriaIdx,
//                         e.target.value,
//                       )
//                     }
//                     className="flex-1 text-sm text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#044f76] focus:outline-none px-2 py-1"
//                     placeholder="Criteria name"
//                   />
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
//                 className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center space-x-1"
//               >
//                 <Plus className="w-3.5 h-3.5" />
//                 <span>Add Criteria</span>
//               </button>
//             </div>
//           )}
//         </div>
//       ))}

//       {/* Add Section Button */}
//       <button
//         type="button"
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] transition-colors flex items-center justify-center space-x-2"
//       >
//         <Plus className="w-4 h-4" />
//         <span>Add Section</span>
//       </button>

//       {/* Empty State */}
//       {sections.length === 0 && (
//         <div className="text-center py-8 text-gray-400">
//           No sections yet. Click "Add Section" to start building your form.
//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicFormBuilder;

// src/components/DynamicFormBuilder.tsx

// import React, { useState } from "react";
// import {
//   Plus,
//   Trash2,
//   GripVertical,
//   ChevronDown,
//   ChevronRight,
//   Edit2,
//   Check,
// } from "lucide-react";
// import type { Section, Criteria } from "../features/appraisal/appraisalTypes";

// interface DynamicFormBuilderProps {
//   sections: Section[];
//   onChange: (sections: Section[]) => void;
// }

// const DynamicFormBuilder: React.FC<DynamicFormBuilderProps> = ({
//   sections,
//   onChange,
// }) => {
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(sections.map((_, idx) => idx)),
//   );
//   const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
//     null,
//   );
//   const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
//     null,
//   );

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
//   };

//   const removeSection = (index: number) => {
//     const newSections = sections.filter((_, i) => i !== index);
//     onChange(newSections);
//     const newExpanded = new Set(expandedSections);
//     newExpanded.delete(index);
//     setExpandedSections(newExpanded);
//   };

//   const updateSectionName = (index: number, name: string) => {
//     const newSections = [...sections];
//     newSections[index].sectionName = name;
//     onChange(newSections);
//     setEditingSectionIndex(null);
//   };

//   // ✅ FIXED: Add Criteria to section
//   const addCriteria = (sectionIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria: Criteria = {
//       criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
//       sortOrder: newSections[sectionIndex].criteria.length,
//     };
//     newSections[sectionIndex].criteria.push(newCriteria);
//     onChange(newSections);
//   };

//   // ✅ FIXED: Remove Criteria from section
//   const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria = newSections[
//       sectionIndex
//     ].criteria.filter((_, i) => i !== criteriaIndex);
//     onChange(newSections);
//   };

//   // ✅ FIXED: Update Criteria name
//   const updateCriteriaName = (
//     sectionIndex: number,
//     criteriaIndex: number,
//     name: string,
//   ) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria[criteriaIndex].criteriaName = name;
//     onChange(newSections);
//     setEditingCriteriaKey(null);
//   };

//   const startEditingCriteria = (
//     sectionIndex: number,
//     criteriaIndex: number,
//   ) => {
//     setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);
//   };

//   const getCriteriaKey = (sectionIndex: number, criteriaIndex: number) => {
//     return `${sectionIndex}-${criteriaIndex}`;
//   };

//   return (
//     <div className="space-y-4">
//       {/* Section List */}
//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden"
//         >
//           {/* Section Header */}
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center space-x-3 flex-1">
//               <button
//                 type="button"
//                 onClick={() => toggleSection(sectionIdx)}
//                 className="text-gray-500"
//               >
//                 {expandedSections.has(sectionIdx) ? (
//                   <ChevronDown className="w-4 h-4" />
//                 ) : (
//                   <ChevronRight className="w-4 h-4" />
//                 )}
//               </button>
//               <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />

//               {editingSectionIndex === sectionIdx ? (
//                 <div className="flex items-center gap-2 flex-1">
//                   <input
//                     type="text"
//                     defaultValue={section.sectionName}
//                     autoFocus
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter") {
//                         updateSectionName(sectionIdx, e.currentTarget.value);
//                       }
//                       if (e.key === "Escape") {
//                         setEditingSectionIndex(null);
//                       }
//                     }}
//                     onBlur={(e) =>
//                       updateSectionName(sectionIdx, e.target.value)
//                     }
//                     className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                   />
//                 </div>
//               ) : (
//                 <div className="flex items-center gap-2">
//                   <span className="font-medium text-gray-800">
//                     {section.sectionName}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => setEditingSectionIndex(sectionIdx)}
//                     className="text-gray-400 hover:text-[#044f76]"
//                   >
//                     <Edit2 className="w-3 h-3" />
//                   </button>
//                 </div>
//               )}

//               <span className="text-xs text-gray-400">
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

//           {/* Section Content (Criteria List) */}
//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2">
//               {section.criteria.map((criteria, criteriaIdx) => {
//                 const criteriaKey = getCriteriaKey(sectionIdx, criteriaIdx);
//                 const isEditing = editingCriteriaKey === criteriaKey;

//                 return (
//                   <div
//                     key={criteriaIdx}
//                     className="flex items-center space-x-3 group"
//                   >
//                     <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />

//                     {isEditing ? (
//                       <div className="flex-1 flex items-center gap-2">
//                         <input
//                           type="text"
//                           defaultValue={criteria.criteriaName}
//                           autoFocus
//                           onKeyDown={(e) => {
//                             if (e.key === "Enter") {
//                               updateCriteriaName(
//                                 sectionIdx,
//                                 criteriaIdx,
//                                 e.currentTarget.value,
//                               );
//                             }
//                             if (e.key === "Escape") {
//                               setEditingCriteriaKey(null);
//                             }
//                           }}
//                           onBlur={(e) =>
//                             updateCriteriaName(
//                               sectionIdx,
//                               criteriaIdx,
//                               e.target.value,
//                             )
//                           }
//                           className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                         />
//                       </div>
//                     ) : (
//                       <>
//                         <span className="flex-1 text-sm text-gray-700">
//                           {criteria.criteriaName}
//                         </span>
//                         <button
//                           type="button"
//                           onClick={() =>
//                             startEditingCriteria(sectionIdx, criteriaIdx)
//                           }
//                           className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                           title="Edit Criteria"
//                         >
//                           <Edit2 className="w-3.5 h-3.5" />
//                         </button>
//                       </>
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
//                       className="text-red-400 hover:text-red-600"
//                       title="Delete Criteria"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 );
//               })}

//               {/* Add Criteria Button */}
//               <button
//                 type="button"
//                 onClick={() => addCriteria(sectionIdx)}
//                 className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center space-x-1"
//               >
//                 <Plus className="w-3.5 h-3.5" />
//                 <span>Add Criteria</span>
//               </button>
//             </div>
//           )}
//         </div>
//       ))}

//       {/* Add Section Button */}
//       <button
//         type="button"
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] transition-colors flex items-center justify-center space-x-2"
//       >
//         <Plus className="w-4 h-4" />
//         <span>Add Section</span>
//       </button>

//       {/* Empty State */}
//       {sections.length === 0 && (
//         <div className="text-center py-8 text-gray-400">
//           No sections yet. Click "Add Section" to start building your form.
//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicFormBuilder;

// src/components/DynamicFormBuilder.tsx

// import React, { useState, useRef, useEffect } from "react";
// import {
//   Plus,
//   Trash2,
//   GripVertical,
//   ChevronDown,
//   ChevronRight,
//   Edit2,
// } from "lucide-react";
// import type { Section, Criteria } from "../features/appraisal/appraisalTypes";

// interface DynamicFormBuilderProps {
//   sections: Section[];
//   onChange: (sections: Section[]) => void;
//   onFormChange?: () => void; // ✅ Callback to notify parent about changes
// }

// const DynamicFormBuilder: React.FC<DynamicFormBuilderProps> = ({
//   sections,
//   onChange,
//   onFormChange,
// }) => {
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(sections.map((_, idx) => idx)),
//   );
//   const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
//     null,
//   );
//   const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
//     null,
//   );

//   const sectionInputRef = useRef<HTMLInputElement>(null);
//   const criteriaInputRef = useRef<HTMLInputElement>(null);

//   // Notify parent when sections change
//   const handleChange = (newSections: Section[]) => {
//     onChange(newSections);
//     if (onFormChange) onFormChange();
//   };

//   useEffect(() => {
//     if (editingSectionIndex !== null && sectionInputRef.current) {
//       sectionInputRef.current.focus();
//     }
//   }, [editingSectionIndex]);

//   useEffect(() => {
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
//     handleChange([...sections, newSection]);
//     setExpandedSections(new Set([...expandedSections, sections.length]));
//     // Auto-edit the new section name
//     setEditingSectionIndex(sections.length);
//   };

//   const removeSection = (index: number) => {
//     const newSections = sections.filter((_, i) => i !== index);
//     handleChange(newSections);
//     const newExpanded = new Set(expandedSections);
//     newExpanded.delete(index);
//     setExpandedSections(newExpanded);
//   };

//   const updateSectionName = (index: number, name: string) => {
//     const newSections = [...sections];
//     newSections[index].sectionName = name;
//     handleChange(newSections);
//     setEditingSectionIndex(null);
//   };

//   const addCriteria = (sectionIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria: Criteria = {
//       criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
//       sortOrder: newSections[sectionIndex].criteria.length,
//     };
//     newSections[sectionIndex].criteria.push(newCriteria);
//     handleChange(newSections);
//     // Auto-edit the new criteria
//     setEditingCriteriaKey(
//       `${sectionIndex}-${newSections[sectionIndex].criteria.length - 1}`,
//     );
//   };

//   const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria = newSections[
//       sectionIndex
//     ].criteria.filter((_, i) => i !== criteriaIndex);
//     handleChange(newSections);
//   };

//   const updateCriteriaName = (
//     sectionIndex: number,
//     criteriaIndex: number,
//     name: string,
//   ) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria[criteriaIndex].criteriaName = name;
//     handleChange(newSections);
//     setEditingCriteriaKey(null);
//   };

//   const startEditingSection = (index: number) => {
//     setEditingSectionIndex(index);
//   };

//   const startEditingCriteria = (
//     sectionIndex: number,
//     criteriaIndex: number,
//   ) => {
//     setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);
//   };

//   const getCriteriaKey = (sectionIndex: number, criteriaIndex: number) => {
//     return `${sectionIndex}-${criteriaIndex}`;
//   };

//   return (
//     <div className="space-y-4">
//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden"
//         >
//           {/* Section Header */}
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center space-x-3 flex-1">
//               <button
//                 type="button"
//                 onClick={() => toggleSection(sectionIdx)}
//                 className="text-gray-500"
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
//                   className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                 />
//               ) : (
//                 <div className="flex items-center gap-2">
//                   <span className="font-medium text-gray-800">
//                     {section.sectionName}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => startEditingSection(sectionIdx)}
//                     className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                   >
//                     <Edit2 className="w-3 h-3" />
//                   </button>
//                 </div>
//               )}

//               <span className="text-xs text-gray-400">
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

//           {/* Section Content (Criteria List) */}
//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2">
//               {section.criteria.map((criteria, criteriaIdx) => {
//                 const criteriaKey = getCriteriaKey(sectionIdx, criteriaIdx);
//                 const isEditing = editingCriteriaKey === criteriaKey;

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
//                         className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                       />
//                     ) : (
//                       <>
//                         <span className="flex-1 text-sm text-gray-700">
//                           {criteria.criteriaName}
//                         </span>
//                         <button
//                           type="button"
//                           onClick={() =>
//                             startEditingCriteria(sectionIdx, criteriaIdx)
//                           }
//                           className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                           title="Edit Criteria"
//                         >
//                           <Edit2 className="w-3.5 h-3.5" />
//                         </button>
//                       </>
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
//                       className="text-red-400 hover:text-red-600"
//                       title="Delete Criteria"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 );
//               })}

//               <button
//                 type="button"
//                 onClick={() => addCriteria(sectionIdx)}
//                 className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center space-x-1"
//               >
//                 <Plus className="w-3.5 h-3.5" />
//                 <span>Add Criteria</span>
//               </button>
//             </div>
//           )}
//         </div>
//       ))}

//       <button
//         type="button"
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] transition-colors flex items-center justify-center space-x-2"
//       >
//         <Plus className="w-4 h-4" />
//         <span>Add Section</span>
//       </button>

//       {sections.length === 0 && (
//         <div className="text-center py-8 text-gray-400">
//           No sections yet. Click "Add Section" to start building your form.
//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicFormBuilder;

// // src/components/DynamicFormBuilder.tsx

// import React, { useState, useRef, useEffect } from "react";
// import {
//   Plus,
//   Trash2,
//   GripVertical,
//   ChevronDown,
//   ChevronRight,
//   Edit2,
// } from "lucide-react";
// import type { Section, Criteria } from "../features/appraisal/appraisalTypes";

// interface DynamicFormBuilderProps {
//   sections: Section[];
//   onChange: (sections: Section[]) => void;
// }

// const DynamicFormBuilder: React.FC<DynamicFormBuilderProps> = ({
//   sections,
//   onChange,
// }) => {
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(sections.map((_, idx) => idx)),
//   );
//   const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
//     null,
//   );
//   const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
//     null,
//   );

//   const sectionInputRef = useRef<HTMLInputElement>(null);
//   const criteriaInputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     if (editingSectionIndex !== null && sectionInputRef.current) {
//       sectionInputRef.current.focus();
//     }
//   }, [editingSectionIndex]);

//   useEffect(() => {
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
//     const newSections = sections.filter((_, i) => i !== index);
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
//     newSections[index].sectionName = name;
//     onChange(newSections);
//     setEditingSectionIndex(null);
//   };

//   const addCriteria = (sectionIndex: number) => {
//     const newSections = [...sections];
//     const newCriteria: Criteria = {
//       criteriaName: `New Criteria ${newSections[sectionIndex].criteria.length + 1}`,
//       sortOrder: newSections[sectionIndex].criteria.length,
//     };
//     newSections[sectionIndex].criteria.push(newCriteria);
//     onChange(newSections);
//     setEditingCriteriaKey(
//       `${sectionIndex}-${newSections[sectionIndex].criteria.length - 1}`,
//     );
//   };

//   const removeCriteria = (sectionIndex: number, criteriaIndex: number) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria = newSections[
//       sectionIndex
//     ].criteria.filter((_, i) => i !== criteriaIndex);
//     onChange(newSections);
//     const key = `${sectionIndex}-${criteriaIndex}`;
//     if (editingCriteriaKey === key) {
//       setEditingCriteriaKey(null);
//     }
//   };

//   const updateCriteriaName = (
//     sectionIndex: number,
//     criteriaIndex: number,
//     name: string,
//   ) => {
//     const newSections = [...sections];
//     newSections[sectionIndex].criteria[criteriaIndex].criteriaName = name;
//     onChange(newSections);
//     setEditingCriteriaKey(null);
//   };

//   const startEditingSection = (index: number) => {
//     setEditingSectionIndex(index);
//   };

//   const startEditingCriteria = (
//     sectionIndex: number,
//     criteriaIndex: number,
//   ) => {
//     setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);
//   };

//   const getCriteriaKey = (sectionIndex: number, criteriaIndex: number) => {
//     return `${sectionIndex}-${criteriaIndex}`;
//   };

//   return (
//     <div className="space-y-4">
//       {sections.map((section, sectionIdx) => (
//         <div
//           key={sectionIdx}
//           className="border border-gray-200 rounded-lg overflow-hidden"
//         >
//           {/* Section Header */}
//           <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
//             <div className="flex items-center space-x-3 flex-1">
//               <button
//                 type="button"
//                 onClick={() => toggleSection(sectionIdx)}
//                 className="text-gray-500"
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
//                   className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                 />
//               ) : (
//                 <div className="flex items-center gap-2 group">
//                   <span className="font-medium text-gray-800">
//                     {section.sectionName}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => startEditingSection(sectionIdx)}
//                     className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                   >
//                     <Edit2 className="w-3 h-3" />
//                   </button>
//                 </div>
//               )}

//               <span className="text-xs text-gray-400">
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

//           {/* Section Content (Criteria List) */}
//           {expandedSections.has(sectionIdx) && (
//             <div className="p-4 space-y-2">
//               {section.criteria.map((criteria, criteriaIdx) => {
//                 const criteriaKey = getCriteriaKey(sectionIdx, criteriaIdx);
//                 const isEditing = editingCriteriaKey === criteriaKey;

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
//                         className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
//                       />
//                     ) : (
//                       <>
//                         <span className="flex-1 text-sm text-gray-700">
//                           {criteria.criteriaName}
//                         </span>
//                         <button
//                           type="button"
//                           onClick={() =>
//                             startEditingCriteria(sectionIdx, criteriaIdx)
//                           }
//                           className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
//                           title="Edit Criteria"
//                         >
//                           <Edit2 className="w-3.5 h-3.5" />
//                         </button>
//                       </>
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
//                       className="text-red-400 hover:text-red-600"
//                       title="Delete Criteria"
//                     >
//                       <Trash2 className="w-3.5 h-3.5" />
//                     </button>
//                   </div>
//                 );
//               })}

//               <button
//                 type="button"
//                 onClick={() => addCriteria(sectionIdx)}
//                 className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center space-x-1"
//               >
//                 <Plus className="w-3.5 h-3.5" />
//                 <span>Add Criteria</span>
//               </button>
//             </div>
//           )}
//         </div>
//       ))}

//       <button
//         type="button"
//         onClick={addSection}
//         className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] transition-colors flex items-center justify-center space-x-2"
//       >
//         <Plus className="w-4 h-4" />
//         <span>Add Section</span>
//       </button>

//       {sections.length === 0 && (
//         <div className="text-center py-8 text-gray-400">
//           No sections yet. Click "Add Section" to start building your form.
//         </div>
//       )}
//     </div>
//   );
// };

// export default DynamicFormBuilder;

// src/components/DynamicFormBuilder.tsx

import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronRight,
  Edit2,
} from "lucide-react";
import type { Section, Criteria } from "../features/appraisal/appraisalTypes";

interface DynamicFormBuilderProps {
  sections: Section[];
  onChange: (sections: Section[]) => void;
}

const DynamicFormBuilder: React.FC<DynamicFormBuilderProps> = ({
  sections,
  onChange,
}) => {
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set(sections.map((_, idx) => idx)),
  );
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
    null,
  );
  const [editingCriteriaKey, setEditingCriteriaKey] = useState<string | null>(
    null,
  );

  const sectionInputRef = useRef<HTMLInputElement>(null);
  const criteriaInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingSectionIndex !== null && sectionInputRef.current) {
      sectionInputRef.current.focus();
    }
  }, [editingSectionIndex]);

  useEffect(() => {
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
    const newCriteria: Criteria = {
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
    const key = `${sectionIndex}-${criteriaIndex}`;
    if (editingCriteriaKey === key) {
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

  const startEditingSection = (index: number) => {
    setEditingSectionIndex(index);
  };

  const startEditingCriteria = (
    sectionIndex: number,
    criteriaIndex: number,
  ) => {
    setEditingCriteriaKey(`${sectionIndex}-${criteriaIndex}`);
  };

  const getCriteriaKey = (sectionIndex: number, criteriaIndex: number) => {
    return `${sectionIndex}-${criteriaIndex}`;
  };

  return (
    <div className="space-y-4">
      {sections.map((section, sectionIdx) => (
        <div
          key={sectionIdx}
          className="border border-gray-200 rounded-lg overflow-hidden"
        >
          {/* Section Header */}
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b">
            <div className="flex items-center space-x-3 flex-1">
              <button
                type="button"
                onClick={() => toggleSection(sectionIdx)}
                className="text-gray-500"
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
                  className="flex-1 text-sm font-medium text-gray-800 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
                />
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-medium text-gray-800">
                    {section.sectionName}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEditingSection(sectionIdx)}
                    className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <span className="text-xs text-gray-400">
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

          {/* Section Content (Criteria List) */}
          {expandedSections.has(sectionIdx) && (
            <div className="p-4 space-y-2">
              {section.criteria.map((criteria, criteriaIdx) => {
                const criteriaKey = getCriteriaKey(sectionIdx, criteriaIdx);
                const isEditing = editingCriteriaKey === criteriaKey;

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
                        className="flex-1 text-sm text-gray-700 border border-[#044f76] rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#044f76]"
                      />
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-gray-700">
                          {criteria.criteriaName}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            startEditingCriteria(sectionIdx, criteriaIdx)
                          }
                          className="text-gray-400 hover:text-[#044f76] opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Edit Criteria"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => removeCriteria(sectionIdx, criteriaIdx)}
                      className="text-red-400 hover:text-red-600"
                      title="Delete Criteria"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => addCriteria(sectionIdx)}
                className="mt-2 text-sm text-[#044f76] hover:text-[#033a58] flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Criteria</span>
              </button>
            </div>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={addSection}
        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] transition-colors flex items-center justify-center space-x-2"
      >
        <Plus className="w-4 h-4" />
        <span>Add Section</span>
      </button>

      {sections.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          No sections yet. Click "Add Section" to start building your form.
        </div>
      )}
    </div>
  );
};

export default DynamicFormBuilder;
