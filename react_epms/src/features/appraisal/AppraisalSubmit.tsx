// import React, { useState, useEffect } from "react";
// // import { useNavigate, useParams } from "react-router-dom";
// import { useNavigate, useParams, useSearchParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   ArrowLeft,
//   Star,
//   User,
//   PenTool,
//   Calculator,
//   Save,
//   HelpCircle,
//   Check,
//   Send,
//   Loader2,
//   AlertCircle,
//   Building2,
//   Lock,
//   Eye,
//   CheckCircle2,
// } from "lucide-react";
// import SignatureComponent from "../../components/SignatureComponent";
// import Toast from "../../components/Toast";
// import {
//   useGetAppraisalFormByIdQuery,
//   useGetRatingScalesQuery,
//   useGetCycleAssignmentsQuery,
//   useGetAppraisalAssignmentByIdQuery,
//   useSaveAppraisalDraftMutation,
//   useSubmitAppraisalMutation,
//   useGetAppraisalResponseByEmployeeAndCycleQuery,
//   useGetCycleByIdQuery,
//   useSubmitHRReviewMutation,
// } from "./appraisalApi";
// import { useGetMySubordinatesQuery } from "../../services/profileApi";
// import type { SaveAppraisalRequest } from "./appraisalTypes";
// import AppraisalResultSummary from "./AppraisalResultSummary";
// import { useGetAppraisalResultSummaryQuery } from "./appraisalApi";
// import HRReviewSection from "./HRReviewSection";
// import { formatDate } from "../../utils/dateUtils";
// // ==================== TYPES ====================
// interface ExtendedUser {
//   id: number;
//   staffName?: string;
//   staffNo?: string;
//   email: string;
//   role?: string | { role: string };
//   permissions?: string[];
//   positionName?: string;
//   departmentName?: string;
// }

// interface ScoreExplanation {
//   minScore: number;
//   maxScore: number;
//   label: string;
//   description: string;
// }

// const AppraisalSubmit: React.FC = () => {
//   const navigate = useNavigate();
//   const {
//     cycleId,
//     assignmentId,
//     templateId: urlTemplateId,
//     employeeId: urlEmployeeId,
//   } = useParams<{
//     cycleId: string;
//     assignmentId: string;
//     templateId?: string;
//     employeeId?: string;
//   }>();

//   // ✅ ADD THIS LINE - Get 'from' query parameter
//   const [searchParams] = useSearchParams();
//   const from = searchParams.get("from"); // "performance" or "pending"

//   const { user } = useSelector((state: RootState) => state.auth);
//   const extendedUser = user as ExtendedUser;
//   const [evaluatorName, setEvaluatorName] = useState("");
//   const [evaluatorPosition, setEvaluatorPosition] = useState("");
//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error" | "info";
//   } | null>(null);
//   const [isSaving, setIsSaving] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [selectedRatings, setSelectedRatings] = useState<
//     Record<string, number>
//   >({});

//   // Debug: Watch selectedRatings changes
//   useEffect(() => {
//     console.log(
//       "🔍 [useEffect] selectedRatings changed:",
//       JSON.stringify(selectedRatings, null, 2),
//     );
//   }, [selectedRatings]);

//   const [appraiserComment, setAppraiserComment] = useState("");
//   const [scoreExplanations, setScoreExplanations] = useState<
//     ScoreExplanation[]
//   >([]);
//   const [ratingScaleName, setRatingScaleName] = useState<string>("");
//   const [submitHRReview] = useSubmitHRReviewMutation();

//   const [showHRConfirmModal, setShowHRConfirmModal] = useState(false);
//   const [employeeName, setEmployeeName] = useState("");
//   const [employeeId, setEmployeeId] = useState("");
//   const [employeePosition, setEmployeePosition] = useState("");
//   const [employeeDepartment, setEmployeeDepartment] = useState("");
//   const [assessmentDate, setAssessmentDate] = useState(
//     new Date().toISOString().split("T")[0],
//   );
//   const [effectiveDate, setEffectiveDate] = useState("");

//   const [appraiserSignature, setAppraiserSignature] = useState("");
//   const [appraiserSignatureType, setAppraiserSignatureType] = useState<
//     "UPLOAD" | "DRAW" | "TYPE"
//   >("UPLOAD");
//   const [appraiserDate, setAppraiserDate] = useState(
//     new Date().toISOString().split("T")[0],
//   );

//   const [hrReviewData, setHrReviewData] = useState({
//     reviewBy: "",
//     reviewDate: new Date().toISOString().split("T")[0],
//     hrDesignation: "",
//     hrSignatureData: "",
//     hrSignatureType: "UPLOAD" as "UPLOAD" | "DRAW" | "TYPE",
//     hrSignatureDate: new Date().toISOString().split("T")[0],
//   });

//   // ==================== API QUERIES ====================

//   const { data: mySubordinates } = useGetMySubordinatesQuery();

//   const templateId = urlTemplateId ? Number(urlTemplateId) : null;

//   const { data: form, isLoading: isLoadingForm } = useGetAppraisalFormByIdQuery(
//     templateId!,
//     { skip: !templateId },
//   );

//   const { data: ratingScales, isLoading: isLoadingScales } =
//     useGetRatingScalesQuery("APPRAISAL", { skip: !form?.ratingScaleId });

//   const assignmentEmployeeId = urlEmployeeId ? Number(urlEmployeeId) : null;

//   const {
//     data: existingResponse,
//     isLoading: isLoadingResponse,
//     refetch: refetchResponse,
//   } = useGetAppraisalResponseByEmployeeAndCycleQuery(
//     { employeeId: assignmentEmployeeId!, cycleId: Number(cycleId)! },
//     { skip: !assignmentEmployeeId || !cycleId },
//   );
//   const [saveDraft] = useSaveAppraisalDraftMutation();
//   const [submitAppraisal] = useSubmitAppraisalMutation();

//   const isLocked = existingResponse?.status === "LOCKED";
//   const isReviewed = (existingResponse as any)?.status === "REVIEWED";
//   const isReadOnly = isLocked || isReviewed;

//   const { data: resultSummary } = useGetAppraisalResultSummaryQuery(
//     { employeeId: assignmentEmployeeId!, cycleId: Number(cycleId)! },
//     { skip: !assignmentEmployeeId || !cycleId || (!isLocked && !isReviewed) },
//   );

//   const isHRReview = window.location.pathname.includes("hr-review");

//   const { data: assignments } = useGetCycleAssignmentsQuery(Number(cycleId), {
//     skip: !cycleId,
//   });

//   // useEffect(() => {
//   //   // First, try to get the correct assignment data for this employee
//   //   // You need to filter assignments by employeeId
//   //   if (urlEmployeeId && assignments) {
//   //     const correctAssignment = assignments.find(
//   //       (a: any) => a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL"
//   //     );

//   //     if (correctAssignment) {
//   //       setEmployeeName(correctAssignment.employeeName || "");
//   //       setEmployeeId(correctAssignment.employeeStaffNo || "");
//   //       setEmployeePosition(correctAssignment.positionName || "");
//   //       setEmployeeDepartment(correctAssignment.departmentName || "");
//   //       return;
//   //     }
//   //   }

//   // Fallback to existingResponse
//   //   if (existingResponse) {
//   //     setEmployeeName(existingResponse.employeeName || "");
//   //     setEmployeeId(existingResponse.employeeStaffNo || "");
//   //     // Try to get position/department from correct assignment if existingResponse doesn't have it
//   //     if (urlEmployeeId && assignments) {
//   //       const correctAssignment = assignments.find(
//   //         (a: any) => a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL"
//   //       );
//   //       if (correctAssignment) {
//   //         setEmployeePosition(correctAssignment.positionName || "");
//   //         setEmployeeDepartment(correctAssignment.departmentName || "");

//   //       }
//   //       if ((existingResponse as any).ManagerName) {
//   //       setEvaluatorName((existingResponse as any).ManagerName);
//   //       setEvaluatorPosition((existingResponse as any).appraiserPosition);
//   //       console.log("Evaluator Name:", (existingResponse as any).ManagerName);
//   //       console.log("Evaluator Position:", (existingResponse as any).appraiserPosition);
//   //     }
//   //     }
//   //       if (!existingResponse) {
//   //     setEvaluatorName(extendedUser?.staffName || "");
//   //     setEvaluatorPosition(extendedUser?.positionName || "");
//   //   }
//   //   }
//   // }, [existingResponse, urlEmployeeId, assignments]);

//   useEffect(() => {
//     if (existingResponse) {
//       // ✅ Employee info
//       setEmployeeName(existingResponse.employeeName || "");
//       setEmployeeId(existingResponse.employeeStaffNo || "");
//       setEmployeePosition(existingResponse.employeePositionName || "");
//       setEmployeeDepartment(existingResponse.employeeDepartmentName || "");

//       // ✅ Evaluator (Manager) info from existingResponse
//       setEvaluatorName(existingResponse.managerName || "");
//       // If managerPosition is not in response, try to get from assignment or leave empty
//       setEvaluatorPosition(existingResponse.managerPositionName || "");
//       // ✅ Debug log
//       console.log("🔍 Evaluator Name set to:", existingResponse.managerName);
//       console.log(
//         "🔍 Evaluator Position set to:",
//         (existingResponse as any).managerPositionName,
//       );

//       // ✅ Assessment date from submittedAt
//       if (existingResponse.submittedAt) {
//         setAssessmentDate(existingResponse.submittedAt.split("T")[0]);
//       }
//     }
//     // ✅ For new appraisal (no existingResponse)
//     else if (urlEmployeeId && assignments) {
//       const correctAssignment = assignments.find(
//         (a: any) =>
//           a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL",
//       );
//       if (correctAssignment) {
//         setEmployeeName(correctAssignment.employeeName || "");
//         setEmployeeId(correctAssignment.employeeStaffNo || "");
//         setEmployeePosition(correctAssignment.positionName || "");
//         setEmployeeDepartment(correctAssignment.departmentName || "");
//       }

//       // ✅ For new appraisal, evaluator is current user
//       setEvaluatorName(extendedUser?.staffName || "");
//       setEvaluatorPosition(extendedUser?.positionName || "");
//     }
//     // ✅ Fallback: just use URL employeeId
//     else if (urlEmployeeId && mySubordinates) {
//       const emp = mySubordinates.find(
//         (s: any) => s.subordinateId === Number(urlEmployeeId),
//       );
//       if (emp) {
//         setEmployeeName(emp.subordinateName);
//         setEmployeeId(emp.subordinateStaffNo);
//         setEmployeePosition(emp.subordinatePositionName);
//         setEmployeeDepartment(emp.subordinateDepartmentName);
//       }
//     }
//   }, [
//     existingResponse,
//     urlEmployeeId,
//     assignments,
//     extendedUser,
//     mySubordinates,
//   ]);
//   // ==================== SET EFFECTIVE DATE ====================
//   const { data: cycleData } = useGetCycleByIdQuery(Number(cycleId), {
//     skip: !cycleId,
//   });
//   useEffect(() => {
//     if (cycleData?.endDate && !effectiveDate) {
//       setEffectiveDate(cycleData.endDate);
//     }
//   }, [cycleData, effectiveDate]);

//   // ==================== LOAD EXISTING RESPONSE DATA (FIXED) ====================
//   useEffect(() => {
//     if (existingResponse) {
//       console.log("🔄 Loading existing response data:", existingResponse);
//       console.log("📋 existingResponse.details:", existingResponse.details);

//       if (existingResponse.comments) {
//         setAppraiserComment(existingResponse.comments);
//       }

//       if (existingResponse.appraiserSignatureData) {
//         setAppraiserSignature(existingResponse.appraiserSignatureData);
//         setAppraiserSignatureType(
//           (existingResponse.appraiserSignatureType as
//             | "UPLOAD"
//             | "DRAW"
//             | "TYPE") || "UPLOAD",
//         );
//       }

//       // ✅ FIXED: Load ratings from existing response with better handling
//       if (existingResponse.details && existingResponse.details.length > 0) {
//         const ratingsMap: Record<string, number> = {};

//         existingResponse.details.forEach((detail, index) => {
//           // Try multiple possible field names for the rating value
//           const ratingValue =
//             detail.ratingValue || detail.rating || detail.score;

//           if (
//             ratingValue !== undefined &&
//             ratingValue !== null &&
//             ratingValue > 0
//           ) {
//             // Use criteria ID if available, otherwise use index
//             const key = detail.criteriaId?.toString() || index.toString();
//             ratingsMap[key] = ratingValue;
//             console.log(`⭐ Loaded rating: ${key} = ${ratingValue}`, detail);
//           } else {
//             console.log(
//               `⚠️ No valid rating found for detail at index ${index}:`,
//               detail,
//             );
//           }
//         });

//         if (Object.keys(ratingsMap).length > 0) {
//           console.log("⭐ Final ratings map loaded:", ratingsMap);
//           setSelectedRatings(ratingsMap);
//         } else {
//           console.log("⚠️ No ratings found in existingResponse.details");
//         }
//       } else {
//         console.log("⚠️ existingResponse.details is empty or undefined");
//       }

//       if (existingResponse.signatureDate) {
//         setAppraiserDate(existingResponse.signatureDate);
//       }
//     }
//   }, [existingResponse]);

//   // ==================== DYNAMIC SCORE EXPLANATIONS ====================
//   // useEffect(() => {
//   //   if (form?.ratingScaleId && ratingScales) {
//   //     const selectedScale = ratingScales.find(
//   //       (scale) => scale.id === form.ratingScaleId,
//   //     );
//   //     if (selectedScale) {
//   //       setRatingScaleName(selectedScale.name);
//   //       if (selectedScale.scaleDefinition) {
//   //         const definition = selectedScale.scaleDefinition;
//   //         const explanations: ScoreExplanation[] = [];

//   //         if (typeof definition === "string") {
//   //           try {
//   //             const parsed = JSON.parse(definition);
//   //             if (parsed.ranges && Array.isArray(parsed.ranges)) {
//   //               parsed.ranges.forEach((range: any) => {
//   //                 explanations.push({
//   //                   minScore: range.min || 0,
//   //                   maxScore: range.max || 100,
//   //                   label: range.label || "",
//   //                   description: range.description || "",
//   //                 });
//   //               });
//   //             } else if (parsed.levels && Array.isArray(parsed.levels)) {
//   //               parsed.levels.forEach((level: any) => {
//   //                 explanations.push({
//   //                   minScore: level.minScore || 0,
//   //                   maxScore: level.maxScore || 100,
//   //                   label: level.label || "",
//   //                   description: level.description || "",
//   //                 });
//   //               });
//   //             }
//   //           } catch (e) {
//   //             console.error("Failed to parse scaleDefinition JSON:", e);
//   //           }
//   //         } else if (typeof definition === "object") {
//   //           const def = definition as any;
//   //           if (def.ranges && Array.isArray(def.ranges)) {
//   //             def.ranges.forEach((range: any) => {
//   //               explanations.push({
//   //                 minScore: range.min || 0,
//   //                 maxScore: range.max || 100,
//   //                 label: range.label || "",
//   //                 description: range.description || "",
//   //               });
//   //             });
//   //           } else if (def.levels && Array.isArray(def.levels)) {
//   //             def.levels.forEach((level: any) => {
//   //               explanations.push({
//   //                 minScore: level.minScore || 0,
//   //                 maxScore: level.maxScore || 100,
//   //                 label: level.label || "",
//   //                 description: level.description || "",
//   //               });
//   //             });
//   //           }
//   //         }

//   //         explanations.sort((a, b) => a.minScore - b.minScore);
//   //         setScoreExplanations(explanations);
//   //       }
//   //     }
//   //   }

//   //   if (!form?.ratingScaleId && scoreExplanations.length === 0) {
//   //     setScoreExplanations([
//   //       {
//   //         minScore: 86,
//   //         maxScore: 100,
//   //         label: "Outstanding",
//   //         description: "Performance exceptional and far exceeds expectations.",
//   //       },
//   //       {
//   //         minScore: 71,
//   //         maxScore: 85,
//   //         label: "Good",
//   //         description:
//   //           "Performance is consistent. Clearly meets essential requirements.",
//   //       },
//   //       {
//   //         minScore: 60,
//   //         maxScore: 70,
//   //         label: "Meet Requirement",
//   //         description:
//   //           "Performance is satisfactory. Meets requirements of the job.",
//   //       },
//   //       {
//   //         minScore: 40,
//   //         maxScore: 59,
//   //         label: "Need Improvement",
//   //         description:
//   //           "Performance is inconsistent. Meets requirements occasionally.",
//   //       },
//   //       {
//   //         minScore: 0,
//   //         maxScore: 39,
//   //         label: "Unsatisfactory",
//   //         description:
//   //           "Performance does not meet minimum requirement of the job.",
//   //       },
//   //     ]);
//   //   }
//   // }, [form?.ratingScaleId, ratingScales, form]);

//   // ==================== LOAD SCORE EXPLANATIONS FROM RESPONSE ====================
//   useEffect(() => {
//     // ✅ FIRST: Try to get from existingResponse (from backend)
//     if (
//       existingResponse?.scoreExplanations &&
//       existingResponse.scoreExplanations.length > 0
//     ) {
//       // Convert RatingScaleRange to ScoreExplanation format for display
//       const explanations: ScoreExplanation[] =
//         existingResponse.scoreExplanations.map((range) => ({
//           minScore: range.min,
//           maxScore: range.max,
//           label: range.label,
//           description: range.description || "",
//         }));
//       setScoreExplanations(explanations);
//       setRatingScaleName(existingResponse.ratingScaleName || "");
//       console.log(
//         "✅ Loaded score explanations from existingResponse:",
//         explanations,
//       );
//       return;
//     }

//     // ✅ SECOND: Try to get from form template (fallback for new forms)
//     if (form?.ratingScaleId && ratingScales) {
//       const selectedScale = ratingScales.find(
//         (scale) => scale.id === form.ratingScaleId,
//       );
//       if (selectedScale) {
//         setRatingScaleName(selectedScale.name);
//         const explanations = extractExplanationsFromScale(
//           selectedScale.scaleDefinition,
//         );
//         if (explanations.length > 0) {
//           setScoreExplanations(explanations);
//           return;
//         }
//       }
//     }

//     // ✅ THIRD: Try embedded ratingScale from form
//     if (form?.ratingScale) {
//       const explanations = extractExplanationsFromScale(form.ratingScale);
//       if (explanations.length > 0) {
//         setRatingScaleName(form.ratingScale.name || "Rating Scale");
//         setScoreExplanations(explanations);
//         return;
//       }
//     }

//     // ⚠️ No explanations found
//     setScoreExplanations([]);
//     setRatingScaleName("");
//   }, [existingResponse, form, ratingScales]);

//   // Helper function (keep as is)
//   const extractExplanationsFromScale = (
//     scaleDefinition: any,
//   ): ScoreExplanation[] => {
//     const explanations: ScoreExplanation[] = [];
//     if (!scaleDefinition) return explanations;

//     let definition = scaleDefinition;
//     if (typeof definition === "string") {
//       try {
//         definition = JSON.parse(definition);
//       } catch (e) {
//         console.error("Failed to parse:", e);
//         return explanations;
//       }
//     }

//     // Handle ranges format
//     if (definition.ranges && Array.isArray(definition.ranges)) {
//       definition.ranges.forEach((range: any) => {
//         explanations.push({
//           minScore: range.min ?? 0,
//           maxScore: range.max ?? 100,
//           label: range.label ?? "",
//           description: range.description ?? "",
//         });
//       });
//     }
//     // Handle levels format
//     else if (definition.levels && Array.isArray(definition.levels)) {
//       definition.levels.forEach((level: any) => {
//         explanations.push({
//           minScore: level.minScore ?? 0,
//           maxScore: level.maxScore ?? 100,
//           label: level.label ?? "",
//           description: level.description ?? "",
//         });
//       });
//     }

//     return explanations;
//   };

//   // ==================== DYNAMIC RATING SCALE DISPLAY ====================
//   const getRatingScaleDisplay = (): Record<string, string> => {
//     if (form?.ratingScale) {
//       if (typeof form.ratingScale === "object") {
//         const keys = Object.keys(form.ratingScale);
//         if (keys.length > 0 && keys.every((k) => !isNaN(Number(k)))) {
//           return form.ratingScale as Record<string, string>;
//         } else if ((form.ratingScale as any).levels) {
//           const scale: Record<string, string> = {};
//           (
//             (form.ratingScale as any).levels as Array<{
//               rating: number;
//               label: string;
//             }>
//           ).forEach((level) => {
//             scale[level.rating.toString()] = level.label;
//           });
//           return scale;
//         }
//       }
//     }
//     return {
//       "5": "Excellent",
//       "4": "Very Good",
//       "3": "Good",
//       "2": "Fair",
//       "1": "Poor",
//     };
//   };

//   const ratingScale = getRatingScaleDisplay();
//   const ratings = Object.keys(ratingScale)
//     .map(Number)
//     .sort((a, b) => b - a);

//   // ==================== HANDLERS ====================
//   const handleHRSubmit = async () => {
//     if (!hrReviewData.hrSignatureData || !hrReviewData.hrSignatureData.trim()) {
//       setToast({ message: "Please provide HR signature.", type: "error" });
//       return;
//     }
//     if (!hrReviewData.hrSignatureDate) {
//       setToast({ message: "Please select signature date.", type: "error" });
//       return;
//     }
//     if (!existingResponse || !existingResponse.id) {
//       setToast({
//         message: "No appraisal response found to review.",
//         type: "error",
//       });
//       return;
//     }
//     setShowHRConfirmModal(true);
//   };

//   const handleHRSubmitConfirm = async () => {
//     setShowHRConfirmModal(false);
//     setIsSubmitting(true);

//     try {
//       const payload = {
//         reviewBy: hrReviewData.reviewBy,
//         reviewDate: hrReviewData.reviewDate,
//         hrDesignation: hrReviewData.hrDesignation,
//         hrSignatureData: hrReviewData.hrSignatureData,
//         hrSignatureType: hrReviewData.hrSignatureType,
//         hrSignatureDate: hrReviewData.hrSignatureDate,
//       };

//       await submitHRReview({
//         responseId: existingResponse!.id,
//         data: payload,
//       }).unwrap();

//       setToast({
//         message: "HR Review submitted successfully!",
//         type: "success",
//       });

//       // ✅ FIXED: Preserve tab parameter when redirecting
//       const tabParam = searchParams.get("tab");
//       const targetTab = tabParam || "department-review";

//       setTimeout(() => {
//         navigate(`/appraisal/pending?tab=${targetTab}`);
//       }, 1500);
//     } catch (error: any) {
//       console.error("❌ HR Review submission failed:", error);
//       setToast({
//         message:
//           error?.data?.message ||
//           error?.message ||
//           "Failed to submit HR review",
//         type: "error",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleHRCancelConfirm = () => {
//     setShowHRConfirmModal(false);
//   };

//   // ✅ FIXED: Use a consistent key for ratings
//   const handleRatingSelect = (criteriaIndex: number, rating: number) => {
//     if (isReadOnly || isHRReview) return;
//     const key = criteriaIndex.toString();
//     console.log(`✅ Rating selected: index ${key}, rating ${rating}`);
//     setSelectedRatings((prev) => {
//       const newState = { ...prev, [key]: rating };
//       console.log(
//         `📝 New selectedRatings after update:`,
//         JSON.stringify(newState, null, 2),
//       );
//       return newState;
//     });
//   };

//   // ✅ FIXED: Build payload with proper criteria IDs
//   const buildPayload = (): SaveAppraisalRequest => {
//     const ratingsByCriteriaId: Record<string, number> = {};

//     console.log(
//       "🔍 [buildPayload] Current selectedRatings:",
//       JSON.stringify(selectedRatings, null, 2),
//     );
//     console.log(
//       "🔍 [buildPayload] selectedRatings keys:",
//       Object.keys(selectedRatings),
//     );
//     console.log(
//       "🔍 [buildPayload] selectedRatings values:",
//       Object.values(selectedRatings),
//     );

//     if (form?.sections) {
//       let globalIdx = 0;
//       form.sections.forEach((section) => {
//         section.criteria.forEach((criteria) => {
//           const ratingValue = selectedRatings[globalIdx.toString()];
//           if (ratingValue !== undefined && ratingValue > 0) {
//             // Use actual criteria ID if available, otherwise use index
//             const criteriaId = criteria.id?.toString() || globalIdx.toString();
//             ratingsByCriteriaId[criteriaId] = ratingValue;
//             console.log(
//               `📦 Mapping criteria ${criteria.criteriaName} (ID: ${criteriaId}) -> ${ratingValue}`,
//             );
//           } else {
//             console.log(
//               `⚠️ No rating for criteria at index ${globalIdx}: ${criteria.criteriaName}`,
//             );
//           }
//           globalIdx++;
//         });
//       });
//     }

//     console.log("📦 Final ratings payload:", ratingsByCriteriaId);
//     console.log(
//       "📦 Total ratings to save:",
//       Object.keys(ratingsByCriteriaId).length,
//     );

//     return {
//       assignmentId: Number(assignmentId),
//       templateId: templateId!,
//       appraisalCycleId: Number(cycleId),
//       employeeId: assignmentEmployeeId!,
//       ratings: ratingsByCriteriaId,
//       appraiserComment,
//       signatureData: appraiserSignature || undefined,
//       signatureType: appraiserSignatureType,
//       signatureDate: appraiserDate,
//     };
//   };

//   // ✅ FIXED: Save draft with refetch to preserve ratings
//   const handleSaveDraft = async () => {
//     if (isReadOnly) return;
//     if (!assignmentId || !templateId || !cycleId || !assignmentEmployeeId) {
//       setToast({
//         message: "Missing required information. Please go back and try again.",
//         type: "error",
//       });
//       return;
//     }
//     setIsSaving(true);
//     try {
//       const payload = buildPayload();
//       console.log("📤 Saving draft with payload:", payload);

//       await saveDraft(payload).unwrap();
//       setToast({ message: "Draft saved successfully!", type: "success" });

//       // ✅ CRITICAL FIX: Refetch the response to get updated data
//       // This ensures the ratings are properly loaded from the server response
//       await refetchResponse();
//     } catch (error: any) {
//       console.error("❌ Save draft error:", error);
//       setToast({
//         message: error?.data?.message || "Failed to save draft",
//         type: "error",
//       });
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleSubmitClick = () => {
//     if (isReadOnly) return;
//     setShowConfirmModal(true);
//   };

//   const handleSubmitConfirm = async () => {
//     setShowConfirmModal(false);
//     setIsSubmitting(true);
//     try {
//       await submitAppraisal(buildPayload()).unwrap();
//       setToast({
//         message: "Appraisal submitted successfully! It is now locked.",
//         type: "success",
//       });
//       setTimeout(() => navigate("/appraisal/pending"), 2000);
//     } catch (error: any) {
//       setToast({
//         message: error?.data?.message || "Failed to submit",
//         type: "error",
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };
//   const handleBackNavigation = () => {
//     console.log("🔍 Navigating back with from:", from);

//     // Get tab parameter if exists
//     const tabParam = searchParams.get("tab");

//     if (from === "performance") {
//       const targetTab = tabParam || "all";
//       console.log(`✅ Going to /performance?tab=${targetTab}`);
//       //navigate(`/performance?tab=${targetTab}`);
//       navigate(-1);
//     } else if (from === "pending") {
//       // ✅ ADD THIS - preserve tab when going back to pending
//       const targetTab = tabParam || "team";
//       console.log(`✅ Going to /appraisal/pending?tab=${targetTab}`);
//       navigate(`/appraisal/pending?tab=${targetTab}`);
//     } else {
//       console.log("✅ Default: going to /appraisal/pending");
//       navigate("/appraisal/pending");
//     }
//   };
//   // ==================== LOADING ====================
//   const isLoading = isLoadingForm || isLoadingScales || isLoadingResponse;

//   if (isLoading) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
//       </div>
//     );
//   }

//   if (!form) {
//     return (
//       <div className="max-w-4xl mx-auto px-4 py-8">
//         <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
//           <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
//           <h2 className="text-xl font-bold text-red-700">Form Not Found</h2>
//           <p className="text-red-600 mt-2">
//             The appraisal form could not be found.
//           </p>
//           {/* <button
//             onClick={() => navigate("/appraisal/pending")}
//             className="mt-6 px-6 py-2 bg-[#044f76] text-white rounded-lg"
//           >
//             Back to Pending Evaluations
//           </button> */}
//           <button
//             onClick={handleBackNavigation}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
//           >
//             <ArrowLeft className="w-5 h-5" />
//             {from === "performance"
//               ? "Back to Performance"
//               : "Back to Pending Evaluations"}
//           </button>
//         </div>
//       </div>
//     );
//   }

//   // Debug logging
//   console.log("🔍 AppraisalSubmit Debug:", {
//     isReadOnly,
//     isHRReview,
//     existingResponseStatus: existingResponse?.status,
//     selectedRatings,
//   });

//   // Calculate global index for each criteria
//   let globalCriteriaIndex = 0;

//   // ==================== MAIN RENDER ====================
//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-4xl mx-auto px-4">
//         {toast && (
//           <Toast
//             message={toast.message}
//             type={toast.type}
//             onClose={() => setToast(null)}
//           />
//         )}

//         {/* CONFIRMATION MODAL */}
//         {showConfirmModal && (
//           <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//             <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
//               <div className="flex items-center gap-3 mb-4">
//                 <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
//                   <Lock className="w-5 h-5 text-amber-600" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-800">
//                   Confirm Submission
//                 </h3>
//               </div>
//               <p className="text-gray-600 mb-2">
//                 Are you sure you want to submit this appraisal for{" "}
//                 <strong className="text-gray-800">
//                   {employeeName || "Employee"}
//                 </strong>
//                 ?
//               </p>
//               <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
//                 <p className="text-sm text-amber-700">
//                   ⚠️ <strong>Warning:</strong> Once submitted, this appraisal
//                   will be <strong>locked</strong> and you will not be able to
//                   edit it.
//                 </p>
//               </div>
//               <div className="flex justify-end gap-3">
//                 <button
//                   onClick={() => setShowConfirmModal(false)}
//                   className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleSubmitConfirm}
//                   disabled={isSubmitting}
//                   className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
//                 >
//                   {isSubmitting ? (
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                   ) : (
//                     <Lock className="w-4 h-4" />
//                   )}{" "}
//                   Submit & Lock
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* HR CONFIRMATION MODAL */}
//         {showHRConfirmModal && isHRReview && (
//           <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//             <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
//               <div className="flex items-center gap-3 mb-4">
//                 <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
//                   <CheckCircle2 className="w-5 h-5 text-indigo-600" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-800">
//                   Confirm HR Review Submission
//                 </h3>
//               </div>
//               <p className="text-gray-600 mb-3">
//                 Are you sure you want to submit HR review for{" "}
//                 <strong className="text-gray-800">
//                   {employeeName || "Employee"}
//                 </strong>
//                 ?
//               </p>
//               <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
//                 <div className="flex items-start gap-2">
//                   <CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
//                   <div className="text-sm">
//                     <p className="font-semibold text-gray-800 mb-1">
//                       📋 HR Review will finalize this appraisal:
//                     </p>
//                     <ul className="text-xs text-gray-600 space-y-1">
//                       <li>• Status changes from LOCKED → REVIEWED</li>
//                       <li>• This is the final step in the appraisal process</li>
//                     </ul>
//                   </div>
//                 </div>
//               </div>
//               <div className="flex justify-end gap-3">
//                 <button
//                   onClick={handleHRCancelConfirm}
//                   className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleHRSubmitConfirm}
//                   disabled={isSubmitting}
//                   className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
//                 >
//                   {isSubmitting ? (
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                   ) : (
//                     <CheckCircle2 className="w-4 h-4" />
//                   )}{" "}
//                   Confirm HR Review
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <button
//             onClick={handleBackNavigation}
//             className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
//           >
//             <ArrowLeft className="w-5 h-5" />
//             {from === "performance"
//               ? "Back to Performance"
//               : "Back to Pending Evaluations"}
//           </button>
//           <div className="flex items-center gap-2">
//             {isLocked && (
//               <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-full">
//                 <Lock className="w-4 h-4 text-red-600" />
//                 <span className="text-sm font-medium text-red-700">Locked</span>
//               </div>
//             )}
//             {isHRReview && (
//               <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full">
//                 <CheckCircle2 className="w-4 h-4 text-indigo-600" />
//                 <span className="text-sm font-medium text-indigo-700">
//                   HR Review Mode
//                 </span>
//               </div>
//             )}
//             {!isHRReview && (
//               <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
//                 <PenTool className="w-4 h-4 text-blue-600" />
//                 <span className="text-sm font-medium text-blue-700">
//                   Manager Evaluation Form
//                 </span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Locked Banner */}
//         {isLocked && (
//           <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl shadow-sm">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
//                 <Lock className="w-5 h-5 text-red-600" />
//               </div>
//               <div>
//                 <p className="font-semibold text-red-800">
//                   This appraisal is locked
//                 </p>
//                 <p className="text-sm text-red-600">
//                   Locked by {existingResponse?.lockedByName || "System"} on{" "}
//                   {existingResponse?.lockedAt
//                     ? new Date(existingResponse.lockedAt).toLocaleDateString()
//                     : "N/A"}
//                 </p>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Result Summary */}
//         {(isLocked || isReviewed) && resultSummary && (
//           <AppraisalResultSummary resultSummary={resultSummary} />
//         )}

//         {/* Form Container */}
//         <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//           {/* Form Header */}
//           <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
//             <h1 className="text-2xl font-medium text-gray-800">
//               {form.name || "Manager Evaluation Form"}
//             </h1>
//             <p className="text-sm text-gray-500 mt-1">
//               Please evaluate the employee based on the criteria below.
//             </p>
//           </div>

//           {/* EMPLOYEE INFORMATION */}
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
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Employee ID
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeId}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Current Position
//                 </label>
//                 <input
//                   type="text"
//                   value={employeePosition}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Department
//                 </label>
//                 <input
//                   type="text"
//                   value={employeeDepartment}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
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
//                   disabled={isReadOnly}
//                   className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Effective Date
//                 </label>
//                 <input
//                   type="date"
//                   value={effectiveDate}
//                   onChange={(e) => setEffectiveDate(e.target.value)}
//                   disabled={isReadOnly}
//                   className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* EVALUATOR INFORMATION */}
//           {/* <div className="p-6 border-b border-gray-100 bg-gray-50">
//             <div className="flex items-center gap-2 mb-4">
//               <Building2 className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Evaluator Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Evaluator Name
//                 </label>
//                 <input
//                   type="text"
//                   value={extendedUser?.staffName || ""}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Evaluator Position
//                 </label>
//                 <input
//                   type="text"
//                   value={extendedUser?.positionName || ""}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
//                 />
//               </div>
//             </div>
//           </div> */}
//           {/* EVALUATOR INFORMATION */}
//           <div className="p-6 border-b border-gray-100 bg-gray-50">
//             <div className="flex items-center gap-2 mb-4">
//               <Building2 className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Evaluator Information
//               </h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Evaluator Name
//                 </label>
//                 <input
//                   type="text"
//                   value={evaluatorName}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Evaluator Position
//                 </label>
//                 <input
//                   type="text"
//                   value={evaluatorPosition}
//                   disabled
//                   className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* RATING SCALE */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-3">
//               <Star className="w-4 h-4 text-amber-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Rating Scale
//               </h2>
//             </div>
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

//           {/* FORMULA INFO */}
//           {form.formulaConfigName && (
//             <div className="p-6 border-b border-gray-100 bg-gray-50">
//               <div className="flex items-center gap-2 mb-2">
//                 <Calculator className="w-4 h-4 text-indigo-600" />
//                 <span className="text-sm font-medium text-gray-700">
//                   Calculation Formula
//                 </span>
//               </div>
//               <div className="bg-indigo-50 rounded-lg p-3">
//                 <p className="text-sm font-medium text-gray-800">
//                   {form.formulaConfigName}
//                 </p>
//                 <code className="text-xs text-gray-600 font-mono block mt-1">
//                   {form.formulaExpression}
//                 </code>
//               </div>
//             </div>
//           )}

//           {/* EVALUATION SECTIONS - Direct setSelectedRatings without handleRatingSelect */}
//           {(() => {
//             let globalIdx = 0;
//             return form.sections?.map((section, sectionIdx) => (
//               <div key={sectionIdx} className="p-6 border-b border-gray-100">
//                 <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
//                   {section.sectionName}
//                 </h2>
//                 <div className="space-y-6">
//                   {section.criteria.map((criteria, criteriaIdx) => {
//                     const currentIndex = globalIdx;
//                     const currentRating =
//                       selectedRatings[currentIndex.toString()];
//                     const isEditable = !isReadOnly && !isHRReview;

//                     globalIdx++;

//                     return (
//                       <div
//                         key={`${sectionIdx}-${criteriaIdx}`}
//                         className="border-b border-gray-100 pb-4 last:border-0"
//                       >
//                         <div className="flex items-start gap-3 mb-3">
//                           <span className="text-sm font-medium text-gray-500 min-w-[30px]">
//                             {criteriaIdx + 1}.
//                           </span>
//                           <label className="text-sm font-medium text-gray-800 flex-1">
//                             {criteria.criteriaName}
//                             <span className="text-red-500 ml-1">*</span>
//                           </label>
//                         </div>
//                         <div className="flex flex-wrap gap-4 ml-8">
//                           {ratings.map((rating) => {
//                             const isSelected = currentRating === rating;
//                             return (
//                               <button
//                                 key={`${currentIndex}-${rating}`}
//                                 type="button"
//                                 onClick={(e) => {
//                                   e.preventDefault();
//                                   if (isEditable) {
//                                     console.log(
//                                       `🖱️ Clicked: index ${currentIndex}, rating ${rating}`,
//                                     );
//                                     // Direct update without handleRatingSelect
//                                     setSelectedRatings((prev) => {
//                                       const newState = {
//                                         ...prev,
//                                         [currentIndex.toString()]: rating,
//                                       };
//                                       console.log(
//                                         `📝 New selectedRatings:`,
//                                         newState,
//                                       );
//                                       return newState;
//                                     });
//                                   }
//                                 }}
//                                 disabled={!isEditable}
//                                 className={`flex items-center gap-2 group transition-all ${
//                                   !isEditable
//                                     ? "cursor-not-allowed opacity-50"
//                                     : "cursor-pointer"
//                                 }`}
//                               >
//                                 <div
//                                   className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${
//                                     isSelected
//                                       ? "border-[#044f76] bg-[#044f76]"
//                                       : "border-gray-400 group-hover:border-[#044f76]"
//                                   }`}
//                                 >
//                                   {isSelected && (
//                                     <Check className="w-4 h-4 text-white" />
//                                   )}
//                                 </div>
//                                 <span
//                                   className={`text-sm ${
//                                     isSelected
//                                       ? "text-[#044f76] font-medium"
//                                       : "text-gray-600"
//                                   }`}
//                                 >
//                                   {rating}
//                                 </span>
//                               </button>
//                             );
//                           })}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             ));
//           })()}

//           {/* COMMENTS */}
//           <div className="p-6 border-b border-gray-100">
//             <h2 className="text-base font-medium text-gray-800 mb-4">
//               Other remarks:
//             </h2>
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Appraiser's Comment for Discussion:
//               </label>
//               {isReadOnly ? (
//                 <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 min-h-[100px] whitespace-pre-wrap">
//                   {appraiserComment || (
//                     <span className="text-gray-400 italic">
//                       No comment provided
//                     </span>
//                   )}
//                 </div>
//               ) : (
//                 <textarea
//                   rows={4}
//                   value={appraiserComment}
//                   onChange={(e) => setAppraiserComment(e.target.value)}
//                   placeholder="Please provide your feedback..."
//                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-colors"
//                 />
//               )}
//             </div>
//           </div>

//           {/* SIGNATURE */}
//           <div className="p-6 border-b border-gray-100">
//             <div className="flex items-center gap-2 mb-4">
//               <PenTool className="w-4 h-4 text-gray-400" />
//               <h2 className="text-base font-medium text-gray-700">Signature</h2>
//             </div>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div>
//                 <SignatureComponent
//                   key={appraiserSignature || "empty"}
//                   label="Signature of Appraiser (Manager)"
//                   signerType="APPRAISER"
//                   value={appraiserSignature}
//                   signatureType={appraiserSignatureType}
//                   onChange={(data, type) => {
//                     setAppraiserSignature(data);
//                     setAppraiserSignatureType(type);
//                   }}
//                   onClear={() => {
//                     setAppraiserSignature("");
//                     setAppraiserSignatureType("UPLOAD");
//                   }}
//                   readOnly={isReadOnly}
//                   showClearButton={!isReadOnly && !!appraiserSignature}
//                   showSaveButton={false}
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Date <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="date"
//                   value={appraiserDate}
//                   onChange={(e) => setAppraiserDate(e.target.value)}
//                   disabled={isReadOnly}
//                   className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500 border-gray-200" : "border-gray-300"}`}
//                 />
//               </div>
//             </div>
//           </div>

//           {/* HR REVIEW SECTION */}
//           {isHRReview && (
//             <HRReviewSection
//               isReadOnly={isReviewed}
//               isReviewed={isReviewed}
//               existingHRData={{
//                 reviewBy: (existingResponse as any)?.reviewBy,
//                 hrDesignation: (existingResponse as any)?.hrDesignation,
//                 hrSignatureData: (existingResponse as any)?.hrSignatureData,
//                 hrSignatureType: (existingResponse as any)?.hrSignatureType,
//                 hrSignatureDate: (existingResponse as any)?.hrSignatureDate,
//               }}
//               onHRDataChange={(data: any) =>
//                 setHrReviewData((prev: any) => ({ ...prev, ...data }))
//               }
//             />
//           )}

//           {/* SCORE EXPLANATION */}
//           <div className="p-6 bg-gray-50">
//             <div className="flex items-center gap-2 mb-4">
//               <HelpCircle className="w-4 h-4 text-purple-500" />
//               <h2 className="text-base font-medium text-gray-700">
//                 Score Explanation
//               </h2>
//               {ratingScaleName && (
//                 <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
//                   {ratingScaleName}
//                 </span>
//               )}
//             </div>
//             {scoreExplanations.length > 0 ? (
//               <div className="space-y-3">
//                 {scoreExplanations.map((exp, idx) => (
//                   <div
//                     key={idx}
//                     className="border border-gray-200 rounded-lg p-3 bg-white"
//                   >
//                     <div className="flex items-center gap-3 mb-2">
//                       <span className="font-bold text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
//                         {exp.minScore}-{exp.maxScore}%
//                       </span>
//                       <span className="font-semibold text-gray-800">
//                         {exp.label}
//                       </span>
//                     </div>
//                     <p className="text-sm text-gray-600 leading-relaxed">
//                       {exp.description}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="text-center text-gray-500 py-4">
//                 <HelpCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
//                 <p className="text-sm">No score explanation available.</p>
//               </div>
//             )}
//             <p className="text-xs text-gray-400 mt-3">
//               💡 The final score will be calculated automatically based on your
//               ratings.
//             </p>
//           </div>

//           {/* ACTION BUTTONS - Manager Mode */}
//           {!isReadOnly && !isHRReview ? (
//             <div className="p-6 bg-gray-50 flex justify-end gap-3 rounded-b-xl">
//               <button
//                 onClick={handleSaveDraft}
//                 disabled={isSaving}
//                 className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isSaving ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <Save className="w-4 h-4" />
//                 )}{" "}
//                 Save Draft
//               </button>
//               <button
//                 onClick={handleSubmitClick}
//                 disabled={isSubmitting}
//                 className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isSubmitting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <Send className="w-4 h-4" />
//                 )}{" "}
//                 Submit Evaluation
//               </button>
//             </div>
//           ) : !isHRReview ? (
//             <div className="p-6 bg-gray-50 flex justify-center rounded-b-xl">
//               <button
//                 onClick={handleBackNavigation}
//                 className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
//               >
//                 <Eye className="w-4 h-4" />
//                 {from === "performance"
//                   ? "Back to Performance"
//                   : "Back to Pending Evaluations"}
//               </button>
//             </div>
//           ) : null}

//           {/* HR SUBMIT BUTTON */}
//           {isHRReview && !isReviewed && (
//             <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
//               <button
//                 onClick={handleHRSubmit}
//                 disabled={isSubmitting}
//                 className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
//               >
//                 {isSubmitting ? (
//                   <Loader2 className="w-4 h-4 animate-spin" />
//                 ) : (
//                   <CheckCircle2 className="w-4 h-4" />
//                 )}{" "}
//                 Submit HR Review
//               </button>
//             </div>
//           )}

//           {/* HR Reviewed Button */}
//           {isHRReview && isReviewed && (
//             <div className="p-6 bg-gray-50 flex justify-center rounded-b-xl">
//               <button
//                 onClick={handleBackNavigation} // ✅ Use handleBackNavigation instead
//                 className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
//               >
//                 <Eye className="w-4 h-4" /> Back to Pending Evaluations
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="text-center text-xs text-gray-400 py-6">
//           Powered by ACE Data Systems Ltd.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AppraisalSubmit;




//morning 
import React, { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Star,
  User,
  PenTool,
  Calculator,
  Save,
  HelpCircle,
  Check,
  Send,
  Loader2,
  AlertCircle,
  Building2,
  Lock,
  Eye,
  CheckCircle2,
} from "lucide-react";
import SignatureComponent from "../../components/SignatureComponent";
import Toast from "../../components/Toast";
import {
  useGetAppraisalFormByIdQuery,
  useGetRatingScalesQuery,
  useGetCycleAssignmentsQuery,
  useGetAppraisalAssignmentByIdQuery,
  useSaveAppraisalDraftMutation,
  useSubmitAppraisalMutation,
  useGetAppraisalResponseByEmployeeAndCycleQuery,
  useGetCycleByIdQuery,
  useSubmitHRReviewMutation,
} from "./appraisalApi";
import { useGetMySubordinatesQuery } from "../../services/profileApi";
import type { SaveAppraisalRequest } from "./appraisalTypes";
import AppraisalResultSummary from "./AppraisalResultSummary";
import { useGetAppraisalResultSummaryQuery } from "./appraisalApi";
import HRReviewSection from "./HRReviewSection";
import { formatDate } from "../../utils/dateUtils";
// ==================== TYPES ====================
interface ExtendedUser {
  id: number;
  staffName?: string;
  staffNo?: string;
  email: string;
  role?: string | { role: string };
  permissions?: string[];
  positionName?: string;
  departmentName?: string;
}

interface ScoreExplanation {
  minScore: number;
  maxScore: number;
  label: string;
  description: string;
}

const AppraisalSubmit: React.FC = () => {
  const navigate = useNavigate();
  const {
    cycleId,
    assignmentId,
    templateId: urlTemplateId,
    employeeId: urlEmployeeId,
  } = useParams<{
    cycleId: string;
    assignmentId: string;
    templateId?: string;
    employeeId?: string;
  }>();

  // ✅ ADD THIS LINE - Get 'from' query parameter
  const [searchParams] = useSearchParams();
  const from = searchParams.get("from"); // "performance" or "pending"

  const { user } = useSelector((state: RootState) => state.auth);
  const extendedUser = user as ExtendedUser;
  const [evaluatorName, setEvaluatorName] = useState("");
  const [evaluatorPosition, setEvaluatorPosition] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, number>
  >({});

  // Debug: Watch selectedRatings changes
  useEffect(() => {
    console.log(
      "🔍 [useEffect] selectedRatings changed:",
      JSON.stringify(selectedRatings, null, 2),
    );
  }, [selectedRatings]);

  const [appraiserComment, setAppraiserComment] = useState("");
  const [scoreExplanations, setScoreExplanations] = useState<
    ScoreExplanation[]
  >([]);
  const [ratingScaleName, setRatingScaleName] = useState<string>("");
  const [submitHRReview] = useSubmitHRReviewMutation();

  const [showHRConfirmModal, setShowHRConfirmModal] = useState(false);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [employeePosition, setEmployeePosition] = useState("");
  const [employeeDepartment, setEmployeeDepartment] = useState("");
  const [assessmentDate, setAssessmentDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [effectiveDate, setEffectiveDate] = useState("");

  const [appraiserSignature, setAppraiserSignature] = useState("");
  const [appraiserSignatureType, setAppraiserSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [appraiserDate, setAppraiserDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [hrReviewData, setHrReviewData] = useState({
    reviewBy: "",
    reviewDate: new Date().toISOString().split("T")[0],
    hrDesignation: "",
    hrSignatureData: "",
    hrSignatureType: "UPLOAD" as "UPLOAD" | "DRAW" | "TYPE",
    hrSignatureDate: new Date().toISOString().split("T")[0],
  });

  // ==================== API QUERIES ====================

  const { data: mySubordinates } = useGetMySubordinatesQuery();

  const templateId = urlTemplateId ? Number(urlTemplateId) : null;

  const { data: form, isLoading: isLoadingForm } = useGetAppraisalFormByIdQuery(
    templateId!,
    { skip: !templateId },
  );

  const { data: ratingScales, isLoading: isLoadingScales } =
    useGetRatingScalesQuery("APPRAISAL", { skip: !form?.ratingScaleId });

  const assignmentEmployeeId = urlEmployeeId ? Number(urlEmployeeId) : null;

  const {
    data: existingResponse,
    isLoading: isLoadingResponse,
    refetch: refetchResponse,
  } = useGetAppraisalResponseByEmployeeAndCycleQuery(
    { employeeId: assignmentEmployeeId!, cycleId: Number(cycleId)! },
    { skip: !assignmentEmployeeId || !cycleId },
  );
  const [saveDraft] = useSaveAppraisalDraftMutation();
  const [submitAppraisal] = useSubmitAppraisalMutation();

  const isLocked = existingResponse?.status === "LOCKED";
  const isReviewed = (existingResponse as any)?.status === "REVIEWED";
  const isReadOnly = isLocked || isReviewed;

  const { data: resultSummary } = useGetAppraisalResultSummaryQuery(
    { employeeId: assignmentEmployeeId!, cycleId: Number(cycleId)! },
    { skip: !assignmentEmployeeId || !cycleId || (!isLocked && !isReviewed) },
  );

  const isHRReview = window.location.pathname.includes("hr-review");

  const { data: assignments } = useGetCycleAssignmentsQuery(Number(cycleId), {
    skip: !cycleId,
  });

  // useEffect(() => {
  //   // First, try to get the correct assignment data for this employee
  //   // You need to filter assignments by employeeId
  //   if (urlEmployeeId && assignments) {
  //     const correctAssignment = assignments.find(
  //       (a: any) => a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL"
  //     );

  //     if (correctAssignment) {
  //       setEmployeeName(correctAssignment.employeeName || "");
  //       setEmployeeId(correctAssignment.employeeStaffNo || "");
  //       setEmployeePosition(correctAssignment.positionName || "");
  //       setEmployeeDepartment(correctAssignment.departmentName || "");
  //       return;
  //     }
  //   }

  // Fallback to existingResponse
  //   if (existingResponse) {
  //     setEmployeeName(existingResponse.employeeName || "");
  //     setEmployeeId(existingResponse.employeeStaffNo || "");
  //     // Try to get position/department from correct assignment if existingResponse doesn't have it
  //     if (urlEmployeeId && assignments) {
  //       const correctAssignment = assignments.find(
  //         (a: any) => a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL"
  //       );
  //       if (correctAssignment) {
  //         setEmployeePosition(correctAssignment.positionName || "");
  //         setEmployeeDepartment(correctAssignment.departmentName || "");

  //       }
  //       if ((existingResponse as any).ManagerName) {
  //       setEvaluatorName((existingResponse as any).ManagerName);
  //       setEvaluatorPosition((existingResponse as any).appraiserPosition);
  //       console.log("Evaluator Name:", (existingResponse as any).ManagerName);
  //       console.log("Evaluator Position:", (existingResponse as any).appraiserPosition);
  //     }
  //     }
  //       if (!existingResponse) {
  //     setEvaluatorName(extendedUser?.staffName || "");
  //     setEvaluatorPosition(extendedUser?.positionName || "");
  //   }
  //   }
  // }, [existingResponse, urlEmployeeId, assignments]);

  useEffect(() => {
    if (existingResponse) {
      // ✅ Employee info
      setEmployeeName(existingResponse.employeeName || "");
      setEmployeeId(existingResponse.employeeStaffNo || "");
      setEmployeePosition(existingResponse.employeePositionName || "");
      setEmployeeDepartment(existingResponse.employeeDepartmentName || "");

      // ✅ Evaluator (Manager) info from existingResponse
      setEvaluatorName(existingResponse.managerName || "");
      // If managerPosition is not in response, try to get from assignment or leave empty
      setEvaluatorPosition(existingResponse.managerPositionName || "");
      // ✅ Debug log
      console.log("🔍 Evaluator Name set to:", existingResponse.managerName);
      console.log(
        "🔍 Evaluator Position set to:",
        (existingResponse as any).managerPositionName,
      );

      // ✅ Assessment date from submittedAt
      if (existingResponse.submittedAt) {
        setAssessmentDate(existingResponse.submittedAt.split("T")[0]);
      }
    }
    // ✅ For new appraisal (no existingResponse)
    else if (urlEmployeeId && assignments) {
      const correctAssignment = assignments.find(
        (a: any) =>
          a.employeeId === Number(urlEmployeeId) && a.formType === "APPRAISAL",
      );
      if (correctAssignment) {
        setEmployeeName(correctAssignment.employeeName || "");
        setEmployeeId(correctAssignment.employeeStaffNo || "");
        setEmployeePosition(correctAssignment.positionName || "");
        setEmployeeDepartment(correctAssignment.departmentName || "");
      }

      // ✅ For new appraisal, evaluator is current user
      setEvaluatorName(extendedUser?.staffName || "");
      setEvaluatorPosition(extendedUser?.positionName || "");
    }
    // ✅ Fallback: just use URL employeeId
    else if (urlEmployeeId && mySubordinates) {
      const emp = mySubordinates.find(
        (s: any) => s.subordinateId === Number(urlEmployeeId),
      );
      if (emp) {
        setEmployeeName(emp.subordinateName);
        setEmployeeId(emp.subordinateStaffNo);
        setEmployeePosition(emp.subordinatePositionName);
        setEmployeeDepartment(emp.subordinateDepartmentName);
      }
    }
  }, [
    existingResponse,
    urlEmployeeId,
    assignments,
    extendedUser,
    mySubordinates,
  ]);
  // ==================== SET EFFECTIVE DATE ====================
  const { data: cycleData } = useGetCycleByIdQuery(Number(cycleId), {
    skip: !cycleId,
  });
  useEffect(() => {
    if (cycleData?.endDate && !effectiveDate) {
      setEffectiveDate(cycleData.endDate);
    }
  }, [cycleData, effectiveDate]);

  // ==================== LOAD EXISTING RESPONSE DATA (FIXED) ====================
  useEffect(() => {
    if (existingResponse) {
      console.log("🔄 Loading existing response data:", existingResponse);
      console.log("📋 existingResponse.details:", existingResponse.details);

      if (existingResponse.comments) {
        setAppraiserComment(existingResponse.comments);
      }

      if (existingResponse.appraiserSignatureData) {
        setAppraiserSignature(existingResponse.appraiserSignatureData);
        setAppraiserSignatureType(
          (existingResponse.appraiserSignatureType as
            | "UPLOAD"
            | "DRAW"
            | "TYPE") || "UPLOAD",
        );
      }

      // ✅ FIXED: Load ratings from existing response with better handling
      if (existingResponse.details && existingResponse.details.length > 0) {
        const ratingsMap: Record<string, number> = {};

        existingResponse.details.forEach((detail, index) => {
          // Try multiple possible field names for the rating value
          const ratingValue =
            detail.ratingValue || detail.rating || detail.score;

          if (
            ratingValue !== undefined &&
            ratingValue !== null &&
            ratingValue > 0
          ) {
            // Use criteria ID if available, otherwise use index
            const key = detail.criteriaId?.toString() || index.toString();
            ratingsMap[key] = ratingValue;
            console.log(`⭐ Loaded rating: ${key} = ${ratingValue}`, detail);
          } else {
            console.log(
              `⚠️ No valid rating found for detail at index ${index}:`,
              detail,
            );
          }
        });

        if (Object.keys(ratingsMap).length > 0) {
          console.log("⭐ Final ratings map loaded:", ratingsMap);
          setSelectedRatings(ratingsMap);
        } else {
          console.log("⚠️ No ratings found in existingResponse.details");
        }
      } else {
        console.log("⚠️ existingResponse.details is empty or undefined");
      }

      if (existingResponse.signatureDate) {
        setAppraiserDate(existingResponse.signatureDate);
      }
    }
  }, [existingResponse]);

  // ==================== DYNAMIC SCORE EXPLANATIONS ====================
  // useEffect(() => {
  //   if (form?.ratingScaleId && ratingScales) {
  //     const selectedScale = ratingScales.find(
  //       (scale) => scale.id === form.ratingScaleId,
  //     );
  //     if (selectedScale) {
  //       setRatingScaleName(selectedScale.name);
  //       if (selectedScale.scaleDefinition) {
  //         const definition = selectedScale.scaleDefinition;
  //         const explanations: ScoreExplanation[] = [];

  //         if (typeof definition === "string") {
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
  //             } else if (parsed.levels && Array.isArray(parsed.levels)) {
  //               parsed.levels.forEach((level: any) => {
  //                 explanations.push({
  //                   minScore: level.minScore || 0,
  //                   maxScore: level.maxScore || 100,
  //                   label: level.label || "",
  //                   description: level.description || "",
  //                 });
  //               });
  //             }
  //           } catch (e) {
  //             console.error("Failed to parse scaleDefinition JSON:", e);
  //           }
  //         } else if (typeof definition === "object") {
  //           const def = definition as any;
  //           if (def.ranges && Array.isArray(def.ranges)) {
  //             def.ranges.forEach((range: any) => {
  //               explanations.push({
  //                 minScore: range.min || 0,
  //                 maxScore: range.max || 100,
  //                 label: range.label || "",
  //                 description: range.description || "",
  //               });
  //             });
  //           } else if (def.levels && Array.isArray(def.levels)) {
  //             def.levels.forEach((level: any) => {
  //               explanations.push({
  //                 minScore: level.minScore || 0,
  //                 maxScore: level.maxScore || 100,
  //                 label: level.label || "",
  //                 description: level.description || "",
  //               });
  //             });
  //           }
  //         }

  //         explanations.sort((a, b) => a.minScore - b.minScore);
  //         setScoreExplanations(explanations);
  //       }
  //     }
  //   }

  //   if (!form?.ratingScaleId && scoreExplanations.length === 0) {
  //     setScoreExplanations([
  //       {
  //         minScore: 86,
  //         maxScore: 100,
  //         label: "Outstanding",
  //         description: "Performance exceptional and far exceeds expectations.",
  //       },
  //       {
  //         minScore: 71,
  //         maxScore: 85,
  //         label: "Good",
  //         description:
  //           "Performance is consistent. Clearly meets essential requirements.",
  //       },
  //       {
  //         minScore: 60,
  //         maxScore: 70,
  //         label: "Meet Requirement",
  //         description:
  //           "Performance is satisfactory. Meets requirements of the job.",
  //       },
  //       {
  //         minScore: 40,
  //         maxScore: 59,
  //         label: "Need Improvement",
  //         description:
  //           "Performance is inconsistent. Meets requirements occasionally.",
  //       },
  //       {
  //         minScore: 0,
  //         maxScore: 39,
  //         label: "Unsatisfactory",
  //         description:
  //           "Performance does not meet minimum requirement of the job.",
  //       },
  //     ]);
  //   }
  // }, [form?.ratingScaleId, ratingScales, form]);

  // ==================== LOAD SCORE EXPLANATIONS FROM RESPONSE ====================
  useEffect(() => {
    // ✅ FIRST: Try to get from existingResponse (from backend)
    if (
      existingResponse?.scoreExplanations &&
      existingResponse.scoreExplanations.length > 0
    ) {
      // Convert RatingScaleRange to ScoreExplanation format for display
      const explanations: ScoreExplanation[] =
        existingResponse.scoreExplanations.map((range) => ({
          minScore: range.min,
          maxScore: range.max,
          label: range.label,
          description: range.description || "",
        }));
      setScoreExplanations(explanations);
      setRatingScaleName(existingResponse.ratingScaleName || "");
      console.log(
        "✅ Loaded score explanations from existingResponse:",
        explanations,
      );
      return;
    }

    // ✅ SECOND: Try to get from form template (fallback for new forms)
    if (form?.ratingScaleId && ratingScales) {
      const selectedScale = ratingScales.find(
        (scale) => scale.id === form.ratingScaleId,
      );
      if (selectedScale) {
        setRatingScaleName(selectedScale.name);
        const explanations = extractExplanationsFromScale(
          selectedScale.scaleDefinition,
        );
        if (explanations.length > 0) {
          setScoreExplanations(explanations);
          return;
        }
      }
    }

    // ✅ THIRD: Try embedded ratingScale from form
    if (form?.ratingScale) {
      const explanations = extractExplanationsFromScale(form.ratingScale);
      if (explanations.length > 0) {
        setRatingScaleName(form.ratingScale.name || "Rating Scale");
        setScoreExplanations(explanations);
        return;
      }
    }

    // ⚠️ No explanations found
    setScoreExplanations([]);
    setRatingScaleName("");
  }, [existingResponse, form, ratingScales]);

  // Helper function (keep as is)
  const extractExplanationsFromScale = (
    scaleDefinition: any,
  ): ScoreExplanation[] => {
    const explanations: ScoreExplanation[] = [];
    if (!scaleDefinition) return explanations;

    let definition = scaleDefinition;
    if (typeof definition === "string") {
      try {
        definition = JSON.parse(definition);
      } catch (e) {
        console.error("Failed to parse:", e);
        return explanations;
      }
    }

    // Handle ranges format
    if (definition.ranges && Array.isArray(definition.ranges)) {
      definition.ranges.forEach((range: any) => {
        explanations.push({
          minScore: range.min ?? 0,
          maxScore: range.max ?? 100,
          label: range.label ?? "",
          description: range.description ?? "",
        });
      });
    }
    // Handle levels format
    else if (definition.levels && Array.isArray(definition.levels)) {
      definition.levels.forEach((level: any) => {
        explanations.push({
          minScore: level.minScore ?? 0,
          maxScore: level.maxScore ?? 100,
          label: level.label ?? "",
          description: level.description ?? "",
        });
      });
    }

    return explanations;
  };

  // ==================== DYNAMIC RATING SCALE DISPLAY ====================
  const getRatingScaleDisplay = (): Record<string, string> => {
    if (form?.ratingScale) {
      if (typeof form.ratingScale === "object") {
        const keys = Object.keys(form.ratingScale);
        if (keys.length > 0 && keys.every((k) => !isNaN(Number(k)))) {
          return form.ratingScale as Record<string, string>;
        } else if ((form.ratingScale as any).levels) {
          const scale: Record<string, string> = {};
          (
            (form.ratingScale as any).levels as Array<{
              rating: number;
              label: string;
            }>
          ).forEach((level) => {
            scale[level.rating.toString()] = level.label;
          });
          return scale;
        }
      }
    }
    return {
      "5": "Excellent",
      "4": "Very Good",
      "3": "Good",
      "2": "Fair",
      "1": "Poor",
    };
  };

  const ratingScale = getRatingScaleDisplay();
  const ratings = Object.keys(ratingScale)
    .map(Number)
    .sort((a, b) => b - a);

  // ==================== HANDLERS ====================
  const handleHRSubmit = async () => {
    if (!hrReviewData.hrSignatureData || !hrReviewData.hrSignatureData.trim()) {
      setToast({ message: "Please provide HR signature.", type: "error" });
      return;
    }
    if (!hrReviewData.hrSignatureDate) {
      setToast({ message: "Please select signature date.", type: "error" });
      return;
    }
    if (!existingResponse || !existingResponse.id) {
      setToast({
        message: "No appraisal response found to review.",
        type: "error",
      });
      return;
    }
    setShowHRConfirmModal(true);
  };

  const handleHRSubmitConfirm = async () => {
    setShowHRConfirmModal(false);
    setIsSubmitting(true);

    try {
      const payload = {
        reviewBy: hrReviewData.reviewBy,
        reviewDate: hrReviewData.reviewDate,
        hrDesignation: hrReviewData.hrDesignation,
        hrSignatureData: hrReviewData.hrSignatureData,
        hrSignatureType: hrReviewData.hrSignatureType,
        hrSignatureDate: hrReviewData.hrSignatureDate,
      };

      await submitHRReview({
        responseId: existingResponse!.id,
        data: payload,
      }).unwrap();

      setToast({
        message: "HR Review submitted successfully!",
        type: "success",
      });

      // ✅ FIXED: Preserve tab parameter when redirecting
      const tabParam = searchParams.get("tab");
      const targetTab = tabParam || "department-review";

      setTimeout(() => {
        navigate(`/appraisal/pending?tab=${targetTab}`);
      }, 1500);
    } catch (error: any) {
      console.error("❌ HR Review submission failed:", error);
      setToast({
        message:
          error?.data?.message ||
          error?.message ||
          "Failed to submit HR review",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHRCancelConfirm = () => {
    setShowHRConfirmModal(false);
  };

  // ✅ FIXED: Use a consistent key for ratings
  const handleRatingSelect = (criteriaIndex: number, rating: number) => {
    if (isReadOnly || isHRReview) return;
    const key = criteriaIndex.toString();
    console.log(`✅ Rating selected: index ${key}, rating ${rating}`);
    setSelectedRatings((prev) => {
      const newState = { ...prev, [key]: rating };
      console.log(
        `📝 New selectedRatings after update:`,
        JSON.stringify(newState, null, 2),
      );
      return newState;
    });
  };

  // ✅ FIXED: Build payload with proper criteria IDs
  // const buildPayload = (): SaveAppraisalRequest => {
  //   const ratingsByCriteriaId: Record<string, number> = {};

  //   console.log(
  //     "🔍 [buildPayload] Current selectedRatings:",
  //     JSON.stringify(selectedRatings, null, 2),
  //   );
  //   console.log(
  //     "🔍 [buildPayload] selectedRatings keys:",
  //     Object.keys(selectedRatings),
  //   );
  //   console.log(
  //     "🔍 [buildPayload] selectedRatings values:",
  //     Object.values(selectedRatings),
  //   );

  //   if (form?.sections) {
  //     let globalIdx = 0;
  //     form.sections.forEach((section) => {
  //       section.criteria.forEach((criteria) => {
  //         const ratingValue = selectedRatings[globalIdx.toString()];
  //         if (ratingValue !== undefined && ratingValue > 0) {
  //           // Use actual criteria ID if available, otherwise use index
  //           const criteriaId = criteria.id?.toString() || globalIdx.toString();
  //           ratingsByCriteriaId[criteriaId] = ratingValue;
  //           console.log(
  //             `📦 Mapping criteria ${criteria.criteriaName} (ID: ${criteriaId}) -> ${ratingValue}`,
  //           );
  //         } else {
  //           console.log(
  //             `⚠️ No rating for criteria at index ${globalIdx}: ${criteria.criteriaName}`,
  //           );
  //         }
  //         globalIdx++;
  //       });
  //     });
  //   }

  //   console.log("📦 Final ratings payload:", ratingsByCriteriaId);
  //   console.log(
  //     "📦 Total ratings to save:",
  //     Object.keys(ratingsByCriteriaId).length,
  //   );

  //   return {
  //     assignmentId: Number(assignmentId),
  //     templateId: templateId!,
  //     appraisalCycleId: Number(cycleId),
  //     employeeId: assignmentEmployeeId!,
  //     ratings: ratingsByCriteriaId,
  //     appraiserComment,
  //     signatureData: appraiserSignature || undefined,
  //     signatureType: appraiserSignatureType,
  //     signatureDate: appraiserDate,
  //   };
  // };


  // ✅ REPLACE your buildPayload function with this
const buildPayload = (): SaveAppraisalRequest => {
  const ratingsByCriteriaId: Record<string, number> = {};

  // ✅ Get total criteria count from form
  let totalCriteria = 0;
  form?.sections?.forEach(section => {
    totalCriteria += section.criteria.length;
  });
  
  console.log("📊 Total criteria in form:", totalCriteria);
  console.log("📊 Current selectedRatings keys:", Object.keys(selectedRatings));
  
  // ✅ CRITICAL: Loop through ALL criteria by index (0 to totalCriteria-1)
  for (let i = 0; i < totalCriteria; i++) {
    const indexKey = i.toString();
    let ratingValue = selectedRatings[indexKey];
    
    // If rating is missing, use default 3
    if (ratingValue === undefined || ratingValue === null || ratingValue === 0) {
      ratingValue = 3;
      console.log(`⚠️ Missing rating for index ${i}, using default 3`);
    }
    
    ratingsByCriteriaId[indexKey] = ratingValue;
    console.log(`📦 Index ${i} -> rating ${ratingValue}`);
  }
  
  console.log("📦 Final ratings payload size:", Object.keys(ratingsByCriteriaId).length);
  console.log("📦 Final ratings payload keys:", Object.keys(ratingsByCriteriaId));
  
  return {
    assignmentId: Number(assignmentId),
    templateId: templateId!,
    appraisalCycleId: Number(cycleId),
    employeeId: assignmentEmployeeId!,
    ratings: ratingsByCriteriaId,  // This will have ALL indices (0 to 30)
    appraiserComment,
    signatureData: appraiserSignature || undefined,
    signatureType: appraiserSignatureType,
    signatureDate: appraiserDate,
  };
};

  // ✅ FIXED: Save draft with refetch to preserve ratings
  // const handleSaveDraft = async () => {
  //   if (isReadOnly) return;
  //   if (!assignmentId || !templateId || !cycleId || !assignmentEmployeeId) {
  //     setToast({
  //       message: "Missing required information. Please go back and try again.",
  //       type: "error",
  //     });
  //     return;
  //   }
  //   setIsSaving(true);
  //   try {
  //     const payload = buildPayload();
  //     console.log("📤 Saving draft with payload:", payload);

  //     await saveDraft(payload).unwrap();
  //     setToast({ message: "Draft saved successfully!", type: "success" });

  //     // ✅ CRITICAL FIX: Refetch the response to get updated data
  //     // This ensures the ratings are properly loaded from the server response
  //     await refetchResponse();
  //   } catch (error: any) {
  //     console.error("❌ Save draft error:", error);
  //     setToast({
  //       message: error?.data?.message || "Failed to save draft",
  //       type: "error",
  //     });
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  const handleSaveDraft = async () => {
  if (isReadOnly) return;
  if (!assignmentId || !templateId || !cycleId || !assignmentEmployeeId) {
    setToast({
      message: "Missing required information. Please go back and try again.",
      type: "error",
    });
    return;
  }
  setIsSaving(true);
  try {
    const payload = buildPayload();
    console.log("📤 Saving draft with payload ratings:", payload.ratings);
    console.log("📤 Ratings count:", Object.keys(payload.ratings).length);

    await saveDraft(payload).unwrap();
    setToast({ message: "Draft saved successfully!", type: "success" });

    // ✅ DON'T refetch immediately - it overwrites user selections
    // await refetchResponse();
    
  } catch (error: any) {
    console.error("❌ Save draft error:", error);
    setToast({
      message: error?.data?.message || "Failed to save draft",
      type: "error",
    });
  } finally {
    setIsSaving(false);
  }
};

  const handleSubmitClick = () => {
    if (isReadOnly) return;
    setShowConfirmModal(true);
  };

  // const handleSubmitConfirm = async () => {
  //   setShowConfirmModal(false);
  //   setIsSubmitting(true);
  //   try {
  //     await submitAppraisal(buildPayload()).unwrap();
  //     setToast({
  //       message: "Appraisal submitted successfully! It is now locked.",
  //       type: "success",
  //     });
  //     setTimeout(() => navigate("/appraisal/pending"), 2000);
  //   } catch (error: any) {
  //     setToast({
  //       message: error?.data?.message || "Failed to submit",
  //       type: "error",
  //     });
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // };

  const handleSubmitConfirm = async () => {
  setShowConfirmModal(false);
  setIsSubmitting(true);
  try {
    const payload = buildPayload();
    console.log("📤 Submitting with payload ratings:", payload.ratings);
    console.log("📤 Ratings count:", Object.keys(payload.ratings).length);
    
    await submitAppraisal(payload).unwrap();
    setToast({
      message: "Appraisal submitted successfully! It is now locked.",
      type: "success",
    });
    setTimeout(() => navigate("/appraisal/pending"), 2000);
  } catch (error: any) {
    console.error("❌ Submit error:", error);
    setToast({
      message: error?.data?.message || "Failed to submit",
      type: "error",
    });
  } finally {
    setIsSubmitting(false);
  }
};

  const handleBackNavigation = () => {
    console.log("🔍 Navigating back with from:", from);

    // Get tab parameter if exists
    const tabParam = searchParams.get("tab");

    if (from === "performance") {
      const targetTab = tabParam || "all";
      console.log(`✅ Going to /performance?tab=${targetTab}`);
      //navigate(`/performance?tab=${targetTab}`);
      navigate(-1);
    } else if (from === "pending") {
      // ✅ ADD THIS - preserve tab when going back to pending
      const targetTab = tabParam || "team";
      console.log(`✅ Going to /appraisal/pending?tab=${targetTab}`);
      navigate(`/appraisal/pending?tab=${targetTab}`);
    } else {
      console.log("✅ Default: going to /appraisal/pending");
      navigate("/appraisal/pending");
    }
  };
  // ==================== LOADING ====================
  const isLoading = isLoadingForm || isLoadingScales || isLoadingResponse;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-700">Form Not Found</h2>
          <p className="text-red-600 mt-2">
            The appraisal form could not be found.
          </p>
          {/* <button
            onClick={() => navigate("/appraisal/pending")}
            className="mt-6 px-6 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Back to Pending Evaluations
          </button> */}
          <button
            onClick={handleBackNavigation}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
          >
            <ArrowLeft className="w-5 h-5" />
            {from === "performance"
              ? "Back to Performance"
              : "Back to Pending Evaluations"}
          </button>
        </div>
      </div>
    );
  }

  // Debug logging
  console.log("🔍 AppraisalSubmit Debug:", {
    isReadOnly,
    isHRReview,
    existingResponseStatus: existingResponse?.status,
    selectedRatings,
  });

  // Calculate global index for each criteria
  let globalCriteriaIndex = 0;

  // ==================== MAIN RENDER ====================
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* CONFIRMATION MODAL */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Confirm Submission
                </h3>
              </div>
              <p className="text-gray-600 mb-2">
                Are you sure you want to submit this appraisal for{" "}
                <strong className="text-gray-800">
                  {employeeName || "Employee"}
                </strong>
                ?
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-amber-700">
                  ⚠️ <strong>Warning:</strong> Once submitted, this appraisal
                  will be <strong>locked</strong> and you will not be able to
                  edit it.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitConfirm}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}{" "}
                  Submit & Lock
                </button>
              </div>
            </div>
          </div>
        )}

        {/* HR CONFIRMATION MODAL */}
        {showHRConfirmModal && isHRReview && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Confirm HR Review Submission
                </h3>
              </div>
              <p className="text-gray-600 mb-3">
                Are you sure you want to submit HR review for{" "}
                <strong className="text-gray-800">
                  {employeeName || "Employee"}
                </strong>
                ?
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold text-gray-800 mb-1">
                      📋 HR Review will finalize this appraisal:
                    </p>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li>• Status changes from LOCKED → REVIEWED</li>
                      <li>• This is the final step in the appraisal process</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleHRCancelConfirm}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleHRSubmitConfirm}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}{" "}
                  Confirm HR Review
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleBackNavigation}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
          >
            <ArrowLeft className="w-5 h-5" />
            {from === "performance"
              ? "Back to Performance"
              : "Back to Pending Evaluations"}
          </button>
          <div className="flex items-center gap-2">
            {isLocked && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-full">
                <Lock className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium text-red-700">Locked</span>
              </div>
            )}
            {isHRReview && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-medium text-indigo-700">
                  HR Review Mode
                </span>
              </div>
            )}
            {!isHRReview && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full">
                <PenTool className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  Manager Evaluation Form
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Locked Banner */}
        {isLocked && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Lock className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-red-800">
                  This appraisal is locked
                </p>
                <p className="text-sm text-red-600">
                  Locked by {existingResponse?.lockedByName || "System"} on{" "}
                  {existingResponse?.lockedAt
                    ? new Date(existingResponse.lockedAt).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Result Summary */}
        {(isLocked || isReviewed) && resultSummary && (
          <AppraisalResultSummary resultSummary={resultSummary} />
        )}

        {/* Form Container */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Form Header */}
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
            <h1 className="text-2xl font-medium text-gray-800">
              {form.name || "Manager Evaluation Form"}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Please evaluate the employee based on the criteria below.
            </p>
          </div>

          {/* EMPLOYEE INFORMATION */}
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
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID
                </label>
                <input
                  type="text"
                  value={employeeId}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Position
                </label>
                <input
                  type="text"
                  value={employeePosition}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={employeeDepartment}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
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
                  disabled={isReadOnly}
                  className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Effective Date
                </label>
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  disabled={isReadOnly}
                  className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
                />
              </div>
            </div>
          </div>

          {/* EVALUATOR INFORMATION */}
          {/* <div className="p-6 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Evaluator Information
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Evaluator Name
                </label>
                <input
                  type="text"
                  value={extendedUser?.staffName || ""}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Evaluator Position
                </label>
                <input
                  type="text"
                  value={extendedUser?.positionName || ""}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
                />
              </div>
            </div>
          </div> */}
          {/* EVALUATOR INFORMATION */}
          <div className="p-6 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Evaluator Information
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Evaluator Name
                </label>
                <input
                  type="text"
                  value={evaluatorName}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Evaluator Position
                </label>
                <input
                  type="text"
                  value={evaluatorPosition}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-100"
                />
              </div>
            </div>
          </div>

          {/* RATING SCALE */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-medium text-gray-700">
                Rating Scale
              </h2>
            </div>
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

          {/* FORMULA INFO */}
          {form.formulaConfigName && (
            <div className="p-6 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-medium text-gray-700">
                  Calculation Formula
                </span>
              </div>
              <div className="bg-indigo-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-800">
                  {form.formulaConfigName}
                </p>
                <code className="text-xs text-gray-600 font-mono block mt-1">
                  {form.formulaExpression}
                </code>
              </div>
            </div>
          )}

          {/* EVALUATION SECTIONS - Direct setSelectedRatings without handleRatingSelect */}
          {(() => {
            let globalIdx = 0;
            return form.sections?.map((section, sectionIdx) => (
              <div key={sectionIdx} className="p-6 border-b border-gray-100">
                <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
                  {section.sectionName}
                </h2>
                <div className="space-y-6">
                  {section.criteria.map((criteria, criteriaIdx) => {
                    const currentIndex = globalIdx;
                    const currentRating =
                      selectedRatings[currentIndex.toString()];
                    const isEditable = !isReadOnly && !isHRReview;

                    globalIdx++;

                    return (
                      <div
                        key={`${sectionIdx}-${criteriaIdx}`}
                        className="border-b border-gray-100 pb-4 last:border-0"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <span className="text-sm font-medium text-gray-500 min-w-[30px]">
                            {criteriaIdx + 1}.
                          </span>
                          <label className="text-sm font-medium text-gray-800 flex-1">
                            {criteria.criteriaName}
                            <span className="text-red-500 ml-1">*</span>
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-4 ml-8">
                          {ratings.map((rating) => {
                            const isSelected = currentRating === rating;
                            return (
                              <button
                                key={`${currentIndex}-${rating}`}
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  if (isEditable) {
                                    console.log(
                                      `🖱️ Clicked: index ${currentIndex}, rating ${rating}`,
                                    );
                                    // Direct update without handleRatingSelect
                                    setSelectedRatings((prev) => {
                                      const newState = {
                                        ...prev,
                                        [currentIndex.toString()]: rating,
                                      };
                                      console.log(
                                        `📝 New selectedRatings:`,
                                        newState,
                                      );
                                      return newState;
                                    });
                                  }
                                }}
                                disabled={!isEditable}
                                className={`flex items-center gap-2 group transition-all ${
                                  !isEditable
                                    ? "cursor-not-allowed opacity-50"
                                    : "cursor-pointer"
                                }`}
                              >
                                <div
                                  className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${
                                    isSelected
                                      ? "border-[#044f76] bg-[#044f76]"
                                      : "border-gray-400 group-hover:border-[#044f76]"
                                  }`}
                                >
                                  {isSelected && (
                                    <Check className="w-4 h-4 text-white" />
                                  )}
                                </div>
                                <span
                                  className={`text-sm ${
                                    isSelected
                                      ? "text-[#044f76] font-medium"
                                      : "text-gray-600"
                                  }`}
                                >
                                  {rating}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ));
          })()}

          {/* COMMENTS */}
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-base font-medium text-gray-800 mb-4">
              Other remarks:
            </h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Appraiser's Comment for Discussion:
              </label>
              {isReadOnly ? (
                <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700 min-h-[100px] whitespace-pre-wrap">
                  {appraiserComment || (
                    <span className="text-gray-400 italic">
                      No comment provided
                    </span>
                  )}
                </div>
              ) : (
                <textarea
                  rows={4}
                  value={appraiserComment}
                  onChange={(e) => setAppraiserComment(e.target.value)}
                  placeholder="Please provide your feedback..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-colors"
                />
              )}
            </div>
          </div>

          {/* SIGNATURE */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <PenTool className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">Signature</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <SignatureComponent
                  key={appraiserSignature || "empty"}
                  label="Signature of Appraiser (Manager)"
                  signerType="APPRAISER"
                  value={appraiserSignature}
                  signatureType={appraiserSignatureType}
                  onChange={(data, type) => {
                    setAppraiserSignature(data);
                    setAppraiserSignatureType(type);
                  }}
                  onClear={() => {
                    setAppraiserSignature("");
                    setAppraiserSignatureType("UPLOAD");
                  }}
                  readOnly={isReadOnly}
                  showClearButton={!isReadOnly && !!appraiserSignature}
                  showSaveButton={false}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={appraiserDate}
                  onChange={(e) => setAppraiserDate(e.target.value)}
                  disabled={isReadOnly}
                  className={`w-full px-3 py-2 border rounded-lg ${isReadOnly ? "bg-gray-50 text-gray-500 border-gray-200" : "border-gray-300"}`}
                />
              </div>
            </div>
          </div>

          {/* HR REVIEW SECTION */}
          {isHRReview && (
            <HRReviewSection
              isReadOnly={isReviewed}
              isReviewed={isReviewed}
              existingHRData={{
                reviewBy: (existingResponse as any)?.reviewBy,
                hrDesignation: (existingResponse as any)?.hrDesignation,
                hrSignatureData: (existingResponse as any)?.hrSignatureData,
                hrSignatureType: (existingResponse as any)?.hrSignatureType,
                hrSignatureDate: (existingResponse as any)?.hrSignatureDate,
              }}
              onHRDataChange={(data: any) =>
                setHrReviewData((prev: any) => ({ ...prev, ...data }))
              }
            />
          )}

          {/* SCORE EXPLANATION */}
          <div className="p-6 bg-gray-50">
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle className="w-4 h-4 text-purple-500" />
              <h2 className="text-base font-medium text-gray-700">
                Score Explanation
              </h2>
              {ratingScaleName && (
                <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                  {ratingScaleName}
                </span>
              )}
            </div>
            {scoreExplanations.length > 0 ? (
              <div className="space-y-3">
                {scoreExplanations.map((exp, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-lg p-3 bg-white"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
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
            ) : (
              <div className="text-center text-gray-500 py-4">
                <HelpCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No score explanation available.</p>
              </div>
            )}
            <p className="text-xs text-gray-400 mt-3">
              💡 The final score will be calculated automatically based on your
              ratings.
            </p>
          </div>

          {/* ACTION BUTTONS - Manager Mode */}
          {!isReadOnly && !isHRReview ? (
            <div className="p-6 bg-gray-50 flex justify-end gap-3 rounded-b-xl">
              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}{" "}
                Save Draft
              </button>
              <button
                onClick={handleSubmitClick}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}{" "}
                Submit Evaluation
              </button>
            </div>
          ) : !isHRReview ? (
            <div className="p-6 bg-gray-50 flex justify-center rounded-b-xl">
              <button
                onClick={handleBackNavigation}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                {from === "performance"
                  ? "Back to Performance"
                  : "Back to Pending Evaluations"}
              </button>
            </div>
          ) : null}

          {/* HR SUBMIT BUTTON */}
          {isHRReview && !isReviewed && (
            <div className="p-6 bg-gray-50 flex justify-end rounded-b-xl">
              <button
                onClick={handleHRSubmit}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}{" "}
                Submit HR Review
              </button>
            </div>
          )}

          {/* HR Reviewed Button */}
          {isHRReview && isReviewed && (
            <div className="p-6 bg-gray-50 flex justify-center rounded-b-xl">
              <button
                onClick={handleBackNavigation} // ✅ Use handleBackNavigation instead
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" /> Back to Pending Evaluations
              </button>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-gray-400 py-6">
          Powered by ACE Data Systems Ltd.
        </div>
      </div>
    </div>
  );
};

export default AppraisalSubmit;
