// // src/features/selfAssessment/SelfAssessmentVersionHistory.tsx

// import React, { useState, useEffect } from "react";
// import { useSelector } from "react-redux";
// import type { RootState } from "../../app/store";
// import {
//   X,
//   GitBranch,
//   CheckCircle,
//   Clock,
//   FileText,
//   Calendar,
//   User,
//   AlertCircle,
//   RotateCcw,
//   History,
//   ChevronDown,
//   ChevronRight,
//   Star,
// } from "lucide-react";
// import type { SelfAssessmentTemplate } from "./selfAssessmentTypes";
// import Toast from "../../components/Toast";

// interface Props {
//   isOpen: boolean;
//   onClose: () => void;
//   formId: number;
//   formName: string;
//   onVersionSwitched?: () => void;
// }

// const SelfAssessmentVersionHistory: React.FC<Props> = ({
//   isOpen,
//   onClose,
//   formId,
//   formName,
//   onVersionSwitched,
// }) => {
//   const token = useSelector(
//     (state: RootState) =>
//       (state.auth as any)?.token ||
//       (state.auth as any)?.accessToken ||
//       localStorage.getItem("token") ||
//       "",
//   );

//   const [toast, setToast] = useState<{
//     message: string;
//     type: "success" | "error";
//   } | null>(null);
//   const [confirmSwitchId, setConfirmSwitchId] = useState<number | null>(null);
//   const [expandedVersionId, setExpandedVersionId] = useState<number | null>(
//     null,
//   );
//   const [versions, setVersions] = useState<SelfAssessmentTemplate[] | null>(
//     null,
//   );
//   const [isLoading, setIsLoading] = useState(false);
//   const [isError, setIsError] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");

//   const BASE = "http://localhost:8080";

//   const fetchVersions = async () => {
//     if (!token) {
//       setIsError(true);
//       setErrorMessage("No token found.");
//       return;
//     }
//     setIsLoading(true);
//     setIsError(false);
//     try {
//       const res = await fetch(
//         `${BASE}/api/v1/self-assessment/templates/${formId}/versions`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         },
//       );
//       if (!res.ok) throw new Error(`HTTP ${res.status}`);
//       const data = await res.json();
//       setVersions(data);
//       if (data?.length > 0) setExpandedVersionId(data[0].id);
//     } catch (e: any) {
//       setIsError(true);
//       setErrorMessage(e.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isOpen && formId) fetchVersions();
//   }, [isOpen, formId, token]);

//   const handleSwitch = async (versionId: number) => {
//     try {
//       const res = await fetch(
//         `${BASE}/api/v1/self-assessment/templates/${versionId}/activate-version`,
//         {
//           method: "PUT",
//           headers: { Authorization: `Bearer ${token}` },
//         },
//       );
//       if (!res.ok) throw new Error(`HTTP ${res.status}`);
//       setToast({ message: "Version switched!", type: "success" });
//       setConfirmSwitchId(null);
//       fetchVersions();
//       onVersionSwitched?.();
//     } catch (e: any) {
//       setToast({ message: e.message, type: "error" });
//     }
//   };

//   const getQuestionCount = (v: SelfAssessmentTemplate) =>
//     v.questions?.length || 0;

//   const formatDate = (d?: string) => {
//     if (!d) return "N/A";
//     try {
//       return new Date(d).toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return "N/A";
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
//       {toast && (
//         <Toast
//           message={toast.message}
//           type={toast.type}
//           onClose={() => setToast(null)}
//         />
//       )}
//       <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col">
//         {/* Header */}
//         <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-blue-50 to-white rounded-t-2xl">
//           <div className="flex items-center gap-3">
//             <div className="p-2 bg-blue-100 rounded-xl">
//               <History className="w-5 h-5 text-blue-600" />
//             </div>
//             <div>
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Version History
//               </h2>
//               <p className="text-sm text-gray-500">
//                 {formName} • {versions?.length || 0} version(s)
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={onClose}
//             className="p-2 hover:bg-gray-200 rounded-lg"
//           >
//             <X className="w-5 h-5 text-gray-500" />
//           </button>
//         </div>

//         {/* Content */}
//         <div className="flex-1 overflow-y-auto p-5">
//           {isLoading && (
//             <div className="flex justify-center py-16">
//               <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]" />
//             </div>
//           )}
//           {isError && (
//             <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
//               <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
//               <p className="text-red-600 text-sm">{errorMessage}</p>
//               <button
//                 onClick={fetchVersions}
//                 className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm"
//               >
//                 Retry
//               </button>
//             </div>
//           )}
//           {!isLoading && !isError && versions?.length === 0 && (
//             <div className="text-center py-16 text-gray-400">
//               <GitBranch className="w-12 h-12 mx-auto mb-3 text-gray-300" />
//               <p>No versions found</p>
//             </div>
//           )}
//           {!isLoading && !isError && versions && versions.length > 0 && (
//             <div className="relative">
//               <div className="absolute left-[23px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-300 via-gray-200 to-gray-200" />
//               <div className="space-y-3">
//                 {versions.map((v, i) => (
//                   <div key={v.id} className="relative pl-14">
//                     <div
//                       className={`absolute left-[14px] top-3 w-[19px] h-[19px] rounded-full border-2 flex items-center justify-center z-10 ${v.isActive ? "border-green-500 bg-green-100" : "border-gray-300 bg-white"}`}
//                     >
//                       {v.isActive ? (
//                         <CheckCircle className="w-3 h-3 text-green-600" />
//                       ) : (
//                         <div className="w-2 h-2 rounded-full bg-gray-400" />
//                       )}
//                     </div>
//                     <div
//                       className={`border rounded-xl transition-all ${v.isActive ? "border-green-300 bg-gradient-to-r from-green-50/60 to-white shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"} ${expandedVersionId === v.id ? "ring-1 ring-[#044f76]/20" : ""}`}
//                     >
//                       <button
//                         onClick={() =>
//                           setExpandedVersionId(
//                             expandedVersionId === v.id ? null : v.id,
//                           )
//                         }
//                         className="w-full text-left p-4"
//                       >
//                         <div className="flex items-center justify-between">
//                           <div className="flex items-center gap-2">
//                             <span
//                               className={`text-lg font-bold ${v.isActive ? "text-green-700" : "text-gray-700"}`}
//                             >
//                               v{v.version}
//                             </span>
//                             {v.isActive && (
//                               <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 flex items-center gap-1">
//                                 <CheckCircle className="w-3 h-3" /> Active
//                               </span>
//                             )}
//                             {i === 0 && !v.isActive && (
//                               <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
//                                 <Clock className="w-3 h-3" /> Latest
//                               </span>
//                             )}
//                           </div>
//                           <div className="flex items-center gap-3 text-xs text-gray-400">
//                             <span className="flex items-center gap-1">
//                               <FileText className="w-3 h-3" />
//                               {getQuestionCount(v)} questions
//                             </span>
//                             {expandedVersionId === v.id ? (
//                               <ChevronDown className="w-4 h-4" />
//                             ) : (
//                               <ChevronRight className="w-4 h-4" />
//                             )}
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400">
//                           <span className="flex items-center gap-1">
//                             <Calendar className="w-3 h-3" />
//                             {formatDate(v.createdAt)}
//                           </span>
//                           <span className="flex items-center gap-1">
//                             <User className="w-3 h-3" />
//                             {v.createdByAdminName || "System"}
//                           </span>
//                           <span>ID: {v.id}</span>
//                         </div>
//                       </button>
//                       {expandedVersionId === v.id && !v.isActive && (
//                         <div className="px-4 pb-4">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               setConfirmSwitchId(v.id);
//                             }}
//                             className="w-full px-3 py-2 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center justify-center gap-1.5"
//                           >
//                             <RotateCcw className="w-4 h-4" /> Switch to This
//                             Version
//                           </button>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>
//         <div className="border-t p-4 flex justify-end bg-gray-50 rounded-b-2xl">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white text-sm"
//           >
//             Close
//           </button>
//         </div>
//       </div>
//       {confirmSwitchId && (
//         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
//           <div className="bg-white rounded-2xl max-w-md w-full p-6">
//             <div className="flex items-center gap-3 mb-4">
//               <AlertCircle className="w-5 h-5 text-amber-600" />
//               <h3 className="text-lg font-semibold">Switch Active Version?</h3>
//             </div>
//             <p className="text-gray-600 mb-4">
//               The current active version will become inactive.
//             </p>
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => setConfirmSwitchId(null)}
//                 className="px-4 py-2 border rounded-lg"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => handleSwitch(confirmSwitchId)}
//                 className="px-4 py-2 bg-[#044f76] text-white rounded-lg"
//               >
//                 Confirm Switch
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SelfAssessmentVersionHistory;
// src/features/selfAssessment/SelfAssessmentVersionHistory.tsx

import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  X,
  GitBranch,
  CheckCircle,
  Clock,
  FileText,
  Calendar,
  User,
  AlertCircle,
  RotateCcw,
  History,
  ChevronDown,
  ChevronRight,
  Eye,
  ListChecks,
  Star,
  Info,
  BookOpen,
  Target,
  ArrowRight,
  Shield,
  Layers,
  FileSearch,
  FileBadge,
  Sparkles,
  Calculator,
} from "lucide-react";
import type { SelfAssessmentTemplate } from "./selfAssessmentTypes";
import Toast from "../../components/Toast";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  formId: number;
  formName: string;
  onVersionSwitched?: () => void;
}

const SelfAssessmentVersionHistory: React.FC<Props> = ({
  isOpen,
  onClose,
  formId,
  formName,
  onVersionSwitched,
}) => {
  const token = useSelector(
    (state: RootState) =>
      (state.auth as any)?.token ||
      (state.auth as any)?.accessToken ||
      localStorage.getItem("token") ||
      "",
  );

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [confirmSwitchId, setConfirmSwitchId] = useState<number | null>(null);
  const [expandedVersionId, setExpandedVersionId] = useState<number | null>(
    null,
  );
  const [versions, setVersions] = useState<SelfAssessmentTemplate[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // ✅ Preview state
  const [previewVersion, setPreviewVersion] =
    useState<SelfAssessmentTemplate | null>(null);

  const BASE = "http://localhost:8080";

  const fetchVersions = async () => {
    if (!token) {
      setIsError(true);
      setErrorMessage("No token found.");
      return;
    }
    setIsLoading(true);
    setIsError(false);
    try {
      const res = await fetch(
        `${BASE}/api/v1/self-assessment/templates/${formId}/versions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setVersions(data);
      if (data?.length > 0) setExpandedVersionId(data[0].id);
    } catch (e: any) {
      setIsError(true);
      setErrorMessage(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && formId) fetchVersions();
  }, [isOpen, formId, token]);

  const handleSwitch = async (versionId: number) => {
    try {
      const res = await fetch(
        `${BASE}/api/v1/self-assessment/templates/${versionId}/activate-version`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setToast({ message: "Version switched!", type: "success" });
      setConfirmSwitchId(null);
      fetchVersions();
      onVersionSwitched?.();
    } catch (e: any) {
      setToast({ message: e.message, type: "error" });
    }
  };

  const getQuestionCount = (v: SelfAssessmentTemplate) =>
    v.questions?.length || 0;
  const getYesNoStatus = (v: SelfAssessmentTemplate) =>
    v.includeYesNoColumn === true;

  const formatDate = (d?: string) => {
    if (!d) return "N/A";
    try {
      return new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  if (!isOpen) return null;

  // ✅ Right Side Preview Panel (when a version is selected for preview)
  const showPreviewPanel = previewVersion !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div
        className={`bg-white rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ${showPreviewPanel ? "max-w-6xl w-full" : "max-w-2xl w-full"}`}
        style={{ maxHeight: "90vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-blue-50 to-white rounded-t-2xl flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-xl">
              <History className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Version History
              </h2>
              <p className="text-sm text-gray-500">
                {formName} • {versions?.length || 0} version(s)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-lg"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body - Two Panels */}
        <div className="flex flex-1 overflow-hidden">
          {/* LEFT PANEL - Version List */}
          <div
            className={`${showPreviewPanel ? "w-1/2 border-r" : "w-full"} overflow-y-auto p-5 transition-all duration-300`}
          >
            {isLoading && (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]" />
              </div>
            )}
            {isError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-2" />
                <p className="text-red-600 text-sm">{errorMessage}</p>
                <button
                  onClick={fetchVersions}
                  className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded-lg text-sm"
                >
                  Retry
                </button>
              </div>
            )}
            {!isLoading && !isError && versions?.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <GitBranch className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No versions found</p>
              </div>
            )}
            {!isLoading && !isError && versions && versions.length > 0 && (
              <div className="relative">
                <div className="absolute left-[23px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-300 via-gray-200 to-gray-200" />
                <div className="space-y-3">
                  {versions.map((v, i) => (
                    <div key={v.id} className="relative pl-14">
                      {/* Timeline Dot */}
                      <div
                        className={`absolute left-[14px] top-3 w-[19px] h-[19px] rounded-full border-2 flex items-center justify-center z-10 ${v.isActive ? "border-green-500 bg-green-100" : "border-gray-300 bg-white"}`}
                      >
                        {v.isActive ? (
                          <CheckCircle className="w-3 h-3 text-green-600" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-gray-400" />
                        )}
                      </div>

                      {/* Version Card */}
                      <div
                        className={`border rounded-xl transition-all ${v.isActive ? "border-green-300 bg-gradient-to-r from-green-50/60 to-white shadow-sm" : "border-gray-200 bg-white hover:border-gray-300"} ${expandedVersionId === v.id ? "ring-1 ring-[#044f76]/20" : ""}`}
                      >
                        {/* Header - Clickable */}
                        <button
                          onClick={() =>
                            setExpandedVersionId(
                              expandedVersionId === v.id ? null : v.id,
                            )
                          }
                          className="w-full text-left p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-lg font-bold ${v.isActive ? "text-green-700" : "text-gray-700"}`}
                              >
                                v{v.version}
                              </span>
                              {v.isActive && (
                                <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Active
                                </span>
                              )}
                              {i === 0 && !v.isActive && (
                                <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Latest
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {getQuestionCount(v)} Q
                              </span>
                              {getYesNoStatus(v) && (
                                <span className="text-green-500">✓ Y/N</span>
                              )}
                              {expandedVersionId === v.id ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(v.createdAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {v.createdByAdminName || "System"}
                            </span>
                          </div>
                        </button>

                        {/* Expanded Details */}
                        {expandedVersionId === v.id && (
                          <div className="px-4 pb-4 border-t pt-3 space-y-3">
                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-2">
                              <div className="bg-blue-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-bold text-blue-700">
                                  {getQuestionCount(v)}
                                </p>
                                <p className="text-[10px] text-blue-500">
                                  Questions
                                </p>
                              </div>
                              <div className="bg-amber-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-bold text-amber-700">
                                  {
                                    Object.keys(v.ratingScale || {}).filter(
                                      (k) => !isNaN(Number(k)),
                                    ).length
                                  }
                                </p>
                                <p className="text-[10px] text-amber-500">
                                  Rating Levels
                                </p>
                              </div>
                              <div className="bg-purple-50 rounded-lg p-2 text-center">
                                <p className="text-lg font-bold text-purple-700">
                                  {getYesNoStatus(v) ? "✓" : "✗"}
                                </p>
                                <p className="text-[10px] text-purple-500">
                                  Yes/No Col
                                </p>
                              </div>
                            </div>

                            {/* All Questions - Scrollable */}
                            <div>
                              <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1">
                                <ListChecks className="w-3 h-3" /> All Questions
                                ({getQuestionCount(v)}):
                              </p>
                              <div className="space-y-1 max-h-48 overflow-y-auto bg-gray-50 rounded-lg p-2">
                                {v.questions?.map((q, qIdx) => (
                                  <div
                                    key={qIdx}
                                    className="flex items-start gap-2 text-xs hover:bg-white rounded px-2 py-1 transition-colors"
                                  >
                                    <span className="w-5 h-5 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">
                                      {q.questionNumber}
                                    </span>
                                    <span className="text-gray-700 leading-relaxed">
                                      {q.questionText}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Rating Scale */}
                            {v.ratingScale &&
                              Object.keys(v.ratingScale).filter(
                                (k) => !isNaN(Number(k)),
                              ).length > 0 && (
                                <div>
                                  <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                                    <Star className="w-3 h-3" /> Rating Scale:
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {Object.entries(v.ratingScale)
                                      .filter(
                                        ([k, val]) =>
                                          !isNaN(Number(k)) &&
                                          Number(k) > 0 &&
                                          typeof val === "string",
                                      )
                                      .sort(([a], [b]) => Number(b) - Number(a))
                                      .map(([key, value]) => (
                                        <span
                                          key={key}
                                          className="px-2 py-0.5 text-[10px] rounded-md bg-gray-100 text-gray-700 font-medium"
                                        >
                                          {key}: {value as string}
                                        </span>
                                      ))}
                                  </div>
                                </div>
                              )}

                            {/* Description & Instructions */}
                            {v.description && (
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                                  <FileBadge className="w-3 h-3" /> Description:
                                </p>
                                <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2">
                                  {v.description}
                                </p>
                              </div>
                            )}
                            {v.instructions && (
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                                  <BookOpen className="w-3 h-3" /> Instructions:
                                </p>
                                <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2">
                                  {v.instructions}
                                </p>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="flex gap-2 pt-2 border-t">
                              {/* ✅ Preview Button - Opens Right Panel */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewVersion(v);
                                }}
                                className={`flex-1 px-3 py-2 text-sm border border-[#044f76] text-[#044f76] rounded-lg hover:bg-[#044f76]/5 flex items-center justify-center gap-1.5 transition-colors ${previewVersion?.id === v.id ? "bg-[#044f76]/10" : ""}`}
                              >
                                <FileSearch className="w-4 h-4" /> Preview Form
                              </button>
                              {/* Switch Button (only for inactive) */}
                              {!v.isActive && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmSwitchId(v.id);
                                  }}
                                  className="flex-1 px-3 py-2 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <RotateCcw className="w-4 h-4" /> Switch to
                                  This
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT PANEL - Form Preview */}
          {showPreviewPanel && previewVersion && (
            <div className="w-1/2 overflow-y-auto bg-gray-50">
              {/* Preview Header */}
              <div className="sticky top-0 bg-white border-b px-4 py-3 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-purple-100 rounded-lg">
                    <FileSearch className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Form Preview
                    </p>
                    <p className="text-xs text-gray-400">
                      v{previewVersion.version} • {previewVersion.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewVersion(null)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Preview Content */}
              <div className="p-4 space-y-4">
                {/* Form Header */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-gradient-to-br from-[#044f76] to-[#066a9e] rounded-lg">
                      <Target className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800 text-sm">
                        {previewVersion.name}
                      </h3>
                      {previewVersion.description && (
                        <p className="text-xs text-gray-500">
                          {previewVersion.description}
                        </p>
                      )}
                    </div>
                  </div>
                  {previewVersion.instructions && (
                    <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <p>{previewVersion.instructions}</p>
                    </div>
                  )}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white rounded-lg border p-3 text-center shadow-sm">
                    <div className="p-1.5 bg-blue-100 rounded-full w-8 h-8 mx-auto mb-1 flex items-center justify-center">
                      <ListChecks className="w-4 h-4 text-blue-600" />
                    </div>
                    <p className="text-lg font-bold text-gray-800">
                      {getQuestionCount(previewVersion)}
                    </p>
                    <p className="text-[10px] text-gray-500">Questions</p>
                  </div>
                  <div className="bg-white rounded-lg border p-3 text-center shadow-sm">
                    <div className="p-1.5 bg-amber-100 rounded-full w-8 h-8 mx-auto mb-1 flex items-center justify-center">
                      <Star className="w-4 h-4 text-amber-600" />
                    </div>
                    <p className="text-lg font-bold text-gray-800">
                      {
                        Object.keys(previewVersion.ratingScale || {}).filter(
                          (k) => !isNaN(Number(k)),
                        ).length
                      }
                    </p>
                    <p className="text-[10px] text-gray-500">Rating Levels</p>
                  </div>
                  <div className="bg-white rounded-lg border p-3 text-center shadow-sm">
                    <div className="p-1.5 bg-green-100 rounded-full w-8 h-8 mx-auto mb-1 flex items-center justify-center">
                      <Shield className="w-4 h-4 text-green-600" />
                    </div>
                    <p className="text-lg font-bold text-gray-800">
                      {getYesNoStatus(previewVersion) ? "✓" : "✗"}
                    </p>
                    <p className="text-[10px] text-gray-500">Yes/No Column</p>
                  </div>
                </div>

                {/* Rating Scale */}
                {previewVersion.ratingScale &&
                  Object.keys(previewVersion.ratingScale).filter(
                    (k) => !isNaN(Number(k)),
                  ).length > 0 && (
                    <div className="bg-white rounded-xl border p-4 shadow-sm">
                      <h3 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />{" "}
                        Rating Scale
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(previewVersion.ratingScale)
                          .filter(
                            ([k, val]) =>
                              !isNaN(Number(k)) &&
                              Number(k) > 0 &&
                              typeof val === "string",
                          )
                          .sort(([a], [b]) => Number(b) - Number(a))
                          .map(([key, value], idx, arr) => (
                            <span
                              key={key}
                              className={`px-2.5 py-1.5 text-xs rounded-lg font-medium ${
                                idx === 0
                                  ? "bg-green-100 text-green-700"
                                  : idx === arr.length - 1
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {key}: {value as string}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}

                {/* Questions List */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <h3 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-500" /> Questions (
                    {getQuestionCount(previewVersion)})
                  </h3>
                  <div className="space-y-1.5">
                    {previewVersion.questions?.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="flex items-start gap-2.5 text-xs hover:bg-gray-50 rounded-lg px-2 py-1.5 transition-colors group"
                      >
                        <span className="w-5 h-5 bg-gradient-to-br from-[#044f76] to-[#066a9e] text-white rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 shadow-sm">
                          {q.questionNumber}
                        </span>
                        <span className="text-gray-700 leading-relaxed group-hover:text-gray-900">
                          {q.questionText}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Formula Info */}
                {previewVersion.formulaConfigName && (
                  <div className="bg-white rounded-xl border p-4 shadow-sm">
                    <h3 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5 text-purple-500" />{" "}
                      Formula
                    </h3>
                    <span className="px-2 py-1 text-xs rounded-md bg-purple-50 text-purple-700 font-medium">
                      {previewVersion.formulaConfigName}
                    </span>
                  </div>
                )}

                {/* Version Info */}
                <div className="bg-white rounded-xl border p-4 shadow-sm">
                  <h3 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-gray-500" /> Version Info
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                    <span>
                      Version:{" "}
                      <strong className="text-gray-700">
                        v{previewVersion.version}
                      </strong>
                    </span>
                    <span>
                      Status:{" "}
                      <strong
                        className={
                          previewVersion.isActive
                            ? "text-green-600"
                            : "text-gray-600"
                        }
                      >
                        {previewVersion.isActive ? "Active" : "Inactive"}
                      </strong>
                    </span>
                    <span>Created: {formatDate(previewVersion.createdAt)}</span>
                    <span>
                      By: {previewVersion.createdByAdminName || "System"}
                    </span>
                  </div>
                </div>

                {/* Switch Button in Preview */}
                {!previewVersion.isActive && (
                  <button
                    onClick={() => {
                      setConfirmSwitchId(previewVersion.id);
                    }}
                    className="w-full px-4 py-2.5 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] flex items-center justify-center gap-2 transition-colors font-medium shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" /> Switch to Version{" "}
                    {previewVersion.version}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 flex justify-end bg-gray-50 rounded-b-2xl flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-white text-sm"
          >
            Close
          </button>
        </div>
      </div>

      {/* Switch Confirmation Modal */}
      {confirmSwitchId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-lg font-semibold">Switch Active Version?</h3>
            </div>
            <p className="text-gray-600 mb-4">
              The current active version will become inactive.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmSwitchId(null)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSwitch(confirmSwitchId)}
                className="px-4 py-2 bg-[#044f76] text-white rounded-lg"
              >
                Confirm Switch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelfAssessmentVersionHistory;
