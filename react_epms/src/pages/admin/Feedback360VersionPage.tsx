// import React, { useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import {
//     ArrowLeft, RotateCcw, CheckCircle, FileText,
//     Calendar, User, GitBranch, AlertCircle, Lock, Calculator,
//     Eye, EyeOff, Layers, History, Tag,
// } from "lucide-react";
// import {
//     useGetFormVersionsQuery,
//     useRestoreVersionMutation,
//     useGetFeedback360FormByIdQuery,
//     type Feedback360FormVersionDTO,
// } from "../../services/feedback360FormService";
// import { useGetFormulaByIdQuery } from "../../services/formulaService";
// import { useFeedback360FormPermissions } from "../../hooks/useFeedback360FormPermissions";
// import Toast from "../../components/Toast";

// const Feedback360VersionPage: React.FC = () => {
//     const navigate = useNavigate();
//     const { id } = useParams<{ id: string }>();
//     const formId = Number(id);

//     const [selectedVersion, setSelectedVersion] = useState<Feedback360FormVersionDTO | null>(null);
//     const [showPreview, setShowPreview] = useState(false);
//     const [restoreReason, setRestoreReason] = useState("");
//     const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

//     const { canViewVersions, canRestore } = useFeedback360FormPermissions();

//     const { data: form, isLoading: formLoading } = useGetFeedback360FormByIdQuery(formId, { skip: !canViewVersions });
//     const { data: versions = [], isLoading: versionsLoading, refetch } = useGetFormVersionsQuery(formId, { skip: !canViewVersions });
//     const [restoreVersion, { isLoading: isRestoring }] = useRestoreVersionMutation();

//     const formulaId = form?.formulaId;
//     const { data: formulaData } = useGetFormulaByIdQuery(formulaId!, { skip: !formulaId });

//     const showToast = (msg: string, type: "success" | "error" | "info") => setToast({ message: msg, type });

//     // Auto-select first version if none selected
//     React.useEffect(() => {
//         if (versions.length > 0 && !selectedVersion) {
//             setSelectedVersion(versions[0]);
//         }
//     }, [versions]);

//     if (!canViewVersions && !formLoading) {
//         return (
//             <div className="min-h-[60vh] flex items-center justify-center p-6">
//                 <div className="text-center max-w-md">
//                     <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
//                         <Lock className="w-8 h-8 text-red-500" />
//                     </div>
//                     <h2 className="text-xl font-bold text-gray-800 mb-2">Access Denied</h2>
//                     <p className="text-gray-500 mb-6">You don't have permission to view version history.</p>
//                     <button onClick={() => navigate("/360-feedback-forms")}
//                         className="px-5 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-all font-medium">
//                         Back to Forms
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     const handleRestore = async (version: Feedback360FormVersionDTO) => {
//         if (!canRestore) { showToast("No permission to restore", "error"); return; }
//         if (version.isCurrent) { showToast("Already current version", "info"); return; }
//         if (window.confirm(`Restore version ${version.version}?`)) {
//             try {
//                 await restoreVersion({ formId, version: version.version, reason: restoreReason || `Restored v${version.version}` }).unwrap();
//                 showToast(`Version ${version.version} restored!`, "success");
//                 refetch();
//                 setTimeout(() => window.location.reload(), 1500);
//             } catch (err: any) { showToast(err?.data?.message || "Restore failed", "error"); }
//         }
//     };

//     // ✅ Fixed date format with AM/PM
//     const formatDate = (d: string) => {
//         if (!d) return "—";
//         const date = new Date(d);
//         const day = String(date.getDate()).padStart(2, "0");
//         const month = date.toLocaleString("en-GB", { month: "short" });
//         const year = date.getFullYear();
//         let hours = date.getHours();
//         const minutes = String(date.getMinutes()).padStart(2, "0");
//         const ampm = hours >= 12 ? "PM" : "AM";
//         hours = hours % 12 || 12;
//         return `${day} ${month} ${year} ${hours}:${minutes} ${ampm}`;
//     };

//     const parseJSON = (str: string, fb: any = []) => { try { return JSON.parse(str || "[]"); } catch { return fb; } };

//     if (formLoading || versionsLoading) {
//         return (
//             <div className="min-h-[60vh] flex items-center justify-center">
//                 <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#044f76] border-t-transparent" />
//             </div>
//         );
//     }

//     return (
//         <div className="max-w-6xl mx-auto px-4 py-6">
//             {/* Top Bar */}
//             <div className="flex items-center justify-between mb-6">
//                 <div className="flex items-center gap-3">
//                     <button onClick={() => navigate("/360-feedback-forms")}
//                         className="p-2 hover:bg-gray-100 rounded-xl transition-all">
//                         <ArrowLeft className="w-5 h-5 text-gray-500" />
//                     </button>
//                     <div>
//                         <h1 className="text-xl font-bold text-gray-800">{form?.name}</h1>
//                         <p className="text-sm text-gray-500 flex items-center gap-2">
//                             <Tag className="w-3.5 h-3.5" />v{form?.version} (current)
//                             <span className="text-gray-300">•</span>
//                             <Layers className="w-3.5 h-3.5" />{versions.length} versions
//                         </p>
//                     </div>
//                 </div>
//                 <div className="flex items-center gap-2 text-xs text-gray-400">
//                     <History className="w-4 h-4" />
//                     Version History
//                 </div>
//             </div>

//             <div className="flex gap-6">
//                 {/* Left - Compact Version List */}
//                 <div className="w-64 flex-shrink-0">
//                     <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
//                         <div className="px-3 py-2.5 border-b border-gray-100 bg-gray-50/50">
//                             <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Versions</span>
//                         </div>
//                         <div className="max-h-[calc(100vh-250px)] overflow-y-auto">
//                             {versions.map((v, i) => (
//                                 <button
//                                     key={v.version}
//                                     onClick={() => { setSelectedVersion(v); setShowPreview(false); }}
//                                     className={`w-full text-left px-3 py-2 transition-all duration-150 flex items-center gap-2.5
//                                         ${selectedVersion?.version === v.version ? "bg-[#044f76]/5 border-l-2 border-l-[#044f76]" : "border-l-2 border-l-transparent hover:bg-gray-50"}
//                                         ${v.isCurrent ? "bg-green-50/20" : ""}`}
//                                 >
//                                     <span className={`flex-shrink-0 w-1.5 h-1.5 rounded-full ${
//                                         v.isCurrent ? "bg-green-500" : i === 0 ? "bg-blue-500" : "bg-gray-300"
//                                     }`} />
//                                     <div className="min-w-0 flex-1">
//                                         <p className="text-xs font-semibold text-gray-800">
//                                             v{v.version}
//                                             {v.isCurrent && <span className="ml-1 text-[10px] text-green-600 font-medium">Current</span>}
//                                         </p>
//                                         <p className="text-[11px] text-gray-400 truncate">{v.changeReason || "No reason"}</p>
//                                     </div>
//                                 </button>
//                             ))}
//                         </div>
//                     </div>
//                 </div>

//                 {/* Right - Detail Panel */}
//                 <div className="flex-1 min-w-0">
//                     {selectedVersion ? (
//                         <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
//                             {/* Panel Header */}
//                             <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
//                                 <div className="flex items-center gap-2.5">
//                                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
//                                         selectedVersion.isCurrent ? "bg-green-100" : "bg-gray-100"
//                                     }`}>
//                                         <GitBranch className={`w-4 h-4 ${selectedVersion.isCurrent ? "text-green-600" : "text-gray-500"}`} />
//                                     </div>
//                                     <div>
//                                         <h3 className="text-sm font-semibold text-gray-800">
//                                             Version {selectedVersion.version}
//                                             {selectedVersion.isCurrent && (
//                                                 <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] rounded-full font-medium">
//                                                     Current
//                                                 </span>
//                                             )}
//                                         </h3>
//                                         <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
//                                             <Calendar className="w-3 h-3" />
//                                             {formatDate(selectedVersion.changedAt)}
//                                         </p>
//                                     </div>
//                                 </div>
//                                 <div className="flex items-center gap-1.5">
//                                     <button onClick={() => setShowPreview(!showPreview)}
//                                         className={`px-3 py-1.5 text-[11px] rounded-lg border transition-all flex items-center gap-1 font-medium
//                                             ${showPreview ? "bg-[#044f76] text-white border-[#044f76]" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
//                                         {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
//                                         {showPreview ? "Hide" : "Preview"}
//                                     </button>
//                                     {!selectedVersion.isCurrent && canRestore && (
//                                         <button onClick={() => handleRestore(selectedVersion)} disabled={isRestoring}
//                                             className="px-3 py-1.5 text-[11px] bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-1 font-medium disabled:opacity-50">
//                                             <RotateCcw className="w-3 h-3" />Restore
//                                         </button>
//                                     )}
//                                 </div>
//                             </div>

//                             <div className="p-5 space-y-4">
//                                 {/* Meta Grid */}
//                                 <div className="grid grid-cols-2 gap-2">
//                                     <MetaItem icon={<FileText className="w-3 h-3" />} label="Name" value={selectedVersion.name} />
//                                     <MetaItem icon={<User className="w-3 h-3" />} label="Changed by" value={selectedVersion.changedByAdminName || "System"} />
//                                     <MetaItem icon={<GitBranch className="w-3 h-3" />} label="Version" value={`v${selectedVersion.version}`} />
//                                     <MetaItem icon={<Calendar className="w-3 h-3" />} label="Date" value={formatDate(selectedVersion.changedAt)} />
//                                 </div>

//                                 {/* Reason */}
//                                 <div className="bg-amber-50 rounded-xl p-3 border border-amber-100">
//                                     <p className="text-[11px] font-semibold text-amber-600 uppercase mb-0.5">Change Reason</p>
//                                     <p className="text-xs text-amber-900">{selectedVersion.changeReason || "No reason provided"}</p>
//                                 </div>

//                                 {/* Description */}
//                                 {selectedVersion.description && (
//                                     <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
//                                         <p className="text-[11px] font-semibold text-blue-600 uppercase mb-0.5">Description</p>
//                                         <p className="text-xs text-blue-900">{selectedVersion.description}</p>
//                                     </div>
//                                 )}

//                                 {/* Settings */}
//                                 <div className="flex gap-3">
//                                     <span className={`text-[11px] px-2.5 py-1 rounded-lg font-medium ${
//                                         selectedVersion.includeComments ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
//                                     }`}>
//                                         Comments: {selectedVersion.includeComments ? "On" : "Off"}
//                                     </span>
//                                     <span className={`text-[11px] px-2.5 py-1 rounded-lg font-medium ${
//                                         selectedVersion.isEditable ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
//                                     }`}>
//                                         Editable: {selectedVersion.isEditable ? "Yes" : "No"}
//                                     </span>
//                                 </div>

//                                 {/* Formula */}
//                                 {formulaData && (
//                                     <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
//                                         <p className="text-[11px] font-semibold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
//                                             <Calculator className="w-3 h-3" />Formula
//                                         </p>
//                                         <div className="space-y-1.5">
//                                             <div className="flex items-center gap-2">
//                                                 <span className="text-[11px] text-gray-400 w-14">Name</span>
//                                                 <span className="text-xs font-medium text-gray-800">{formulaData.name}</span>
//                                             </div>
//                                             <div className="flex items-start gap-2">
//                                                 <span className="text-[11px] text-gray-400 w-14 mt-0.5">Expression</span>
//                                                 <code className="text-[11px] bg-white px-2 py-1 rounded border border-gray-200 text-gray-700 font-mono flex-1 break-all">
//                                                     {formulaData.formula}
//                                                 </code>
//                                             </div>
//                                             <div className="flex gap-3 text-[11px] text-gray-500 ml-16">
//                                                 <span>Max: {formulaData.maxRating || 5}</span>
//                                                 <span>Range: {formulaData.minScore || 0}–{formulaData.maxScore || 100}</span>
//                                                 <span>Dec: {formulaData.decimalPlaces || 0}</span>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}

//                                 {/* Preview */}
//                                 {showPreview && (
//                                     <div className="border-t border-gray-100 pt-4 space-y-4">
//                                         <div>
//                                             <p className="text-[11px] font-semibold text-gray-500 uppercase mb-2">
//                                                 Criteria ({parseJSON(selectedVersion.criteria).length})
//                                             </p>
//                                             <div className="space-y-1">
//                                                 {parseJSON(selectedVersion.criteria).map((c: string, i: number) => (
//                                                     <div key={i} className="flex items-center gap-2 px-2.5 py-1.5 bg-gray-50 rounded-lg text-xs text-gray-700">
//                                                         <span className="w-4 h-4 rounded-full bg-[#044f76] text-white text-[10px] flex items-center justify-center flex-shrink-0 font-medium">
//                                                             {i + 1}
//                                                         </span>
//                                                         {c}
//                                                     </div>
//                                                 ))}
//                                             </div>
//                                         </div>
//                                         <div>
//                                             <p className="text-[11px] font-semibold text-gray-500 uppercase mb-2">
//                                                 Rating Scale ({Object.keys(parseJSON(selectedVersion.ratingScale, {})).length})
//                                             </p>
//                                             <div className="flex flex-wrap gap-1.5">
//                                                 {Object.entries(parseJSON(selectedVersion.ratingScale, {}) as Record<string, string>).map(([r, l]) => (
//                                                     <div key={r} className="flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 rounded-lg text-xs">
//                                                         <span className="font-bold text-[#044f76]">{r}</span>
//                                                         <span className="text-gray-400">—</span>
//                                                         <span className="text-gray-700">{l}</span>
//                                                     </div>
//                                                 ))}
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}
//                             </div>

//                             {/* Restore Reason */}
//                             {!selectedVersion.isCurrent && canRestore && (
//                                 <div className="border-t border-gray-100 px-5 py-3 bg-gray-50/50">
//                                     <input
//                                         type="text"
//                                         value={restoreReason}
//                                         onChange={(e) => setRestoreReason(e.target.value)}
//                                         placeholder="Reason for restoring (optional)..."
//                                         className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white"
//                                     />
//                                 </div>
//                             )}
//                         </div>
//                     ) : (
//                         <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex items-center justify-center h-64">
//                             <div className="text-center text-gray-400">
//                                 <GitBranch className="w-10 h-10 mx-auto mb-2 opacity-40" />
//                                 <p className="text-sm">Select a version to view details</p>
//                             </div>
//                         </div>
//                     )}
//                 </div>
//             </div>

//             {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
//         </div>
//     );
// };

// // Tiny helper
// const MetaItem: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
//     <div className="flex items-center gap-2 px-2.5 py-2 bg-gray-50 rounded-xl">
//         <span className="text-gray-400">{icon}</span>
//         <div className="min-w-0">
//             <p className="text-[10px] text-gray-400 uppercase">{label}</p>
//             <p className="text-xs font-medium text-gray-800 truncate">{value}</p>
//         </div>
//     </div>
// );

// export default Feedback360VersionPage;


import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft, RotateCcw, CheckCircle, FileText,
    Calendar, User, GitBranch, AlertCircle, Lock, Calculator,
    Eye, EyeOff, Layers, History, Tag, Clock, Info,
    Code, BookOpen, RefreshCw, ListTodo, Star
} from "lucide-react";
import {
    useGetFormVersionsQuery,
    useRestoreVersionMutation,
    useGetFeedback360FormByIdQuery,
    type Feedback360FormVersionDTO,
} from "../../services/feedback360FormService";
import { useGetFormulaByIdQuery } from "../../services/formulaService";
import { useFeedback360FormPermissions } from "../../hooks/useFeedback360FormPermissions";
import Toast from "../../components/Toast";
import ConfirmationModal from "../../components/ConfirmationModal";

const Feedback360VersionPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const formId = Number(id);

    const [selectedVersion, setSelectedVersion] = useState<Feedback360FormVersionDTO | null>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [restoreReason, setRestoreReason] = useState("");
    const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

    const { canViewVersions, canRestore } = useFeedback360FormPermissions();

    const { data: form, isLoading: formLoading } = useGetFeedback360FormByIdQuery(formId, { skip: !canViewVersions });
    const { data: versions = [], isLoading: versionsLoading, refetch } = useGetFormVersionsQuery(formId, { skip: !canViewVersions });
    const [restoreVersion, { isLoading: isRestoring }] = useRestoreVersionMutation();

    const formulaId = form?.formulaId;
    const { data: formulaData } = useGetFormulaByIdQuery(formulaId!, { skip: !formulaId });

    const showToast = (msg: string, type: "success" | "error" | "info") => setToast({ message: msg, type });

    React.useEffect(() => {
        if (versions.length > 0 && !selectedVersion) {
            setSelectedVersion(versions[0]);
        }
    }, [versions]);

    const handleRestoreClick = () => {
        if (!canRestore) {
            showToast("You don't have permission to restore versions", "error");
            return;
        }
        if (selectedVersion?.isCurrent) {
            showToast(`Version ${selectedVersion.version} is already the current version`, "info");
            return;
        }
        setShowRestoreConfirm(true);
    };

    const handleConfirmRestore = async () => {
        if (!selectedVersion) return;
        
        setShowRestoreConfirm(false);
        try {
            await restoreVersion({ 
                formId, 
                version: selectedVersion.version, 
                reason: restoreReason.trim() || `Restored to version ${selectedVersion.version}` 
            }).unwrap();
            showToast(`✅ Version ${selectedVersion.version} restored successfully! The page will refresh.`, "success");
            await refetch();
            setTimeout(() => window.location.reload(), 1500);
        } catch (err: any) {
            showToast(err?.data?.message || "Failed to restore version", "error");
        }
    };

    const formatDate = (d: string) => {
        if (!d) return "—";
        const date = new Date(d);
        const day = String(date.getDate()).padStart(2, "0");
        const month = date.toLocaleString("en-GB", { month: "2-digit" });
        const year = date.getFullYear();
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const ampm = hours >= 12 ? "PM" : "AM";
        hours = hours % 12 || 12;
        return ` ${month} ${day} ${year} • ${hours}:${minutes} ${ampm}`;
    };

    const formatRelativeTime = (d: string) => {
        if (!d) return "";
        const date = new Date(d);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
        return formatDate(d);
    };

    const parseJSON = (str: string, fb: any = []) => { 
        try { 
            return JSON.parse(str || "[]"); 
        } catch { 
            return fb; 
        } 
    };

    const ratingScale = parseJSON(selectedVersion?.ratingScale || "{}", {});
    const criteriaList = parseJSON(selectedVersion?.criteria || "[]", []);

    if (!canViewVersions && !formLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center p-6">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-red-50 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
                        <Lock className="w-10 h-10 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
                    <p className="text-gray-500 mb-6">You don't have permission to view version history for this form.</p>
                    <button 
                        onClick={() => navigate("/360-feedback-forms")}
                        className="px-5 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-all font-medium shadow-sm"
                    >
                        Back to Forms
                    </button>
                </div>
            </div>
        );
    }

    if (formLoading || versionsLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-3 border-[#044f76] border-t-transparent" />
                <p className="mt-4 text-sm text-gray-500">Loading version history...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => navigate("/360-feedback-forms")}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-200"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-500" />
                        </button>
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-md">
                            <History className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">{form?.name}</h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    <Tag className="w-3 h-3" /> v{form?.version}
                                </span>
                                <span className="text-gray-300">•</span>
                                <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <Layers className="w-3.5 h-3.5" />
                                    {versions.length} version{versions.length !== 1 ? "s" : ""}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Left - Version Timeline - Compact but readable */}
                <div className="lg:w-80 flex-shrink-0">
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm sticky top-6">
                        <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                                    <GitBranch className="w-3.5 h-3.5" />
                                    Version Timeline
                                </span>
                                <span className="text-xs text-gray-400">{versions.length} total</span>
                            </div>
                        </div>
                        <div className="max-h-[calc(100vh-220px)] overflow-y-auto">
                            {versions.map((v, idx) => {
                                const isSelected = selectedVersion?.version === v.version;
                                const isCurrent = v.isCurrent;
                                const isFirst = idx === 0;
                                
                                return (
                                    <button
                                        key={v.version}
                                        onClick={() => { setSelectedVersion(v); setShowPreview(false); setRestoreReason(""); }}
                                        className={`w-full text-left px-4 py-3 transition-all duration-150 relative group
                                            ${isSelected ? "bg-[#044f76]/5" : "hover:bg-gray-50"}
                                            ${isCurrent ? "border-l-3 border-l-green-500" : "border-l-3 border-l-transparent"}
                                        `}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="relative flex-shrink-0">
                                                <div className={`w-2.5 h-2.5 rounded-full mt-1 ${
                                                    isCurrent ? "bg-green-500 ring-4 ring-green-100" :
                                                    isFirst ? "bg-blue-500 ring-4 ring-blue-100" :
                                                    "bg-gray-300"
                                                }`} />
                                                {idx !== versions.length - 1 && (
                                                    <div className="absolute top-3 left-1 w-0.5 h-7 bg-gray-200" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-semibold text-gray-800">
                                                        v{v.version}
                                                    </span>
                                                    {isCurrent && (
                                                        <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[10px] rounded font-medium">
                                                            Current
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {formatRelativeTime(v.changedAt)}
                                                </p>
                                                {v.changeReason && (
                                                    <p className="text-xs text-gray-400 mt-1 truncate">
                                                        {v.changeReason.length > 45 ? v.changeReason.substring(0, 45) + "..." : v.changeReason}
                                                    </p>
                                                )}
                                            </div>
                                            {isSelected && (
                                                <div className="flex-shrink-0">
                                                    <div className="w-2 h-2 rounded-full bg-[#044f76]" />
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right - Detail Panel */}
                <div className="flex-1 min-w-0">
                    {selectedVersion ? (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            {/* Panel Header */}
                            <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                            selectedVersion.isCurrent ? "bg-green-100" : "bg-gray-100"
                                        }`}>
                                            <GitBranch className={`w-5 h-5 ${selectedVersion.isCurrent ? "text-green-600" : "text-gray-500"}`} />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 flex-wrap">
                                                Version {selectedVersion.version}
                                                {selectedVersion.isCurrent && (
                                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[11px] rounded-full font-medium">
                                                        Current Active
                                                    </span>
                                                )}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                                <Calendar className="w-3.5 h-3.5" />
                                                <span>{formatDate(selectedVersion.changedAt)}</span>
                                                <span className="text-gray-300">•</span>
                                                <User className="w-3.5 h-3.5" />
                                                <span>{selectedVersion.changedByAdminName || "System"}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => setShowPreview(!showPreview)}
                                            className={`px-3.5 py-2 text-sm rounded-lg border transition-all flex items-center gap-1.5 font-medium
                                                ${showPreview 
                                                    ? "bg-[#044f76] text-white border-[#044f76]" 
                                                    : "border-gray-300 text-gray-600 hover:bg-gray-50"
                                                }`}
                                        >
                                            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            {showPreview ? "Hide Preview" : "Preview Form"}
                                        </button>
                                        {!selectedVersion.isCurrent && canRestore && (
                                            <button 
                                                onClick={handleRestoreClick}
                                                className="px-3.5 py-2 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-1.5 font-medium shadow-sm"
                                            >
                                                <RotateCcw className="w-4 h-4" />
                                                Restore
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 space-y-5">
                                {/* Meta Cards */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[11px] text-gray-400 uppercase tracking-wider">Form Name</p>
                                        <p className="text-sm font-medium text-gray-800 mt-1 truncate">{selectedVersion.name}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[11px] text-gray-400 uppercase tracking-wider">Version</p>
                                        <p className="text-sm font-medium text-gray-800 mt-1">v{selectedVersion.version}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[11px] text-gray-400 uppercase tracking-wider">Changed By</p>
                                        <p className="text-sm font-medium text-gray-800 mt-1 truncate">{selectedVersion.changedByAdminName || "System"}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3">
                                        <p className="text-[11px] text-gray-400 uppercase tracking-wider">Date</p>
                                        <p className="text-sm font-medium text-gray-800 mt-1 text-xs">{formatDate(selectedVersion.changedAt)}</p>
                                    </div>
                                </div>

                                {/* Change Reason */}
                                <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <AlertCircle className="w-4 h-4 text-amber-600" />
                                        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Change Reason</p>
                                    </div>
                                    <p className="text-sm text-amber-800">{selectedVersion.changeReason || "No reason provided for this version"}</p>
                                </div>

                                {/* Description */}
                                {selectedVersion.description && (
                                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <BookOpen className="w-4 h-4 text-blue-600" />
                                            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">Description</p>
                                        </div>
                                        <p className="text-sm text-blue-800">{selectedVersion.description}</p>
                                    </div>
                                )}

                                {/* Settings Toggles */}
                                <div className="flex flex-wrap gap-3">
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                                        selectedVersion.includeComments 
                                            ? "bg-green-50 text-green-700 border border-green-200" 
                                            : "bg-gray-100 text-gray-500"
                                    }`}>
                                        <CheckCircle className="w-4 h-4" />
                                        Comments: {selectedVersion.includeComments ? "Enabled" : "Disabled"}
                                    </div>
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${
                                        selectedVersion.isEditable 
                                            ? "bg-green-50 text-green-700 border border-green-200" 
                                            : "bg-gray-100 text-gray-500"
                                    }`}>
                                        <CheckCircle className="w-4 h-4" />
                                        Editable: {selectedVersion.isEditable ? "Yes" : "No"}
                                    </div>
                                </div>

                                {/* Formula Section */}
                                {formulaData && (
                                    <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="p-1.5 rounded-lg bg-[#044f76]/10">
                                                <Calculator className="w-4 h-4 text-[#044f76]" />
                                            </div>
                                            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Scoring Formula</p>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
                                                <span className="text-gray-500 w-20">Name:</span>
                                                <span className="font-medium text-gray-800">{formulaData.name}</span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:items-start gap-2 text-sm">
                                                <span className="text-gray-500 w-20">Expression:</span>
                                                <code className="bg-gray-900 text-green-400 px-3 py-1.5 rounded-lg text-xs font-mono break-all">
                                                    {formulaData.formula}
                                                </code>
                                            </div>
                                            <div className="flex flex-wrap gap-4 pt-2 text-xs text-gray-500">
                                                <span>Max Rating: {formulaData.maxRating || 5}</span>
                                                <span>Score Range: {formulaData.minScore || 0} – {formulaData.maxScore || 100}</span>
                                                <span>Decimal Places: {formulaData.decimalPlaces || 0}</span>
                                                <span>Clamp: {formulaData.clampMin || 0} – {formulaData.clampMax || 100}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Preview Section */}
                                {showPreview && (
                                    <div className="border-t border-gray-100 pt-5 space-y-5">
                                        {/* Criteria */}
                                        <div>
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="p-1.5 rounded-lg bg-purple-100">
                                                    <ListTodo className="w-4 h-4 text-purple-600" />
                                                </div>
                                                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Evaluation Criteria ({criteriaList.length})
                                                </p>
                                            </div>
                                            <div className="space-y-2">
                                                {criteriaList.map((c: string, i: number) => (
                                                    <div key={i} className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-xl">
                                                        <span className="w-6 h-6 rounded-full bg-[#044f76] text-white text-xs flex items-center justify-center flex-shrink-0 font-semibold shadow-sm">
                                                            {i + 1}
                                                        </span>
                                                        <span className="text-sm text-gray-700">{c}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Rating Scale */}
                                        <div>
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="p-1.5 rounded-lg bg-yellow-100">
                                                    <Star className="w-4 h-4 text-yellow-600" />
                                                </div>
                                                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                    Rating Scale ({Object.keys(ratingScale).length} options)
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(ratingScale as Record<string, string>).map(([rating, label]) => (
                                                    <div key={rating} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
                                                        <span className="w-7 h-7 rounded-lg bg-[#044f76] text-white text-sm font-bold flex items-center justify-center">
                                                            {rating}
                                                        </span>
                                                        <span className="text-sm text-gray-500">—</span>
                                                        <span className="text-sm text-gray-700">{label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Restore Input */}
                            {!selectedVersion.isCurrent && canRestore && (
                                <div className="border-t border-gray-100 px-5 py-4 bg-gray-50/50">
                                    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                                        <div className="flex-1 w-full">
                                            <input
                                                type="text"
                                                value={restoreReason}
                                                onChange={(e) => setRestoreReason(e.target.value)}
                                                placeholder="Optional: Reason for restoring this version..."
                                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] bg-white transition-all"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">
                                        <Info className="w-3.5 h-3.5 inline mr-1" />
                                        Restoring will create a new version with this version's content. Current version will be preserved.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-16">
                            <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                                <GitBranch className="w-10 h-10 text-gray-300" />
                            </div>
                            <p className="text-gray-400 font-medium">Select a version from the timeline</p>
                            <p className="text-sm text-gray-400 mt-1">Click on any version to view its details</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Restore Confirmation Modal */}
            <ConfirmationModal
                isOpen={showRestoreConfirm}
                title="Restore Version"
                message={`Are you sure you want to restore version ${selectedVersion?.version}?`}
                details={[
                    `This will create a new version (v${(versions[0]?.version || 0) + 1}) with the content from version ${selectedVersion?.version}`,
                    `Current version (v${form?.version}) will be preserved in history`,
                    "All cycles using this form will continue to use their assigned version",
                    "⚠️ This action cannot be undone"
                ]}
                confirmText="Restore Version"
                confirmVariant="warning"
                onConfirm={handleConfirmRestore}
                onCancel={() => setShowRestoreConfirm(false)}
                isLoading={isRestoring}
            />

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360VersionPage;