// // src/features/selfAssessment/SelfAssessmentFormPreview.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import {
//   ArrowLeft,
//   Eye,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== TYPES ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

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

// interface SelfAssessmentFormPreviewProps {
//   data: PreviewData;
//   onBack: () => void;
//   onSubmit?: (submittedData: any) => void;
//   readOnly?: boolean;
// }

// const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
//   data,
//   onBack,
//   onSubmit,
//   readOnly = false,
// }) => {
//   const [ratingScaleDetails, setRatingScaleDetails] = useState<
//     Record<string, string>
//   >(data.ratingScale || {});
//   const [formulaDetails, setFormulaDetails] = useState<any>(null);
//   const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
//   const [dbFormulaName, setDbFormulaName] = useState<string>("");

//   const { data: ratingScalesFromDB } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   // Load rating scale details from database
//   useEffect(() => {
//     if (
//       data.ratingScaleId &&
//       ratingScalesFromDB &&
//       ratingScalesFromDB.length > 0
//     ) {
//       const foundScale = ratingScalesFromDB.find(
//         (scale: any) => scale.id === data.ratingScaleId,
//       );
//       if (foundScale) {
//         setDbRatingScaleName(foundScale.name || "");
//         if (foundScale.scaleDefinition) {
//           const definition = foundScale.scaleDefinition;
//           const newScale: Record<string, string> = {};
//           if (definition && typeof definition === "object") {
//             if (definition.ranges && Array.isArray(definition.ranges)) {
//               definition.ranges.forEach((range: any, idx: number) => {
//                 const rating = (idx + 1).toString();
//                 newScale[rating] = range.label || "";
//               });
//             } else {
//               Object.keys(definition).forEach((key) => {
//                 newScale[key] = definition[key];
//               });
//             }
//             setRatingScaleDetails(newScale);
//           }
//         }
//       }
//     } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
//       setRatingScaleDetails(data.ratingScale);
//     }
//   }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

//   // Load formula details from database
//   useEffect(() => {
//     if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
//       const foundFormula = formulasFromDB.find(
//         (f: any) => f.id === data.formulaConfigId,
//       );
//       if (foundFormula) {
//         setFormulaDetails(foundFormula);
//         setDbFormulaName(foundFormula.name || "");
//       }
//     }
//   }, [data.formulaConfigId, formulasFromDB]);

//   // Get sorted ratings - Display as 6,5,4,3,2,1 (descending order)
//   const sortedRatings = useMemo(() => {
//     const ratings = Object.keys(ratingScaleDetails)
//       .map(Number)
//       .filter((r) => !isNaN(r));
//     // If we have 6 ratings, show 6,5,4,3,2,1
//     // If we have 5 ratings, show 5,4,3,2,1
//     return ratings.sort((a, b) => b - a);
//   }, [ratingScaleDetails]);

//   // Form state for employee info
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [position, setPosition] = useState("");
//   const [department, setDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState("");
//   const [managerName, setManagerName] = useState("");

//   // Ratings state
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});
//   const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
//   const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
//   const [remarks, setRemarks] = useState("");
//   const [managerComments, setManagerComments] = useState("");
//   const [hrReviewComments, setHrReviewComments] = useState("");

//   // Signature states
//   const [employeeSignature, setEmployeeSignature] = useState("");
//   const [employeeSignatureType, setEmployeeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
//   const [managerSignature, setManagerSignature] = useState("");
//   const [managerSignatureType, setManagerSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [managerSignatureDate, setManagerSignatureDate] = useState("");

//   // Handle rating selection - FIXED: console log to debug
//   const handleRatingSelect = (questionNumber: number, rating: number) => {
//     console.log(`Selecting rating ${rating} for question ${questionNumber}`);
//     setSelectedRatings((prev) => {
//       const newState = { ...prev, [questionNumber]: rating };
//       console.log("New selectedRatings state:", newState);
//       return newState;
//     });
//   };

//   // Handle Yes/No selection
//   const handleYesNoSelect = (questionNumber: number, value: boolean) => {
//     setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
//   };

//   // Calculate total score
//   const calculateTotalScore = (): string | null => {
//     let totalPoints = 0;
//     let maxPossiblePoints = 0;

//     data.criteria.forEach((c) => {
//       if (c.questionType === "RATING") {
//         const rating = selectedRatings[c.questionNumber];
//         if (rating) {
//           totalPoints += rating;
//           maxPossiblePoints += c.maxRating || 5;
//         }
//       }
//     });

//     if (maxPossiblePoints === 0) return null;
//     return ((totalPoints / maxPossiblePoints) * 100).toFixed(1);
//   };

//   const score = calculateTotalScore();

//   // Get performance level
//   const getPerformanceLevel = (): ScoreExplanation | null => {
//     if (!score) return null;
//     const scoreNum = parseFloat(score);
//     return (
//       data.scoreExplanations.find(
//         (exp) => scoreNum >= exp.minScore && scoreNum <= exp.maxScore,
//       ) || null
//     );
//   };

//   const performanceLevel = getPerformanceLevel();

//   const handleSubmit = () => {
//     if (onSubmit) {
//       onSubmit({
//         employeeName,
//         employeeId,
//         position,
//         department,
//         assessmentDate,
//         managerName,
//         selectedRatings,
//         yesNoAnswers,
//         textAnswers,
//         remarks,
//         managerComments,
//         hrReviewComments,
//         employeeSignature,
//         employeeSignatureType,
//         employeeSignatureDate,
//         managerSignature,
//         managerSignatureType,
//         managerSignatureDate,
//       });
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         {/* Google Form Style Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {data.name || "Employee Self-assessment Form"}
//             </h1>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-1">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>

//           {/* Employee Information */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <User className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Employee Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeName}
//                   onChange={(e) => setEmployeeName(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   onChange={(e) => setEmployeeId(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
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
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <input
//                   type="date"
//                   value={assessmentDate}
//                   onChange={(e) => setAssessmentDate(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Manager Name
//                 </label>
//                 <input
//                   type="text"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   placeholder="Manager's name"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScaleDetails[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Assessment Subject Table */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-700 mb-4">
//               Assessment Subject
//             </h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border-collapse border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       No
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                     >
//                       Assessment Subject
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       Yes
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       No
//                     </th>
//                     <th
//                       colSpan={sortedRatings.length}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                     >
//                       Rating
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-50">
//                     {sortedRatings.map((rating) => (
//                       <th
//                         key={rating}
//                         className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                       >
//                         {rating}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {data.criteria.map((item, idx) => {
//                     const currentRating = selectedRatings[item.questionNumber];
//                     return (
//                       <tr key={idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                           {item.questionNumber}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                           {item.questionText}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={yesNoAnswers[item.questionNumber] === true}
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, true)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={
//                               yesNoAnswers[item.questionNumber] === false
//                             }
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, false)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         {sortedRatings.map((rating) => (
//                           <td
//                             key={rating}
//                             className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-gray-100 transition-colors"
//                             onClick={() => {
//                               if (item.questionType === "RATING") {
//                                 handleRatingSelect(item.questionNumber, rating);
//                               }
//                             }}
//                           >
//                             {item.questionType === "RATING" ? (
//                               <div className="flex items-center justify-center">
//                                 {currentRating === rating ? (
//                                   <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center">
//                                     <Check className="w-3.5 h-3.5" />
//                                   </div>
//                                 ) : (
//                                   <span className="text-sm font-medium text-gray-600">
//                                     {rating}
//                                   </span>
//                                 )}
//                               </div>
//                             ) : (
//                               <span className="text-gray-300">-</span>
//                             )}
//                           </td>
//                         ))}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Score Display */}
//           {score && (
//             <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm text-blue-600 font-medium">
//                     Your Self-Assessment Score
//                   </p>
//                   <p className="text-3xl font-bold text-blue-700">{score}%</p>
//                 </div>
//                 {performanceLevel && (
//                   <div className="text-right">
//                     <p className="text-sm text-blue-500">Performance Level</p>
//                     <p className="text-base font-semibold text-blue-700">
//                       {performanceLevel.label}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Remarks */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Other remarks:
//             </label>
//             <textarea
//               value={remarks}
//               onChange={(e) => setRemarks(e.target.value)}
//               rows={3}
//               placeholder="Your answer"
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Manager's Comment */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Manager's Comment for self-assessment result;
//             </label>
//             <textarea
//               value={managerComments}
//               onChange={(e) => setManagerComments(e.target.value)}
//               rows={3}
//               placeholder="Manager's comment..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Signatures */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Signatures
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   label="Signature of Employee"
//                   signerType="APPRAISEE"
//                   value={employeeSignature}
//                   signatureType={employeeSignatureType}
//                   onChange={(data, type) => {
//                     setEmployeeSignature(data);
//                     setEmployeeSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setEmployeeSignature("");
//                     setEmployeeSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={employeeSignatureDate}
//                     onChange={(e) => setEmployeeSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <SignatureComponent
//                   label="Signature of Manager"
//                   signerType="MANAGER"
//                   value={managerSignature}
//                   signatureType={managerSignatureType}
//                   onChange={(data, type) => {
//                     setManagerSignature(data);
//                     setManagerSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setManagerSignature("");
//                     setManagerSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={managerSignatureDate}
//                     onChange={(e) => setManagerSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Review by HR Department */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Review by HR Department:
//             </label>
//             <textarea
//               value={hrReviewComments}
//               onChange={(e) => setHrReviewComments(e.target.value)}
//               rows={3}
//               placeholder="HR review comments..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Formula Info */}
//           {formulaDetails && (
//             <div className="p-6 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-blue-500" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//                 {dbFormulaName && (
//                   <span className="text-xs text-gray-400 ml-2">
//                     ({dbFormulaName})
//                   </span>
//                 )}
//               </div>
//               <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
//                 {formulaDetails.formula}
//               </code>
//             </div>
//           )}

//           {/* Score Explanation - At the Bottom */}
//           {data.scoreExplanations.length > 0 && (
//             <div className="p-6 bg-gray-50 border-t border-gray-100">
//               <div className="flex items-center gap-2 mb-4">
//                 <HelpCircle className="w-4 h-4 text-purple-500" />
//                 <h2 className="text-base font-medium text-gray-700">
//                   Score Explanation
//                 </h2>
//               </div>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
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
//           )}

//           {/* Submit Button */}
//           <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//             <button
//               onClick={handleSubmit}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//             >
//               <Save className="w-4 h-4" /> Submit Self Assessment
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentFormPreview;

// // src/features/selfAssessment/SelfAssessmentFormPreview.tsx
// import React, { useState, useEffect, useMemo } from "react";
// import {
//   ArrowLeft,
//   Eye,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== TYPES ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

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

// interface SelfAssessmentFormPreviewProps {
//   data: PreviewData;
//   onBack: () => void;
//   onSubmit?: (submittedData: any) => void;
//   readOnly?: boolean;
// }

// const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
//   data,
//   onBack,
//   onSubmit,
//   readOnly = false,
// }) => {
//   const [ratingScaleDetails, setRatingScaleDetails] = useState<
//     Record<string, string>
//   >(data.ratingScale || {});
//   const [formulaDetails, setFormulaDetails] = useState<any>(null);
//   const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
//   const [dbFormulaName, setDbFormulaName] = useState<string>("");

//   const { data: ratingScalesFromDB } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   // Load rating scale details from database
//   useEffect(() => {
//     if (
//       data.ratingScaleId &&
//       ratingScalesFromDB &&
//       ratingScalesFromDB.length > 0
//     ) {
//       const foundScale = ratingScalesFromDB.find(
//         (scale: any) => scale.id === data.ratingScaleId,
//       );
//       if (foundScale) {
//         setDbRatingScaleName(foundScale.name || "");
//         if (foundScale.scaleDefinition) {
//           const definition = foundScale.scaleDefinition;
//           const newScale: Record<string, string> = {};
//           if (definition && typeof definition === "object") {
//             if (definition.ranges && Array.isArray(definition.ranges)) {
//               definition.ranges.forEach((range: any, idx: number) => {
//                 const rating = (idx + 1).toString();
//                 newScale[rating] = range.label || "";
//               });
//             } else {
//               Object.keys(definition).forEach((key) => {
//                 newScale[key] = definition[key];
//               });
//             }
//             setRatingScaleDetails(newScale);
//           }
//         }
//       }
//     } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
//       setRatingScaleDetails(data.ratingScale);
//     }
//   }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

//   // Load formula details from database
//   useEffect(() => {
//     if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
//       const foundFormula = formulasFromDB.find(
//         (f: any) => f.id === data.formulaConfigId,
//       );
//       if (foundFormula) {
//         setFormulaDetails(foundFormula);
//         setDbFormulaName(foundFormula.name || "");
//       }
//     }
//   }, [data.formulaConfigId, formulasFromDB]);

//   // Get sorted ratings - Display as 6,5,4,3,2,1 (descending order)
//   const sortedRatings = useMemo(() => {
//     const ratings = Object.keys(ratingScaleDetails)
//       .map(Number)
//       .filter((r) => !isNaN(r));
//     return ratings.sort((a, b) => b - a);
//   }, [ratingScaleDetails]);

//   // Form state for employee info
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [position, setPosition] = useState("");
//   const [department, setDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState("");
//   const [managerName, setManagerName] = useState("");

//   // Ratings state
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});
//   const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
//   const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
//   const [remarks, setRemarks] = useState("");
//   const [managerComments, setManagerComments] = useState("");
//   const [hrReviewComments, setHrReviewComments] = useState("");

//   // Signature states
//   const [employeeSignature, setEmployeeSignature] = useState("");
//   const [employeeSignatureType, setEmployeeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
//   const [managerSignature, setManagerSignature] = useState("");
//   const [managerSignatureType, setManagerSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [managerSignatureDate, setManagerSignatureDate] = useState("");

//   // Handle rating selection
//   const handleRatingSelect = (questionNumber: number, rating: number) => {
//     setSelectedRatings((prev) => ({ ...prev, [questionNumber]: rating }));
//   };

//   // Handle Yes/No selection
//   const handleYesNoSelect = (questionNumber: number, value: boolean) => {
//     setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
//   };

//   // Calculate total score
//   const calculateTotalScore = (): string | null => {
//     let totalPoints = 0;
//     let maxPossiblePoints = 0;

//     data.criteria.forEach((c) => {
//       if (c.questionType === "RATING") {
//         const rating = selectedRatings[c.questionNumber];
//         if (rating) {
//           totalPoints += rating;
//           maxPossiblePoints += c.maxRating || 5;
//         }
//       }
//     });

//     if (maxPossiblePoints === 0) return null;
//     return ((totalPoints / maxPossiblePoints) * 100).toFixed(1);
//   };

//   const score = calculateTotalScore();

//   // Get performance level
//   const getPerformanceLevel = (): ScoreExplanation | null => {
//     if (!score) return null;
//     const scoreNum = parseFloat(score);
//     return (
//       data.scoreExplanations.find(
//         (exp) => scoreNum >= exp.minScore && scoreNum <= exp.maxScore,
//       ) || null
//     );
//   };

//   const performanceLevel = getPerformanceLevel();

//   const handleSubmit = () => {
//     if (onSubmit) {
//       onSubmit({
//         employeeName,
//         employeeId,
//         position,
//         department,
//         assessmentDate,
//         managerName,
//         selectedRatings,
//         yesNoAnswers,
//         textAnswers,
//         remarks,
//         managerComments,
//         hrReviewComments,
//         employeeSignature,
//         employeeSignatureType,
//         employeeSignatureDate,
//         managerSignature,
//         managerSignatureType,
//         managerSignatureDate,
//       });
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         {/* Google Form Style Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {data.name || "Employee Self-assessment Form"}
//             </h1>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-1">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>

//           {/* Employee Information */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <User className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Employee Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeName}
//                   onChange={(e) => setEmployeeName(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   onChange={(e) => setEmployeeId(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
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
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <input
//                   type="date"
//                   value={assessmentDate}
//                   onChange={(e) => setAssessmentDate(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Manager Name
//                 </label>
//                 <input
//                   type="text"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   placeholder="Manager's name"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScaleDetails[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Assessment Subject Table */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-700 mb-4">
//               Assessment Subject
//             </h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border-collapse border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       No
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                     >
//                       Assessment Subject
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       Yes
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       No
//                     </th>
//                     <th
//                       colSpan={sortedRatings.length}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                     >
//                       Rating
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-50">
//                     {sortedRatings.map((rating) => (
//                       <th
//                         key={rating}
//                         className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                       >
//                         {rating}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {data.criteria.map((item, idx) => {
//                     const currentSelectedRating =
//                       selectedRatings[item.questionNumber];
//                     return (
//                       <tr key={idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                           {item.questionNumber}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                           {item.questionText}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={yesNoAnswers[item.questionNumber] === true}
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, true)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={
//                               yesNoAnswers[item.questionNumber] === false
//                             }
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, false)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         {sortedRatings.map((rating) => {
//                           const isSelected = currentSelectedRating === rating;
//                           return (
//                             <td
//                               key={rating}
//                               className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-gray-100 transition-colors"
//                               onClick={() => {
//                                 if (item.questionType === "RATING") {
//                                   handleRatingSelect(
//                                     item.questionNumber,
//                                     rating,
//                                   );
//                                 }
//                               }}
//                             >
//                               {item.questionType === "RATING" ? (
//                                 <div className="flex items-center justify-center">
//                                   {isSelected ? (
//                                     <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center">
//                                       <Check className="w-3.5 h-3.5" />
//                                     </div>
//                                   ) : (
//                                     <span className="text-sm font-medium text-gray-600">
//                                       {rating}
//                                     </span>
//                                   )}
//                                 </div>
//                               ) : (
//                                 <span className="text-gray-300">-</span>
//                               )}
//                             </td>
//                           );
//                         })}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Score Display */}
//           {score && (
//             <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm text-blue-600 font-medium">
//                     Your Self-Assessment Score
//                   </p>
//                   <p className="text-3xl font-bold text-blue-700">{score}%</p>
//                 </div>
//                 {performanceLevel && (
//                   <div className="text-right">
//                     <p className="text-sm text-blue-500">Performance Level</p>
//                     <p className="text-base font-semibold text-blue-700">
//                       {performanceLevel.label}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Remarks */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Other remarks:
//             </label>
//             <textarea
//               value={remarks}
//               onChange={(e) => setRemarks(e.target.value)}
//               rows={3}
//               placeholder="Your answer"
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Manager's Comment */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Manager's Comment for self-assessment result;
//             </label>
//             <textarea
//               value={managerComments}
//               onChange={(e) => setManagerComments(e.target.value)}
//               rows={3}
//               placeholder="Manager's comment..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Signatures */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Signatures
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   label="Signature of Employee"
//                   signerType="APPRAISEE"
//                   value={employeeSignature}
//                   signatureType={employeeSignatureType}
//                   onChange={(data, type) => {
//                     setEmployeeSignature(data);
//                     setEmployeeSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setEmployeeSignature("");
//                     setEmployeeSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={employeeSignatureDate}
//                     onChange={(e) => setEmployeeSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <SignatureComponent
//                   label="Signature of Manager"
//                   signerType="MANAGER"
//                   value={managerSignature}
//                   signatureType={managerSignatureType}
//                   onChange={(data, type) => {
//                     setManagerSignature(data);
//                     setManagerSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setManagerSignature("");
//                     setManagerSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={managerSignatureDate}
//                     onChange={(e) => setManagerSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Review by HR Department */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Review by HR Department:
//             </label>
//             <textarea
//               value={hrReviewComments}
//               onChange={(e) => setHrReviewComments(e.target.value)}
//               rows={3}
//               placeholder="HR review comments..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Formula Info */}
//           {formulaDetails && (
//             <div className="p-6 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-blue-500" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//                 {dbFormulaName && (
//                   <span className="text-xs text-gray-400 ml-2">
//                     ({dbFormulaName})
//                   </span>
//                 )}
//               </div>
//               <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
//                 {formulaDetails.formula}
//               </code>
//             </div>
//           )}

//           {/* Score Explanation - At the Bottom */}
//           {data.scoreExplanations.length > 0 && (
//             <div className="p-6 bg-gray-50 border-t border-gray-100">
//               <div className="flex items-center gap-2 mb-4">
//                 <HelpCircle className="w-4 h-4 text-purple-500" />
//                 <h2 className="text-base font-medium text-gray-700">
//                   Score Explanation
//                 </h2>
//               </div>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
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
//           )}

//           {/* Submit Button */}
//           <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//             <button
//               onClick={handleSubmit}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//             >
//               <Save className="w-4 h-4" /> Submit Self Assessment
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentFormPreview;
// src/features/selfAssessment/SelfAssessmentFormPreview.tsx
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import {
//   ArrowLeft,
//   Eye,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== TYPES ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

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

// interface SelfAssessmentFormPreviewProps {
//   data: PreviewData;
//   onBack: () => void;
//   onSubmit?: (submittedData: any) => void;
//   readOnly?: boolean;
// }

// const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
//   data,
//   onBack,
//   onSubmit,
//   readOnly = false,
// }) => {
//   const [ratingScaleDetails, setRatingScaleDetails] = useState<
//     Record<string, string>
//   >(data.ratingScale || {});
//   const [formulaDetails, setFormulaDetails] = useState<any>(null);
//   const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
//   const [dbFormulaName, setDbFormulaName] = useState<string>("");

//   const { data: ratingScalesFromDB } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   // Load rating scale details from database
//   useEffect(() => {
//     if (
//       data.ratingScaleId &&
//       ratingScalesFromDB &&
//       ratingScalesFromDB.length > 0
//     ) {
//       const foundScale = ratingScalesFromDB.find(
//         (scale: any) => scale.id === data.ratingScaleId,
//       );
//       if (foundScale) {
//         setDbRatingScaleName(foundScale.name || "");
//         if (foundScale.scaleDefinition) {
//           const definition = foundScale.scaleDefinition;
//           const newScale: Record<string, string> = {};
//           if (definition && typeof definition === "object") {
//             if (definition.ranges && Array.isArray(definition.ranges)) {
//               definition.ranges.forEach((range: any, idx: number) => {
//                 const rating = (idx + 1).toString();
//                 newScale[rating] = range.label || "";
//               });
//             } else {
//               Object.keys(definition).forEach((key) => {
//                 newScale[key] = definition[key];
//               });
//             }
//             setRatingScaleDetails(newScale);
//           }
//         }
//       }
//     } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
//       setRatingScaleDetails(data.ratingScale);
//     }
//   }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

//   // Load formula details from database
//   useEffect(() => {
//     if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
//       const foundFormula = formulasFromDB.find(
//         (f: any) => f.id === data.formulaConfigId,
//       );
//       if (foundFormula) {
//         setFormulaDetails(foundFormula);
//         setDbFormulaName(foundFormula.name || "");
//       }
//     }
//   }, [data.formulaConfigId, formulasFromDB]);

//   // Get sorted ratings - Display as 6,5,4,3,2,1 (descending order)
//   const sortedRatings = useMemo(() => {
//     const ratings = Object.keys(ratingScaleDetails)
//       .map(Number)
//       .filter((r) => !isNaN(r));
//     return ratings.sort((a, b) => b - a);
//   }, [ratingScaleDetails]);

//   // Form state for employee info
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [position, setPosition] = useState("");
//   const [department, setDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState("");
//   const [managerName, setManagerName] = useState("");

//   // Ratings state
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});
//   const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
//   const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
//   const [remarks, setRemarks] = useState("");
//   const [managerComments, setManagerComments] = useState("");
//   const [hrReviewComments, setHrReviewComments] = useState("");

//   // Signature states
//   const [employeeSignature, setEmployeeSignature] = useState("");
//   const [employeeSignatureType, setEmployeeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
//   const [managerSignature, setManagerSignature] = useState("");
//   const [managerSignatureType, setManagerSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [managerSignatureDate, setManagerSignatureDate] = useState("");

//   // Debug: Log criteria data to check questionType and maxRating
//   useEffect(() => {
//     console.log("=== CRITERIA DATA DEBUG ===");
//     data.criteria.forEach((c, idx) => {
//       console.log(`Criteria ${idx + 1}:`, {
//         questionNumber: c.questionNumber,
//         questionText: c.questionText,
//         questionType: c.questionType,
//         maxRating: c.maxRating,
//         isRequired: c.isRequired,
//       });
//     });
//     console.log("sortedRatings:", sortedRatings);
//     console.log("ratingScaleDetails:", ratingScaleDetails);
//   }, [data.criteria, sortedRatings, ratingScaleDetails]);

//   // Handle rating selection
//   const handleRatingSelect = useCallback(
//     (questionNumber: number, rating: number) => {
//       console.log(
//         `🔘 Rating clicked: Question ${questionNumber}, Rating ${rating}`,
//       );
//       setSelectedRatings((prev) => {
//         const newState = { ...prev, [questionNumber]: rating };
//         console.log("New selectedRatings:", newState);
//         return newState;
//       });
//     },
//     [],
//   );

//   // Handle Yes/No selection
//   const handleYesNoSelect = (questionNumber: number, value: boolean) => {
//     setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
//   };

//   // Calculate total score
//   const calculateTotalScore = (): string | null => {
//     let totalPoints = 0;
//     let maxPossiblePoints = 0;

//     data.criteria.forEach((c) => {
//       if (c.questionType === "RATING") {
//         const rating = selectedRatings[c.questionNumber];
//         if (rating) {
//           totalPoints += rating;
//           maxPossiblePoints += c.maxRating || 5;
//         }
//       }
//     });

//     if (maxPossiblePoints === 0) return null;
//     return ((totalPoints / maxPossiblePoints) * 100).toFixed(1);
//   };

//   const score = calculateTotalScore();

//   // Get performance level
//   const getPerformanceLevel = (): ScoreExplanation | null => {
//     if (!score) return null;
//     const scoreNum = parseFloat(score);
//     return (
//       data.scoreExplanations.find(
//         (exp) => scoreNum >= exp.minScore && scoreNum <= exp.maxScore,
//       ) || null
//     );
//   };

//   const performanceLevel = getPerformanceLevel();

//   const handleSubmit = () => {
//     if (onSubmit) {
//       onSubmit({
//         employeeName,
//         employeeId,
//         position,
//         department,
//         assessmentDate,
//         managerName,
//         selectedRatings,
//         yesNoAnswers,
//         textAnswers,
//         remarks,
//         managerComments,
//         hrReviewComments,
//         employeeSignature,
//         employeeSignatureType,
//         employeeSignatureDate,
//         managerSignature,
//         managerSignatureType,
//         managerSignatureDate,
//       });
//     }
//   };

//   // Check if a question is rating type
//   const isRatingQuestion = (item: SelfAssessmentQuestion) => {
//     return item.questionType === "RATING";
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         {/* Google Form Style Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {data.name || "Employee Self-assessment Form"}
//             </h1>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-1">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>

//           {/* Employee Information */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <User className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Employee Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeName}
//                   onChange={(e) => setEmployeeName(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   onChange={(e) => setEmployeeId(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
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
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <input
//                   type="date"
//                   value={assessmentDate}
//                   onChange={(e) => setAssessmentDate(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Manager Name
//                 </label>
//                 <input
//                   type="text"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   placeholder="Manager's name"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScaleDetails[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Assessment Subject Table - FIXED VERSION */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-700 mb-4">
//               Assessment Subject
//             </h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border-collapse border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       No
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                     >
//                       Assessment Subject
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       Yes
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       No
//                     </th>
//                     <th
//                       colSpan={sortedRatings.length}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                     >
//                       Rating
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-50">
//                     {sortedRatings.map((rating) => (
//                       <th
//                         key={rating}
//                         className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                       >
//                         {rating}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {data.criteria.map((item, idx) => {
//                     const currentSelectedRating =
//                       selectedRatings[item.questionNumber];
//                     const showRatingButtons = item.questionType === "RATING";

//                     return (
//                       <tr key={idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                           {item.questionNumber}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                           {item.questionText}
//                           {item.isRequired && (
//                             <span className="text-red-500 ml-1 text-xs">*</span>
//                           )}
//                           {!showRatingButtons && (
//                             <span className="ml-2 text-xs text-gray-400">
//                               (Text/YesNo)
//                             </span>
//                           )}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={yesNoAnswers[item.questionNumber] === true}
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, true)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={
//                               yesNoAnswers[item.questionNumber] === false
//                             }
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, false)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         {sortedRatings.map((rating) => {
//                           const isSelected = currentSelectedRating === rating;
//                           return (
//                             <td
//                               key={rating}
//                               className={`border border-gray-300 px-4 py-2 text-center transition-colors ${
//                                 showRatingButtons
//                                   ? "cursor-pointer hover:bg-blue-50"
//                                   : "cursor-default"
//                               }`}
//                               onClick={() => {
//                                 if (showRatingButtons) {
//                                   handleRatingSelect(
//                                     item.questionNumber,
//                                     rating,
//                                   );
//                                 }
//                               }}
//                             >
//                               {showRatingButtons ? (
//                                 <div className="flex items-center justify-center">
//                                   {isSelected ? (
//                                     <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center shadow-sm">
//                                       <Check className="w-3.5 h-3.5" />
//                                     </div>
//                                   ) : (
//                                     <span className="text-sm font-medium text-gray-500">
//                                       {rating}
//                                     </span>
//                                   )}
//                                 </div>
//                               ) : (
//                                 <span className="text-gray-300 text-sm">-</span>
//                               )}
//                             </td>
//                           );
//                         })}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Debug Info - Remove in production */}
//           <div className="p-3 bg-yellow-50 border-b border-yellow-200 text-xs">
//             <details>
//               <summary className="font-medium cursor-pointer">
//                 Debug Info (Click to expand)
//               </summary>
//               <div className="mt-2 space-y-1">
//                 <p>Total Criteria: {data.criteria.length}</p>
//                 <p>
//                   Rating Questions:{" "}
//                   {
//                     data.criteria.filter((c) => c.questionType === "RATING")
//                       .length
//                   }
//                 </p>
//                 <p>Selected Ratings: {JSON.stringify(selectedRatings)}</p>
//                 <p>Sorted Ratings: {sortedRatings.join(", ")}</p>
//                 {data.criteria.map((c, i) => (
//                   <p key={i}>
//                     Q{c.questionNumber}: type={c.questionType}, selected=
//                     {selectedRatings[c.questionNumber] || "none"}
//                   </p>
//                 ))}
//               </div>
//             </details>
//           </div>

//           {/* Score Display */}
//           {score && (
//             <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm text-blue-600 font-medium">
//                     Your Self-Assessment Score
//                   </p>
//                   <p className="text-3xl font-bold text-blue-700">{score}%</p>
//                 </div>
//                 {performanceLevel && (
//                   <div className="text-right">
//                     <p className="text-sm text-blue-500">Performance Level</p>
//                     <p className="text-base font-semibold text-blue-700">
//                       {performanceLevel.label}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* Remarks */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Other remarks:
//             </label>
//             <textarea
//               value={remarks}
//               onChange={(e) => setRemarks(e.target.value)}
//               rows={3}
//               placeholder="Your answer"
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Manager's Comment */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Manager's Comment for self-assessment result;
//             </label>
//             <textarea
//               value={managerComments}
//               onChange={(e) => setManagerComments(e.target.value)}
//               rows={3}
//               placeholder="Manager's comment..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Signatures */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Signatures
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   label="Signature of Employee"
//                   signerType="APPRAISEE"
//                   value={employeeSignature}
//                   signatureType={employeeSignatureType}
//                   onChange={(data, type) => {
//                     setEmployeeSignature(data);
//                     setEmployeeSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setEmployeeSignature("");
//                     setEmployeeSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={employeeSignatureDate}
//                     onChange={(e) => setEmployeeSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <SignatureComponent
//                   label="Signature of Manager"
//                   signerType="MANAGER"
//                   value={managerSignature}
//                   signatureType={managerSignatureType}
//                   onChange={(data, type) => {
//                     setManagerSignature(data);
//                     setManagerSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setManagerSignature("");
//                     setManagerSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={managerSignatureDate}
//                     onChange={(e) => setManagerSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Review by HR Department */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Review by HR Department:
//             </label>
//             <textarea
//               value={hrReviewComments}
//               onChange={(e) => setHrReviewComments(e.target.value)}
//               rows={3}
//               placeholder="HR review comments..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Formula Info */}
//           {formulaDetails && (
//             <div className="p-6 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-blue-500" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//                 {dbFormulaName && (
//                   <span className="text-xs text-gray-400 ml-2">
//                     ({dbFormulaName})
//                   </span>
//                 )}
//               </div>
//               <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
//                 {formulaDetails.formula}
//               </code>
//             </div>
//           )}

//           {/* Score Explanation - At the Bottom */}
//           {data.scoreExplanations.length > 0 && (
//             <div className="p-6 bg-gray-50 border-t border-gray-100">
//               <div className="flex items-center gap-2 mb-4">
//                 <HelpCircle className="w-4 h-4 text-purple-500" />
//                 <h2 className="text-base font-medium text-gray-700">
//                   Score Explanation
//                 </h2>
//               </div>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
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
//           )}

//           {/* Submit Button */}
//           <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//             <button
//               onClick={handleSubmit}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//             >
//               <Save className="w-4 h-4" /> Submit Self Assessment
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentFormPreview; hf

// // src/features/selfAssessment/SelfAssessmentFormPreview.tsx
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import {
//   ArrowLeft,
//   Eye,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== TYPES ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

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

// interface SelfAssessmentFormPreviewProps {
//   data: PreviewData;
//   onBack: () => void;
//   onSubmit?: (submittedData: any) => void;
//   readOnly?: boolean;
// }

// const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
//   data,
//   onBack,
//   onSubmit,
//   readOnly = false,
// }) => {
//   const [ratingScaleDetails, setRatingScaleDetails] = useState<
//     Record<string, string>
//   >(data.ratingScale || {});
//   const [formulaDetails, setFormulaDetails] = useState<any>(null);
//   const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
//   const [dbFormulaName, setDbFormulaName] = useState<string>("");

//   const { data: ratingScalesFromDB } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   // Load rating scale details from database
//   useEffect(() => {
//     if (
//       data.ratingScaleId &&
//       ratingScalesFromDB &&
//       ratingScalesFromDB.length > 0
//     ) {
//       const foundScale = ratingScalesFromDB.find(
//         (scale: any) => scale.id === data.ratingScaleId,
//       );
//       if (foundScale) {
//         setDbRatingScaleName(foundScale.name || "");
//         if (foundScale.scaleDefinition) {
//           const definition = foundScale.scaleDefinition;
//           const newScale: Record<string, string> = {};
//           if (definition && typeof definition === "object") {
//             if (definition.ranges && Array.isArray(definition.ranges)) {
//               definition.ranges.forEach((range: any, idx: number) => {
//                 const rating = (idx + 1).toString();
//                 newScale[rating] = range.label || "";
//               });
//             } else {
//               Object.keys(definition).forEach((key) => {
//                 newScale[key] = definition[key];
//               });
//             }
//             setRatingScaleDetails(newScale);
//           }
//         }
//       }
//     } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
//       setRatingScaleDetails(data.ratingScale);
//     }
//   }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

//   // Load formula details from database
//   useEffect(() => {
//     if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
//       const foundFormula = formulasFromDB.find(
//         (f: any) => f.id === data.formulaConfigId,
//       );
//       if (foundFormula) {
//         setFormulaDetails(foundFormula);
//         setDbFormulaName(foundFormula.name || "");
//       }
//     }
//   }, [data.formulaConfigId, formulasFromDB]);

//   // Get sorted ratings - Display as 6,5,4,3,2,1 (descending order)
//   const sortedRatings = useMemo(() => {
//     const ratings = Object.keys(ratingScaleDetails)
//       .map(Number)
//       .filter((r) => !isNaN(r));
//     return ratings.sort((a, b) => b - a);
//   }, [ratingScaleDetails]);

//   // Form state for employee info
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [position, setPosition] = useState("");
//   const [department, setDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState("");
//   const [managerName, setManagerName] = useState("");

//   // Ratings state
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});
//   const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
//   const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
//   const [remarks, setRemarks] = useState("");
//   const [managerComments, setManagerComments] = useState("");
//   const [hrReviewComments, setHrReviewComments] = useState("");

//   // Signature states
//   const [employeeSignature, setEmployeeSignature] = useState("");
//   const [employeeSignatureType, setEmployeeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
//   const [managerSignature, setManagerSignature] = useState("");
//   const [managerSignatureType, setManagerSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [managerSignatureDate, setManagerSignatureDate] = useState("");

//   // Handle rating selection
//   const handleRatingSelect = useCallback(
//     (questionNumber: number, rating: number) => {
//       setSelectedRatings((prev) => {
//         // If already selected, unselect it
//         if (prev[questionNumber] === rating) {
//           const { [questionNumber]: _, ...rest } = prev;
//           return rest;
//         }
//         // Otherwise select the new rating
//         return { ...prev, [questionNumber]: rating };
//       });
//     },
//     [],
//   );

//   // Handle Yes/No selection
//   const handleYesNoSelect = (questionNumber: number, value: boolean) => {
//     setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
//   };

//   const handleSubmit = () => {
//     if (onSubmit) {
//       onSubmit({
//         employeeName,
//         employeeId,
//         position,
//         department,
//         assessmentDate,
//         managerName,
//         selectedRatings,
//         yesNoAnswers,
//         textAnswers,
//         remarks,
//         managerComments,
//         hrReviewComments,
//         employeeSignature,
//         employeeSignatureType,
//         employeeSignatureDate,
//         managerSignature,
//         managerSignatureType,
//         managerSignatureDate,
//       });
//     }
//   };

//   const showRatingButtons = true;

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         {/* Google Form Style Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {data.name || "Employee Self-assessment Form"}
//             </h1>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-1">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>

//           {/* Employee Information */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <User className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Employee Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeName}
//                   onChange={(e) => setEmployeeName(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   onChange={(e) => setEmployeeId(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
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
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <input
//                   type="date"
//                   value={assessmentDate}
//                   onChange={(e) => setAssessmentDate(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Manager Name
//                 </label>
//                 <input
//                   type="text"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   placeholder="Manager's name"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScaleDetails[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Assessment Subject Table */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-700 mb-4">
//               Assessment Subject
//             </h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border-collapse border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       No
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                     >
//                       Assessment Subject
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       Yes
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       No
//                     </th>
//                     <th
//                       colSpan={sortedRatings.length}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                     >
//                       Rating
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-50">
//                     {sortedRatings.map((rating) => (
//                       <th
//                         key={rating}
//                         className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                       >
//                         {rating}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {data.criteria.map((item, idx) => {
//                     const currentSelectedRating =
//                       selectedRatings[item.questionNumber];
//                     return (
//                       <tr key={idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                           {item.questionNumber}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                           {item.questionText}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={yesNoAnswers[item.questionNumber] === true}
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, true)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={
//                               yesNoAnswers[item.questionNumber] === false
//                             }
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, false)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         {sortedRatings.map((rating) => {
//                           const isSelected = currentSelectedRating === rating;
//                           return (
//                             <td
//                               key={rating}
//                               className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-blue-50 transition-colors"
//                               onClick={() =>
//                                 handleRatingSelect(item.questionNumber, rating)
//                               }
//                             >
//                               <div className="flex items-center justify-center">
//                                 {isSelected ? (
//                                   <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center shadow-sm">
//                                     <Check className="w-3.5 h-3.5" />
//                                   </div>
//                                 ) : (
//                                   <div className="w-7 h-7 rounded-full border-2 border-gray-300 flex items-center justify-center">
//                                     <span className="text-xs text-gray-400">
//                                       ✓
//                                     </span>
//                                   </div>
//                                 )}
//                               </div>
//                             </td>
//                           );
//                         })}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Remarks */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Other remarks:
//             </label>
//             <textarea
//               value={remarks}
//               onChange={(e) => setRemarks(e.target.value)}
//               rows={3}
//               placeholder="Your answer"
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Manager's Comment */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Manager's Comment for self-assessment result;
//             </label>
//             <textarea
//               value={managerComments}
//               onChange={(e) => setManagerComments(e.target.value)}
//               rows={3}
//               placeholder="Manager's comment..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Signatures */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Signatures
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   label="Signature of Employee"
//                   signerType="APPRAISEE"
//                   value={employeeSignature}
//                   signatureType={employeeSignatureType}
//                   onChange={(data, type) => {
//                     setEmployeeSignature(data);
//                     setEmployeeSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setEmployeeSignature("");
//                     setEmployeeSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={employeeSignatureDate}
//                     onChange={(e) => setEmployeeSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <SignatureComponent
//                   label="Signature of Manager"
//                   signerType="MANAGER"
//                   value={managerSignature}
//                   signatureType={managerSignatureType}
//                   onChange={(data, type) => {
//                     setManagerSignature(data);
//                     setManagerSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setManagerSignature("");
//                     setManagerSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={managerSignatureDate}
//                     onChange={(e) => setManagerSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Review by HR Department */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Review by HR Department:
//             </label>
//             <textarea
//               value={hrReviewComments}
//               onChange={(e) => setHrReviewComments(e.target.value)}
//               rows={3}
//               placeholder="HR review comments..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Formula Info */}
//           {formulaDetails && (
//             <div className="p-6 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-blue-500" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//                 {dbFormulaName && (
//                   <span className="text-xs text-gray-400 ml-2">
//                     ({dbFormulaName})
//                   </span>
//                 )}
//               </div>
//               <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
//                 {formulaDetails.formula}
//               </code>
//             </div>
//           )}

//           {/* Score Explanation - At the Bottom */}
//           {data.scoreExplanations.length > 0 && (
//             <div className="p-6 bg-gray-50 border-t border-gray-100">
//               <div className="flex items-center gap-2 mb-4">
//                 <HelpCircle className="w-4 h-4 text-purple-500" />
//                 <h2 className="text-base font-medium text-gray-700">
//                   Score Explanation
//                 </h2>
//               </div>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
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
//           )}

//           {/* Submit Button */}
//           <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//             <button
//               onClick={handleSubmit}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//             >
//               <Save className="w-4 h-4" /> Submit Self Assessment
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentFormPreview;

// // src/features/selfAssessment/SelfAssessmentFormPreview.tsx
// import React, { useState, useEffect, useMemo, useCallback } from "react";
// import {
//   ArrowLeft,
//   Eye,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
// import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
// import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// // ==================== TYPES ====================
// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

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

// interface SelfAssessmentFormPreviewProps {
//   data: PreviewData;
//   onBack: () => void;
//   onSubmit?: (submittedData: any) => void;
//   readOnly?: boolean;
// }

// const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
//   data,
//   onBack,
//   onSubmit,
//   readOnly = false,
// }) => {
//   const [ratingScaleDetails, setRatingScaleDetails] = useState<
//     Record<string, string>
//   >(data.ratingScale || {});
//   const [formulaDetails, setFormulaDetails] = useState<any>(null);
//   const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
//   const [dbFormulaName, setDbFormulaName] = useState<string>("");

//   const { data: ratingScalesFromDB } =
//     useGetRatingScalesQuery("Self Assessment");
//   const { data: formulasFromDB } =
//     useGetFormulasByModuleQuery("SELF_ASSESSMENT");

//   // Load rating scale details from database
//   useEffect(() => {
//     if (
//       data.ratingScaleId &&
//       ratingScalesFromDB &&
//       ratingScalesFromDB.length > 0
//     ) {
//       const foundScale = ratingScalesFromDB.find(
//         (scale: any) => scale.id === data.ratingScaleId,
//       );
//       if (foundScale) {
//         setDbRatingScaleName(foundScale.name || "");
//         if (foundScale.scaleDefinition) {
//           const definition = foundScale.scaleDefinition;
//           const newScale: Record<string, string> = {};
//           if (definition && typeof definition === "object") {
//             if (definition.ranges && Array.isArray(definition.ranges)) {
//               definition.ranges.forEach((range: any, idx: number) => {
//                 const rating = (idx + 1).toString();
//                 newScale[rating] = range.label || "";
//               });
//             } else {
//               Object.keys(definition).forEach((key) => {
//                 newScale[key] = definition[key];
//               });
//             }
//             setRatingScaleDetails(newScale);
//           }
//         }
//       }
//     } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
//       setRatingScaleDetails(data.ratingScale);
//     }
//   }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

//   // Load formula details from database
//   useEffect(() => {
//     if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
//       const foundFormula = formulasFromDB.find(
//         (f: any) => f.id === data.formulaConfigId,
//       );
//       if (foundFormula) {
//         setFormulaDetails(foundFormula);
//         setDbFormulaName(foundFormula.name || "");
//       }
//     }
//   }, [data.formulaConfigId, formulasFromDB]);

//   // Get sorted ratings - Display as 6,5,4,3,2,1 (descending order)
//   const sortedRatings = useMemo(() => {
//     const ratings = Object.keys(ratingScaleDetails)
//       .map(Number)
//       .filter((r) => !isNaN(r));
//     return ratings.sort((a, b) => b - a);
//   }, [ratingScaleDetails]);

//   // Form state for employee info
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [position, setPosition] = useState("");
//   const [department, setDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState("");
//   const [managerName, setManagerName] = useState("");

//   // Ratings state
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<number, number>
//   >({});
//   const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
//   const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
//   const [remarks, setRemarks] = useState("");
//   const [managerComments, setManagerComments] = useState("");
//   const [hrReviewComments, setHrReviewComments] = useState("");

//   // Signature states
//   const [employeeSignature, setEmployeeSignature] = useState("");
//   const [employeeSignatureType, setEmployeeSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
//   const [managerSignature, setManagerSignature] = useState("");
//   const [managerSignatureType, setManagerSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [managerSignatureDate, setManagerSignatureDate] = useState("");

//   // Handle rating selection
//   const handleRatingSelect = useCallback(
//     (questionNumber: number, rating: number) => {
//       setSelectedRatings((prev) => {
//         // If already selected, unselect it
//         if (prev[questionNumber] === rating) {
//           const { [questionNumber]: _, ...rest } = prev;
//           return rest;
//         }
//         // Otherwise select the new rating
//         return { ...prev, [questionNumber]: rating };
//       });
//     },
//     [],
//   );

//   // Handle Yes/No selection
//   const handleYesNoSelect = (questionNumber: number, value: boolean) => {
//     setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
//   };

//   const handleSubmit = () => {
//     if (onSubmit) {
//       onSubmit({
//         employeeName,
//         employeeId,
//         position,
//         department,
//         assessmentDate,
//         managerName,
//         selectedRatings,
//         yesNoAnswers,
//         textAnswers,
//         remarks,
//         managerComments,
//         hrReviewComments,
//         employeeSignature,
//         employeeSignatureType,
//         employeeSignatureDate,
//         managerSignature,
//         managerSignatureType,
//         managerSignatureDate,
//       });
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={onBack}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
//           >
//             <ArrowLeft className="w-5 h-5" /> Back to Templates
//           </button>
//           <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//             <Eye className="w-4 h-4 text-blue-600" />
//             <span className="text-sm font-medium text-blue-700">
//               Preview Mode
//             </span>
//           </div>
//         </div>

//         {/* Google Form Style Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {data.name || "Employee Self-assessment Form"}
//             </h1>
//             {data.description && (
//               <p className="text-sm text-gray-500 mt-1">{data.description}</p>
//             )}
//             {data.instructions && (
//               <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
//                 <strong>Instructions:</strong> {data.instructions}
//               </div>
//             )}
//           </div>

//           {/* Employee Information */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <User className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Employee Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee Name
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeName}
//                   onChange={(e) => setEmployeeName(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   onChange={(e) => setEmployeeId(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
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
//                   value={department}
//                   onChange={(e) => setDepartment(e.target.value)}
//                   placeholder="Your answer"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Assessment Date
//                 </label>
//                 <input
//                   type="date"
//                   value={assessmentDate}
//                   onChange={(e) => setAssessmentDate(e.target.value)}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Manager Name
//                 </label>
//                 <input
//                   type="text"
//                   value={managerName}
//                   onChange={(e) => setManagerName(e.target.value)}
//                   placeholder="Manager's name"
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Rating Scale */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
//             <div className="flex flex-wrap gap-3">
//               {sortedRatings.map((rating) => (
//                 <div key={rating} className="flex items-center gap-2">
//                   <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
//                     <span className="text-sm font-bold text-amber-700">
//                       {rating}
//                     </span>
//                   </div>
//                   <span className="text-sm text-gray-600">
//                     {ratingScaleDetails[rating.toString()]}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Assessment Subject Table - Empty until selected, then checkmark */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-700 mb-4">
//               Assessment Subject
//             </h2>
//             <div className="overflow-x-auto">
//               <table className="w-full border-collapse border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-50">
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                     >
//                       No
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
//                     >
//                       Assessment Subject
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       Yes
//                     </th>
//                     <th
//                       rowSpan={2}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
//                     >
//                       No
//                     </th>
//                     <th
//                       colSpan={sortedRatings.length}
//                       className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
//                     >
//                       Rating
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-50">
//                     {sortedRatings.map((rating) => (
//                       <th
//                         key={rating}
//                         className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
//                       >
//                         {rating}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {data.criteria.map((item, idx) => {
//                     const currentSelectedRating =
//                       selectedRatings[item.questionNumber];
//                     return (
//                       <tr key={idx} className="hover:bg-gray-50">
//                         <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
//                           {item.questionNumber}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
//                           {item.questionText}
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={yesNoAnswers[item.questionNumber] === true}
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, true)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         <td className="border border-gray-300 px-4 py-2 text-center">
//                           <input
//                             type="checkbox"
//                             checked={
//                               yesNoAnswers[item.questionNumber] === false
//                             }
//                             onChange={() =>
//                               handleYesNoSelect(item.questionNumber, false)
//                             }
//                             className="w-4 h-4 rounded border-gray-300 cursor-pointer"
//                           />
//                         </td>
//                         {sortedRatings.map((rating) => {
//                           const isSelected = currentSelectedRating === rating;
//                           return (
//                             <td
//                               key={rating}
//                               className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-blue-50 transition-colors"
//                               onClick={() =>
//                                 handleRatingSelect(item.questionNumber, rating)
//                               }
//                             >
//                               <div className="flex items-center justify-center min-h-[32px]">
//                                 {isSelected ? (
//                                   <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center shadow-sm">
//                                     <Check className="w-3.5 h-3.5" />
//                                   </div>
//                                 ) : (
//                                   <div className="w-7 h-7"></div>
//                                 )}
//                               </div>
//                             </td>
//                           );
//                         })}
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Score Display - Removed as requested */}

//           {/* Remarks */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Other remarks:
//             </label>
//             <textarea
//               value={remarks}
//               onChange={(e) => setRemarks(e.target.value)}
//               rows={3}
//               placeholder="Your answer"
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Manager's Comment */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Manager's Comment for self-assessment result;
//             </label>
//             <textarea
//               value={managerComments}
//               onChange={(e) => setManagerComments(e.target.value)}
//               rows={3}
//               placeholder="Manager's comment..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Signatures */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Signatures
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   label="Signature of Employee"
//                   signerType="APPRAISEE"
//                   value={employeeSignature}
//                   signatureType={employeeSignatureType}
//                   onChange={(data, type) => {
//                     setEmployeeSignature(data);
//                     setEmployeeSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setEmployeeSignature("");
//                     setEmployeeSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={employeeSignatureDate}
//                     onChange={(e) => setEmployeeSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <SignatureComponent
//                   label="Signature of Manager"
//                   signerType="MANAGER"
//                   value={managerSignature}
//                   signatureType={managerSignatureType}
//                   onChange={(data, type) => {
//                     setManagerSignature(data);
//                     setManagerSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setManagerSignature("");
//                     setManagerSignatureType("UPLOAD");
//                   }}
//                   readOnly={false}
//                   showClearButton={true}
//                   showSaveButton={false}
//                 />
//                 <div className="mt-3">
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Date
//                   </label>
//                   <input
//                     type="date"
//                     value={managerSignatureDate}
//                     onChange={(e) => setManagerSignatureDate(e.target.value)}
//                     className="w-full px-3 py-2 border border-gray-300 rounded-lg"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Review by HR Department */}
//           <div className="p-6 border-b border-gray-100">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Review by HR Department:
//             </label>
//             <textarea
//               value={hrReviewComments}
//               onChange={(e) => setHrReviewComments(e.target.value)}
//               rows={3}
//               placeholder="HR review comments..."
//               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
//             />
//           </div>

//           {/* Formula Info */}
//           {formulaDetails && (
//             <div className="p-6 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-blue-500" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//                 {dbFormulaName && (
//                   <span className="text-xs text-gray-400 ml-2">
//                     ({dbFormulaName})
//                   </span>
//                 )}
//               </div>
//               <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
//                 {formulaDetails.formula}
//               </code>
//             </div>
//           )}

//           {/* Score Explanation - At the Bottom */}
//           {data.scoreExplanations.length > 0 && (
//             <div className="p-6 bg-gray-50 border-t border-gray-100">
//               <div className="flex items-center gap-2 mb-4">
//                 <HelpCircle className="w-4 h-4 text-purple-500" />
//                 <h2 className="text-base font-medium text-gray-700">
//                   Score Explanation
//                 </h2>
//               </div>
//               <div className="space-y-3">
//                 {data.scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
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
//           )}

//           {/* Submit Button */}
//           <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//             <button
//               onClick={handleSubmit}
//               className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//             >
//               <Save className="w-4 h-4" /> Submit Self Assessment
//             </button>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SelfAssessmentFormPreview; ိ်​ေ

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ArrowLeft,
  Eye,
  Star,
  User,
  PenTool,
  Calculator,
  Save,
  HelpCircle,
  Check,
} from "lucide-react";
import SignatureComponent from "../../components/SignatureComponent";
import { useGetRatingScalesQuery } from "../appraisal/appraisalApi";
import { useGetFormulasByModuleQuery } from "../appraisal/appraisalApi";
import type { SelfAssessmentQuestion } from "./selfAssessmentTypes";

// ==================== TYPES ====================
interface ScoreExplanation {
  minScore: number;
  maxScore: number;
  label: string;
  description: string;
}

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

interface SelfAssessmentFormPreviewProps {
  data: PreviewData;
  onBack: () => void;
  onSubmit?: (submittedData: any) => void;
  readOnly?: boolean;
}

const SelfAssessmentFormPreview: React.FC<SelfAssessmentFormPreviewProps> = ({
  data,
  onBack,
  onSubmit,
  readOnly = false,
}) => {
  const [ratingScaleDetails, setRatingScaleDetails] = useState<
    Record<string, string>
  >(data.ratingScale || {});
  const [formulaDetails, setFormulaDetails] = useState<any>(null);
  const [dbRatingScaleName, setDbRatingScaleName] = useState<string>("");
  const [dbFormulaName, setDbFormulaName] = useState<string>("");

  const { data: ratingScalesFromDB } =
    useGetRatingScalesQuery("Self Assessment");
  const { data: formulasFromDB } =
    useGetFormulasByModuleQuery("SELF_ASSESSMENT");

  // Load rating scale details from database
  useEffect(() => {
    if (
      data.ratingScaleId &&
      ratingScalesFromDB &&
      ratingScalesFromDB.length > 0
    ) {
      const foundScale = ratingScalesFromDB.find(
        (scale: any) => scale.id === data.ratingScaleId,
      );
      if (foundScale) {
        setDbRatingScaleName(foundScale.name || "");
        if (foundScale.scaleDefinition) {
          const definition = foundScale.scaleDefinition;
          const newScale: Record<string, string> = {};
          if (definition && typeof definition === "object") {
            if (definition.ranges && Array.isArray(definition.ranges)) {
              definition.ranges.forEach((range: any, idx: number) => {
                const rating = (idx + 1).toString();
                newScale[rating] = range.label || "";
              });
            } else {
              Object.keys(definition).forEach((key) => {
                newScale[key] = definition[key];
              });
            }
            setRatingScaleDetails(newScale);
          }
        }
      }
    } else if (data.ratingScale && Object.keys(data.ratingScale).length > 0) {
      setRatingScaleDetails(data.ratingScale);
    }
  }, [data.ratingScaleId, data.ratingScale, ratingScalesFromDB]);

  // Load formula details from database
  useEffect(() => {
    if (data.formulaConfigId && formulasFromDB && formulasFromDB.length > 0) {
      const foundFormula = formulasFromDB.find(
        (f: any) => f.id === data.formulaConfigId,
      );
      if (foundFormula) {
        setFormulaDetails(foundFormula);
        setDbFormulaName(foundFormula.name || "");
      }
    }
  }, [data.formulaConfigId, formulasFromDB]);

  // Get sorted ratings - Display as descending order
  const sortedRatings = useMemo(() => {
    const ratings = Object.keys(ratingScaleDetails)
      .map(Number)
      .filter((r) => !isNaN(r));
    return ratings.sort((a, b) => b - a);
  }, [ratingScaleDetails]);

  // Form state for employee info
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [assessmentDate, setAssessmentDate] = useState("");
  const [managerName, setManagerName] = useState("");

  // Ratings state
  const [selectedRatings, setSelectedRatings] = useState<
    Record<number, number>
  >({});
  const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [remarks, setRemarks] = useState("");
  const [managerComments, setManagerComments] = useState("");
  const [hrReviewComments, setHrReviewComments] = useState("");

  // Signature states
  const [employeeSignature, setEmployeeSignature] = useState("");
  const [employeeSignatureType, setEmployeeSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [employeeSignatureDate, setEmployeeSignatureDate] = useState("");
  const [managerSignature, setManagerSignature] = useState("");
  const [managerSignatureType, setManagerSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [managerSignatureDate, setManagerSignatureDate] = useState("");

  // Handle rating selection
  const handleRatingSelect = useCallback(
    (questionNumber: number, rating: number) => {
      setSelectedRatings((prev) => {
        // If already selected, unselect it
        if (prev[questionNumber] === rating) {
          const { [questionNumber]: _, ...rest } = prev;
          return rest;
        }
        // Otherwise select the new rating
        return { ...prev, [questionNumber]: rating };
      });
    },
    [],
  );

  // Handle Yes/No selection
  const handleYesNoSelect = (questionNumber: number, value: boolean) => {
    setYesNoAnswers((prev) => ({ ...prev, [questionNumber]: value }));
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit({
        employeeName,
        employeeId,
        position,
        department,
        assessmentDate,
        managerName,
        selectedRatings,
        yesNoAnswers,
        textAnswers,
        remarks,
        managerComments,
        hrReviewComments,
        employeeSignature,
        employeeSignatureType,
        employeeSignatureDate,
        managerSignature,
        managerSignatureType,
        managerSignatureDate,
      });
    }
  };

  // Check if Yes/No column should be shown
  const showYesNoColumn = data.includeYesNoColumn === true;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Templates
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
            <Eye className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">
              Preview Mode
            </span>
          </div>
        </div>

        {/* Google Form Style Container */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Form Header */}
          <div className="p-6 border-b border-gray-100">
            <h1 className="text-2xl font-medium text-gray-800">
              {data.name || "Employee Self-assessment Form"}
            </h1>
            {data.description && (
              <p className="text-sm text-gray-500 mt-1">{data.description}</p>
            )}
            {data.instructions && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                <strong>Instructions:</strong> {data.instructions}
              </div>
            )}
          </div>

          {/* Employee Information */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Employee Information
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Name
                </label>
                <input
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID
                </label>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Position
                </label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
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
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assessment Date
                </label>
                <input
                  type="date"
                  value={assessmentDate}
                  onChange={(e) => setAssessmentDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manager Name
                </label>
                <input
                  type="text"
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="Manager's name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Rating Scale */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-medium text-gray-700">
                Rating Scale
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {sortedRatings.map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-amber-700">
                      {rating}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {ratingScaleDetails[rating.toString()]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Assessment Subject Table */}
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-base font-medium text-gray-700 mb-4">
              Assessment Subject
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
                    >
                      No
                    </th>
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
                    >
                      Assessment Subject
                    </th>
                    {/* ✅ Only show Yes/No columns if includeYesNoColumn is true */}
                    {showYesNoColumn && (
                      <>
                        <th
                          rowSpan={2}
                          className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
                        >
                          Yes
                        </th>
                        <th
                          rowSpan={2}
                          className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
                        >
                          No
                        </th>
                      </>
                    )}
                    <th
                      colSpan={sortedRatings.length}
                      className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
                    >
                      Rating
                    </th>
                  </tr>
                  <tr className="bg-gray-50">
                    {sortedRatings.map((rating) => (
                      <th
                        key={rating}
                        className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
                      >
                        {rating}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.criteria.map((item, idx) => {
                    const currentSelectedRating =
                      selectedRatings[item.questionNumber];
                    return (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
                          {item.questionNumber}
                        </td>
                        <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
                          {item.questionText}
                        </td>
                        {/* ✅ Only show Yes/No checkboxes if includeYesNoColumn is true */}
                        {showYesNoColumn && (
                          <>
                            <td className="border border-gray-300 px-4 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={
                                  yesNoAnswers[item.questionNumber] === true
                                }
                                onChange={() =>
                                  handleYesNoSelect(item.questionNumber, true)
                                }
                                className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                              />
                            </td>
                            <td className="border border-gray-300 px-4 py-2 text-center">
                              <input
                                type="checkbox"
                                checked={
                                  yesNoAnswers[item.questionNumber] === false
                                }
                                onChange={() =>
                                  handleYesNoSelect(item.questionNumber, false)
                                }
                                className="w-4 h-4 rounded border-gray-300 cursor-pointer"
                              />
                            </td>
                          </>
                        )}
                        {sortedRatings.map((rating) => {
                          const isSelected = currentSelectedRating === rating;
                          return (
                            <td
                              key={rating}
                              className="border border-gray-300 px-4 py-2 text-center cursor-pointer hover:bg-blue-50 transition-colors"
                              onClick={() =>
                                handleRatingSelect(item.questionNumber, rating)
                              }
                            >
                              <div className="flex items-center justify-center min-h-[32px]">
                                {isSelected ? (
                                  <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center shadow-sm">
                                    <Check className="w-3.5 h-3.5" />
                                  </div>
                                ) : (
                                  <div className="w-7 h-7"></div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Remarks */}
          <div className="p-6 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Other remarks:
            </label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              placeholder="Your answer"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
            />
          </div>

          {/* Manager's Comment */}
          <div className="p-6 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Manager's Comment for self-assessment result;
            </label>
            <textarea
              value={managerComments}
              onChange={(e) => setManagerComments(e.target.value)}
              rows={3}
              placeholder="Manager's comment..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
            />
          </div>

          {/* Signatures */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <PenTool className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Signatures
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <SignatureComponent
                  label="Signature of Employee"
                  signerType="APPRAISEE"
                  value={employeeSignature}
                  signatureType={employeeSignatureType}
                  onChange={(data, type) => {
                    setEmployeeSignature(data);
                    setEmployeeSignatureType(type);
                  }}
                  onClear={() => {
                    setEmployeeSignature("");
                    setEmployeeSignatureType("UPLOAD");
                  }}
                  readOnly={false}
                  showClearButton={true}
                  showSaveButton={false}
                />
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={employeeSignatureDate}
                    onChange={(e) => setEmployeeSignatureDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <SignatureComponent
                  label="Signature of Manager"
                  signerType="MANAGER"
                  value={managerSignature}
                  signatureType={managerSignatureType}
                  onChange={(data, type) => {
                    setManagerSignature(data);
                    setManagerSignatureType(type);
                  }}
                  onClear={() => {
                    setManagerSignature("");
                    setManagerSignatureType("UPLOAD");
                  }}
                  readOnly={false}
                  showClearButton={true}
                  showSaveButton={false}
                />
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={managerSignatureDate}
                    onChange={(e) => setManagerSignatureDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Review by HR Department */}
          <div className="p-6 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Review by HR Department:
            </label>
            <textarea
              value={hrReviewComments}
              onChange={(e) => setHrReviewComments(e.target.value)}
              rows={3}
              placeholder="HR review comments..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#044f76] focus:outline-none"
            />
          </div>

          {/* Formula Info */}
          {formulaDetails && (
            <div className="p-6 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-700">
                  Calculation Formula
                </span>
                {dbFormulaName && (
                  <span className="text-xs text-gray-400 ml-2">
                    ({dbFormulaName})
                  </span>
                )}
              </div>
              <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
                {formulaDetails.formula}
              </code>
            </div>
          )}

          {/* Score Explanation - At the Bottom */}
          {data.scoreExplanations.length > 0 && (
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-4 h-4 text-purple-500" />
                <h2 className="text-base font-medium text-gray-700">
                  Score Explanation
                </h2>
              </div>
              <div className="space-y-3">
                {data.scoreExplanations.map((exp, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-lg p-3 bg-white"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg text-blue-600">
                        {exp.minScore}-{exp.maxScore}%
                      </span>
                      <span className="font-semibold text-gray-800">
                        {exp.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
            <button
              onClick={handleSubmit}
              className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Submit Self Assessment
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 py-6">
          Powered by ACE Data Systems Ltd.
        </div>
      </div>
    </div>
  );
};

export default SelfAssessmentFormPreview;
