// // src/features/appraisal/ImportAppraisalFormModal.tsx
// import React, { useState } from "react";
// import * as XLSX from "xlsx";
// import {
//   X,
//   Upload,
//   FileSpreadsheet,
//   Loader2,
//   Eye,
//   ChevronRight,
//   ChevronDown,
//   Plus,
//   Trash2,
//   Edit2,
//   HelpCircle,
//   Sparkles,
//   FileText,
//   LayoutTemplate,
//   AlertTriangle,
//   FileWarning,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import { useCreateAppraisalFormMutation } from "./appraisalApi";
// import { useGetAllAppraisalFormsIncludingInactiveQuery } from "./appraisalApi";
// import type { Section } from "./appraisalTypes";

// interface ImportAppraisalFormModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSuccess: () => void;
// }

// interface ParsedSection {
//   sectionName: string;
//   criteria: ParsedCriteria[];
// }

// interface ParsedCriteria {
//   criteriaName: string;
//   sortOrder: number;
//   weight?: number;
// }

// interface ParsedData {
//   sections: ParsedSection[];
//   ratingScale: Record<string, string>;
//   maxRating: number;
// }

// const FIRST_SECTION_NAME = "Job Knowledge/Techinical Skills";

// // Default rating scale with proper labels
// const DEFAULT_RATING_SCALE: Record<string, string> = {
//   "5": "Excellent",
//   "4": "Very Good",
//   "3": "Good",
//   "2": "Fair",
//   "1": "Poor",
// };

// const ImportAppraisalFormModal: React.FC<ImportAppraisalFormModalProps> = ({
//   isOpen,
//   onClose,
//   onSuccess,
// }) => {
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [parsedData, setParsedData] = useState<ParsedData | null>(null);
//   const [formName, setFormName] = useState("");
//   const [expandedSections, setExpandedSections] = useState<Set<number>>(
//     new Set(),
//   );
//   const [toast, setToast] = useState<any>(null);
//   const [createForm, { isLoading: isImporting }] =
//     useCreateAppraisalFormMutation();
//   const [showHelper, setShowHelper] = useState(false);

//   const [fileError, setFileError] = useState<string | null>(null);
//   const [isParsing, setIsParsing] = useState(false);

//   const { data: existingForms } =
//     useGetAllAppraisalFormsIncludingInactiveQuery();

//   const [editableSections, setEditableSections] = useState<ParsedSection[]>([]);
//   const [editableRatingScale, setEditableRatingScale] = useState<
//     Record<string, string>
//   >({ ...DEFAULT_RATING_SCALE });
//   const [editingRating, setEditingRating] = useState<string | null>(null);
//   const [editingRatingValue, setEditingRatingValue] = useState("");
//   const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
//     null,
//   );
//   const [editingCriteriaIndex, setEditingCriteriaIndex] = useState<{
//     sectionIdx: number;
//     criteriaIdx: number;
//   } | null>(null);
//   const [editingValue, setEditingValue] = useState("");
//   const [newCriteriaName, setNewCriteriaName] = useState("");
//   const [newSectionName, setNewSectionName] = useState("");
//   const [showAddSection, setShowAddSection] = useState(false);
//   const [showAddCriteria, setShowAddCriteria] = useState<number | null>(null);

//   // ==================== VALIDATION FUNCTIONS ====================

//   const isValidFileType = (file: File): boolean => {
//     const allowedExtensions = [".xlsx", ".xls"];
//     const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
//     const allowedMimeTypes = [
//       "application/vnd.ms-excel",
//       "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//       "application/vnd.ms-excel.sheet.macroenabled.12",
//     ];
//     return (
//       allowedExtensions.includes(fileExtension) ||
//       allowedMimeTypes.includes(file.type)
//     );
//   };

//   const isValidFileSize = (file: File): boolean => {
//     const maxSizeInMB = 3;
//     const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
//     return file.size <= maxSizeInBytes;
//   };

//   const isValidFileName = (fileName: string): boolean => {
//     const invalidChars = /[<>:"|?*\\/]/;
//     return !invalidChars.test(fileName);
//   };

//   // FIXED: No duplicate check - always return false
//   const isDuplicateFormName = (name: string): boolean => {
//     return false; // Don't check for duplicates, allow any name
//   };

//   const isValidFormName = (
//     name: string,
//   ): { valid: boolean; message?: string } => {
//     if (!name.trim()) {
//       return { valid: false, message: "Form name is required" };
//     }
//     if (name.length < 3) {
//       return {
//         valid: false,
//         message: "Form name must be at least 3 characters",
//       };
//     }
//     if (name.length > 100) {
//       return {
//         valid: false,
//         message: "Form name must be less than 100 characters",
//       };
//     }
//     // No duplicate check here anymore
//     return { valid: true };
//   };

//   // ==================== VALIDATE FIRST SECTION NAME ====================

//   const validateFirstSectionName = (rows: any[][]): boolean => {
//     const expectedName = FIRST_SECTION_NAME;

//     for (let i = 10; i < Math.min(rows.length, 60); i++) {
//       const row = rows[i];
//       const colC = row[2]?.toString()?.trim() || "";

//       if (colC.length === 0) continue;

//       const headerKeywords = [
//         "performance",
//         "appraisal",
//         "evaluation",
//         "form",
//         "employee",
//         "department",
//         "assessment",
//         "effective",
//         "date",
//         "position",
//         "name",
//         "id",
//         "current",
//         "ace data",
//         "ltd",
//         "total points",
//         "signature",
//       ];

//       const isHeader = headerKeywords.some(
//         (keyword) => colC.toLowerCase().includes(keyword) && colC.length < 50,
//       );

//       if (isHeader) continue;

//       if (colC.length > 5 && colC.length < 100 && isNaN(Number(colC))) {
//         const normalizedFound = colC.replace(/\s+/g, " ").trim();
//         const normalizedExpected = expectedName.replace(/\s+/g, " ").trim();

//         if (
//           normalizedFound.toLowerCase() === normalizedExpected.toLowerCase()
//         ) {
//           return true;
//         } else {
//           return false;
//         }
//       }
//     }
//     return false;
//   };

//   const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     setFileError(null);
//     setParsedData(null);
//     setEditableSections([]);
//     setEditableRatingScale({ ...DEFAULT_RATING_SCALE });

//     if (!file) {
//       setSelectedFile(null);
//       return;
//     }

//     if (!isValidFileType(file)) {
//       setFileError("Only Excel files (.xlsx, .xls) are accepted.");
//       setSelectedFile(null);
//       return;
//     }

//     if (!isValidFileSize(file)) {
//       setFileError("File size exceeds 3MB limit.");
//       setSelectedFile(null);
//       return;
//     }

//     if (!isValidFileName(file.name)) {
//       setFileError("File name contains invalid characters.");
//       setSelectedFile(null);
//       return;
//     }

//     setSelectedFile(file);
//     setFileError(null);
//   };

//   // ==================== RATING SCALE PARSING ====================

//   const getRatingLabel = (rating: number): string => {
//     const labels: Record<number, string> = {
//       5: "Excellent",
//       4: "Very Good",
//       3: "Good",
//       2: "Fair",
//       1: "Poor",
//     };
//     return labels[rating] || `Level ${rating}`;
//   };

//   const parseRatingScale = (rows: any[][]): Record<string, string> => {
//     // Start with default scale
//     const defaultScale = { ...DEFAULT_RATING_SCALE };

//     for (let i = 0; i < Math.min(rows.length, 40); i++) {
//       const row = rows[i];
//       const ratingValues: string[] = [];

//       // Check columns H-L (index 7-11) for rating numbers
//       for (let col = 7; col <= 11; col++) {
//         const cellValue = row[col]?.toString()?.trim();
//         if (cellValue && /^[1-5]$/.test(cellValue)) {
//           ratingValues.push(cellValue);
//         }
//       }

//       if (ratingValues.length >= 2) {
//         const newScale: Record<string, string> = {};
//         for (let j = 0; j < ratingValues.length; j++) {
//           const rating = ratingValues[j];
//           const labelCol = 12 + j;
//           const labelText = row[labelCol]?.toString()?.trim();

//           if (labelText && labelText.length > 0 && labelText !== rating) {
//             newScale[rating] = labelText;
//           } else {
//             newScale[rating] = getRatingLabel(parseInt(rating));
//           }
//         }
//         if (Object.keys(newScale).length > 0) {
//           return newScale;
//         }
//       }
//     }

//     return defaultScale;
//   };

//   // ==================== READ ALL SECTIONS AND CRITERIA ====================

//   const readAllSectionsAndCriteria = (rows: any[][]): ParsedSection[] => {
//     const sections: ParsedSection[] = [];
//     let currentSection: ParsedSection | null = null;
//     let criteriaCounter = 1;

//     let i = 10;

//     while (i < rows.length) {
//       const row = rows[i];
//       const colC = row[2]?.toString()?.trim() || "";
//       const colD = row[3]?.toString()?.trim() || "";
//       const colE = row[4]?.toString()?.trim() || "";
//       const lowerColE = colE.toLowerCase();

//       if (
//         lowerColE.includes("total points") ||
//         lowerColE.includes("signature") ||
//         lowerColE.includes("review by") ||
//         lowerColE.includes("prepared by") ||
//         lowerColE.includes("approved by")
//       ) {
//         break;
//       }

//       const headerKeywords = [
//         "performance",
//         "appraisal",
//         "evaluation",
//         "form",
//         "employee",
//         "department",
//         "ace data",
//         "ltd",
//       ];
//       const isHeaderRow = headerKeywords.some(
//         (keyword) => colC.toLowerCase().includes(keyword) && colC.length < 50,
//       );

//       if (isHeaderRow && colC.length > 0) {
//         i++;
//         continue;
//       }

//       const hasSectionName =
//         colC.length > 5 && colC.length < 100 && isNaN(Number(colC));
//       const hasCriteriaText = colE.length > 3;

//       if (hasSectionName && !hasCriteriaText) {
//         if (currentSection && currentSection.criteria.length > 0) {
//           sections.push(currentSection);
//         }
//         currentSection = {
//           sectionName: colC,
//           criteria: [],
//         };
//         criteriaCounter = 1;
//         i++;
//         continue;
//       }

//       if (hasSectionName && hasCriteriaText) {
//         if (currentSection && currentSection.criteria.length > 0) {
//           sections.push(currentSection);
//         }
//         const sortOrder = colD ? parseInt(colD) : criteriaCounter;
//         currentSection = {
//           sectionName: colC,
//           criteria: [
//             {
//               criteriaName: colE,
//               sortOrder: sortOrder,
//               weight: 1.0,
//             },
//           ],
//         };
//         criteriaCounter = sortOrder + 1;
//         i++;
//         continue;
//       }

//       if (!hasSectionName && hasCriteriaText && currentSection) {
//         const sortOrder = colD ? parseInt(colD) : criteriaCounter;
//         currentSection.criteria.push({
//           criteriaName: colE,
//           sortOrder: sortOrder,
//           weight: 1.0,
//         });
//         criteriaCounter = sortOrder + 1;
//         i++;
//         continue;
//       }

//       i++;
//     }

//     if (currentSection && currentSection.criteria.length > 0) {
//       sections.push(currentSection);
//     }

//     return sections.filter((s) => s.criteria.length > 0);
//   };

//   const handleParse = async () => {
//     if (!selectedFile) {
//       setToast({ message: "Please select an Excel file first", type: "error" });
//       return;
//     }

//     setIsParsing(true);

//     try {
//       const data = await selectedFile.arrayBuffer();
//       const workbook = XLSX.read(data);
//       const sheet = workbook.Sheets[workbook.SheetNames[0]];
//       const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

//       if (!rows || rows.length === 0) {
//         setToast({
//           message: "The Excel file appears to be empty.",
//           type: "error",
//         });
//         setIsParsing(false);
//         return;
//       }

//       const isValidFirstSection = validateFirstSectionName(rows);

//       if (!isValidFirstSection) {
//         setToast({
//           message:
//             "File format is not compatible. Please use the standard Appraisal Form template.",
//           type: "error",
//         });
//         setIsParsing(false);
//         return;
//       }

//       const sections = readAllSectionsAndCriteria(rows);
//       const ratingScale = parseRatingScale(rows);
//       const totalCriteria = sections.reduce(
//         (sum, s) => sum + s.criteria.length,
//         0,
//       );

//       if (sections.length > 0 && totalCriteria > 0) {
//         setParsedData({
//           sections: sections,
//           ratingScale: ratingScale,
//           maxRating: Math.max(...Object.keys(ratingScale).map(Number), 5),
//         });

//         setEditableSections(JSON.parse(JSON.stringify(sections)));
//         setEditableRatingScale({ ...ratingScale });

//         const baseName = selectedFile.name
//           .replace(/\.(xlsx|xls)$/i, "")
//           .replace(/[^a-zA-Z0-9\s]/g, "");
//         setFormName(baseName);

//         const indices = new Set<number>();
//         sections.forEach((_, idx) => indices.add(idx));
//         setExpandedSections(indices);

//         setToast({
//           message: `✓ Successfully loaded! Found ${sections.length} section(s) with ${totalCriteria} criteria.`,
//           type: "success",
//         });
//       } else {
//         setToast({
//           message: "No sections or criteria found in the file.",
//           type: "error",
//         });
//       }
//     } catch (error) {
//       console.error("Parse error:", error);
//       setToast({
//         message:
//           "File format is not compatible. Please use the standard Appraisal Form template.",
//         type: "error",
//       });
//     } finally {
//       setIsParsing(false);
//     }
//   };

//   // ==================== EDIT HANDLERS ====================

//   const handleUpdateSectionName = (sectionIdx: number, newName: string) => {
//     if (newName.trim()) {
//       const updated = [...editableSections];
//       updated[sectionIdx].sectionName = newName;
//       setEditableSections(updated);
//     }
//     setEditingSectionIndex(null);
//     setEditingValue("");
//   };

//   const handleUpdateCriteriaName = (
//     sectionIdx: number,
//     criteriaIdx: number,
//     newName: string,
//   ) => {
//     if (newName.trim()) {
//       const updated = [...editableSections];
//       updated[sectionIdx].criteria[criteriaIdx].criteriaName = newName;
//       setEditableSections(updated);
//     }
//     setEditingCriteriaIndex(null);
//     setEditingValue("");
//   };

//   const startEditSection = (sectionIdx: number, currentName: string) => {
//     setEditingValue(currentName);
//     setEditingSectionIndex(sectionIdx);
//   };

//   const startEditCriteria = (
//     sectionIdx: number,
//     criteriaIdx: number,
//     currentName: string,
//   ) => {
//     setEditingValue(currentName);
//     setEditingCriteriaIndex({ sectionIdx, criteriaIdx });
//   };

//   const handleSectionKeyDown = (e: React.KeyboardEvent, sectionIdx: number) => {
//     if (e.key === "Enter") {
//       e.preventDefault();
//       handleUpdateSectionName(sectionIdx, editingValue);
//     } else if (e.key === "Escape") {
//       setEditingSectionIndex(null);
//       setEditingValue("");
//     }
//   };

//   const handleCriteriaKeyDown = (
//     e: React.KeyboardEvent,
//     sectionIdx: number,
//     criteriaIdx: number,
//   ) => {
//     if (e.key === "Enter") {
//       e.preventDefault();
//       handleUpdateCriteriaName(sectionIdx, criteriaIdx, editingValue);
//     } else if (e.key === "Escape") {
//       setEditingCriteriaIndex(null);
//       setEditingValue("");
//     }
//   };

//   const handleUpdateRatingScaleLabel = (rating: string, newLabel: string) => {
//     setEditableRatingScale({
//       ...editableRatingScale,
//       [rating]: newLabel,
//     });
//     setEditingRating(null);
//   };

//   const handleAddRatingLevel = () => {
//     const ratings = Object.keys(editableRatingScale).map(Number);
//     const newRating = ratings.length > 0 ? Math.max(...ratings) + 1 : 1;
//     if (newRating <= 10) {
//       setEditableRatingScale({
//         ...editableRatingScale,
//         [newRating.toString()]: `Level ${newRating}`,
//       });
//     } else {
//       setToast({ message: "Maximum 10 rating levels allowed", type: "error" });
//     }
//   };

//   const handleRemoveRatingLevel = (rating: string) => {
//     if (Object.keys(editableRatingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...editableRatingScale };
//     delete newScale[rating];
//     setEditableRatingScale(newScale);
//   };

//   const handleAddSection = () => {
//     if (newSectionName.trim()) {
//       setEditableSections([
//         ...editableSections,
//         {
//           sectionName: newSectionName,
//           criteria: [],
//         },
//       ]);
//       setNewSectionName("");
//       setShowAddSection(false);
//     }
//   };

//   const handleAddCriteria = (sectionIdx: number) => {
//     if (newCriteriaName.trim()) {
//       const updated = [...editableSections];
//       updated[sectionIdx].criteria.push({
//         criteriaName: newCriteriaName,
//         sortOrder: updated[sectionIdx].criteria.length + 1,
//         weight: 1.0,
//       });
//       setEditableSections(updated);
//       setNewCriteriaName("");
//       setShowAddCriteria(null);
//     }
//   };

//   const handleRemoveCriteria = (sectionIdx: number, criteriaIdx: number) => {
//     const updated = [...editableSections];
//     updated[sectionIdx].criteria.splice(criteriaIdx, 1);
//     updated[sectionIdx].criteria.forEach((c, idx) => {
//       c.sortOrder = idx + 1;
//     });
//     setEditableSections(updated);
//   };

//   const handleRemoveSection = (sectionIdx: number) => {
//     const updated = [...editableSections];
//     updated.splice(sectionIdx, 1);
//     setEditableSections(updated);
//   };

//   const handleImport = async () => {
//     const nameValidation = isValidFormName(formName);
//     if (!nameValidation.valid) {
//       setToast({
//         message: nameValidation.message || "Invalid form name",
//         type: "error",
//       });
//       return;
//     }

//     if (editableSections.length === 0) {
//       setToast({ message: "No sections to import", type: "error" });
//       return;
//     }

//     const totalCriteria = editableSections.reduce(
//       (sum, s) => sum + s.criteria.length,
//       0,
//     );
//     if (totalCriteria === 0) {
//       setToast({ message: "No evaluation criteria found", type: "error" });
//       return;
//     }

//     if (Object.keys(editableRatingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }

//     try {
//       await createForm({
//         name: formName,
//         ratingScale: editableRatingScale,
//         sections: editableSections as Section[],
//       }).unwrap();

//       setToast({ message: "✓ Form imported successfully!", type: "success" });

//       setTimeout(() => {
//         onSuccess();
//         onClose();
//         resetModal();
//       }, 1500);
//     } catch (error: any) {
//       console.error("Import error:", error);
//       setToast({
//         message:
//           error.data?.message || "Failed to import form. Please try again.",
//         type: "error",
//       });
//     }
//   };

//   const resetModal = () => {
//     setSelectedFile(null);
//     setParsedData(null);
//     setEditableSections([]);
//     setEditableRatingScale({ ...DEFAULT_RATING_SCALE });
//     setFormName("");
//     setExpandedSections(new Set());
//     setEditingSectionIndex(null);
//     setEditingCriteriaIndex(null);
//     setShowAddSection(false);
//     setShowAddCriteria(null);
//     setShowHelper(false);
//     setFileError(null);
//     setEditingValue("");
//   };

//   const toggleSection = (index: number) => {
//     setExpandedSections((prev) => {
//       const newSet = new Set(prev);
//       if (newSet.has(index)) newSet.delete(index);
//       else newSet.add(index);
//       return newSet;
//     });
//   };

//   // ==================== RENDER PREVIEW ====================

//   const renderParsedPreview = () => {
//     if (!parsedData && editableSections.length === 0) return null;

//     const sortedRatings = Object.entries(editableRatingScale).sort(
//       (a, b) => Number(b[0]) - Number(a[0]),
//     );

//     return (
//       <div className="border border-gray-200 rounded-lg p-4 mt-4">
//         <div className="flex items-center gap-2 mb-4">
//           <Sparkles className="w-5 h-5 text-green-600" />
//           <h3 className="font-medium text-gray-800">Preview & Customize</h3>
//           <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
//             {editableSections.length} Sections,{" "}
//             {editableSections.reduce((sum, s) => sum + s.criteria.length, 0)}{" "}
//             Criteria
//           </span>
//         </div>

//         {/* Rating Scale Section */}
//         <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
//           <div className="flex justify-between items-center mb-3">
//             <div className="flex items-center gap-2">
//               <LayoutTemplate className="w-4 h-4 text-blue-600" />
//               <p className="text-sm font-medium text-gray-700">
//                 Rating Scale ({Object.keys(editableRatingScale).length} levels)
//               </p>
//             </div>
//             <button
//               onClick={handleAddRatingLevel}
//               className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
//             >
//               <Plus className="w-3 h-3" /> Add Level
//             </button>
//           </div>

//           <div className="flex flex-wrap gap-8 justify-start">
//             {sortedRatings.map(([rating, label]) => (
//               <div
//                 key={rating}
//                 className="relative group text-center min-w-[80px]"
//               >
//                 {editingRating === rating ? (
//                   <div className="flex flex-col items-center gap-1">
//                     <input
//                       type="text"
//                       value={editingRatingValue}
//                       onChange={(e) => setEditingRatingValue(e.target.value)}
//                       onBlur={() =>
//                         handleUpdateRatingScaleLabel(rating, editingRatingValue)
//                       }
//                       onKeyDown={(e) => {
//                         if (e.key === "Enter")
//                           handleUpdateRatingScaleLabel(
//                             rating,
//                             editingRatingValue,
//                           );
//                       }}
//                       className="w-20 text-center text-xl font-bold border rounded px-1 py-0.5 focus:ring-2 focus:ring-blue-500"
//                       autoFocus
//                     />
//                     <button
//                       onClick={() => setEditingRating(null)}
//                       className="text-green-600 text-xs"
//                     >
//                       ✓ Save
//                     </button>
//                   </div>
//                 ) : (
//                   <>
//                     <div className="text-3xl font-bold text-blue-700">
//                       {rating}
//                     </div>
//                     <div className="text-sm text-gray-600 mt-1 font-medium">
//                       {label}
//                     </div>
//                   </>
//                 )}
//                 <div className="absolute -top-2 -right-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
//                   <button
//                     onClick={() => {
//                       setEditingRating(rating);
//                       setEditingRatingValue(label);
//                     }}
//                     className="p-0.5 bg-white rounded shadow-sm hover:bg-gray-100"
//                     title="Edit"
//                   >
//                     <Edit2 className="w-3 h-3 text-gray-500" />
//                   </button>
//                   {Object.keys(editableRatingScale).length > 2 && (
//                     <button
//                       onClick={() => handleRemoveRatingLevel(rating)}
//                       className="p-0.5 bg-white rounded shadow-sm hover:bg-gray-100"
//                       title="Remove"
//                     >
//                       <Trash2 className="w-3 h-3 text-red-500" />
//                     </button>
//                   )}
//                 </div>
//               </div>
//             ))}
//           </div>

//           <p className="text-xs text-gray-500 mt-3 pt-1 border-t border-blue-200">
//             Rating scale applies to all criteria. Minimum 2 levels required.
//           </p>
//         </div>

//         {/* Add Section Button */}
//         <div className="mb-3">
//           {showAddSection ? (
//             <div className="flex gap-2 items-center">
//               <input
//                 type="text"
//                 value={newSectionName}
//                 onChange={(e) => setNewSectionName(e.target.value)}
//                 placeholder="New section name"
//                 className="flex-1 px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                 autoFocus
//               />
//               <button
//                 onClick={handleAddSection}
//                 className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
//               >
//                 Add
//               </button>
//               <button
//                 onClick={() => setShowAddSection(false)}
//                 className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//             </div>
//           ) : (
//             <button
//               onClick={() => setShowAddSection(true)}
//               className="w-full py-2 text-sm border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] flex items-center justify-center gap-2 transition-colors"
//             >
//               <Plus className="w-4 h-4" /> Add New Section
//             </button>
//           )}
//         </div>

//         {/* Sections and Criteria */}
//         <div className="space-y-3 max-h-80 overflow-y-auto">
//           {editableSections.map((section, sectionIdx) => (
//             <div
//               key={sectionIdx}
//               className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-sm transition-shadow"
//             >
//               <div className="bg-gray-50">
//                 <div className="flex items-center justify-between px-4 py-2">
//                   <button
//                     type="button"
//                     onClick={() => toggleSection(sectionIdx)}
//                     className="flex items-center gap-2 flex-1 text-left"
//                   >
//                     {expandedSections.has(sectionIdx) ? (
//                       <ChevronDown className="w-4 h-4 shrink-0 text-gray-500" />
//                     ) : (
//                       <ChevronRight className="w-4 h-4 shrink-0 text-gray-500" />
//                     )}
//                     {editingSectionIndex === sectionIdx ? (
//                       <input
//                         type="text"
//                         value={editingValue}
//                         onChange={(e) => setEditingValue(e.target.value)}
//                         onKeyDown={(e) => handleSectionKeyDown(e, sectionIdx)}
//                         className="font-medium border rounded px-2 py-0.5 focus:ring-2 focus:ring-[#044f76] focus:outline-none"
//                         autoFocus
//                       />
//                     ) : (
//                       <span className="font-medium text-gray-800">
//                         {section.sectionName}
//                       </span>
//                     )}
//                     <span className="text-xs text-gray-400">
//                       ({section.criteria.length} items)
//                     </span>
//                   </button>
//                   <div className="flex gap-1 shrink-0">
//                     {editingSectionIndex !== sectionIdx && (
//                       <button
//                         onClick={() =>
//                           startEditSection(sectionIdx, section.sectionName)
//                         }
//                         className="p-1 text-gray-400 hover:text-blue-600 rounded"
//                         title="Edit section"
//                       >
//                         <Edit2 className="w-3 h-3" />
//                       </button>
//                     )}
//                     <button
//                       onClick={() => handleRemoveSection(sectionIdx)}
//                       className="p-1 text-gray-400 hover:text-red-600 rounded"
//                       title="Remove section"
//                     >
//                       <Trash2 className="w-3 h-3" />
//                     </button>
//                   </div>
//                 </div>
//               </div>

//               {expandedSections.has(sectionIdx) && (
//                 <div className="p-3 space-y-2 border-t">
//                   {section.criteria.length === 0 ? (
//                     <p className="text-sm text-gray-400 text-center py-4">
//                       No criteria yet. Click "Add Criteria" to get started.
//                     </p>
//                   ) : (
//                     section.criteria.map((criteria, criteriaIdx) => (
//                       <div
//                         key={criteriaIdx}
//                         className="flex items-start gap-2 group p-1 rounded hover:bg-gray-50"
//                       >
//                         <span className="text-gray-400 min-w-[30px] text-sm">
//                           {criteria.sortOrder || criteriaIdx + 1}.
//                         </span>
//                         {editingCriteriaIndex?.sectionIdx === sectionIdx &&
//                         editingCriteriaIndex?.criteriaIdx === criteriaIdx ? (
//                           <input
//                             type="text"
//                             value={editingValue}
//                             onChange={(e) => setEditingValue(e.target.value)}
//                             onKeyDown={(e) =>
//                               handleCriteriaKeyDown(e, sectionIdx, criteriaIdx)
//                             }
//                             className="flex-1 text-sm border rounded px-2 py-1 focus:ring-2 focus:ring-[#044f76] focus:outline-none"
//                             autoFocus
//                           />
//                         ) : (
//                           <span className="text-gray-700 flex-1 text-sm">
//                             {criteria.criteriaName}
//                           </span>
//                         )}
//                         {(!editingCriteriaIndex ||
//                           editingCriteriaIndex.sectionIdx !== sectionIdx ||
//                           editingCriteriaIndex.criteriaIdx !== criteriaIdx) && (
//                           <button
//                             onClick={() =>
//                               startEditCriteria(
//                                 sectionIdx,
//                                 criteriaIdx,
//                                 criteria.criteriaName,
//                               )
//                             }
//                             className="p-1 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
//                             title="Edit criteria"
//                           >
//                             <Edit2 className="w-3 h-3" />
//                           </button>
//                         )}
//                         <button
//                           onClick={() =>
//                             handleRemoveCriteria(sectionIdx, criteriaIdx)
//                           }
//                           className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
//                           title="Remove criteria"
//                         >
//                           <Trash2 className="w-3 h-3" />
//                         </button>
//                       </div>
//                     ))
//                   )}

//                   {showAddCriteria === sectionIdx ? (
//                     <div className="flex gap-2 mt-2 pt-2 border-t">
//                       <input
//                         type="text"
//                         value={newCriteriaName}
//                         onChange={(e) => setNewCriteriaName(e.target.value)}
//                         placeholder="Enter evaluation criteria..."
//                         className="flex-1 px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                         autoFocus
//                       />
//                       <button
//                         onClick={() => handleAddCriteria(sectionIdx)}
//                         className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
//                       >
//                         Add
//                       </button>
//                       <button
//                         onClick={() => setShowAddCriteria(null)}
//                         className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50"
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   ) : (
//                     <button
//                       onClick={() => setShowAddCriteria(sectionIdx)}
//                       className="mt-2 w-full py-1.5 text-xs border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] flex items-center justify-center gap-1 transition-colors"
//                     >
//                       <Plus className="w-3 h-3" /> Add Criteria
//                     </button>
//                   )}
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>

//         {/* Form Name Input - NO DUPLICATE WARNING */}
//         <div className="mt-4 pt-4 border-t">
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Form Name <span className="text-red-500">*</span>
//           </label>
//           <input
//             type="text"
//             value={formName}
//             onChange={(e) => setFormName(e.target.value)}
//             className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] ${
//               formName && formName.length < 3 && formName.length > 0
//                 ? "border-red-500 bg-red-50"
//                 : "border-gray-300"
//             }`}
//             placeholder="Enter form name"
//           />
//           {formName && formName.length < 3 && formName.length > 0 && (
//             <p className="mt-1 text-xs text-red-500">
//               Form name must be at least 3 characters
//             </p>
//           )}
//         </div>
//       </div>
//     );
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}
//       <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
//         <div className="bg-gradient-to-r from-[#044f76] to-[#033a58] px-6 py-4 flex justify-between items-center sticky top-0 z-10">
//           <div className="flex items-center gap-3">
//             <div className="p-2 bg-white/10 rounded-lg">
//               <FileSpreadsheet className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <h2 className="text-lg font-semibold text-white">
//                 Import Appraisal Form
//               </h2>
//               <p className="text-white/80 text-sm">
//                 Upload Excel - Must follow the standard format
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={onClose}
//             className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
//           >
//             <X className="w-5 h-5 text-white" />
//           </button>
//         </div>

//         <div className="flex-1 overflow-y-auto p-6">
//           <div
//             className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all group ${
//               fileError
//                 ? "border-red-300 bg-red-50"
//                 : "border-gray-300 hover:border-[#044f76] hover:bg-gray-50"
//             }`}
//           >
//             <input
//               type="file"
//               accept=".xlsx,.xls"
//               onChange={handleFileSelect}
//               className="hidden"
//               id="file-upload"
//             />
//             <label htmlFor="file-upload" className="cursor-pointer block">
//               <div
//                 className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${fileError ? "bg-red-100" : "bg-gray-100 group-hover:bg-[#044f76]/10"}`}
//               >
//                 {fileError ? (
//                   <FileWarning className="w-8 h-8 text-red-500" />
//                 ) : (
//                   <Upload className="w-8 h-8 text-gray-400 group-hover:text-[#044f76]" />
//                 )}
//               </div>
//               <p className="text-gray-600 font-medium">
//                 {selectedFile
//                   ? selectedFile.name
//                   : "Click to upload your Excel file"}
//               </p>
//               <p className="text-sm text-gray-400 mt-2">
//                 Supports .xlsx and .xls files up to 3MB
//               </p>
//               {fileError && (
//                 <div className="mt-3 p-2 bg-red-100 rounded-lg inline-block">
//                   <p className="text-sm text-red-600 flex items-center gap-1">
//                     <AlertTriangle className="w-4 h-4" />
//                     {fileError}
//                   </p>
//                 </div>
//               )}
//             </label>
//           </div>

//           <div className="mt-4 flex justify-end">
//             <button
//               onClick={() => setShowHelper(!showHelper)}
//               className="text-sm text-gray-500 hover:text-[#044f76] flex items-center gap-1"
//             >
//               <HelpCircle className="w-4 h-4" />
//               {showHelper ? "Hide guide" : "View format requirements"}
//             </button>
//           </div>

//           {showHelper && (
//             <div className="mt-2 p-4 bg-blue-50 rounded-lg border border-blue-100">
//               <div className="flex items-start gap-3">
//                 <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
//                 <div className="text-sm text-gray-700">
//                   <p className="font-medium text-blue-800 mb-2">
//                     How to prepare your file:
//                   </p>
//                   <ul className="space-y-1 list-disc list-inside text-gray-600">
//                     <li>
//                       Upload your Excel file containing the appraisal form
//                     </li>
//                     <li>
//                       Make sure your file follows the standard appraisal
//                       template format
//                     </li>
//                     <li>
//                       Our system will automatically detect all sections and
//                       criteria
//                     </li>
//                   </ul>
//                   <p className="mt-2 text-xs text-gray-500">
//                     Click "Validate & Preview" to continue.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}

//           {selectedFile && !parsedData && !fileError && (
//             <button
//               onClick={handleParse}
//               disabled={isParsing}
//               className="mt-4 w-full py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
//             >
//               {isParsing ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Eye className="w-4 h-4" />
//               )}
//               {isParsing ? "Validating file..." : "Validate & Preview"}
//             </button>
//           )}

//           {renderParsedPreview()}
//         </div>

//         <div className="border-t px-6 py-4 flex justify-end gap-3 bg-gray-50 sticky bottom-0">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleImport}
//             disabled={
//               editableSections.length === 0 ||
//               !formName.trim() ||
//               isImporting ||
//               (formName && formName.length < 3) ||
//               Object.keys(editableRatingScale).length < 2
//             }
//             className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 flex items-center gap-2 font-medium"
//           >
//             {isImporting ? (
//               <Loader2 className="w-4 h-4 animate-spin" />
//             ) : (
//               <Upload className="w-4 h-4" />
//             )}{" "}
//             Import Form
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ImportAppraisalFormModal;

// src/features/appraisal/ImportAppraisalFormModal.tsx
import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  X,
  Upload,
  FileSpreadsheet,
  Loader2,
  Eye,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  Edit2,
  HelpCircle,
  Sparkles,
  FileText,
  LayoutTemplate,
  AlertTriangle,
  FileWarning,
} from "lucide-react";
import Toast from "../../components/Toast";
import { useCreateAppraisalFormMutation } from "./appraisalApi";
import { useGetAllAppraisalFormsIncludingInactiveQuery } from "./appraisalApi";
import type { Section } from "./appraisalTypes";

interface ImportAppraisalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ParsedSection {
  sectionName: string;
  criteria: ParsedCriteria[];
}

interface ParsedCriteria {
  criteriaName: string;
  sortOrder: number;
  weight?: number;
}

interface ParsedData {
  sections: ParsedSection[];
  ratingScale: Record<string, string>;
  maxRating: number;
}

const FIRST_SECTION_NAME = "Job Knowledge/Techinical Skills";

// Default rating scale with proper labels
const DEFAULT_RATING_SCALE: Record<string, string> = {
  "5": "Excellent",
  "4": "Very Good",
  "3": "Good",
  "2": "Fair",
  "1": "Poor",
};

const ImportAppraisalFormModal: React.FC<ImportAppraisalFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [formName, setFormName] = useState("");
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set(),
  );
  const [toast, setToast] = useState<any>(null);
  const [createForm, { isLoading: isImporting }] =
    useCreateAppraisalFormMutation();
  const [showHelper, setShowHelper] = useState(false);

  const [fileError, setFileError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const { data: existingForms } =
    useGetAllAppraisalFormsIncludingInactiveQuery();

  const [editableSections, setEditableSections] = useState<ParsedSection[]>([]);
  const [editableRatingScale, setEditableRatingScale] = useState<
    Record<string, string>
  >({ ...DEFAULT_RATING_SCALE });
  const [editingRating, setEditingRating] = useState<string | null>(null);
  const [editingRatingValue, setEditingRatingValue] = useState("");
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(
    null,
  );
  const [editingCriteriaIndex, setEditingCriteriaIndex] = useState<{
    sectionIdx: number;
    criteriaIdx: number;
  } | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [newCriteriaName, setNewCriteriaName] = useState("");
  const [newSectionName, setNewSectionName] = useState("");
  const [showAddSection, setShowAddSection] = useState(false);
  const [showAddCriteria, setShowAddCriteria] = useState<number | null>(null);

  // ==================== VALIDATION FUNCTIONS ====================

  const isValidFileType = (file: File): boolean => {
    const allowedExtensions = [".xlsx", ".xls"];
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    const allowedMimeTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel.sheet.macroenabled.12",
    ];
    return (
      allowedExtensions.includes(fileExtension) ||
      allowedMimeTypes.includes(file.type)
    );
  };

  const isValidFileSize = (file: File): boolean => {
    const maxSizeInMB = 3;
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    return file.size <= maxSizeInBytes;
  };

  const isValidFileName = (fileName: string): boolean => {
    const invalidChars = /[<>:"|?*\\/]/;
    return !invalidChars.test(fileName);
  };

  // FIXED: No duplicate check - always return false
  const isDuplicateFormName = (name: string): boolean => {
    return false; // Don't check for duplicates, allow any name
  };

  const isValidFormName = (
    name: string,
  ): { valid: boolean; message?: string } => {
    if (!name.trim()) {
      return { valid: false, message: "Form name is required" };
    }
    if (name.length < 3) {
      return {
        valid: false,
        message: "Form name must be at least 3 characters",
      };
    }
    if (name.length > 100) {
      return {
        valid: false,
        message: "Form name must be less than 100 characters",
      };
    }
    // No duplicate check here anymore
    return { valid: true };
  };

  // ==================== VALIDATE FIRST SECTION NAME ====================

  const validateFirstSectionName = (rows: any[][]): boolean => {
    const expectedName = FIRST_SECTION_NAME;

    for (let i = 10; i < Math.min(rows.length, 60); i++) {
      const row = rows[i];
      const colC = row[2]?.toString()?.trim() || "";

      if (colC.length === 0) continue;

      const headerKeywords = [
        "performance",
        "appraisal",
        "evaluation",
        "form",
        "employee",
        "department",
        "assessment",
        "effective",
        "date",
        "position",
        "name",
        "id",
        "current",
        "ace data",
        "ltd",
        "total points",
        "signature",
      ];

      const isHeader = headerKeywords.some(
        (keyword) => colC.toLowerCase().includes(keyword) && colC.length < 50,
      );

      if (isHeader) continue;

      if (colC.length > 5 && colC.length < 100 && isNaN(Number(colC))) {
        const normalizedFound = colC.replace(/\s+/g, " ").trim();
        const normalizedExpected = expectedName.replace(/\s+/g, " ").trim();

        if (
          normalizedFound.toLowerCase() === normalizedExpected.toLowerCase()
        ) {
          return true;
        } else {
          return false;
        }
      }
    }
    return false;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    setParsedData(null);
    setEditableSections([]);
    setEditableRatingScale({ ...DEFAULT_RATING_SCALE });

    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!isValidFileType(file)) {
      setFileError("Only Excel files (.xlsx, .xls) are accepted.");
      setSelectedFile(null);
      return;
    }

    if (!isValidFileSize(file)) {
      setFileError("File size exceeds 3MB limit.");
      setSelectedFile(null);
      return;
    }

    if (!isValidFileName(file.name)) {
      setFileError("File name contains invalid characters.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setFileError(null);
  };

  // ==================== RATING SCALE PARSING ====================

  const getRatingLabel = (rating: number): string => {
    const labels: Record<number, string> = {
      5: "Excellent",
      4: "Very Good",
      3: "Good",
      2: "Fair",
      1: "Poor",
    };
    return labels[rating] || `Level ${rating}`;
  };

  const parseRatingScale = (rows: any[][]): Record<string, string> => {
    // Start with default scale
    const defaultScale = { ...DEFAULT_RATING_SCALE };

    for (let i = 0; i < Math.min(rows.length, 40); i++) {
      const row = rows[i];
      const ratingValues: string[] = [];

      // Check columns H-L (index 7-11) for rating numbers
      for (let col = 7; col <= 11; col++) {
        const cellValue = row[col]?.toString()?.trim();
        if (cellValue && /^[1-5]$/.test(cellValue)) {
          ratingValues.push(cellValue);
        }
      }

      if (ratingValues.length >= 2) {
        const newScale: Record<string, string> = {};
        for (let j = 0; j < ratingValues.length; j++) {
          const rating = ratingValues[j];
          const labelCol = 12 + j;
          const labelText = row[labelCol]?.toString()?.trim();

          if (labelText && labelText.length > 0 && labelText !== rating) {
            newScale[rating] = labelText;
          } else {
            newScale[rating] = getRatingLabel(parseInt(rating));
          }
        }
        if (Object.keys(newScale).length > 0) {
          return newScale;
        }
      }
    }

    return defaultScale;
  };

  // ==================== READ ALL SECTIONS AND CRITERIA ====================

  const readAllSectionsAndCriteria = (rows: any[][]): ParsedSection[] => {
    const sections: ParsedSection[] = [];
    let currentSection: ParsedSection | null = null;
    let criteriaCounter = 1;

    let i = 10;

    while (i < rows.length) {
      const row = rows[i];
      const colC = row[2]?.toString()?.trim() || "";
      const colD = row[3]?.toString()?.trim() || "";
      const colE = row[4]?.toString()?.trim() || "";
      const lowerColE = colE.toLowerCase();

      if (
        lowerColE.includes("total points") ||
        lowerColE.includes("signature") ||
        lowerColE.includes("review by") ||
        lowerColE.includes("prepared by") ||
        lowerColE.includes("approved by")
      ) {
        break;
      }

      const headerKeywords = [
        "performance",
        "appraisal",
        "evaluation",
        "form",
        "employee",
        "department",
        "ace data",
        "ltd",
      ];
      const isHeaderRow = headerKeywords.some(
        (keyword) => colC.toLowerCase().includes(keyword) && colC.length < 50,
      );

      if (isHeaderRow && colC.length > 0) {
        i++;
        continue;
      }

      const hasSectionName =
        colC.length > 5 && colC.length < 100 && isNaN(Number(colC));
      const hasCriteriaText = colE.length > 3;

      if (hasSectionName && !hasCriteriaText) {
        if (currentSection && currentSection.criteria.length > 0) {
          sections.push(currentSection);
        }
        currentSection = {
          sectionName: colC,
          criteria: [],
        };
        criteriaCounter = 1;
        i++;
        continue;
      }

      if (hasSectionName && hasCriteriaText) {
        if (currentSection && currentSection.criteria.length > 0) {
          sections.push(currentSection);
        }
        const sortOrder = colD ? parseInt(colD) : criteriaCounter;
        currentSection = {
          sectionName: colC,
          criteria: [
            {
              criteriaName: colE,
              sortOrder: sortOrder,
              weight: 1.0,
            },
          ],
        };
        criteriaCounter = sortOrder + 1;
        i++;
        continue;
      }

      if (!hasSectionName && hasCriteriaText && currentSection) {
        const sortOrder = colD ? parseInt(colD) : criteriaCounter;
        currentSection.criteria.push({
          criteriaName: colE,
          sortOrder: sortOrder,
          weight: 1.0,
        });
        criteriaCounter = sortOrder + 1;
        i++;
        continue;
      }

      i++;
    }

    if (currentSection && currentSection.criteria.length > 0) {
      sections.push(currentSection);
    }

    return sections.filter((s) => s.criteria.length > 0);
  };

  const handleParse = async () => {
    if (!selectedFile) {
      setToast({ message: "Please select an Excel file first", type: "error" });
      return;
    }

    setIsParsing(true);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      if (!rows || rows.length === 0) {
        setToast({
          message: "The Excel file appears to be empty.",
          type: "error",
        });
        setIsParsing(false);
        return;
      }

      const isValidFirstSection = validateFirstSectionName(rows);

      if (!isValidFirstSection) {
        setToast({
          message:
            "File format is not compatible. Please use the standard Appraisal Form template.",
          type: "error",
        });
        setIsParsing(false);
        return;
      }

      const sections = readAllSectionsAndCriteria(rows);
      const ratingScale = parseRatingScale(rows);
      const totalCriteria = sections.reduce(
        (sum, s) => sum + s.criteria.length,
        0,
      );

      if (sections.length > 0 && totalCriteria > 0) {
        setParsedData({
          sections: sections,
          ratingScale: ratingScale,
          maxRating: Math.max(...Object.keys(ratingScale).map(Number), 5),
        });

        setEditableSections(JSON.parse(JSON.stringify(sections)));
        setEditableRatingScale({ ...ratingScale });

        const baseName = selectedFile.name
          .replace(/\.(xlsx|xls)$/i, "")
          .replace(/[^a-zA-Z0-9\s]/g, "");
        setFormName(baseName);

        const indices = new Set<number>();
        sections.forEach((_, idx) => indices.add(idx));
        setExpandedSections(indices);

        setToast({
          message: `✓ Successfully loaded! Found ${sections.length} section(s) with ${totalCriteria} criteria.`,
          type: "success",
        });
      } else {
        setToast({
          message: "No sections or criteria found in the file.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Parse error:", error);
      setToast({
        message:
          "File format is not compatible. Please use the standard Appraisal Form template.",
        type: "error",
      });
    } finally {
      setIsParsing(false);
    }
  };

  // ==================== EDIT HANDLERS ====================

  const handleUpdateSectionName = (sectionIdx: number, newName: string) => {
    if (newName.trim()) {
      const updated = [...editableSections];
      updated[sectionIdx].sectionName = newName;
      setEditableSections(updated);
    }
    setEditingSectionIndex(null);
    setEditingValue("");
  };

  const handleUpdateCriteriaName = (
    sectionIdx: number,
    criteriaIdx: number,
    newName: string,
  ) => {
    if (newName.trim()) {
      const updated = [...editableSections];
      updated[sectionIdx].criteria[criteriaIdx].criteriaName = newName;
      setEditableSections(updated);
    }
    setEditingCriteriaIndex(null);
    setEditingValue("");
  };

  const startEditSection = (sectionIdx: number, currentName: string) => {
    setEditingValue(currentName);
    setEditingSectionIndex(sectionIdx);
  };

  const startEditCriteria = (
    sectionIdx: number,
    criteriaIdx: number,
    currentName: string,
  ) => {
    setEditingValue(currentName);
    setEditingCriteriaIndex({ sectionIdx, criteriaIdx });
  };

  const handleSectionKeyDown = (e: React.KeyboardEvent, sectionIdx: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleUpdateSectionName(sectionIdx, editingValue);
    } else if (e.key === "Escape") {
      setEditingSectionIndex(null);
      setEditingValue("");
    }
  };

  const handleCriteriaKeyDown = (
    e: React.KeyboardEvent,
    sectionIdx: number,
    criteriaIdx: number,
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleUpdateCriteriaName(sectionIdx, criteriaIdx, editingValue);
    } else if (e.key === "Escape") {
      setEditingCriteriaIndex(null);
      setEditingValue("");
    }
  };

  const handleUpdateRatingScaleLabel = (rating: string, newLabel: string) => {
    setEditableRatingScale({
      ...editableRatingScale,
      [rating]: newLabel,
    });
    setEditingRating(null);
  };

  const handleAddRatingLevel = () => {
    const ratings = Object.keys(editableRatingScale).map(Number);
    const newRating = ratings.length > 0 ? Math.max(...ratings) + 1 : 1;
    if (newRating <= 10) {
      setEditableRatingScale({
        ...editableRatingScale,
        [newRating.toString()]: `Level ${newRating}`,
      });
    } else {
      setToast({ message: "Maximum 10 rating levels allowed", type: "error" });
    }
  };

  const handleRemoveRatingLevel = (rating: string) => {
    if (Object.keys(editableRatingScale).length <= 2) {
      setToast({
        message: "Rating scale must have at least 2 levels",
        type: "error",
      });
      return;
    }
    const newScale = { ...editableRatingScale };
    delete newScale[rating];
    setEditableRatingScale(newScale);
  };

  const handleAddSection = () => {
    if (newSectionName.trim()) {
      setEditableSections([
        ...editableSections,
        {
          sectionName: newSectionName,
          criteria: [],
        },
      ]);
      setNewSectionName("");
      setShowAddSection(false);
    }
  };

  const handleAddCriteria = (sectionIdx: number) => {
    if (newCriteriaName.trim()) {
      const updated = [...editableSections];
      updated[sectionIdx].criteria.push({
        criteriaName: newCriteriaName,
        sortOrder: updated[sectionIdx].criteria.length + 1,
        weight: 1.0,
      });
      setEditableSections(updated);
      setNewCriteriaName("");
      setShowAddCriteria(null);
    }
  };

  const handleRemoveCriteria = (sectionIdx: number, criteriaIdx: number) => {
    const updated = [...editableSections];
    updated[sectionIdx].criteria.splice(criteriaIdx, 1);
    updated[sectionIdx].criteria.forEach((c, idx) => {
      c.sortOrder = idx + 1;
    });
    setEditableSections(updated);
  };

  const handleRemoveSection = (sectionIdx: number) => {
    const updated = [...editableSections];
    updated.splice(sectionIdx, 1);
    setEditableSections(updated);
  };

  const handleImport = async () => {
    const nameValidation = isValidFormName(formName);
    if (!nameValidation.valid) {
      setToast({
        message: nameValidation.message || "Invalid form name",
        type: "error",
      });
      return;
    }

    if (editableSections.length === 0) {
      setToast({ message: "No sections to import", type: "error" });
      return;
    }

    const totalCriteria = editableSections.reduce(
      (sum, s) => sum + s.criteria.length,
      0,
    );
    if (totalCriteria === 0) {
      setToast({ message: "No evaluation criteria found", type: "error" });
      return;
    }

    if (Object.keys(editableRatingScale).length < 2) {
      setToast({
        message: "Rating scale must have at least 2 levels",
        type: "error",
      });
      return;
    }

    try {
      await createForm({
        name: formName,
        ratingScale: editableRatingScale,
        sections: editableSections as Section[],
      }).unwrap();

      setToast({ message: "✓ Form imported successfully!", type: "success" });

      setTimeout(() => {
        onSuccess();
        onClose();
        resetModal();
      }, 1500);
    } catch (error: any) {
      console.error("Import error:", error);
      setToast({
        message:
          error.data?.message || "Failed to import form. Please try again.",
        type: "error",
      });
    }
  };

  const resetModal = () => {
    setSelectedFile(null);
    setParsedData(null);
    setEditableSections([]);
    setEditableRatingScale({ ...DEFAULT_RATING_SCALE });
    setFormName("");
    setExpandedSections(new Set());
    setEditingSectionIndex(null);
    setEditingCriteriaIndex(null);
    setShowAddSection(false);
    setShowAddCriteria(null);
    setShowHelper(false);
    setFileError(null);
    setEditingValue("");
  };

  const toggleSection = (index: number) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) newSet.delete(index);
      else newSet.add(index);
      return newSet;
    });
  };

  // ==================== RENDER PREVIEW ====================

  const renderParsedPreview = () => {
    if (!parsedData && editableSections.length === 0) return null;

    const sortedRatings = Object.entries(editableRatingScale).sort(
      (a, b) => Number(b[0]) - Number(a[0]),
    );

    return (
      <div className="border border-gray-200 rounded-lg p-4 mt-4">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-green-600" />
          <h3 className="font-medium text-gray-800">Preview & Customize</h3>
          <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
            {editableSections.length} Sections,{" "}
            {editableSections.reduce((sum, s) => sum + s.criteria.length, 0)}{" "}
            Criteria
          </span>
        </div>

        {/* Rating Scale Section */}
        <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-blue-600" />
              <p className="text-sm font-medium text-gray-700">
                Rating Scale ({Object.keys(editableRatingScale).length} levels)
              </p>
            </div>
            <button
              onClick={handleAddRatingLevel}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
            >
              <Plus className="w-3 h-3" /> Add Level
            </button>
          </div>

          <div className="flex flex-wrap gap-8 justify-start">
            {sortedRatings.map(([rating, label]) => (
              <div
                key={rating}
                className="relative group text-center min-w-[80px]"
              >
                {editingRating === rating ? (
                  <div className="flex flex-col items-center gap-1">
                    <input
                      type="text"
                      value={editingRatingValue}
                      onChange={(e) => setEditingRatingValue(e.target.value)}
                      onBlur={() =>
                        handleUpdateRatingScaleLabel(rating, editingRatingValue)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter")
                          handleUpdateRatingScaleLabel(
                            rating,
                            editingRatingValue,
                          );
                      }}
                      className="w-20 text-center text-xl font-bold border rounded px-1 py-0.5 focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                    <button
                      onClick={() => setEditingRating(null)}
                      className="text-green-600 text-xs"
                    >
                      ✓ Save
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="text-3xl font-bold text-blue-700">
                      {rating}
                    </div>
                    <div className="text-sm text-gray-600 mt-1 font-medium">
                      {label}
                    </div>
                  </>
                )}
                <div className="absolute -top-2 -right-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingRating(rating);
                      setEditingRatingValue(label);
                    }}
                    className="p-0.5 bg-white rounded shadow-sm hover:bg-gray-100"
                    title="Edit"
                  >
                    <Edit2 className="w-3 h-3 text-gray-500" />
                  </button>
                  {Object.keys(editableRatingScale).length > 2 && (
                    <button
                      onClick={() => handleRemoveRatingLevel(rating)}
                      className="p-0.5 bg-white rounded shadow-sm hover:bg-gray-100"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500 mt-3 pt-1 border-t border-blue-200">
            Rating scale applies to all criteria. Minimum 2 levels required.
          </p>
        </div>

        {/* Add Section Button */}
        <div className="mb-3">
          {showAddSection ? (
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                placeholder="New section name"
                className="flex-1 px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-[#044f76]"
                autoFocus
              />
              <button
                onClick={handleAddSection}
                className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Add
              </button>
              <button
                onClick={() => setShowAddSection(false)}
                className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddSection(true)}
              className="w-full py-2 text-sm border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add New Section
            </button>
          )}
        </div>

        {/* Sections and Criteria */}
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {editableSections.map((section, sectionIdx) => (
            <div
              key={sectionIdx}
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-sm transition-shadow"
            >
              <div className="bg-gray-50">
                <div className="flex items-center justify-between px-4 py-2">
                  <button
                    type="button"
                    onClick={() => toggleSection(sectionIdx)}
                    className="flex items-center gap-2 flex-1 text-left"
                  >
                    {expandedSections.has(sectionIdx) ? (
                      <ChevronDown className="w-4 h-4 shrink-0 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-4 h-4 shrink-0 text-gray-500" />
                    )}
                    {editingSectionIndex === sectionIdx ? (
                      <input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyDown={(e) => handleSectionKeyDown(e, sectionIdx)}
                        className="font-medium border rounded px-2 py-0.5 focus:ring-2 focus:ring-[#044f76] focus:outline-none"
                        autoFocus
                      />
                    ) : (
                      <span className="font-medium text-gray-800">
                        {section.sectionName}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      ({section.criteria.length} items)
                    </span>
                  </button>
                  <div className="flex gap-1 shrink-0">
                    {editingSectionIndex !== sectionIdx && (
                      <button
                        onClick={() =>
                          startEditSection(sectionIdx, section.sectionName)
                        }
                        className="p-1 text-gray-400 hover:text-blue-600 rounded"
                        title="Edit section"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() => handleRemoveSection(sectionIdx)}
                      className="p-1 text-gray-400 hover:text-red-600 rounded"
                      title="Remove section"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {expandedSections.has(sectionIdx) && (
                <div className="p-3 space-y-2 border-t">
                  {section.criteria.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">
                      No criteria yet. Click "Add Criteria" to get started.
                    </p>
                  ) : (
                    section.criteria.map((criteria, criteriaIdx) => (
                      <div
                        key={criteriaIdx}
                        className="flex items-start gap-2 group p-1 rounded hover:bg-gray-50"
                      >
                        <span className="text-gray-400 min-w-[30px] text-sm">
                          {criteria.sortOrder || criteriaIdx + 1}.
                        </span>
                        {editingCriteriaIndex?.sectionIdx === sectionIdx &&
                        editingCriteriaIndex?.criteriaIdx === criteriaIdx ? (
                          <input
                            type="text"
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onKeyDown={(e) =>
                              handleCriteriaKeyDown(e, sectionIdx, criteriaIdx)
                            }
                            className="flex-1 text-sm border rounded px-2 py-1 focus:ring-2 focus:ring-[#044f76] focus:outline-none"
                            autoFocus
                          />
                        ) : (
                          <span className="text-gray-700 flex-1 text-sm">
                            {criteria.criteriaName}
                          </span>
                        )}
                        {(!editingCriteriaIndex ||
                          editingCriteriaIndex.sectionIdx !== sectionIdx ||
                          editingCriteriaIndex.criteriaIdx !== criteriaIdx) && (
                          <button
                            onClick={() =>
                              startEditCriteria(
                                sectionIdx,
                                criteriaIdx,
                                criteria.criteriaName,
                              )
                            }
                            className="p-1 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Edit criteria"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          onClick={() =>
                            handleRemoveCriteria(sectionIdx, criteriaIdx)
                          }
                          className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove criteria"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))
                  )}

                  {showAddCriteria === sectionIdx ? (
                    <div className="flex gap-2 mt-2 pt-2 border-t">
                      <input
                        type="text"
                        value={newCriteriaName}
                        onChange={(e) => setNewCriteriaName(e.target.value)}
                        placeholder="Enter evaluation criteria..."
                        className="flex-1 px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-[#044f76]"
                        autoFocus
                      />
                      <button
                        onClick={() => handleAddCriteria(sectionIdx)}
                        className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setShowAddCriteria(null)}
                        className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddCriteria(sectionIdx)}
                      className="mt-2 w-full py-1.5 text-xs border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-[#044f76] hover:text-[#044f76] flex items-center justify-center gap-1 transition-colors"
                    >
                      <Plus className="w-3 h-3" /> Add Criteria
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Form Name Input - NO DUPLICATE WARNING */}
        <div className="mt-4 pt-4 border-t">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Form Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] ${
              formName && formName.length < 3 && formName.length > 0
                ? "border-red-500 bg-red-50"
                : "border-gray-300"
            }`}
            placeholder="Enter form name"
          />
          {formName && formName.length < 3 && formName.length > 0 && (
            <p className="mt-1 text-xs text-red-500">
              Form name must be at least 3 characters
            </p>
          )}
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="bg-gradient-to-r from-[#044f76] to-[#033a58] px-6 py-4 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Import Appraisal Form
              </h2>
              <p className="text-white/80 text-sm">
                Upload Excel - Must follow the standard format
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all group ${
              fileError
                ? "border-red-300 bg-red-50"
                : "border-gray-300 hover:border-[#044f76] hover:bg-gray-50"
            }`}
          >
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer block">
              <div
                className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${fileError ? "bg-red-100" : "bg-gray-100 group-hover:bg-[#044f76]/10"}`}
              >
                {fileError ? (
                  <FileWarning className="w-8 h-8 text-red-500" />
                ) : (
                  <Upload className="w-8 h-8 text-gray-400 group-hover:text-[#044f76]" />
                )}
              </div>
              <p className="text-gray-600 font-medium">
                {selectedFile
                  ? selectedFile.name
                  : "Click to upload your Excel file"}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Supports .xlsx and .xls files up to 3MB
              </p>
              {fileError && (
                <div className="mt-3 p-2 bg-red-100 rounded-lg inline-block">
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    {fileError}
                  </p>
                </div>
              )}
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setShowHelper(!showHelper)}
              className="text-sm text-gray-500 hover:text-[#044f76] flex items-center gap-1"
            >
              <HelpCircle className="w-4 h-4" />
              {showHelper ? "Hide guide" : "View format requirements"}
            </button>
          </div>

          {showHelper && (
            <div className="mt-2 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p className="font-medium text-blue-800 mb-2">
                    How to prepare your file:
                  </p>
                  <ul className="space-y-1 list-disc list-inside text-gray-600">
                    <li>
                      Upload your Excel file containing the appraisal form
                    </li>
                    <li>
                      Make sure your file follows the standard appraisal
                      template format
                    </li>
                    <li>
                      Our system will automatically detect all sections and
                      criteria
                    </li>
                  </ul>
                  <p className="mt-2 text-xs text-gray-500">
                    Click "Validate & Preview" to continue.
                  </p>
                </div>
              </div>
            </div>
          )}

          {selectedFile && !parsedData && !fileError && (
            <button
              onClick={handleParse}
              disabled={isParsing}
              className="mt-4 w-full py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
            >
              {isParsing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              {isParsing ? "Validating file..." : "Validate & Preview"}
            </button>
          )}

          {renderParsedPreview()}
        </div>

        <div className="border-t px-6 py-4 flex justify-end gap-3 bg-gray-50 sticky bottom-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={
              editableSections.length === 0 ||
              !formName.trim() ||
              isImporting ||
              (formName && formName.length < 3) ||
              Object.keys(editableRatingScale).length < 2
            }
            className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] disabled:opacity-50 flex items-center gap-2 font-medium"
          >
            {isImporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}{" "}
            Import Form
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportAppraisalFormModal;
