// // src/features/selfAssessment/SelfAssessmentTemplateForm.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   templateName: string;
//   description: string;
//   instructions: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   scoreExplanations: ScoreExplanation[];
//   formula: any;
//   includeYesNoColumn: boolean;
// }

// // ==================== PREVIEW COMPONENT ====================
// const FormPreview: React.FC<{ data: PreviewData; onBack: () => void }> = ({
//   data,
//   onBack,
// }) => {
//   const sortedRatings = Object.keys(data.ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);

//   // Calculate summary statistics
//   const totalCriteria = data.criteria.length;
//   const textCount = data.criteria.filter(
//     (c) => c.questionType === "TEXT",
//   ).length;
//   const yesNoCount = data.criteria.filter(
//     (c) => c.questionType === "YES_NO",
//   ).length;
//   const ratingCount = data.criteria.filter(
//     (c) => c.questionType === "RATING",
//   ).length;

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-5xl mx-auto px-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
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

//         {/* Form Header */}
//         <div className="bg-white rounded-t-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6 pb-4 border-b border-gray-100">
//             <div className="flex items-center justify-between">
//               <h1 className="text-2xl font-medium text-gray-800">
//                 {data.templateName || "Self Assessment Form"}
//               </h1>
//               <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
//             </div>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-2">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//             <p className="text-sm text-red-500 mt-2">* Required field</p>
//           </div>
//         </div>

//         {/* Summary Cards */}
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//           <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
//             <div className="flex items-center gap-2">
//               <ClipboardList className="w-5 h-5 text-blue-600" />
//               <span className="text-xs text-blue-600 font-medium">
//                 Total Criteria
//               </span>
//             </div>
//             <p className="text-2xl font-bold text-blue-800 mt-1">
//               {totalCriteria}
//             </p>
//           </div>
//           <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200">
//             <div className="flex items-center gap-2">
//               <Star className="w-5 h-5 text-amber-600" />
//               <span className="text-xs text-amber-600 font-medium">
//                 Rating Questions
//               </span>
//             </div>
//             <p className="text-2xl font-bold text-amber-800 mt-1">
//               {ratingCount}
//             </p>
//           </div>
//           <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
//             <div className="flex items-center gap-2">
//               <ThumbsUp className="w-5 h-5 text-green-600" />
//               <span className="text-xs text-green-600 font-medium">
//                 Yes/No Questions
//               </span>
//             </div>
//             <p className="text-2xl font-bold text-green-800 mt-1">
//               {yesNoCount}
//             </p>
//           </div>
//           <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
//             <div className="flex items-center gap-2">
//               <FileCheck className="w-5 h-5 text-purple-600" />
//               <span className="text-xs text-purple-600 font-medium">
//                 Text Questions
//               </span>
//             </div>
//             <p className="text-2xl font-bold text-purple-800 mt-1">
//               {textCount}
//             </p>
//           </div>
//         </div>

//         {/* Rating Scale Section */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//               <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//               <span className="text-xs text-gray-400 ml-2">
//                 ({sortedRatings.length} levels)
//               </span>
//             </h2>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {data.ratingScale[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Assessment Subject Table - Excel Style */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
//           <div className="bg-gray-100 px-4 py-3 border-b">
//             <h3 className="font-semibold text-gray-700">Assessment Subject</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-center text-sm font-medium text-gray-600 w-16">
//                     No
//                   </th>
//                   <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
//                     Criteria
//                   </th>
//                   {data.includeYesNoColumn && (
//                     <>
//                       <th className="px-4 py-3 text-center text-sm font-medium text-gray-600 w-20">
//                         Yes
//                       </th>
//                       <th className="px-4 py-3 text-center text-sm font-medium text-gray-600 w-20">
//                         No
//                       </th>
//                     </>
//                   )}
//                   <th className="px-4 py-3 text-center text-sm font-medium text-gray-600 w-40">
//                     Rating
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-100">
//                 {data.criteria.map((item, idx) => (
//                   <tr key={idx} className="hover:bg-gray-50">
//                     <td className="px-4 py-3 text-center text-sm text-gray-500">
//                       {item.questionNumber}
//                     </td>
//                     <td className="px-4 py-3 text-sm text-gray-800">
//                       {item.questionText || `[Criteria ${item.questionNumber}]`}
//                     </td>
//                     {data.includeYesNoColumn && (
//                       <>
//                         <td className="px-4 py-3 text-center">
//                           <div className="inline-flex items-center">
//                             <div className="w-4 h-4 border border-gray-400 rounded-sm bg-white"></div>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3 text-center">
//                           <div className="inline-flex items-center">
//                             <div className="w-4 h-4 border border-gray-400 rounded-sm bg-white"></div>
//                           </div>
//                         </td>
//                       </>
//                     )}
//                     <td className="px-4 py-3">
//                       <div className="flex justify-center gap-2">
//                         {sortedRatings.map((r) => (
//                           <button
//                             key={r}
//                             disabled
//                             className="w-8 h-8 text-xs rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
//                           >
//                             {r}
//                           </button>
//                         ))}
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Score Explanation Section */}
//         {data.scoreExplanations.length > 0 && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//                 <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                 Explanation
//               </h2>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="flex items-center gap-2 text-sm p-2 bg-gray-50 rounded-lg"
//                   >
//                     <span className="font-medium text-gray-700 w-24">
//                       {exp.minScore}-{exp.maxScore}%
//                     </span>
//                     <span className="text-gray-600">{exp.label}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Formula Section */}
//         {data.formula && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-2 flex items-center gap-2">
//                 <Calculator className="w-4 h-4 text-blue-500" /> Calculation
//                 Formula
//               </h2>
//               <div className="p-3 bg-gray-50 rounded-lg">
//                 <p className="text-sm text-gray-600">
//                   <span className="font-medium">Expression:</span>{" "}
//                   <code className="px-2 py-1 bg-gray-200 rounded text-blue-600 font-mono">
//                     {data.formula.formula}
//                   </code>
//                 </p>
//                 {data.formula.description && (
//                   <p className="text-sm text-gray-500 mt-2">
//                     <span className="font-medium">Description:</span>{" "}
//                     {data.formula.description}
//                   </p>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Footer */}
//         <div className="flex justify-end mt-6">
//           <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2">
//             <Save className="w-4 h-4" /> Submit Assessment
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
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] = useState<SelfAssessmentQuestion[]>([]);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   // Global Yes/No column toggle
//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);

//   // Score Explanation - from database via dropdown
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);

//   // Formula - from database via dropdown
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);

//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });

//   // Get rating scales from database (type: Self Assessment)
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");

//   // Get formulas for Self Assessment module
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || []);
//       if (existingTemplate.ratingScale) {
//         setRatingScale(existingTemplate.ratingScale);
//       }
//       if (existingTemplate.formulaConfigId) {
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       }
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation when selected from dropdown
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );

//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];

//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         } else if (typeof definition === "string") {
//           try {
//             const parsed = JSON.parse(definition);
//             if (parsed.ranges && Array.isArray(parsed.ranges)) {
//               parsed.ranges.forEach((range: any) => {
//                 explanations.push({
//                   minScore: range.min || 0,
//                   maxScore: range.max || 100,
//                   label: range.label || "",
//                   description: range.description || "",
//                 });
//               });
//             }
//           } catch (e) {
//             console.error("Failed to parse scale definition JSON:", e);
//           }
//         }

//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula when selected from dropdown
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) setSelectedFormulaData(formula);
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "TEXT",
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }

//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = includeYesNoColumn
//       ? criteria
//       : criteria.map((c) => ({ ...c, questionType: "TEXT" as const }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale: ratingScale,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);

//   // Preview data
//   const previewData: PreviewData = {
//     templateName: name,
//     description: description,
//     instructions: instructions,
//     criteria: criteria,
//     ratingScale: ratingScale,
//     scoreExplanations: selectedScoreExplanationData,
//     formula: selectedFormulaData,
//     includeYesNoColumn: includeYesNoColumn,
//   };

//   // Only show preview in Step 6
//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <FormPreview data={previewData} onBack={() => setPreviewMode(false)} />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {/* ✅ Preview Button only shows in Step 6 */}
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);

//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`
//                         w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
//                         ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""}
//                         ${isCompleted || isCompleteStatus ? "bg-green-500" : ""}
//                         ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}
//                       `}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>

//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${
//                       errors.name
//                         ? "border-red-500 bg-red-50"
//                         : "border-gray-200"
//                     }`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76]"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76]"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" />
//                     Evaluation Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Global Yes/No Column Checkbox */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>

//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div
//                         key={index}
//                         className="px-4 py-3 hover:bg-gray-50 transition-colors"
//                       >
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 type="button"
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 type="button"
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>

//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-all"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>

//                           <div className="w-16 text-center">
//                             <button
//                               type="button"
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                               title="Delete criteria"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>

//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76] focus:ring-1 focus:ring-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           type="button"
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600 truncate max-w-[100px]">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-[#044f76]"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="overflow-x-auto">
//                         <table className="w-full">
//                           <thead>
//                             <tr className="border-b border-blue-200">
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Score Range
//                               </th>
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Label
//                               </th>
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Description
//                               </th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {selectedScoreExplanationData.map((exp, idx) => (
//                               <tr
//                                 key={idx}
//                                 className="border-b border-blue-100 last:border-0"
//                               >
//                                 <td className="py-2 px-3 text-sm font-medium text-gray-800">
//                                   {exp.minScore} - {exp.maxScore}%
//                                 </td>
//                                 <td className="py-2 px-3 text-sm font-semibold text-gray-800">
//                                   {exp.label}
//                                 </td>
//                                 <td className="py-2 px-3 text-sm text-gray-600">
//                                   {exp.description}
//                                 </td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}

//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length === 0 && (
//                     <div className="mt-6 p-5 bg-yellow-50 rounded-xl border border-yellow-200">
//                       <p className="text-yellow-700">
//                         ⚠️ No preview data available for selected score
//                         explanation.
//                       </p>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-[#044f76]"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>
//                         No formulas found for SELF_ASSESSMENT module
//                       </option>
//                     )}
//                   </select>
//                 </div>

//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200">
//                     <div className="flex items-center gap-2 mb-4">
//                       <Database className="w-5 h-5 text-blue-600" />
//                       <h4 className="text-md font-semibold text-gray-800">
//                         Formula Preview
//                       </h4>
//                     </div>
//                     <div className="space-y-3">
//                       <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
//                         <span className="text-sm font-medium text-gray-500 w-20">
//                           Name:
//                         </span>
//                         <span className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </span>
//                       </div>
//                       <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
//                         <span className="text-sm font-medium text-gray-500 w-20">
//                           Expression:
//                         </span>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1 rounded">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="flex items-start gap-3 p-3 bg-white rounded-lg border">
//                           <span className="text-sm font-medium text-gray-500 w-20">
//                             Description:
//                           </span>
//                           <span className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </span>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview - No Preview Button Here, it's in the header */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-200 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div key={idx} className="text-sm">
//                           <span className="font-medium">
//                             {exp.minScore}-{exp.maxScore}%:
//                           </span>{" "}
//                           {exp.label}
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <p className="text-sm font-mono bg-gray-100 p-2 rounded">
//                       {selectedFormulaData.formula}
//                     </p>
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 since we have header button */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               type="button"
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               type="button"
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               type="button"
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm; the correct

// // src/features/selfAssessment/SelfAssessmentTemplateForm.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   templateName: string;
//   description: string;
//   instructions: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   scoreExplanations: ScoreExplanation[];
//   formula: any;
//   includeYesNoColumn: boolean;
// }

// // ==================== PREVIEW COMPONENT ====================
// const FormPreview: React.FC<{ data: PreviewData; onBack: () => void }> = ({
//   data,
//   onBack,
// }) => {
//   const sortedRatings = Object.keys(data.ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});

//   const handleRatingSelect = (questionNumber: number, rating: number) => {
//     setSelectedRatings((prev) => ({ ...prev, [questionNumber]: rating }));
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-5xl mx-auto px-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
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
//                 {data.templateName || "Employee Self-assessment Form"}
//               </h1>
//               <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
//             </div>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-2">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Rating Scale Section */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//               <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//               <span className="text-xs text-gray-400 ml-2">
//                 ({sortedRatings.length} levels)
//               </span>
//             </h2>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {data.ratingScale[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Assessment Subject Table - Rating numbers only in header */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
//           <div className="bg-gray-100 px-4 py-3 border-b">
//             <h3 className="font-semibold text-gray-700">Assessment Subject</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-50">
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-16"
//                   >
//                     No
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                   >
//                     Assessment Subject
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     Yes
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     No
//                   </th>
//                   <th
//                     colSpan={sortedRatings.length}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                   >
//                     Rating
//                   </th>
//                 </tr>
//                 <tr className="bg-gray-50">
//                   {sortedRatings.map((rating) => (
//                     <th
//                       key={rating}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       {rating}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {data.criteria.map((item, idx) => {
//                   const currentRating = selectedRatings[item.questionNumber];
//                   return (
//                     <tr key={idx} className="hover:bg-gray-50">
//                       <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                         {item.questionNumber}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                         {item.questionText}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                         />
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                         />
//                       </td>
//                       {sortedRatings.map((rating) => (
//                         <td
//                           key={rating}
//                           className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-blue-50"
//                           onClick={() =>
//                             handleRatingSelect(item.questionNumber, rating)
//                           }
//                         >
//                           {currentRating === rating ? (
//                             <div className="w-6 h-6 rounded-full bg-[#044f76] text-white flex items-center justify-center mx-auto">
//                               <CheckCircle className="w-4 h-4" />
//                             </div>
//                           ) : (
//                             <div className="w-6 h-6 rounded-full bg-gray-100 mx-auto">
//                               <span className="text-gray-400 text-xs">✓</span>
//                             </div>
//                           )}
//                         </td>
//                       ))}
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Score Explanation */}
//         {data.scoreExplanations.length > 0 && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//                 <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                 Explanation
//               </h2>
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="flex items-center gap-2 text-sm p-2 bg-gray-50 rounded-lg"
//                   >
//                     <span className="font-medium text-gray-700 w-24">
//                       {exp.minScore}-{exp.maxScore}%
//                     </span>
//                     <span className="text-gray-600">{exp.label}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Formula */}
//         {data.formula && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-2 flex items-center gap-2">
//                 <Calculator className="w-4 h-4 text-blue-500" /> Calculation
//                 Formula
//               </h2>
//               <div className="p-3 bg-blue-50 rounded-lg">
//                 <code className="text-sm font-mono text-blue-600">
//                   {data.formula.formula}
//                 </code>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="flex justify-end mt-6">
//           <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]">
//             <Save className="w-4 h-4 inline mr-2" /> Submit Assessment
//           </button>
//         </div>
//         <div className="text-center text-xs text-gray-400 py-6">
//           ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         }
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const previewData: PreviewData = {
//     templateName: name,
//     description,
//     instructions,
//     criteria,
//     ratingScale,
//     scoreExplanations: selectedScoreExplanationData,
//     formula: selectedFormulaData,
//     includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <FormPreview data={previewData} onBack={() => setPreviewMode(false)} />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="overflow-x-auto">
//                         <table className="w-full">
//                           <thead>
//                             <tr className="border-b border-blue-200">
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Score Range
//                               </th>
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Label
//                               </th>
//                               <th className="text-left py-2 px-3 text-sm font-medium text-gray-600">
//                                 Description
//                               </th>
//                             </tr>
//                           </thead>
//                           <tbody>
//                             {selectedScoreExplanationData.map((exp, idx) => (
//                               <tr key={idx}>
//                                 <td className="py-2 px-3 text-sm font-medium text-gray-800">
//                                   {exp.minScore}-{exp.maxScore}%
//                                 </td>
//                                 <td className="py-2 px-3 text-sm font-semibold text-gray-800">
//                                   {exp.label}
//                                 </td>
//                                 <td className="py-2 px-3 text-sm text-gray-600">
//                                   {exp.description}
//                                 </td>
//                               </tr>
//                             ))}
//                           </tbody>
//                         </table>
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                       {selectedFormulaData.variables &&
//                         Object.keys(selectedFormulaData.variables).length >
//                           0 && (
//                           <div className="p-3 bg-white rounded-lg border">
//                             <p className="text-sm font-medium text-gray-700 mb-1">
//                               Variables
//                             </p>
//                             <div className="flex flex-wrap gap-2">
//                               {Object.keys(selectedFormulaData.variables).map(
//                                 (varName) => (
//                                   <span
//                                     key={varName}
//                                     className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs"
//                                   >
//                                     {varName}
//                                   </span>
//                                 ),
//                               )}
//                             </div>
//                           </div>
//                         )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div key={idx} className="text-sm">
//                           <span className="font-medium">
//                             {exp.minScore}-{exp.maxScore}%:
//                           </span>{" "}
//                           {exp.label}
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <code className="text-sm font-mono bg-gray-100 p-2 rounded block">
//                       {selectedFormulaData.formula}
//                     </code>
//                     {selectedFormulaData.description && (
//                       <p className="text-xs text-gray-500 mt-2">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 since we have header button */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm;

// // src/features/selfAssessment/SelfAssessmentTemplateForm.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   templateName: string;
//   description: string;
//   instructions: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   scoreExplanations: ScoreExplanation[];
//   formula: any;
//   includeYesNoColumn: boolean;
// }

// // ==================== PREVIEW COMPONENT ====================
// const FormPreview: React.FC<{ data: PreviewData; onBack: () => void }> = ({
//   data,
//   onBack,
// }) => {
//   const sortedRatings = Object.keys(data.ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});

//   const handleRatingSelect = (questionNumber: number, rating: number) => {
//     setSelectedRatings((prev) => ({ ...prev, [questionNumber]: rating }));
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-5xl mx-auto px-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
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
//                 {data.templateName || "Employee Self-assessment Form"}
//               </h1>
//               <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
//             </div>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-2">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Rating Scale Section */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//               <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//               <span className="text-xs text-gray-400 ml-2">
//                 ({sortedRatings.length} levels)
//               </span>
//             </h2>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {data.ratingScale[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Assessment Subject Table */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
//           <div className="bg-gray-100 px-4 py-3 border-b">
//             <h3 className="font-semibold text-gray-700">Assessment Subject</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-50">
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-16"
//                   >
//                     No
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                   >
//                     Assessment Subject
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     Yes
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     No
//                   </th>
//                   <th
//                     colSpan={sortedRatings.length}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                   >
//                     Rating
//                   </th>
//                 </tr>
//                 <tr className="bg-gray-50">
//                   {sortedRatings.map((rating) => (
//                     <th
//                       key={rating}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       {rating}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {data.criteria.map((item, idx) => {
//                   const currentRating = selectedRatings[item.questionNumber];
//                   return (
//                     <tr key={idx} className="hover:bg-gray-50">
//                       <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                         {item.questionNumber}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                         {item.questionText}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                         />
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                         />
//                       </td>
//                       {sortedRatings.map((rating) => (
//                         <td
//                           key={rating}
//                           className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-blue-50"
//                           onClick={() =>
//                             handleRatingSelect(item.questionNumber, rating)
//                           }
//                         >
//                           <div className="flex items-center justify-center">
//                             {currentRating === rating ? (
//                               <div className="w-6 h-6 rounded-full bg-[#044f76] text-white flex items-center justify-center">
//                                 <CheckCircle className="w-3.5 h-3.5" />
//                               </div>
//                             ) : (
//                               <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
//                                 <span className="text-gray-400 text-xs"> </span>
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                       ))}
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Score Explanation with Description */}
//         {data.scoreExplanations.length > 0 && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//                 <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                 Explanation
//               </h2>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-gray-50"
//                   >
//                     <div className="flex items-center gap-3 mb-1">
//                       <span className="font-semibold text-lg text-blue-600">
//                         {exp.minScore}-{exp.maxScore}%
//                       </span>
//                       <span className="font-semibold text-gray-800">
//                         {exp.label}
//                       </span>
//                     </div>
//                     <p className="text-sm text-gray-600">{exp.description}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Formula */}
//         {data.formula && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-2 flex items-center gap-2">
//                 <Calculator className="w-4 h-4 text-blue-500" /> Calculation
//                 Formula
//               </h2>
//               <div className="p-3 bg-blue-50 rounded-lg">
//                 <code className="text-sm font-mono text-blue-600">
//                   {data.formula.formula}
//                 </code>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="flex justify-end mt-6">
//           <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]">
//             <Save className="w-4 h-4 inline mr-2" /> Submit Assessment
//           </button>
//         </div>
//         <div className="text-center text-xs text-gray-400 py-6">
//           ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         }
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const previewData: PreviewData = {
//     templateName: name,
//     description,
//     instructions,
//     criteria,
//     ratingScale,
//     scoreExplanations: selectedScoreExplanationData,
//     formula: selectedFormulaData,
//     includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <FormPreview data={previewData} onBack={() => setPreviewMode(false)} />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="space-y-3">
//                         {selectedScoreExplanationData.map((exp, idx) => (
//                           <div
//                             key={idx}
//                             className="border border-gray-200 rounded-lg p-3 bg-white"
//                           >
//                             <div className="flex items-center gap-3 mb-1">
//                               <span className="font-semibold text-lg text-blue-600">
//                                 {exp.minScore}-{exp.maxScore}%
//                               </span>
//                               <span className="font-semibold text-gray-800">
//                                 {exp.label}
//                               </span>
//                             </div>
//                             <p className="text-sm text-gray-600">
//                               {exp.description}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="space-y-2">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div
//                           key={idx}
//                           className="text-sm p-2 bg-gray-50 rounded"
//                         >
//                           <span className="font-medium">
//                             {exp.minScore}-{exp.maxScore}%:
//                           </span>{" "}
//                           {exp.label}
//                           <br />
//                           <span className="text-xs text-gray-500">
//                             {exp.description}
//                           </span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <code className="text-sm font-mono bg-gray-100 p-2 rounded block">
//                       {selectedFormulaData.formula}
//                     </code>
//                     {selectedFormulaData.description && (
//                       <p className="text-xs text-gray-500 mt-2">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm;
// // src/features/selfAssessment/SelfAssessmentTemplateForm.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   templateName: string;
//   description: string;
//   instructions: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   scoreExplanations: ScoreExplanation[];
//   formula: any;
//   includeYesNoColumn: boolean;
// }

// // ==================== PREVIEW COMPONENT ====================
// const FormPreview: React.FC<{ data: PreviewData; onBack: () => void }> = ({
//   data,
//   onBack,
// }) => {
//   const sortedRatings = Object.keys(data.ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});

//   const handleRatingSelect = (questionNumber: number, rating: number) => {
//     setSelectedRatings((prev) => ({ ...prev, [questionNumber]: rating }));
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-5xl mx-auto px-4">
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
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
//                 {data.templateName || "Employee Self-assessment Form"}
//               </h1>
//               <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
//             </div>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-2">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Rating Scale Section */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//           <div className="p-6">
//             <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//               <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//               <span className="text-xs text-gray-400 ml-2">
//                 ({sortedRatings.length} levels)
//               </span>
//             </h2>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {data.ratingScale[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Assessment Subject Table - Click to select rating */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
//           <div className="bg-gray-100 px-4 py-3 border-b">
//             <h3 className="font-semibold text-gray-700">Assessment Subject</h3>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full border-collapse border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-50">
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-16"
//                   >
//                     No
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                   >
//                     Assessment Subject
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     Yes
//                   </th>
//                   <th
//                     rowSpan={2}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                   >
//                     No
//                   </th>
//                   <th
//                     colSpan={sortedRatings.length}
//                     className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                   >
//                     Rating
//                   </th>
//                 </tr>
//                 <tr className="bg-gray-50">
//                   {sortedRatings.map((rating) => (
//                     <th
//                       key={rating}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       {rating}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody>
//                 {data.criteria.map((item, idx) => {
//                   const currentRating = selectedRatings[item.questionNumber];
//                   return (
//                     <tr key={idx} className="hover:bg-gray-50">
//                       <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                         {item.questionNumber}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                         {item.questionText}
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                           readOnly
//                         />
//                       </td>
//                       <td className="border border-gray-300 px-4 py-2 text-center">
//                         <input
//                           type="checkbox"
//                           className="w-4 h-4 rounded border-gray-300"
//                           readOnly
//                         />
//                       </td>
//                       {sortedRatings.map((rating) => (
//                         <td
//                           key={rating}
//                           className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-gray-100"
//                           onClick={() =>
//                             handleRatingSelect(item.questionNumber, rating)
//                           }
//                         >
//                           <div className="w-6 h-6 flex items-center justify-center mx-auto">
//                             {currentRating === rating && (
//                               <CheckCircle className="w-5 h-5 text-[#044f76]" />
//                             )}
//                           </div>
//                         </td>
//                       ))}
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Score Explanation with full descriptions */}
//         {data.scoreExplanations.length > 0 && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
//                 <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                 Explanation
//               </h2>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-gray-50"
//                   >
//                     <div className="flex items-center gap-3 mb-2">
//                       <span className="font-bold text-lg text-blue-600">
//                         {exp.minScore}-{exp.maxScore}%
//                       </span>
//                       <span className="font-semibold text-gray-800">
//                         {exp.label}
//                       </span>
//                     </div>
//                     <p className="text-sm text-gray-600">{exp.description}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Formula */}
//         {data.formula && (
//           <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
//             <div className="p-6">
//               <h2 className="text-base font-medium text-gray-800 mb-2 flex items-center gap-2">
//                 <Calculator className="w-4 h-4 text-blue-500" /> Calculation
//                 Formula
//               </h2>
//               <div className="p-3 bg-blue-50 rounded-lg">
//                 <code className="text-sm font-mono text-blue-600">
//                   {data.formula.formula}
//                 </code>
//               </div>
//             </div>
//           </div>
//         )}

//         <div className="flex justify-end mt-6">
//           <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58]">
//             <Save className="w-4 h-4 inline mr-2" /> Submit Assessment
//           </button>
//         </div>
//         <div className="text-center text-xs text-gray-400 py-6">
//           ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         }
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);
//   const previewData: PreviewData = {
//     templateName: name,
//     description,
//     instructions,
//     criteria,
//     ratingScale,
//     scoreExplanations: selectedScoreExplanationData,
//     formula: selectedFormulaData,
//     includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <FormPreview data={previewData} onBack={() => setPreviewMode(false)} />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="space-y-3">
//                         {selectedScoreExplanationData.map((exp, idx) => (
//                           <div
//                             key={idx}
//                             className="border border-blue-200 rounded-lg p-3 bg-white"
//                           >
//                             <div className="flex items-center gap-3 mb-2">
//                               <span className="font-bold text-lg text-blue-600">
//                                 {exp.minScore}-{exp.maxScore}%
//                               </span>
//                               <span className="font-semibold text-gray-800">
//                                 {exp.label}
//                               </span>
//                             </div>
//                             <p className="text-sm text-gray-600">
//                               {exp.description}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div key={idx} className="text-sm">
//                           <span className="font-medium">
//                             {exp.minScore}-{exp.maxScore}%:
//                           </span>{" "}
//                           {exp.label}
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <code className="text-sm font-mono bg-gray-100 p-2 rounded block">
//                       {selectedFormulaData.formula}
//                     </code>
//                     {selectedFormulaData.description && (
//                       <p className="text-xs text-gray-500 mt-2">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 since we have header button */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm;

// // src/features/selfAssessment/SelfAssessmentTemplateForm.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";
// import SelfAssessmentFormPreview from "./SelfAssessmentFormPreview";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: ScoreExplanation[];
//   includeYesNoColumn: boolean;
// }

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.ratingScaleId)
//         setSelectedScoreExplanationId(existingTemplate.ratingScaleId);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         }
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };
//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       ratingScaleId: selectedScoreExplanationId,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);

//   // Prepare preview data for SelfAssessmentFormPreview
//   const previewData: PreviewData = {
//     id: templateId || 0,
//     name: name,
//     description: description,
//     instructions: instructions,
//     criteria: criteria,
//     ratingScale: ratingScale,
//     ratingScaleId: selectedScoreExplanationId,
//     formulaConfigId: selectedFormulaId,
//     scoreExplanations: selectedScoreExplanationData,
//     includeYesNoColumn: includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <SelfAssessmentFormPreview
//         data={previewData}
//         onBack={() => setPreviewMode(false)}
//         readOnly={true}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="space-y-3">
//                         {selectedScoreExplanationData.map((exp, idx) => (
//                           <div
//                             key={idx}
//                             className="border border-blue-200 rounded-lg p-3 bg-white"
//                           >
//                             <div className="flex items-center gap-3 mb-2">
//                               <span className="font-bold text-lg text-blue-600">
//                                 {exp.minScore}-{exp.maxScore}%
//                               </span>
//                               <span className="font-semibold text-gray-800">
//                                 {exp.label}
//                               </span>
//                             </div>
//                             <p className="text-sm text-gray-600">
//                               {exp.description}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div key={idx} className="text-sm">
//                           <span className="font-medium">
//                             {exp.minScore}-{exp.maxScore}%:
//                           </span>{" "}
//                           {exp.label}
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <code className="text-sm font-mono bg-gray-100 p-2 rounded block">
//                       {selectedFormulaData.formula}
//                     </code>
//                     {selectedFormulaData.description && (
//                       <p className="text-xs text-gray-500 mt-2">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm;

// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";
// import SelfAssessmentFormPreview from "./SelfAssessmentFormPreview";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: ScoreExplanation[];
//   includeYesNoColumn: boolean;
// }

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.ratingScaleId)
//         setSelectedScoreExplanationId(existingTemplate.ratingScaleId);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation from database
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];

//         // Handle different JSON structures
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         } else if (typeof definition === "object") {
//           // Handle object format where keys are rating values
//           Object.entries(definition).forEach(([key, value]: [string, any]) => {
//             if (typeof value === "object") {
//               explanations.push({
//                 minScore: value.minScore || 0,
//                 maxScore: value.maxScore || 100,
//                 label: value.label || key,
//                 description: value.description || "",
//               });
//             } else if (typeof value === "string") {
//               explanations.push({
//                 minScore: 0,
//                 maxScore: 100,
//                 label: value,
//                 description: "",
//               });
//             }
//           });
//         }

//         // Sort by minScore ascending
//         explanations.sort((a, b) => a.minScore - b.minScore);
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       ratingScaleId: selectedScoreExplanationId,
//       formulaConfigId: selectedFormulaId,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);

//   // Prepare preview data for SelfAssessmentFormPreview
//   const previewData: PreviewData = {
//     id: templateId || 0,
//     name: name,
//     description: description,
//     instructions: instructions,
//     criteria: criteria,
//     ratingScale: ratingScale,
//     ratingScaleId: selectedScoreExplanationId,
//     formulaConfigId: selectedFormulaId,
//     scoreExplanations: selectedScoreExplanationData,
//     includeYesNoColumn: includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <SelfAssessmentFormPreview
//         data={previewData}
//         onBack={() => setPreviewMode(false)}
//         readOnly={true}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="space-y-3">
//                         {selectedScoreExplanationData.map((exp, idx) => (
//                           <div
//                             key={idx}
//                             className="border border-blue-200 rounded-lg p-3 bg-white"
//                           >
//                             <div className="flex items-center gap-3 mb-2">
//                               <span className="font-bold text-lg text-blue-600">
//                                 {exp.minScore}-{exp.maxScore}%
//                               </span>
//                               <span className="font-semibold text-gray-800">
//                                 {exp.label}
//                               </span>
//                             </div>
//                             <p className="text-sm text-gray-600 leading-relaxed">
//                               {exp.description}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary - WITH LINE BY LINE SCORE EXPLANATION */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Summary Cards */}
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
//                 <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-blue-800">
//                     {totalCriteria}
//                   </p>
//                   <p className="text-xs text-blue-600">Total Criteria</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-amber-800">
//                     {criteria.filter((c) => c.questionType === "RATING").length}
//                   </p>
//                   <p className="text-xs text-amber-600">Rating Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-green-800">
//                     {criteria.filter((c) => c.questionType === "YES_NO").length}
//                   </p>
//                   <p className="text-xs text-green-600">Yes/No Questions</p>
//                 </div>
//                 <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-4 text-center">
//                   <p className="text-2xl font-bold text-purple-800">
//                     {criteria.filter((c) => c.questionType === "TEXT").length}
//                   </p>
//                   <p className="text-xs text-purple-600">Text Questions</p>
//                 </div>
//               </div>

//               {/* Summary Details */}
//               <div className="space-y-4">
//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                     Details
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
//                     <div>
//                       <span className="text-gray-500">Template Name:</span>{" "}
//                       <span className="font-medium">{name || "Not set"}</span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500">Description:</span>{" "}
//                       <span className="text-gray-600">
//                         {description || "—"}
//                       </span>
//                     </div>
//                     <div className="md:col-span-2">
//                       <span className="text-gray-500">Instructions:</span>{" "}
//                       <span className="text-gray-600">
//                         {instructions || "—"}
//                       </span>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="border rounded-xl p-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                   </h3>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-2 py-1 bg-gray-100 rounded-lg text-sm"
//                       >
//                         {rating}: {ratingScale[rating.toString()]}
//                       </div>
//                     ))}
//                   </div>
//                 </div>

//                 {/* ✅ FIXED: Score Explanation Section - Line by line with description */}
//                 {selectedScoreExplanationData.length > 0 && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
//                       <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                       Explanation
//                     </h3>
//                     <div className="space-y-3">
//                       {selectedScoreExplanationData.map((exp, idx) => (
//                         <div
//                           key={idx}
//                           className="border border-gray-200 rounded-lg p-3 bg-gradient-to-r from-gray-50 to-white hover:shadow-sm transition-shadow"
//                         >
//                           <div className="flex items-center gap-3 mb-2">
//                             <span className="font-bold text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
//                               {exp.minScore}-{exp.maxScore}%
//                             </span>
//                             <span className="font-semibold text-gray-800">
//                               {exp.label}
//                             </span>
//                           </div>
//                           {exp.description && (
//                             <p className="text-sm text-gray-600 leading-relaxed pl-1">
//                               {exp.description}
//                             </p>
//                           )}
//                         </div>
//                       ))}
//                     </div>
//                     {/* Show selected scale name for reference */}
//                     {selectedScoreExplanationId &&
//                       selfAssessmentScales.find(
//                         (s) => s.id === selectedScoreExplanationId,
//                       ) && (
//                         <div className="mt-3 pt-2 border-t border-dashed border-gray-200">
//                           <p className="text-xs text-gray-400">
//                             Source:{" "}
//                             {
//                               selfAssessmentScales.find(
//                                 (s) => s.id === selectedScoreExplanationId,
//                               )?.name
//                             }
//                           </p>
//                         </div>
//                       )}
//                   </div>
//                 )}

//                 {/* Show message when no score explanation is selected */}
//                 {selectedScoreExplanationData.length === 0 &&
//                   selectedScoreExplanationId && (
//                     <div className="border rounded-xl p-4 bg-amber-50 border-amber-200">
//                       <div className="flex items-center gap-2 text-amber-700">
//                         <AlertCircle className="w-4 h-4" />
//                         <p className="text-sm">
//                           The selected score explanation data could not be
//                           loaded. Please check the rating scale configuration in
//                           the database.
//                         </p>
//                       </div>
//                     </div>
//                   )}

//                 {/* Show message when no score explanation is selected at all */}
//                 {!selectedScoreExplanationId && (
//                   <div className="border rounded-xl p-4 bg-gray-50">
//                     <div className="flex items-center gap-2 text-gray-500">
//                       <HelpCircle className="w-4 h-4" />
//                       <p className="text-sm">
//                         No score explanation selected. Please go back to Step 4
//                         and select a score explanation.
//                       </p>
//                     </div>
//                   </div>
//                 )}

//                 {selectedFormulaData && (
//                   <div className="border rounded-xl p-4">
//                     <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                       <Calculator className="w-4 h-4 text-blue-500" /> Formula
//                     </h3>
//                     <code className="text-sm font-mono bg-gray-100 p-2 rounded block">
//                       {selectedFormulaData.formula}
//                     </code>
//                     {selectedFormulaData.description && (
//                       <p className="text-xs text-gray-500 mt-2">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm; ျျ

// import React, { useState, useEffect, useMemo } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Save,
//   X,
//   Loader2,
//   FileText,
//   Plus,
//   Trash2,
//   AlertCircle,
//   CheckCircle,
//   Info,
//   Star,
//   ThumbsUp,
//   MessageSquare,
//   Copy,
//   Eye,
//   Settings,
//   ChevronUp,
//   ChevronDown,
//   HelpCircle,
//   ChevronRight,
//   Edit2,
//   Calculator,
//   Database,
//   ListChecks,
//   FileCheck,
//   ClipboardList,
// } from "lucide-react";
// import Toast from "../../components/Toast";
// import {
//   useCreateSelfAssessmentTemplateMutation,
//   useUpdateSelfAssessmentTemplateMutation,
//   useGetSelfAssessmentTemplateByIdQuery,
// } from "./selfAssessmentApi";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";
// import SelfAssessmentFormPreview from "./SelfAssessmentFormPreview";

// // ==================== PERMISSION CONSTANTS ====================
// const APPRAISAL_PERMISSIONS = {
//   CREATE: "Appraisal:CREATE",
// } as const;

// // ==================== DEFAULT CRITERIA (Excel Form Style) ====================
// const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
//   {
//     questionNumber: 1,
//     questionText: "I completed my assigned tasks on time",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 2,
//     questionText: "My work quality met expected standards",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 3,
//     questionText: "I communicated clearly with my team",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 4,
//     questionText: "I collaborated well with others",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 5,
//     questionText: "I followed company rules and processes",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 6,
//     questionText: "I tried to learn or improve my skills",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 7,
//     questionText: "I met my goals this period",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 8,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 9,
//     questionText: "I managed my time effectively",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 10,
//     questionText: "I delivered work with minimal errors",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 11,
//     questionText: "I supported my team members",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 12,
//     questionText: "I maintained a positive attitude",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 13,
//     questionText: "I was punctual and reliable",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 14,
//     questionText: "I contributed to team goals",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
//   {
//     questionNumber: 15,
//     questionText: "I am satisfied with my performance",
//     questionType: "RATING",
//     maxRating: 5,
//     isRequired: true,
//   },
// ];

// // ==================== STEP CONFIGURATION ====================
// const STEPS = [
//   {
//     id: 1,
//     name: "Basic Info",
//     icon: FileText,
//     description: "Template name, description and instructions",
//   },
//   {
//     id: 2,
//     name: "Criteria",
//     icon: ListChecks,
//     description: "Add evaluation criteria",
//   },
//   {
//     id: 3,
//     name: "Rating Scale",
//     icon: Star,
//     description: "Configure rating scale levels",
//   },
//   {
//     id: 4,
//     name: "Score Explanation",
//     icon: HelpCircle,
//     description: "Select score explanation from database",
//   },
//   {
//     id: 5,
//     name: "Calculation Formula",
//     icon: Calculator,
//     description: "Select formula from database",
//   },
//   {
//     id: 6,
//     name: "Preview",
//     icon: Eye,
//     description: "Review your form before saving",
//   },
// ];

// // ==================== SCORE EXPLANATION TYPE ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// // ==================== PREVIEW DATA ====================
// interface PreviewData {
//   id: number;
//   name: string;
//   description?: string;
//   instructions?: string;
//   criteria: SelfAssessmentQuestion[];
//   ratingScale: Record<string, string>;
//   ratingScaleId?: number;
//   formulaConfigId?: number;
//   scoreExplanations: ScoreExplanation[];
//   includeYesNoColumn: boolean;
// }

// // ==================== MAIN COMPONENT ====================
// const SelfAssessmentTemplateForm: React.FC = () => {
//   const navigate = useNavigate();
//   const { id } = useParams<{ id: string }>();
//   const templateId = id ? parseInt(id) : undefined;
//   const isEditMode = !!templateId;
//   const { user } = useSelector((state: RootState) => state.auth);

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);

//   // Step state
//   const [currentStep, setCurrentStep] = useState<number>(1);
//   const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
//   const [previewMode, setPreviewMode] = useState(false);

//   // Form state
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [instructions, setInstructions] = useState("");
//   const [criteria, setCriteria] =
//     useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
//   const [ratingScale, setRatingScale] = useState<Record<string, string>>({
//     "1": "Poor",
//     "2": "Fair",
//     "3": "Good",
//     "4": "Very Good",
//     "5": "Excellent",
//   });

//   const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
//   const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
//     useState<ScoreExplanation[]>([]);
//   const [selectedFormulaId, setSelectedFormulaId] = useState<
//     number | undefined
//   >(undefined);
//   const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
//   const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
//     {},
//   );

//   // API hooks
//   const [createTemplate, { isLoading: isCreating }] =
//     useCreateSelfAssessmentTemplateMutation();
//   const [updateTemplate, { isLoading: isUpdating }] =
//     useUpdateSelfAssessmentTemplateMutation();
//   const { data: existingTemplate, isLoading: isLoadingTemplate } =
//     useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
//   const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB, isLoading: isLoadingFormulas } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   const selfAssessmentScales = useMemo(() => {
//     if (!ratingScalesFromDB) return [];
//     return ratingScalesFromDB.filter(
//       (scale) => scale.type === "Self Assessment",
//     );
//   }, [ratingScalesFromDB]);

//   // Load existing data for edit mode
//   useEffect(() => {
//     if (existingTemplate && isEditMode) {
//       setName(existingTemplate.name);
//       setDescription(existingTemplate.description || "");
//       setInstructions(existingTemplate.instructions || "");
//       setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
//       if (existingTemplate.ratingScale)
//         setRatingScale(existingTemplate.ratingScale);
//       if (existingTemplate.ratingScaleId)
//         setSelectedScoreExplanationId(existingTemplate.ratingScaleId);
//       if (existingTemplate.formulaConfigId)
//         setSelectedFormulaId(existingTemplate.formulaConfigId);
//       setIncludeYesNoColumn(existingTemplate.includeYesNoColumn === true);
//       setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
//     }
//   }, [existingTemplate, isEditMode]);

//   // Load score explanation from database
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];

//         // Handle different JSON structures
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         } else if (typeof definition === "object") {
//           // Handle object format where keys are rating values
//           Object.entries(definition).forEach(([key, value]: [string, any]) => {
//             if (typeof value === "object") {
//               explanations.push({
//                 minScore: value.minScore || 0,
//                 maxScore: value.maxScore || 100,
//                 label: value.label || key,
//                 description: value.description || "",
//               });
//             } else if (typeof value === "string") {
//               explanations.push({
//                 minScore: 0,
//                 maxScore: 100,
//                 label: value,
//                 description: "",
//               });
//             }
//           });
//         }

//         // Sort by minScore ascending
//         explanations.sort((a, b) => a.minScore - b.minScore);
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

//   // Load formula
//   useEffect(() => {
//     if (selectedFormulaId && formulasFromDB) {
//       const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
//       if (formula) {
//         setSelectedFormulaData({
//           id: formula.id,
//           name: formula.name,
//           formula: formula.formula,
//           description: formula.description,
//           variables: formula.variables,
//           moduleType: formula.moduleType,
//           isDefault: formula.isDefault,
//         });
//       }
//     }
//   }, [selectedFormulaId, formulasFromDB]);

//   const canCreate = (): boolean => {
//     if (!user) return false;
//     if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
//     return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
//   };

//   // ==================== CRITERIA MANAGEMENT ====================
//   const addCriteria = () => {
//     const newNumber = criteria.length + 1;
//     const newCriteria: SelfAssessmentQuestion = {
//       questionNumber: newNumber,
//       questionText: "",
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     setCriteria([...criteria, newCriteria]);
//     setToast({ message: "New criteria added", type: "info" });
//   };

//   const updateCriteriaText = (index: number, text: string) => {
//     const updated = [...criteria];
//     updated[index].questionText = text;
//     setCriteria(updated);
//   };

//   const removeCriteria = (index: number) => {
//     if (criteria.length === 1) {
//       setToast({
//         message: "You must have at least one criteria",
//         type: "error",
//       });
//       return;
//     }
//     const updated = criteria.filter((_, i) => i !== index);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria removed", type: "info" });
//   };

//   const moveCriteria = (index: number, direction: "up" | "down") => {
//     if (direction === "up" && index === 0) return;
//     if (direction === "down" && index === criteria.length - 1) return;
//     const updated = [...criteria];
//     const temp = updated[index];
//     updated[index] = updated[direction === "up" ? index - 1 : index + 1];
//     updated[direction === "up" ? index - 1 : index + 1] = temp;
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//   };

//   const duplicateCriteria = (index: number) => {
//     const original = criteria[index];
//     const duplicated: SelfAssessmentQuestion = {
//       ...original,
//       questionNumber: criteria.length + 1,
//       questionText: `${original.questionText} (Copy)`,
//       questionType: "RATING",
//       maxRating: 5,
//       isRequired: true,
//     };
//     const updated = [...criteria];
//     updated.splice(index + 1, 0, duplicated);
//     updated.forEach((q, i) => (q.questionNumber = i + 1));
//     setCriteria(updated);
//     setToast({ message: "Criteria duplicated", type: "info" });
//   };

//   // ==================== RATING SCALE MANAGEMENT ====================
//   const addRatingLevel = () => {
//     const ratings = Object.keys(ratingScale)
//       .map(Number)
//       .sort((a, b) => a - b);
//     const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
//     const newRating = maxRating + 1;
//     setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
//   };

//   const updateRatingLevel = (rating: string, label: string) => {
//     setRatingScale({ ...ratingScale, [rating]: label });
//   };

//   const removeRatingLevel = (rating: string) => {
//     if (Object.keys(ratingScale).length <= 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return;
//     }
//     const newScale = { ...ratingScale };
//     delete newScale[rating];
//     setRatingScale(newScale);
//   };

//   // ==================== VALIDATION ====================
//   const validateStep1 = (): boolean => {
//     if (!name.trim()) {
//       setErrors({ name: "Template name is required" });
//       return false;
//     }
//     if (name.length < 3) {
//       setErrors({ name: "Template name must be at least 3 characters" });
//       return false;
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 1]));
//     return true;
//   };

//   const validateStep2 = (): boolean => {
//     if (criteria.length === 0) {
//       setErrors({ criteria: "At least one criteria is required" });
//       return false;
//     }
//     for (let i = 0; i < criteria.length; i++) {
//       if (!criteria[i].questionText.trim()) {
//         setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
//         return false;
//       }
//     }
//     setErrors({});
//     setCompletedSteps((prev) => new Set([...prev, 2]));
//     return true;
//   };

//   const validateStep3 = (): boolean => {
//     if (Object.keys(ratingScale).length < 2) {
//       setToast({
//         message: "Rating scale must have at least 2 levels",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 3]));
//     return true;
//   };

//   const validateStep4 = (): boolean => {
//     if (!selectedScoreExplanationId) {
//       setToast({ message: "Please select a score explanation", type: "error" });
//       return false;
//     }
//     if (selectedScoreExplanationData.length === 0) {
//       setToast({
//         message: "Selected score explanation has no data",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 4]));
//     return true;
//   };

//   const validateStep5 = (): boolean => {
//     if (!selectedFormulaId) {
//       setToast({
//         message: "Please select a calculation formula",
//         type: "error",
//       });
//       return false;
//     }
//     setCompletedSteps((prev) => new Set([...prev, 5]));
//     return true;
//   };

//   const goToNextStep = () => {
//     if (currentStep === 1 && validateStep1()) setCurrentStep(2);
//     else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
//     else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
//     else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
//     else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
//   };

//   const goToPreviousStep = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   const goToStep = (step: number) => {
//     if (step === 1) setCurrentStep(1);
//     else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
//     else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
//     else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
//     else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
//     else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
//   };

//   const isSubmitting = isCreating || isUpdating;

//   const handleSubmit = async () => {
//     if (
//       !validateStep1() ||
//       !validateStep2() ||
//       !validateStep3() ||
//       !validateStep4() ||
//       !validateStep5()
//     ) {
//       setToast({
//         message: "Please complete all steps correctly",
//         type: "error",
//       });
//       return;
//     }
//     if (!canCreate()) {
//       setToast({
//         message: "You don't have permission to create templates",
//         type: "error",
//       });
//       return;
//     }

//     const finalCriteria = criteria.map((c) => ({
//       ...c,
//       questionType: "RATING" as const,
//       maxRating: 5,
//       isRequired: true,
//     }));

//     const requestData = {
//       name,
//       description: description || undefined,
//       instructions: instructions || undefined,
//       questions: finalCriteria,
//       ratingScale,
//       ratingScaleId: selectedScoreExplanationId,
//       formulaConfigId: selectedFormulaId,
//       includeYesNoColumn: includeYesNoColumn,
//     };

//     try {
//       if (isEditMode) {
//         await updateTemplate({ id: templateId!, data: requestData }).unwrap();
//         setToast({
//           message: "Template updated successfully!",
//           type: "success",
//         });
//       } else {
//         await createTemplate(requestData).unwrap();
//         setToast({
//           message: "Template created successfully!",
//           type: "success",
//         });
//       }
//       setTimeout(() => navigate("/self-assessment"), 1500);
//     } catch (error: any) {
//       setToast({
//         message: error.data?.message || "Failed to save template",
//         type: "error",
//       });
//     }
//   };

//   const pluralize = (
//     count: number,
//     singular: string,
//     plural: string,
//   ): string => {
//     return count === 1 ? singular : plural;
//   };

//   if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
//     return (
//       <div className="flex justify-center items-center h-96">
//         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
//       </div>
//     );
//   }

//   const totalCriteria = criteria.length;
//   const isStepComplete = (step: number): boolean => {
//     if (step === 1) return !!name && name.length >= 3;
//     if (step === 2)
//       return (
//         criteria.length > 0 && criteria.every((c) => c.questionText.trim())
//       );
//     if (step === 3) return Object.keys(ratingScale).length >= 2;
//     if (step === 4)
//       return (
//         !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
//       );
//     if (step === 5) return !!selectedFormulaId;
//     return false;
//   };

//   const sortedRatings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => a - b);

//   // Prepare preview data for SelfAssessmentFormPreview
//   const previewData: PreviewData = {
//     id: templateId || 0,
//     name: name,
//     description: description,
//     instructions: instructions,
//     criteria: criteria,
//     ratingScale: ratingScale,
//     ratingScaleId: selectedScoreExplanationId,
//     formulaConfigId: selectedFormulaId,
//     scoreExplanations: selectedScoreExplanationData,
//     includeYesNoColumn: includeYesNoColumn,
//   };

//   const showPreviewButton = currentStep === 6;

//   if (previewMode) {
//     return (
//       <SelfAssessmentFormPreview
//         data={previewData}
//         onBack={() => setPreviewMode(false)}
//         readOnly={true}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
//       <div className="max-w-6xl mx-auto px-4 py-6">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* Header - with Preview Button */}
//         <div className="flex items-center justify-between mb-6">
//           <button
//             onClick={() => navigate("/self-assessment")}
//             className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           {showPreviewButton && (
//             <button
//               type="button"
//               onClick={() => setPreviewMode(true)}
//               className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
//             >
//               <Eye className="w-4 h-4" /> Preview Form
//             </button>
//           )}
//         </div>

//         <div className="mb-6">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
//               <FileText className="w-8 h-8 text-white" />
//             </div>
//             <div>
//               <h1 className="text-2xl font-bold text-gray-800">
//                 {isEditMode
//                   ? "Edit Self Assessment Template"
//                   : "Create Self Assessment Template"}
//               </h1>
//               <p className="text-gray-500 mt-0.5">
//                 {isEditMode
//                   ? "Update your self-assessment form"
//                   : "Create a new self-assessment form for employees"}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Step Progress Bar */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             {STEPS.map((step, index) => {
//               const Icon = step.icon;
//               const isCompleted = completedSteps.has(step.id);
//               const isCurrent = currentStep === step.id;
//               const isCompleteStatus = isStepComplete(step.id);
//               return (
//                 <React.Fragment key={step.id}>
//                   <button
//                     onClick={() => goToStep(step.id)}
//                     disabled={!isCompleteStatus && step.id > currentStep}
//                     className="flex flex-col items-center gap-1 group disabled:opacity-50"
//                   >
//                     <div
//                       className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
//                     >
//                       {(isCompleted || isCompleteStatus) && !isCurrent ? (
//                         <CheckCircle className="w-6 h-6 text-white" />
//                       ) : (
//                         <Icon
//                           className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
//                         />
//                       )}
//                     </div>
//                     <span
//                       className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
//                     >
//                       {step.name}
//                     </span>
//                     <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
//                       {step.description}
//                     </p>
//                   </button>
//                   {index < STEPS.length - 1 && (
//                     <div
//                       className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
//                     />
//                   )}
//                 </React.Fragment>
//               );
//             })}
//           </div>
//         </div>

//         {/* Step 1: Basic Information */}
//         {currentStep === 1 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-[#044f76]/10 rounded-xl">
//                   <FileText className="w-6 h-6 text-[#044f76]" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Basic Information
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Set up the basic details for your self-assessment form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-5">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Template Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={name}
//                     onChange={(e) => {
//                       setName(e.target.value);
//                       setErrors((prev) => ({ ...prev, name: undefined }));
//                     }}
//                     className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
//                     placeholder="e.g., 2025 Employee Self-Assessment"
//                   />
//                   {errors.name && (
//                     <p className="mt-1 text-sm text-red-500">{errors.name}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Description
//                   </label>
//                   <textarea
//                     value={description}
//                     onChange={(e) => setDescription(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Brief description of this assessment form..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1.5">
//                     Instructions for Employees
//                   </label>
//                   <textarea
//                     value={instructions}
//                     onChange={(e) => setInstructions(e.target.value)}
//                     rows={3}
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
//                     placeholder="Instructions for employees filling out this form..."
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 2: Criteria */}
//         {currentStep === 2 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex justify-between items-start mb-6">
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
//                     <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
//                     Criteria
//                   </h2>
//                   <p className="text-sm text-gray-500 mt-1">
//                     Define what aspects will be evaluated
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={addCriteria}
//                   className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
//                 >
//                   <Plus className="w-4 h-4" /> Add Criteria
//                 </button>
//               </div>

//               {/* Yes/No Column Toggle */}
//               <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
//                 <label className="flex items-center gap-3 cursor-pointer">
//                   <input
//                     type="checkbox"
//                     checked={includeYesNoColumn}
//                     onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
//                     className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
//                   />
//                   <div>
//                     <span className="font-medium text-gray-800">
//                       Include Yes/No Column
//                     </span>
//                     <p className="text-xs text-gray-500 mt-0.5">
//                       When checked, each criteria will have Yes/No options in
//                       the form
//                     </p>
//                   </div>
//                 </label>
//               </div>

//               {errors.criteria && (
//                 <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
//                   <AlertCircle className="w-4 h-4" /> {errors.criteria}
//                 </div>
//               )}

//               {criteria.length === 0 ? (
//                 <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
//                   <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
//                   <p className="font-medium text-gray-500">
//                     No criteria added yet
//                   </p>
//                   <p className="text-sm mt-1">
//                     Click "Add Criteria" to create your assessment form
//                   </p>
//                 </div>
//               ) : (
//                 <div className="border rounded-xl overflow-hidden">
//                   <div className="bg-gray-50 border-b px-4 py-3">
//                     <div className="flex items-center gap-3">
//                       <div className="w-16 text-center text-xs font-medium text-gray-500">
//                         #
//                       </div>
//                       <div className="flex-1 text-xs font-medium text-gray-500">
//                         Criteria Name
//                       </div>
//                       <div className="w-24 text-center text-xs font-medium text-gray-500">
//                         Actions
//                       </div>
//                     </div>
//                   </div>
//                   <div className="divide-y divide-gray-100">
//                     {criteria.map((item, index) => (
//                       <div key={index} className="px-4 py-3 hover:bg-gray-50">
//                         <div className="flex items-center gap-3">
//                           <div className="w-16 text-center">
//                             <div className="flex items-center justify-center gap-1">
//                               <button
//                                 onClick={() => moveCriteria(index, "up")}
//                                 disabled={index === 0}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronUp className="w-3 h-3" />
//                               </button>
//                               <span className="text-sm font-medium text-gray-500 min-w-[24px]">
//                                 {item.questionNumber}
//                               </span>
//                               <button
//                                 onClick={() => moveCriteria(index, "down")}
//                                 disabled={index === criteria.length - 1}
//                                 className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
//                               >
//                                 <ChevronDown className="w-3 h-3" />
//                               </button>
//                             </div>
//                           </div>
//                           <div className="flex-1">
//                             <input
//                               type="text"
//                               value={item.questionText}
//                               onChange={(e) =>
//                                 updateCriteriaText(index, e.target.value)
//                               }
//                               className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
//                               placeholder="Enter criteria name..."
//                             />
//                           </div>
//                           <div className="w-24 text-center flex items-center justify-center gap-1">
//                             <button
//                               onClick={() => duplicateCriteria(index)}
//                               className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
//                             >
//                               <Copy className="w-4 h-4" />
//                             </button>
//                             <button
//                               onClick={() => removeCriteria(index)}
//                               className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {criteria.length > 0 && (
//                 <div className="mt-4 flex gap-4 text-xs text-gray-500">
//                   <span>
//                     📋 Total: {totalCriteria}{" "}
//                     {pluralize(totalCriteria, "criteria", "criteria")}
//                   </span>
//                   {includeYesNoColumn && (
//                     <span className="text-green-600">
//                       ✓ Yes/No column will be shown
//                     </span>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {/* Step 3: Rating Scale */}
//         {currentStep === 3 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-amber-100 rounded-xl">
//                   <Star className="w-6 h-6 text-amber-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Rating Scale
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Configure the rating scale levels for this form
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <div className="flex items-center gap-2">
//                     <Star className="w-4 h-4 text-amber-500" />
//                     <label className="text-sm font-medium text-gray-700">
//                       Rating Scale Levels
//                     </label>
//                     <span className="text-xs text-gray-400">
//                       ({Object.keys(ratingScale).length} levels)
//                     </span>
//                   </div>
//                   <button
//                     type="button"
//                     onClick={addRatingLevel}
//                     className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
//                   >
//                     <Plus className="w-3.5 h-3.5" /> Add Level
//                   </button>
//                 </div>
//                 <div className="space-y-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="border rounded-lg p-3 bg-white group"
//                     >
//                       <div className="flex items-center gap-3">
//                         <div className="w-20">
//                           <span className="font-medium text-gray-700">
//                             Mark {rating}
//                           </span>
//                         </div>
//                         <div className="flex-1">
//                           <input
//                             type="text"
//                             value={ratingScale[rating.toString()]}
//                             onChange={(e) =>
//                               updateRatingLevel(
//                                 rating.toString(),
//                                 e.target.value,
//                               )
//                             }
//                             className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
//                             placeholder={`Level ${rating} description`}
//                           />
//                         </div>
//                         <button
//                           onClick={() => removeRatingLevel(rating.toString())}
//                           className="text-red-400 hover:text-red-600"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//                 <div className="pt-4 border-t">
//                   <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
//                     <Eye className="w-4 h-4" /> Preview
//                   </h4>
//                   <div className="flex flex-wrap gap-2">
//                     {sortedRatings.map((rating) => (
//                       <div
//                         key={rating}
//                         className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                       >
//                         <div className="font-bold text-lg text-amber-700">
//                           {rating}
//                         </div>
//                         <div className="text-xs text-gray-600">
//                           {ratingScale[rating.toString()]}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 4: Score Explanation */}
//         {currentStep === 4 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-purple-100 rounded-xl">
//                   <HelpCircle className="w-6 h-6 text-purple-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Score Explanation
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a score explanation from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Score Explanation <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedScoreExplanationId || ""}
//                     onChange={(e) =>
//                       setSelectedScoreExplanationId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select score explanation --</option>
//                     {selfAssessmentScales.map((scale) => (
//                       <option key={scale.id} value={scale.id}>
//                         {scale.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 {selectedScoreExplanationId &&
//                   selectedScoreExplanationData.length > 0 && (
//                     <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
//                       <div className="flex items-center gap-2 mb-4">
//                         <Database className="w-5 h-5 text-blue-600" />
//                         <h4 className="text-md font-semibold text-gray-800">
//                           Score Explanation Preview
//                         </h4>
//                       </div>
//                       <div className="space-y-3">
//                         {selectedScoreExplanationData.map((exp, idx) => (
//                           <div
//                             key={idx}
//                             className="border border-blue-200 rounded-lg p-3 bg-white"
//                           >
//                             <div className="flex items-center gap-3 mb-2">
//                               <span className="font-bold text-lg text-blue-600">
//                                 {exp.minScore}-{exp.maxScore}%
//                               </span>
//                               <span className="font-semibold text-gray-800">
//                                 {exp.label}
//                               </span>
//                             </div>
//                             <p className="text-sm text-gray-600 leading-relaxed">
//                               {exp.description}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 5: Calculation Formula */}
//         {currentStep === 5 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-blue-100 rounded-xl">
//                   <Calculator className="w-6 h-6 text-blue-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Calculation Formula
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Select a formula from the database
//                   </p>
//                 </div>
//               </div>
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-2">
//                     Formula <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={selectedFormulaId || ""}
//                     onChange={(e) =>
//                       setSelectedFormulaId(
//                         e.target.value ? parseInt(e.target.value) : undefined,
//                       )
//                     }
//                     className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
//                   >
//                     <option value="">-- Select formula --</option>
//                     {formulasFromDB && formulasFromDB.length > 0 ? (
//                       formulasFromDB.map((formula) => (
//                         <option key={formula.id} value={formula.id}>
//                           {formula.name} {formula.isDefault ? "(Default)" : ""}
//                         </option>
//                       ))
//                     ) : (
//                       <option disabled>No formulas found</option>
//                     )}
//                   </select>
//                 </div>
//                 {selectedFormulaId && selectedFormulaData && (
//                   <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
//                     <div className="space-y-3">
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Formula Name
//                         </p>
//                         <p className="text-sm font-semibold text-gray-800">
//                           {selectedFormulaData.name}
//                         </p>
//                       </div>
//                       <div className="p-3 bg-white rounded-lg border">
//                         <p className="text-sm font-medium text-gray-700 mb-1">
//                           Expression
//                         </p>
//                         <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
//                           {selectedFormulaData.formula}
//                         </code>
//                       </div>
//                       {selectedFormulaData.description && (
//                         <div className="p-3 bg-white rounded-lg border">
//                           <p className="text-sm font-medium text-gray-700 mb-1">
//                             Description
//                           </p>
//                           <p className="text-sm text-gray-600">
//                             {selectedFormulaData.description}
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Step 6: Preview Summary */}
//         {currentStep === 6 && (
//           <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
//             <div className="p-6 md:p-8">
//               <div className="flex items-center gap-3 mb-6">
//                 <div className="p-2 bg-indigo-100 rounded-xl">
//                   <Eye className="w-6 h-6 text-indigo-500" />
//                 </div>
//                 <div>
//                   <h2 className="text-xl font-bold text-gray-800">
//                     Form Preview Summary
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Click the "Preview Form" button in the header to see the
//                     full form preview
//                   </p>
//                 </div>
//               </div>

//               {/* Template Details - LINE BY LINE */}
//               <div className="border-b border-gray-200 pb-4 mb-4">
//                 <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
//                   <FileText className="w-4 h-4 text-[#044f76]" /> Template
//                   Details
//                 </h3>
//                 <div className="space-y-2 text-sm">
//                   <div>
//                     <span className="text-gray-500 w-32 inline-block">
//                       Template Name:
//                     </span>
//                     <span className="font-medium text-gray-800">
//                       {name || "Not set"}
//                     </span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500 w-32 inline-block align-top">
//                       Description:
//                     </span>
//                     <span className="text-gray-600">{description || "—"}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500 w-32 inline-block align-top">
//                       Instructions:
//                     </span>
//                     <span className="text-gray-600">{instructions || "—"}</span>
//                   </div>
//                   <div>
//                     <span className="text-gray-500 w-32 inline-block">
//                       Total Criteria:
//                     </span>
//                     <span className="text-gray-700">
//                       {totalCriteria} questions
//                     </span>
//                   </div>
//                 </div>
//               </div>

//               {/* Rating Scale - FLEX WRAP WITH BADGES (ORIGINAL STYLE) */}
//               <div className="border-b border-gray-200 pb-4 mb-4">
//                 <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
//                   <Star className="w-4 h-4 text-amber-500" /> Rating Scale
//                 </h3>
//                 <div className="flex flex-wrap gap-2">
//                   {sortedRatings.map((rating) => (
//                     <div
//                       key={rating}
//                       className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
//                     >
//                       <div className="font-bold text-lg text-amber-700">
//                         {rating}
//                       </div>
//                       <div className="text-xs text-gray-600">
//                         {ratingScale[rating.toString()]}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Evaluation Criteria - LINE BY LINE (only question text, no rating badge) */}
//               <div className="border-b border-gray-200 pb-4 mb-4">
//                 <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
//                   <ListChecks className="w-4 h-4 text-green-600" /> Evaluation
//                   Criteria ({totalCriteria} items)
//                 </h3>
//                 <div className="space-y-2 text-sm max-h-80 overflow-y-auto pr-2">
//                   {criteria.map((item, idx) => (
//                     <div key={idx} className="flex items-start gap-3">
//                       <span className="text-gray-400 min-w-[30px]">
//                         {item.questionNumber}.{" "}
//                       </span>
//                       <span className="text-gray-700 flex-1">
//                         {item.questionText}
//                       </span>
//                     </div>
//                   ))}
//                   {includeYesNoColumn && (
//                     <div className="mt-2 text-xs text-green-600 pl-8">
//                       ✓ Yes/No column will be shown alongside ratings
//                     </div>
//                   )}
//                 </div>
//               </div>

//               {/* Score Explanation */}
//               {selectedScoreExplanationData.length > 0 && (
//                 <div className="border-b border-gray-200 pb-4 mb-4">
//                   <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
//                     <HelpCircle className="w-4 h-4 text-blue-500" /> Score
//                     Explanation
//                   </h3>
//                   <div className="space-y-3">
//                     {selectedScoreExplanationData.map((exp, idx) => (
//                       <div
//                         key={idx}
//                         className="border border-gray-200 rounded-lg p-3 bg-gradient-to-r from-gray-50 to-white"
//                       >
//                         <div className="flex items-center gap-3 mb-2">
//                           <span className="font-bold text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
//                             {exp.minScore}-{exp.maxScore}%
//                           </span>
//                           <span className="font-semibold text-gray-800">
//                             {exp.label}
//                           </span>
//                         </div>
//                         {exp.description && (
//                           <p className="text-sm text-gray-600 leading-relaxed pl-1">
//                             {exp.description}
//                           </p>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                   {selectedScoreExplanationId &&
//                     selfAssessmentScales.find(
//                       (s) => s.id === selectedScoreExplanationId,
//                     ) && (
//                       <div className="mt-3 pt-2 border-t border-dashed border-gray-200">
//                         <p className="text-xs text-gray-400">
//                           Source:{" "}
//                           {
//                             selfAssessmentScales.find(
//                               (s) => s.id === selectedScoreExplanationId,
//                             )?.name
//                           }
//                         </p>
//                       </div>
//                     )}
//                 </div>
//               )}

//               {/* Show message when no score explanation is selected */}
//               {selectedScoreExplanationData.length === 0 &&
//                 selectedScoreExplanationId && (
//                   <div className="border-b border-gray-200 pb-4 mb-4">
//                     <div className="flex items-center gap-2 text-amber-700 text-sm">
//                       <AlertCircle className="w-4 h-4" />
//                       <p>
//                         The selected score explanation data could not be loaded.
//                       </p>
//                     </div>
//                   </div>
//                 )}

//               {!selectedScoreExplanationId && (
//                 <div className="border-b border-gray-200 pb-4 mb-4">
//                   <div className="flex items-center gap-2 text-gray-500 text-sm">
//                     <HelpCircle className="w-4 h-4" />
//                     <p>
//                       No score explanation selected. Please go back to Step 4.
//                     </p>
//                   </div>
//                 </div>
//               )}

//               {/* Calculation Formula */}
//               {selectedFormulaData && (
//                 <div className="border-b border-gray-200 pb-4 mb-4">
//                   <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
//                     <Calculator className="w-4 h-4 text-blue-500" /> Calculation
//                     Formula
//                   </h3>
//                   <div className="text-sm">
//                     <div className="mb-1">
//                       <span className="text-gray-500 w-24 inline-block">
//                         Formula Name:
//                       </span>
//                       <span className="font-medium text-gray-800">
//                         {selectedFormulaData.name}
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-gray-500 w-24 inline-block align-top">
//                         Expression:
//                       </span>
//                       <code className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded inline-block">
//                         {selectedFormulaData.formula}
//                       </code>
//                     </div>
//                     {selectedFormulaData.description && (
//                       <p className="text-gray-500 text-xs mt-2 ml-24">
//                         {selectedFormulaData.description}
//                       </p>
//                     )}
//                   </div>
//                 </div>
//               )}

//               <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
//                 <div className="flex items-center gap-2 text-blue-700">
//                   <Eye className="w-4 h-4" />
//                   <p className="text-sm">
//                     Click the <strong>"Preview Form"</strong> button at the top
//                     right to see the complete form preview with all questions
//                     and layout.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Navigation Buttons - Hide in Step 6 */}
//         {currentStep !== 6 && (
//           <div className="flex justify-between mt-6">
//             <button
//               onClick={goToPreviousStep}
//               className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
//             >
//               ← Previous
//             </button>
//             <button
//               onClick={goToNextStep}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
//             >
//               Next Step <ChevronRight className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Submit button only in Step 6 */}
//         {currentStep === 6 && (
//           <div className="flex justify-end mt-6">
//             <button
//               onClick={handleSubmit}
//               disabled={isSubmitting}
//               className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
//             >
//               {isSubmitting ? (
//                 <Loader2 className="w-4 h-4 animate-spin" />
//               ) : (
//                 <Save className="w-4 h-4" />
//               )}
//               {isSubmitting
//                 ? "Saving..."
//                 : isEditMode
//                   ? "Update Template"
//                   : "Create Template"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentTemplateForm; confirm

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Save,
  X,
  Loader2,
  FileText,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Info,
  Star,
  ThumbsUp,
  MessageSquare,
  Copy,
  Eye,
  Settings,
  ChevronUp,
  ChevronDown,
  HelpCircle,
  ChevronRight,
  Edit2,
  Calculator,
  Database,
  ListChecks,
  FileCheck,
  ClipboardList,
  GitBranch,
} from "lucide-react";
import Toast from "../../components/Toast";
import {
  useCreateSelfAssessmentTemplateMutation,
  useUpdateSelfAssessmentTemplateMutation,
  useGetSelfAssessmentTemplateByIdQuery,
} from "./selfAssessmentApi";
import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";
import SelfAssessmentFormPreview from "./SelfAssessmentFormPreview";

// ==================== PERMISSION CONSTANTS ====================
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
} as const;

// ==================== DEFAULT CRITERIA (Excel Form Style) ====================
const DEFAULT_CRITERIA: SelfAssessmentQuestion[] = [
  {
    questionNumber: 1,
    questionText: "I completed my assigned tasks on time",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 2,
    questionText: "My work quality met expected standards",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 3,
    questionText: "I communicated clearly with my team",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 4,
    questionText: "I collaborated well with others",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 5,
    questionText: "I followed company rules and processes",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 6,
    questionText: "I tried to learn or improve my skills",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 7,
    questionText: "I met my goals this period",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 8,
    questionText: "I am satisfied with my performance",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 9,
    questionText: "I managed my time effectively",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 10,
    questionText: "I delivered work with minimal errors",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 11,
    questionText: "I supported my team members",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 12,
    questionText: "I maintained a positive attitude",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 13,
    questionText: "I was punctual and reliable",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 14,
    questionText: "I contributed to team goals",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
  {
    questionNumber: 15,
    questionText: "I am satisfied with my performance",
    questionType: "RATING",
    maxRating: 5,
    isRequired: true,
  },
];

// ==================== STEP CONFIGURATION ====================
const STEPS = [
  {
    id: 1,
    name: "Basic Info",
    icon: FileText,
    description: "Template name, description and instructions",
  },
  {
    id: 2,
    name: "Criteria",
    icon: ListChecks,
    description: "Add evaluation criteria",
  },
  {
    id: 3,
    name: "Rating Scale",
    icon: Star,
    description: "Configure rating scale levels",
  },
  {
    id: 4,
    name: "Score Explanation",
    icon: HelpCircle,
    description: "Select score explanation from database",
  },
  {
    id: 5,
    name: "Calculation Formula",
    icon: Calculator,
    description: "Select formula from database",
  },
  {
    id: 6,
    name: "Preview",
    icon: Eye,
    description: "Review your form before saving",
  },
];

// ==================== SCORE EXPLANATION TYPE ====================
interface ScoreExplanation {
  minScore: number;
  maxScore: number;
  label: string;
  description: string;
}

// ==================== PREVIEW DATA ====================
interface PreviewData {
  id: number;
  name: string;
  description?: string;
  instructions?: string;
  criteria: SelfAssessmentQuestion[];
  ratingScale: Record<string, string>;
  ratingScaleId?: number;
  formulaConfigId?: number;
  scoreExplanations: ScoreExplanation[];
  includeYesNoColumn: boolean;
}

// ==================== MAIN COMPONENT ====================
const SelfAssessmentTemplateForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const templateId = id ? parseInt(id) : undefined;
  const isEditMode = !!templateId;
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Step state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [previewMode, setPreviewMode] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [criteria, setCriteria] =
    useState<SelfAssessmentQuestion[]>(DEFAULT_CRITERIA);
  const [ratingScale, setRatingScale] = useState<Record<string, string>>({
    "1": "Poor",
    "2": "Fair",
    "3": "Good",
    "4": "Very Good",
    "5": "Excellent",
  });

  const [includeYesNoColumn, setIncludeYesNoColumn] = useState<boolean>(false);
  const [selectedScoreExplanationId, setSelectedScoreExplanationId] = useState<
    number | undefined
  >(undefined);
  const [selectedScoreExplanationData, setSelectedScoreExplanationData] =
    useState<ScoreExplanation[]>([]);
  const [selectedFormulaId, setSelectedFormulaId] = useState<
    number | undefined
  >(undefined);
  const [selectedFormulaData, setSelectedFormulaData] = useState<any>(null);
  const [errors, setErrors] = useState<{ name?: string; criteria?: string }>(
    {},
  );

  // ✅ NEW: State for version control checkbox
  const [createNewVersion, setCreateNewVersion] = useState<boolean>(false);

  // API hooks
  const [createTemplate, { isLoading: isCreating }] =
    useCreateSelfAssessmentTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] =
    useUpdateSelfAssessmentTemplateMutation();
  const { data: existingTemplate, isLoading: isLoadingTemplate } =
    useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !isEditMode });
  const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
    useGetRatingScalesQuery("Self Assessment");
  const { data: formulasFromDB, isLoading: isLoadingFormulas } =
    useGetFormulasByModuleQuery("SELF_ASSESSMENT");

  const selfAssessmentScales = useMemo(() => {
    if (!ratingScalesFromDB) return [];
    return ratingScalesFromDB.filter(
      (scale) => scale.type === "Self Assessment",
    );
  }, [ratingScalesFromDB]);

  // Load existing data for edit mode
  useEffect(() => {
    if (existingTemplate && isEditMode) {
      setName(existingTemplate.name);
      setDescription(existingTemplate.description || "");
      setInstructions(existingTemplate.instructions || "");
      setCriteria(existingTemplate.questions || DEFAULT_CRITERIA);
      if (existingTemplate.ratingScale)
        setRatingScale(existingTemplate.ratingScale);
      if (existingTemplate.ratingScaleId)
        setSelectedScoreExplanationId(existingTemplate.ratingScaleId);
      if (existingTemplate.formulaConfigId)
        setSelectedFormulaId(existingTemplate.formulaConfigId);
      setIncludeYesNoColumn(existingTemplate.includeYesNoColumn === true);
      // ✅ Set createNewVersion to false by default on edit
      setCreateNewVersion(false);
      setCompletedSteps(new Set([1, 2, 3, 4, 5, 6]));
    }
  }, [existingTemplate, isEditMode]);

  // Load score explanation from database
//   useEffect(() => {
//     if (selectedScoreExplanationId && ratingScalesFromDB) {
//       const selectedScale = ratingScalesFromDB.find(
//         (scale) => scale.id === selectedScoreExplanationId,
//       );
//       if (selectedScale?.scaleDefinition) {
//         const definition = selectedScale.scaleDefinition;
//         const explanations: ScoreExplanation[] = [];

//         // Handle different JSON structures
//         if (definition.ranges && Array.isArray(definition.ranges)) {
//           definition.ranges.forEach((range: any) => {
//             explanations.push({
//               minScore: range.min || 0,
//               maxScore: range.max || 100,
//               label: range.label || "",
//               description: range.description || "",
//             });
//           });
//         } else if (definition.levels && Array.isArray(definition.levels)) {
//           definition.levels.forEach((level: any) => {
//             explanations.push({
//               minScore: level.minScore || 0,
//               maxScore: level.maxScore || 100,
//               label: level.label || "",
//               description: level.description || "",
//             });
//           });
//         } else if (typeof definition === "object") {
//           // Handle object format where keys are rating values
//           Object.entries(definition).forEach(([key, value]: [string, any]) => {
//             if (typeof value === "object") {
//               explanations.push({
//                 minScore: value.minScore || 0,
//                 maxScore: value.maxScore || 100,
//                 label: value.label || key,
//                 description: value.description || "",
//               });
//             } else if (typeof value === "string") {
//               explanations.push({
//                 minScore: 0,
//                 maxScore: 100,
//                 label: value,
//                 description: "",
//               });
//             }
//           });
//         }

//         // Sort by minScore ascending
//         explanations.sort((a, b) => a.minScore - b.minScore);
//         setSelectedScoreExplanationData(explanations);
//       }
//     }
//   }, [selectedScoreExplanationId, ratingScalesFromDB]);

// Load score explanation from database
useEffect(() => {
  if (selectedScoreExplanationId && ratingScalesFromDB) {
    const selectedScale = ratingScalesFromDB.find(
      (scale) => scale.id === selectedScoreExplanationId,
    );
    
    if (selectedScale?.scaleDefinition) {
      const explanations: ScoreExplanation[] = [];
      
      // The scaleDefinition might be a string (JSON) or already an object
      let definition = selectedScale.scaleDefinition;
      
      // If it's a string, parse it
      if (typeof definition === 'string') {
        try {
          definition = JSON.parse(definition);
        } catch (e) {
          console.error('Failed to parse scaleDefinition JSON:', e);
          setSelectedScoreExplanationData([]);
          return;
        }
      }
      
      // Handle { ranges: [...] } format (from RatingScaleService)
      if (definition.ranges && Array.isArray(definition.ranges)) {
        definition.ranges.forEach((range: any) => {
          explanations.push({
            minScore: range.min || 0,
            maxScore: range.max || 100,
            label: range.label || '',
            description: range.description || '',
          });
        });
      }
      // Handle direct array format
      else if (Array.isArray(definition)) {
        definition.forEach((range: any) => {
          explanations.push({
            minScore: range.min || 0,
            maxScore: range.max || 100,
            label: range.label || '',
            description: range.description || '',
          });
        });
      }
      // Handle { levels: [...] } format
      else if (definition.levels && Array.isArray(definition.levels)) {
        definition.levels.forEach((level: any) => {
          explanations.push({
            minScore: level.minScore || 0,
            maxScore: level.maxScore || 100,
            label: level.label || '',
            description: level.description || '',
          });
        });
      }
      // Handle object format where keys are rating values
      else if (typeof definition === 'object' && !Array.isArray(definition)) {
        Object.entries(definition).forEach(([key, value]: [string, any]) => {
          if (key === 'ranges' || key === 'levels') return; // Skip metadata keys
          if (typeof value === 'object' && value !== null) {
            explanations.push({
              minScore: value.min || value.minScore || 0,
              maxScore: value.max || value.maxScore || 100,
              label: value.label || key,
              description: value.description || '',
            });
          }
        });
      }
      
      // Sort by minScore ascending
      explanations.sort((a, b) => a.minScore - b.minScore);
      
      console.log('✅ Parsed score explanations:', explanations.length, 'items');
      setSelectedScoreExplanationData(explanations);
    } else {
      console.warn('⚠️ Selected scale has no scaleDefinition');
      setSelectedScoreExplanationData([]);
    }
  }
}, [selectedScoreExplanationId, ratingScalesFromDB]);

  // Load formula
  useEffect(() => {
    if (selectedFormulaId && formulasFromDB) {
      const formula = formulasFromDB.find((f) => f.id === selectedFormulaId);
      if (formula) {
        setSelectedFormulaData({
          id: formula.id,
          name: formula.name,
          formula: formula.formula,
          description: formula.description,
          variables: formula.variables,
          moduleType: formula.moduleType,
          isDefault: formula.isDefault,
        });
      }
    }
  }, [selectedFormulaId, formulasFromDB]);

  const canCreate = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
  };

  // ==================== CRITERIA MANAGEMENT ====================
  const addCriteria = () => {
    const newNumber = criteria.length + 1;
    const newCriteria: SelfAssessmentQuestion = {
      questionNumber: newNumber,
      questionText: "",
      questionType: "RATING",
      maxRating: 5,
      isRequired: true,
    };
    setCriteria([...criteria, newCriteria]);
    setToast({ message: "New criteria added", type: "info" });
  };

  const updateCriteriaText = (index: number, text: string) => {
    const updated = [...criteria];
    updated[index].questionText = text;
    setCriteria(updated);
  };

  const removeCriteria = (index: number) => {
    if (criteria.length === 1) {
      setToast({
        message: "You must have at least one criteria",
        type: "error",
      });
      return;
    }
    const updated = criteria.filter((_, i) => i !== index);
    updated.forEach((q, i) => (q.questionNumber = i + 1));
    setCriteria(updated);
    setToast({ message: "Criteria removed", type: "info" });
  };

  const moveCriteria = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === criteria.length - 1) return;
    const updated = [...criteria];
    const temp = updated[index];
    updated[index] = updated[direction === "up" ? index - 1 : index + 1];
    updated[direction === "up" ? index - 1 : index + 1] = temp;
    updated.forEach((q, i) => (q.questionNumber = i + 1));
    setCriteria(updated);
  };

  const duplicateCriteria = (index: number) => {
    const original = criteria[index];
    const duplicated: SelfAssessmentQuestion = {
      ...original,
      questionNumber: criteria.length + 1,
      questionText: `${original.questionText} (Copy)`,
      questionType: "RATING",
      maxRating: 5,
      isRequired: true,
    };
    const updated = [...criteria];
    updated.splice(index + 1, 0, duplicated);
    updated.forEach((q, i) => (q.questionNumber = i + 1));
    setCriteria(updated);
    setToast({ message: "Criteria duplicated", type: "info" });
  };

  // ==================== RATING SCALE MANAGEMENT ====================
  const addRatingLevel = () => {
    const ratings = Object.keys(ratingScale)
      .map(Number)
      .sort((a, b) => a - b);
    const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
    const newRating = maxRating + 1;
    setRatingScale({ ...ratingScale, [newRating]: `Level ${newRating}` });
  };

  const updateRatingLevel = (rating: string, label: string) => {
    setRatingScale({ ...ratingScale, [rating]: label });
  };

  const removeRatingLevel = (rating: string) => {
    if (Object.keys(ratingScale).length <= 2) {
      setToast({
        message: "Rating scale must have at least 2 levels",
        type: "error",
      });
      return;
    }
    const newScale = { ...ratingScale };
    delete newScale[rating];
    setRatingScale(newScale);
  };

  // ==================== VALIDATION ====================
  const validateStep1 = (): boolean => {
    if (!name.trim()) {
      setErrors({ name: "Template name is required" });
      return false;
    }
    if (name.length < 3) {
      setErrors({ name: "Template name must be at least 3 characters" });
      return false;
    }
    setErrors({});
    setCompletedSteps((prev) => new Set([...prev, 1]));
    return true;
  };

  const validateStep2 = (): boolean => {
    if (criteria.length === 0) {
      setErrors({ criteria: "At least one criteria is required" });
      return false;
    }
    for (let i = 0; i < criteria.length; i++) {
      if (!criteria[i].questionText.trim()) {
        setErrors({ criteria: `Criteria ${i + 1}: Text is required` });
        return false;
      }
    }
    setErrors({});
    setCompletedSteps((prev) => new Set([...prev, 2]));
    return true;
  };

  const validateStep3 = (): boolean => {
    if (Object.keys(ratingScale).length < 2) {
      setToast({
        message: "Rating scale must have at least 2 levels",
        type: "error",
      });
      return false;
    }
    setCompletedSteps((prev) => new Set([...prev, 3]));
    return true;
  };

  const validateStep4 = (): boolean => {
    if (!selectedScoreExplanationId) {
      setToast({ message: "Please select a score explanation", type: "error" });
      return false;
    }
    if (selectedScoreExplanationData.length === 0) {
      setToast({
        message: "Selected score explanation has no data",
        type: "error",
      });
      return false;
    }
    setCompletedSteps((prev) => new Set([...prev, 4]));
    return true;
  };

  const validateStep5 = (): boolean => {
    if (!selectedFormulaId) {
      setToast({
        message: "Please select a calculation formula",
        type: "error",
      });
      return false;
    }
    setCompletedSteps((prev) => new Set([...prev, 5]));
    return true;
  };

  const goToNextStep = () => {
    if (currentStep === 1 && validateStep1()) setCurrentStep(2);
    else if (currentStep === 2 && validateStep2()) setCurrentStep(3);
    else if (currentStep === 3 && validateStep3()) setCurrentStep(4);
    else if (currentStep === 4 && validateStep4()) setCurrentStep(5);
    else if (currentStep === 5 && validateStep5()) setCurrentStep(6);
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const goToStep = (step: number) => {
    if (step === 1) setCurrentStep(1);
    else if (step === 2 && isStepComplete(1)) setCurrentStep(2);
    else if (step === 3 && isStepComplete(2)) setCurrentStep(3);
    else if (step === 4 && isStepComplete(3)) setCurrentStep(4);
    else if (step === 5 && isStepComplete(4)) setCurrentStep(5);
    else if (step === 6 && isStepComplete(5)) setCurrentStep(6);
  };

  const isSubmitting = isCreating || isUpdating;

  const handleSubmit = async () => {
    if (
      !validateStep1() ||
      !validateStep2() ||
      !validateStep3() ||
      !validateStep4() ||
      !validateStep5()
    ) {
      setToast({
        message: "Please complete all steps correctly",
        type: "error",
      });
      return;
    }
    if (!canCreate()) {
      setToast({
        message: "You don't have permission to create templates",
        type: "error",
      });
      return;
    }

    const finalCriteria = criteria.map((c) => ({
      ...c,
      questionType: "RATING" as const,
      maxRating: 5,
      isRequired: true,
    }));

    const requestData = {
      name,
      description: description || undefined,
      instructions: instructions || undefined,
      questions: finalCriteria,
      ratingScale,
      ratingScaleId: selectedScoreExplanationId,
      formulaConfigId: selectedFormulaId,
      includeYesNoColumn: includeYesNoColumn,
    };

    try {
      if (isEditMode) {
        // ✅ If createNewVersion is true, we need to create a new template
        // For now, the backend handles version update automatically
        // We can pass a flag to indicate new version creation
        const updateData = {
          ...requestData,
          createNewVersion: createNewVersion, // Pass the flag
        };
        await updateTemplate({ id: templateId!, data: updateData }).unwrap();
        setToast({
          message: createNewVersion
            ? "Template updated with new version successfully!"
            : "Template updated successfully!",
          type: "success",
        });
      } else {
        await createTemplate(requestData).unwrap();
        setToast({
          message: "Template created successfully!",
          type: "success",
        });
      }
      setTimeout(() => navigate("/self-assessment"), 1500);
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to save template",
        type: "error",
      });
    }
  };

  const pluralize = (
    count: number,
    singular: string,
    plural: string,
  ): string => {
    return count === 1 ? singular : plural;
  };

  if (isLoadingTemplate || isLoadingScales || isLoadingFormulas) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  const totalCriteria = criteria.length;
  const isStepComplete = (step: number): boolean => {
    if (step === 1) return !!name && name.length >= 3;
    if (step === 2)
      return (
        criteria.length > 0 && criteria.every((c) => c.questionText.trim())
      );
    if (step === 3) return Object.keys(ratingScale).length >= 2;
    if (step === 4)
      return (
        !!selectedScoreExplanationId && selectedScoreExplanationData.length > 0
      );
    if (step === 5) return !!selectedFormulaId;
    return false;
  };

  const sortedRatings = Object.keys(ratingScale)
    .map(Number)
    .sort((a, b) => a - b);

  // Prepare preview data for SelfAssessmentFormPreview
  const previewData: PreviewData = {
    id: templateId || 0,
    name: name,
    description: description,
    instructions: instructions,
    criteria: criteria,
    ratingScale: ratingScale,
    ratingScaleId: selectedScoreExplanationId,
    formulaConfigId: selectedFormulaId,
    scoreExplanations: selectedScoreExplanationData,
    includeYesNoColumn: includeYesNoColumn,
  };

  const showPreviewButton = currentStep === 6;

  if (previewMode) {
    return (
      <SelfAssessmentFormPreview
        data={previewData}
        onBack={() => setPreviewMode(false)}
        readOnly={true}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header - with Preview Button */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/self-assessment")}
            className="flex items-center gap-2 text-gray-500 hover:text-[#044f76] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Templates
          </button>
          {showPreviewButton && (
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2 shadow-md"
            >
              <Eye className="w-4 h-4" /> Preview Form
            </button>
          )}
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-[#044f76] to-[#033a58] rounded-2xl shadow-lg">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {isEditMode
                  ? "Edit Self Assessment Template"
                  : "Create Self Assessment Template"}
              </h1>
              <p className="text-gray-500 mt-0.5">
                {isEditMode
                  ? "Update your self-assessment form"
                  : "Create a new self-assessment form for employees"}
              </p>
            </div>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = completedSteps.has(step.id);
              const isCurrent = currentStep === step.id;
              const isCompleteStatus = isStepComplete(step.id);
              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => goToStep(step.id)}
                    disabled={!isCompleteStatus && step.id > currentStep}
                    className="flex flex-col items-center gap-1 group disabled:opacity-50"
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${isCurrent ? "bg-[#044f76] ring-4 ring-[#044f76]/20 scale-110" : ""} ${isCompleted || isCompleteStatus ? "bg-green-500" : ""} ${!isCurrent && !isCompleted && !isCompleteStatus ? "bg-gray-200" : ""}`}
                    >
                      {(isCompleted || isCompleteStatus) && !isCurrent ? (
                        <CheckCircle className="w-6 h-6 text-white" />
                      ) : (
                        <Icon
                          className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted || isCompleteStatus ? "text-white" : "text-gray-500"}`}
                        />
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium ${isCurrent ? "text-[#044f76]" : isCompleted || isCompleteStatus ? "text-green-600" : "text-gray-400"}`}
                    >
                      {step.name}
                    </span>
                    <p className="text-xs text-gray-400 hidden lg:block text-center max-w-[100px]">
                      {step.description}
                    </p>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded-full transition-all duration-300 ${index < completedSteps.size ? "bg-green-500" : "bg-gray-200"}`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-[#044f76]/10 rounded-xl">
                  <FileText className="w-6 h-6 text-[#044f76]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Basic Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Set up the basic details for your self-assessment form
                  </p>
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Template Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-[#044f76] transition-all ${errors.name ? "border-red-500 bg-red-50" : "border-gray-200"}`}
                    placeholder="e.g., 2025 Employee Self-Assessment"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                    placeholder="Brief description of this assessment form..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Instructions for Employees
                  </label>
                  <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                    placeholder="Instructions for employees filling out this form..."
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Criteria */}
        {currentStep === 2 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <ListChecks className="w-6 h-6 text-[#044f76]" /> Evaluation
                    Criteria
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Define what aspects will be evaluated
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addCriteria}
                  className="px-4 py-2 text-sm border border-dashed border-gray-300 text-gray-600 rounded-lg hover:border-[#044f76] hover:text-[#044f76] hover:bg-[#044f76]/5 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Criteria
                </button>
              </div>

              {/* Yes/No Column Toggle */}
              <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeYesNoColumn}
                    onChange={(e) => setIncludeYesNoColumn(e.target.checked)}
                    className="w-5 h-5 text-[#044f76] rounded border-gray-300 focus:ring-[#044f76]"
                  />
                  <div>
                    <span className="font-medium text-gray-800">
                      Include Yes/No Column
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">
                      When checked, each criteria will have Yes/No options in
                      the form
                    </p>
                  </div>
                </label>
                {isEditMode && (
                  <div className="mt-2 text-xs text-blue-600">
                    Current:{" "}
                    {includeYesNoColumn
                      ? "✓ Yes/No column is ENABLED"
                      : "✗ Yes/No column is DISABLED"}
                  </div>
                )}
              </div>

              {errors.criteria && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {errors.criteria}
                </div>
              )}

              {criteria.length === 0 ? (
                <div className="text-center py-16 text-gray-400 border-2 border-dashed rounded-xl">
                  <ListChecks className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium text-gray-500">
                    No criteria added yet
                  </p>
                  <p className="text-sm mt-1">
                    Click "Add Criteria" to create your assessment form
                  </p>
                </div>
              ) : (
                <div className="border rounded-xl overflow-hidden">
                  <div className="bg-gray-50 border-b px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 text-center text-xs font-medium text-gray-500">
                        #
                      </div>
                      <div className="flex-1 text-xs font-medium text-gray-500">
                        Criteria Name
                      </div>
                      <div className="w-24 text-center text-xs font-medium text-gray-500">
                        Actions
                      </div>
                    </div>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {criteria.map((item, index) => (
                      <div key={index} className="px-4 py-3 hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className="w-16 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => moveCriteria(index, "up")}
                                disabled={index === 0}
                                className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <span className="text-sm font-medium text-gray-500 min-w-[24px]">
                                {item.questionNumber}
                              </span>
                              <button
                                onClick={() => moveCriteria(index, "down")}
                                disabled={index === criteria.length - 1}
                                className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <div className="flex-1">
                            <input
                              type="text"
                              value={item.questionText}
                              onChange={(e) =>
                                updateCriteriaText(index, e.target.value)
                              }
                              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]"
                              placeholder="Enter criteria name..."
                            />
                          </div>
                          <div className="w-24 text-center flex items-center justify-center gap-1">
                            <button
                              onClick={() => duplicateCriteria(index)}
                              className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => removeCriteria(index)}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {criteria.length > 0 && (
                <div className="mt-4 flex gap-4 text-xs text-gray-500">
                  <span>
                    📋 Total: {totalCriteria}{" "}
                    {pluralize(totalCriteria, "criteria", "criteria")}
                  </span>
                  {includeYesNoColumn && (
                    <span className="text-green-600">
                      ✓ Yes/No column will be shown
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Rating Scale */}
        {currentStep === 3 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <Star className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Rating Scale
                  </h2>
                  <p className="text-sm text-gray-500">
                    Configure the rating scale levels for this form
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500" />
                    <label className="text-sm font-medium text-gray-700">
                      Rating Scale Levels
                    </label>
                    <span className="text-xs text-gray-400">
                      ({Object.keys(ratingScale).length} levels)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={addRatingLevel}
                    className="text-sm text-[#044f76] hover:text-[#033a58] flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Level
                  </button>
                </div>
                <div className="space-y-2">
                  {sortedRatings.map((rating) => (
                    <div
                      key={rating}
                      className="border rounded-lg p-3 bg-white group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-20">
                          <span className="font-medium text-gray-700">
                            Mark {rating}
                          </span>
                        </div>
                        <div className="flex-1">
                          <input
                            type="text"
                            value={ratingScale[rating.toString()]}
                            onChange={(e) =>
                              updateRatingLevel(
                                rating.toString(),
                                e.target.value,
                              )
                            }
                            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-[#044f76]"
                            placeholder={`Level ${rating} description`}
                          />
                        </div>
                        <button
                          onClick={() => removeRatingLevel(rating.toString())}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Eye className="w-4 h-4" /> Preview
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {sortedRatings.map((rating) => (
                      <div
                        key={rating}
                        className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
                      >
                        <div className="font-bold text-lg text-amber-700">
                          {rating}
                        </div>
                        <div className="text-xs text-gray-600">
                          {ratingScale[rating.toString()]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Score Explanation */}
        {currentStep === 4 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <HelpCircle className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Score Explanation
                  </h2>
                  <p className="text-sm text-gray-500">
                    Select a score explanation from the database
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Score Explanation <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedScoreExplanationId || ""}
                    onChange={(e) =>
                      setSelectedScoreExplanationId(
                        e.target.value ? parseInt(e.target.value) : undefined,
                      )
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="">-- Select score explanation --</option>
                    {selfAssessmentScales.map((scale) => (
                      <option key={scale.id} value={scale.id}>
                        {scale.name}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedScoreExplanationId &&
                  selectedScoreExplanationData.length > 0 && (
                    <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                      <div className="flex items-center gap-2 mb-4">
                        <Database className="w-5 h-5 text-blue-600" />
                        <h4 className="text-md font-semibold text-gray-800">
                          Score Explanation Preview
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {selectedScoreExplanationData.map((exp, idx) => (
                          <div
                            key={idx}
                            className="border border-blue-200 rounded-lg p-3 bg-white"
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-bold text-lg text-blue-600">
                                {exp.minScore}-{exp.maxScore}%
                              </span>
                              <span className="font-semibold text-gray-800">
                                {exp.label}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {exp.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Calculation Formula */}
        {currentStep === 5 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Calculator className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Calculation Formula
                  </h2>
                  <p className="text-sm text-gray-500">
                    Select a formula from the database
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Formula <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedFormulaId || ""}
                    onChange={(e) =>
                      setSelectedFormulaId(
                        e.target.value ? parseInt(e.target.value) : undefined,
                      )
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white"
                  >
                    <option value="">-- Select formula --</option>
                    {formulasFromDB && formulasFromDB.length > 0 ? (
                      formulasFromDB.map((formula) => (
                        <option key={formula.id} value={formula.id}>
                          {formula.name} {formula.isDefault ? "(Default)" : ""}
                        </option>
                      ))
                    ) : (
                      <option disabled>No formulas found</option>
                    )}
                  </select>
                </div>
                {selectedFormulaId && selectedFormulaData && (
                  <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
                    <div className="space-y-3">
                      <div className="p-3 bg-white rounded-lg border">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Formula Name
                        </p>
                        <p className="text-sm font-semibold text-gray-800">
                          {selectedFormulaData.name}
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-lg border">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Expression
                        </p>
                        <code className="text-sm font-mono text-blue-600 bg-blue-50 px-3 py-1.5 rounded block">
                          {selectedFormulaData.formula}
                        </code>
                      </div>
                      {selectedFormulaData.description && (
                        <div className="p-3 bg-white rounded-lg border">
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Description
                          </p>
                          <p className="text-sm text-gray-600">
                            {selectedFormulaData.description}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Preview Summary */}
        {currentStep === 6 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-100 rounded-xl">
                  <Eye className="w-6 h-6 text-indigo-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Form Preview Summary
                  </h2>
                  <p className="text-sm text-gray-500">
                    Click the "Preview Form" button in the header to see the
                    full form preview
                  </p>
                </div>
              </div>

              {/* Template Details - LINE BY LINE */}
              <div className="border-b border-gray-200 pb-4 mb-4">
                <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#044f76]" /> Template
                  Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500 w-32 inline-block">
                      Template Name:
                    </span>
                    <span className="font-medium text-gray-800">
                      {name || "Not set"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 w-32 inline-block align-top">
                      Description:
                    </span>
                    <span className="text-gray-600">{description || "—"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 w-32 inline-block align-top">
                      Instructions:
                    </span>
                    <span className="text-gray-600">{instructions || "—"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 w-32 inline-block">
                      Total Criteria:
                    </span>
                    <span className="text-gray-700">
                      {totalCriteria} questions
                    </span>
                  </div>
                  {isEditMode && existingTemplate && (
                    <div>
                      <span className="text-gray-500 w-32 inline-block">
                        Current Version:
                      </span>
                      <span className="text-gray-700">
                        v{existingTemplate.version}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Rating Scale - FLEX WRAP WITH BADGES (ORIGINAL STYLE) */}
              <div className="border-b border-gray-200 pb-4 mb-4">
                <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500" /> Rating Scale
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sortedRatings.map((rating) => (
                    <div
                      key={rating}
                      className="px-3 py-2 rounded-lg text-center min-w-[80px] bg-gradient-to-br from-amber-50 to-amber-100"
                    >
                      <div className="font-bold text-lg text-amber-700">
                        {rating}
                      </div>
                      <div className="text-xs text-gray-600">
                        {ratingScale[rating.toString()]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evaluation Criteria - LINE BY LINE (only question text, no rating badge) */}
              <div className="border-b border-gray-200 pb-4 mb-4">
                <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-green-600" /> Evaluation
                  Criteria ({totalCriteria} items)
                </h3>
                <div className="space-y-2 text-sm max-h-80 overflow-y-auto pr-2">
                  {criteria.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <span className="text-gray-400 min-w-[30px]">
                        {item.questionNumber}.{" "}
                      </span>
                      <span className="text-gray-700 flex-1">
                        {item.questionText}
                      </span>
                    </div>
                  ))}
                  {includeYesNoColumn && (
                    <div className="mt-2 text-xs text-green-600 pl-8">
                      ✓ Yes/No column will be shown alongside ratings
                    </div>
                  )}
                </div>
              </div>

              {/* Score Explanation */}
              {selectedScoreExplanationData.length > 0 && (
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h3 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-blue-500" /> Score
                    Explanation
                  </h3>
                  <div className="space-y-3">
                    {selectedScoreExplanationData.map((exp, idx) => (
                      <div
                        key={idx}
                        className="border border-gray-200 rounded-lg p-3 bg-gradient-to-r from-gray-50 to-white"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-bold text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                            {exp.minScore}-{exp.maxScore}%
                          </span>
                          <span className="font-semibold text-gray-800">
                            {exp.label}
                          </span>
                        </div>
                        {exp.description && (
                          <p className="text-sm text-gray-600 leading-relaxed pl-1">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  {selectedScoreExplanationId &&
                    selfAssessmentScales.find(
                      (s) => s.id === selectedScoreExplanationId,
                    ) && (
                      <div className="mt-3 pt-2 border-t border-dashed border-gray-200">
                        <p className="text-xs text-gray-400">
                          Source:{" "}
                          {
                            selfAssessmentScales.find(
                              (s) => s.id === selectedScoreExplanationId,
                            )?.name
                          }
                        </p>
                      </div>
                    )}
                </div>
              )}

              {/* Show message when no score explanation is selected */}
              {selectedScoreExplanationData.length === 0 &&
                selectedScoreExplanationId && (
                  <div className="border-b border-gray-200 pb-4 mb-4">
                    <div className="flex items-center gap-2 text-amber-700 text-sm">
                      <AlertCircle className="w-4 h-4" />
                      <p>
                        The selected score explanation data could not be loaded.
                      </p>
                    </div>
                  </div>
                )}

              {!selectedScoreExplanationId && (
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <HelpCircle className="w-4 h-4" />
                    <p>
                      No score explanation selected. Please go back to Step 4.
                    </p>
                  </div>
                </div>
              )}

              {/* Calculation Formula */}
              {selectedFormulaData && (
                <div className="border-b border-gray-200 pb-4 mb-4">
                  <h3 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-blue-500" /> Calculation
                    Formula
                  </h3>
                  <div className="text-sm">
                    <div className="mb-1">
                      <span className="text-gray-500 w-24 inline-block">
                        Formula Name:
                      </span>
                      <span className="font-medium text-gray-800">
                        {selectedFormulaData.name}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 w-24 inline-block align-top">
                        Expression:
                      </span>
                      <code className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded inline-block">
                        {selectedFormulaData.formula}
                      </code>
                    </div>
                    {selectedFormulaData.description && (
                      <p className="text-gray-500 text-xs mt-2 ml-24">
                        {selectedFormulaData.description}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ✅ NEW: Version Control Checkbox for Edit Mode */}
              {isEditMode && (
                <div className="mb-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={createNewVersion}
                      onChange={(e) => setCreateNewVersion(e.target.checked)}
                      className="w-5 h-5 text-amber-600 rounded border-amber-300 focus:ring-amber-500"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-amber-600" />
                        <span className="font-medium text-gray-800">
                          Create new version when saving
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        When checked, a new version will be created. When
                        unchecked, the existing version will be updated.
                      </p>
                      {createNewVersion && (
                        <p className="text-xs text-amber-600 mt-1">
                          ⚡ Current version ({existingTemplate?.version}) will
                          be preserved and a new version will be created.
                        </p>
                      )}
                      {!createNewVersion && (
                        <p className="text-xs text-blue-600 mt-1">
                          📝 Existing version ({existingTemplate?.version}) will
                          be updated.
                        </p>
                      )}
                    </div>
                  </label>
                </div>
              )}

              <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2 text-blue-700">
                  <Eye className="w-4 h-4" />
                  <p className="text-sm">
                    Click the <strong>"Preview Form"</strong> button at the top
                    right to see the complete form preview with all questions
                    and layout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons - Hide in Step 6 */}
        {currentStep !== 6 && (
          <div className="flex justify-between mt-6">
            <button
              onClick={goToPreviousStep}
              className={`px-6 py-2.5 rounded-xl border transition-all ${currentStep === 1 ? "invisible" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}
            >
              ← Previous
            </button>
            <button
              onClick={goToNextStep}
              className="px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Submit button only in Step 6 */}
        {currentStep === 6 && (
          <div className="flex justify-end mt-6">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 disabled:opacity-50 transition-all flex items-center gap-2 shadow-md"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSubmitting
                ? "Saving..."
                : isEditMode
                  ? createNewVersion
                    ? "Save as New Version"
                    : "Update Template"
                  : "Create Template"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SelfAssessmentTemplateForm;
