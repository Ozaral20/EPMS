
// Feedback360ResultDetail.tsx - Fixed with correct queries
import React, { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
    Download, Users, AlertCircle, Loader2, Eye, EyeOff, Printer, 
    BarChart3, Calculator, ArrowLeft, List, ChevronRight, X
} from "lucide-react";
import { useGetResultDetailQuery, useGenerateReportMutation } from "../../services/feedback360ResultService";
// ✅ Use correct queries - getRatingScaleByType (for FEEDBACK_360) and getRangesByType
import { useGetRatingScaleByTypeQuery, useGetRangesByTypeQuery } from "../../services/ratingScaleService";
import { useGetFeedback360FormByIdQuery } from "../../services/feedback360FormService";
import { useGetFeedback360CycleByIdQuery } from "../../services/feedback360CycleService";
import { useGetActiveFormulaQuery } from "../../services/formulaService";
import { useFeedback360Permissions } from "../../hooks/useFeedback360Permissions";
import Toast from "../../components/Toast";
import { format } from "date-fns";
import {formatDate} from "../../utils/dateUtils";
interface Comment {
    role: string;
    comment: string;
    criteriaName?: string;
    commentType?: string;
    isAnonymous: boolean;
    providerName?: string;
    providerScore?: number;
    providerStaffNo?: string;
    providerPosition?: string;
    providerDepartment?: string;
    rating?: number;
}

const Feedback360ResultDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showProviderNames, setShowProviderNames] = useState(false);
    const [viewingSubmission, setViewingSubmission] = useState<number | null>(null);

    const { data: result, isLoading, isError } = useGetResultDetailQuery(Number(id));
    const { canViewAllResults, canViewTeamResults, isAdmin } = useFeedback360Permissions();
    const [generateReport] = useGenerateReportMutation();
    
    const { data: cycle } = useGetFeedback360CycleByIdQuery(result?.cycleId || 0, { skip: !result?.cycleId });
    const { data: form } = useGetFeedback360FormByIdQuery(cycle?.formTemplateId || 0, { skip: !cycle?.formTemplateId });
    
    // ✅ Use getRatingScaleByType for FEEDBACK_360 (replaces old getScoreInterpretation)
    const { data: ratingScaleData } = useGetRatingScaleByTypeQuery("FEEDBACK_360");
    
    // ✅ Use getRangesByType for parsed ranges (replaces old scoreInterpretation parsing)
    const { data: rangesData } = useGetRangesByTypeQuery("FEEDBACK_360");
    
    const canSeeFullDetails = canViewAllResults || canViewTeamResults || isAdmin;
    const canSeeProviderNames = canViewAllResults || isAdmin;
    const canSeeFormula = canViewAllResults || isAdmin;
    
    // ✅ Use active formula query if admin can see it
    const { data: activeFormula } = useGetActiveFormulaQuery("FEEDBACK_360", { skip: !canSeeFormula });
    
    // Rating scale from result or form (for display)
    const ratingScale: Record<string, string> = useMemo(() => {
        if (result?.ratingScaleDefinition) { 
            try { 
                const p = JSON.parse(result.ratingScaleDefinition); 
                if (p && typeof p === 'object' && !Array.isArray(p)) return p as Record<string, string>; 
            } catch {} 
        }
        if (form?.ratingScale) { 
            try { 
                const p = JSON.parse(form.ratingScale); 
                if (p && typeof p === 'object' && !Array.isArray(p)) return p as Record<string, string>; 
            } catch {} 
        }
        return {};
    }, [result, form]);
    
    // ✅ Score interpretation from ranges data (already parsed from backend)
    const scoreInterpretation = useMemo(() => {
        if (rangesData && Array.isArray(rangesData)) {
            return rangesData;
        }
        // Fallback: parse from ratingScaleData if ranges not available
        if (ratingScaleData?.scaleDefinition) { 
            try { 
                const p = JSON.parse(ratingScaleData.scaleDefinition); 
                if (p?.ranges && Array.isArray(p.ranges)) return p.ranges; 
                if (Array.isArray(p)) return p; 
            } catch {} 
        }
        return [];
    }, [rangesData, ratingScaleData]);
    
    const ratingEntries = Object.entries(ratingScale);
    const maxRatingValue = ratingEntries.length;
    const submissionGroups = useMemo(() => {
        const groups: { role: string; providerName?: string; providerPosition?: string; providerDepartment?: string; providerStaffNo?: string; criteriaComments: Comment[]; additionalComment?: Comment; }[] = [];
        if (result?.comments && result.comments.length > 0) {
            result.comments.forEach((comment) => {
                const key = `${comment.role}|${comment.providerStaffNo || 'no-staffno'}`;
                let groupIdx = groups.findIndex(g => `${g.role}|${g.providerStaffNo || 'no-staffno'}` === key);
                if (groupIdx === -1) { 
                    groupIdx = groups.length; 
                    groups.push({ 
                        role: comment.role, 
                        providerName: comment.providerName, 
                        providerPosition: comment.providerPosition, 
                        providerDepartment: comment.providerDepartment, 
                        providerStaffNo: comment.providerStaffNo, 
                        criteriaComments: [], 
                        additionalComment: undefined 
                    }); 
                }
                if (comment.commentType === 'ADDITIONAL') { 
                    if (!groups[groupIdx].additionalComment) groups[groupIdx].additionalComment = comment; 
                } else { 
                    groups[groupIdx].criteriaComments.push(comment); 
                }
            });
        }
        return groups;
    }, [result]);

    // Calculate score from individual ratings
    // ✅ FIXED: Use backend providerScore instead of recalculating
const getSubmissionScore = (group: typeof submissionGroups[0]): number | null => {
    // 1. Check if any comment in the group has providerScore from backend
    const commentWithScore = group.criteriaComments.find(c => c.providerScore !== undefined && c.providerScore !== null);
    if (commentWithScore && commentWithScore.providerScore !== undefined) {
        return commentWithScore.providerScore;
    }
    
    // 2. Check additional comment for providerScore
    if (group.additionalComment?.providerScore !== undefined && group.additionalComment?.providerScore !== null) {
        return group.additionalComment.providerScore;
    }
    
    // 3. Fallback: Calculate manually using ratingEntries.length
    const ratings = group.criteriaComments
        .map(c => c.rating)
        .filter((r): r is number => r != null && r > 0);
    
    if (ratings.length === 0 || ratingEntries.length === 0) return null;
    
    const avg = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    
    // ✅ Use ratingEntries.length for max rating (number of rating options)
    const maxRating = ratingEntries.length;
    
    return (avg / maxRating) * 100;
};
    
    
    
    const getAssessmentDate = (): string => cycle?.startDate ? formatDate(cycle.startDate) : "N/A";
    const getEffectiveDate = (): string => cycle?.endDate ? formatDate(cycle.endDate) : "N/A";

    const handleDownloadReport = async () => {
        if (!result) return; 
        setIsGenerating(true);
        try { 
            const blob = await generateReport({ employeeId: result.employeeId, cycleId: result.cycleId }).unwrap(); 
            const url = window.URL.createObjectURL(blob); 
            const a = document.createElement("a"); 
            a.href = url; 
            a.download = `360_Report_${result.employeeName}_${format(new Date(), "dd-MM-yyyy")}.pdf`;
            a.click(); 
            window.URL.revokeObjectURL(url); 
            setToast({ message: "Report downloaded successfully", type: "success" }); 
        } catch (err: any) { 
            setToast({ message: err?.data?.message || "Failed to generate report", type: "error" }); 
        } finally { 
            setIsGenerating(false); 
        }
    };

    const getScoreInterpretationForScore = (score: number) => { 
        if (scoreInterpretation.length === 0) return { min: 0, max: 100, label: "Not Rated", recommendation: "" }; 
        const f = scoreInterpretation.find((s: any) => score >= s.min && score <= s.max); 
        return f || scoreInterpretation[scoreInterpretation.length - 1]; 
    };
    
    const getRatingColor = (s: number): string => { 
        if (s>=86) return "text-green-600"; 
        if (s>=71) return "text-blue-600"; 
        if (s>=60) return "text-yellow-600"; 
        if (s>=40) return "text-orange-600"; 
        return "text-red-600"; 
    };
    
    const getRatingBgColor = (s: number): string => { 
        if (s>=86) return "bg-green-50 border-green-200"; 
        if (s>=71) return "bg-blue-50 border-blue-200"; 
        if (s>=60) return "bg-yellow-50 border-yellow-200"; 
        if (s>=40) return "bg-orange-50 border-orange-200"; 
        return "bg-red-50 border-red-200"; 
    };
    
    const getRoleBadgeColor = (r: string): string => { 
        switch(r?.toUpperCase()){ 
            case "MANAGER": return "bg-blue-100 text-blue-700"; 
            case "PEER": return "bg-green-100 text-green-700"; 
            case "SUBORDINATE": return "bg-orange-100 text-orange-700"; 
            case "SELF": return "bg-purple-100 text-purple-700"; 
            default: return "bg-gray-100 text-gray-700"; 
        } 
    };

    if (isLoading) return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
        </div>
    );
    
    if (isError || !result) return (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md text-center">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h1 className="text-xl font-bold text-red-700 mb-2">Result Not Found</h1>
                <p className="text-gray-600 mb-6">The requested result does not exist or you don't have permission.</p>
                <button onClick={() => navigate("/360-feedback-results")} className="px-4 py-2 bg-[#044f76] text-white rounded-lg">Back to Results</button>
            </div>
        </div>
    );

    const todayDate = formatDate(new Date().toISOString());
    const submittedCount = result.providerBreakdown?.submitted || submissionGroups.length;

    const renderCriteriaTable = (group: typeof submissionGroups[0]) => {
        if (!form?.criteria) return <p className="text-sm text-gray-400 text-center py-4">No criteria</p>;
        let criteriaList: string[] = [];
        try { 
            if (typeof form.criteria === 'string') { 
                const p = JSON.parse(form.criteria); 
                if (Array.isArray(p)) criteriaList = p; 
            } 
        } catch {}
        if (criteriaList.length === 0) return <p className="text-sm text-gray-400 text-center py-4">No criteria</p>;
        
        return (
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="px-3 py-2 text-left w-10">No.</th>
                            <th className="px-3 py-2 text-left">Criteria</th>
                            <th className="px-3 py-2 text-left w-64">Rating</th>
                            <th className="px-3 py-2 text-left">Comments</th>
                        </tr>
                    </thead>
                    <tbody>
                        {criteriaList.map((criteriaName: string, idx: number) => {
                            const cmt = group.criteriaComments.find(c => c.criteriaName === criteriaName);
                            const rating = cmt?.rating;
                            const commentText = cmt?.comment || "";
                            return (
                                <tr key={idx} className="border-t border-gray-200">
                                    <td className="px-3 py-2 text-center text-gray-600">{idx + 1}</td>
                                    <td className="px-3 py-2 text-gray-800">{criteriaName}</td>
                                    <td className="px-3 py-2">
                                        <div className="flex flex-wrap gap-2">
                                            {ratingEntries.map(([value]) => (
                                                <label key={value} className="flex items-center gap-1 cursor-default">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={rating != null ? Math.round(rating) === parseInt(value) : false} 
                                                        readOnly 
                                                        className={`w-3.5 h-3.5 border-2 rounded ${rating != null ? 'border-gray-400' : 'border-gray-300'}`} 
                                                    />
                                                    <span className={`text-xs ${rating != null && Math.round(rating) === parseInt(value) ? "text-[#044f76] font-medium" : "text-gray-500"}`}>
                                                        {value}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2">
                                        <input 
                                            type="text" 
                                            value={commentText} 
                                            readOnly 
                                            placeholder="—" 
                                            className="w-full px-2 py-1.5 border border-gray-200 rounded text-xs bg-gray-50 text-gray-600" 
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-white py-8">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Actions */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                    <button onClick={() => navigate("/360-feedback-results")} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2 text-sm">
                        <ArrowLeft className="w-4 h-4" /> Back to Results
                    </button>
                    <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${canSeeFullDetails ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"}`}>
                            <Users className="w-3 h-3 mr-1" />
                            {canSeeFullDetails ? (isAdmin ? "Admin View" : "Team View") : "My View"}
                        </span>
                        <button onClick={handleDownloadReport} disabled={isGenerating} className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 text-sm">
                            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            {isGenerating ? "Generating..." : "Download Report"}
                        </button>
                        <button onClick={() => window.print()} className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2 text-sm">
                            <Printer className="w-4 h-4" /> Print
                        </button>
                    </div>
                </div>

                {/* Employee Information */}
                <div className="border border-gray-200 rounded-lg p-4 mb-4">
                    <h3 className="text-md font-semibold text-gray-800 mb-3 pb-2 border-b">EMPLOYEE INFORMATION</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                        <div><span className="text-gray-500">Name:</span><p className="text-gray-800 font-medium mt-1">{result.employeeName || "—"}</p></div>
                        <div><span className="text-gray-500">ID:</span><p className="text-gray-800 mt-1">{result.employeeStaffNo || "—"}</p></div>
                        <div><span className="text-gray-500">Position:</span><p className="text-gray-800 mt-1">{result.employeePosition || "—"}</p></div>
                        <div><span className="text-gray-500">Department:</span><p className="text-gray-800 mt-1">{result.employeeDepartment || "—"}</p></div>
                        <div><span className="text-gray-500">Cycle:</span><p className="text-gray-800 mt-1">{result.cycleName || "—"}</p></div>
                        <div><span className="text-gray-500">Cycle Period:</span><p className="text-gray-800 mt-1">{getAssessmentDate()} to {getEffectiveDate()}</p></div>
                    </div>
                </div>

                {/* Full Details View (Admin/Team) */}
                {canSeeFullDetails && (
                    <>
                        {/* Feedback Submissions */}
                        <div className="border border-gray-200 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between mb-3 pb-2 border-b">
                                <h3 className="text-md font-semibold text-gray-800 flex items-center gap-2">
                                    <List className="w-4 h-4 text-[#044f76]" />
                                    FEEDBACK SUBMISSIONS ({submissionGroups.length})
                                </h3>
                                {canSeeProviderNames && submissionGroups.some(g => g.providerName) && (
                                    <button onClick={() => setShowProviderNames(!showProviderNames)} className="text-xs flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md hover:bg-gray-200">
                                        {showProviderNames ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                        {showProviderNames ? "Hide Names" : "Show Names"}
                                    </button>
                                )}
                            </div>
                            {submissionGroups.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No feedback submitted yet</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                    {submissionGroups.map((group, idx) => {
                                        const subScore = getSubmissionScore(group);
                                        return (
                                            <button 
                                                key={idx} 
                                                onClick={() => setViewingSubmission(viewingSubmission === idx ? null : idx)} 
                                                className={`flex items-center gap-2 p-2.5 rounded-lg border text-left text-sm transition-all ${viewingSubmission === idx ? 'border-[#044f76] bg-blue-50 shadow-sm' : 'border-gray-200 hover:bg-gray-50'}`}
                                            >
                                                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${group.role==='MANAGER'?'bg-blue-500':group.role==='PEER'?'bg-green-500':group.role==='SUBORDINATE'?'bg-orange-500':group.role==='SELF'?'bg-purple-500':'bg-gray-500'}`}></span>
                                                <span className="flex-1 truncate text-left">
                                                    <span className="font-medium">{group.role}</span>
                                                    <span className="text-gray-400 ml-1">
                                                        {canSeeProviderNames && showProviderNames && group.providerName ? `- ${group.providerName}` : ' - Anonymous'}
                                                    </span>
                                                </span>
                                                {subScore != null && <span className={`text-xs font-semibold ${getRatingColor(subScore)}`}>{subScore.toFixed(1)}%</span>}
                                                <ChevronRight className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${viewingSubmission === idx ? 'rotate-90' : ''}`} />
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Viewing Submission Detail */}
                        {viewingSubmission !== null && viewingSubmission < submissionGroups.length && (
                            <>
                                <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm mb-4">
                                    <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getRoleBadgeColor(submissionGroups[viewingSubmission].role)}`}>
                                                {submissionGroups[viewingSubmission].role}
                                            </span>
                                            <span className="text-sm text-gray-600">
                                                {canSeeProviderNames && showProviderNames && submissionGroups[viewingSubmission].providerName 
                                                    ? submissionGroups[viewingSubmission].providerName 
                                                    : 'Anonymous'}
                                            </span>
                                            {getSubmissionScore(submissionGroups[viewingSubmission]) != null && (
                                                <span className={`text-sm font-semibold ml-2 ${getRatingColor(getSubmissionScore(submissionGroups[viewingSubmission])!)}`}>
                                                    {getSubmissionScore(submissionGroups[viewingSubmission])!.toFixed(1)}%
                                                </span>
                                            )}
                                        </div>
                                        <button onClick={() => setViewingSubmission(null)} className="text-xs text-gray-500 hover:text-gray-700">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="text-center py-4 px-6 bg-[#044f76] text-white">
                                        <h1 className="text-xl font-bold">360° FEEDBACK FORM</h1>
                                        <p className="text-blue-100 text-xs mt-1">ACE Data Systems Ltd.</p>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        {renderCriteriaTable(submissionGroups[viewingSubmission])}
                                        {submissionGroups[viewingSubmission].additionalComment && (
                                            <div className="border border-gray-200 rounded-lg p-3">
                                                <h4 className="text-sm font-semibold text-gray-700 mb-1">Additional Comments</h4>
                                                <p className="text-sm text-gray-600">{submissionGroups[viewingSubmission].additionalComment!.comment}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Score Summary for viewed submission */}
                                {getSubmissionScore(submissionGroups[viewingSubmission]) != null && (
                                    <div className={`border rounded-lg p-4 mb-4 ${getRatingBgColor(getSubmissionScore(submissionGroups[viewingSubmission])!)}`}>
                                        <h3 className="text-md font-semibold text-gray-800 mb-3 pb-2 border-b">SCORE SUMMARY</h3>
                                        <div className="text-center">
                                            <p className="text-sm text-gray-500">Score ({submissionGroups[viewingSubmission].role})</p>
                                            <p className={`text-5xl font-bold ${getRatingColor(getSubmissionScore(submissionGroups[viewingSubmission])!)}`}>
                                                {getSubmissionScore(submissionGroups[viewingSubmission])!.toFixed(1)}%
                                            </p>
                                            <p className="text-lg font-semibold mt-2">
                                                {getScoreInterpretationForScore(getSubmissionScore(submissionGroups[viewingSubmission])!).label}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1">
                                                {getScoreInterpretationForScore(getSubmissionScore(submissionGroups[viewingSubmission])!).recommendation || ""}
                                            </p>
                                            <div className="mt-3 text-xs text-gray-500">
                                                Score = (Average Rating / {maxRatingValue}) × 100
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}

                {/* Limited View (Employee Self View) */}
                {!canSeeFullDetails && (
                    <div className="border border-gray-200 rounded-lg p-4 mb-4">
                        <h3 className="text-md font-semibold text-gray-800 mb-3 pb-2 border-b flex items-center gap-2">
                            <List className="w-4 h-4 text-[#044f76]" />
                            YOUR FEEDBACK RESULTS ({submittedCount} received)
                        </h3>
                        {submissionGroups.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">No feedback details available</p>
                        ) : (
                            <div className="space-y-6">
                                {submissionGroups.map((group, groupIdx) => {
                                    const subScore = getSubmissionScore(group);
                                    return (
                                        <div key={groupIdx} className="border rounded-lg overflow-hidden">
                                            <div className="bg-gray-50 px-4 py-2 border-b flex items-center gap-2">
                                                <span className={`w-2 h-2 rounded-full ${group.role==='MANAGER'?'bg-blue-500':group.role==='PEER'?'bg-green-500':group.role==='SUBORDINATE'?'bg-orange-500':group.role==='SELF'?'bg-purple-500':'bg-gray-500'}`}></span>
                                                <span className="text-sm font-medium text-gray-700">Feedback #{groupIdx + 1}</span>
                                                <span className="text-xs text-gray-400">- Anonymous</span>
                                                {subScore != null && <span className={`text-sm font-semibold ml-auto ${getRatingColor(subScore)}`}>{subScore.toFixed(1)}%</span>}
                                            </div>
                                            <div className="p-3">
                                                {renderCriteriaTable(group)}
                                                {group.additionalComment && (
                                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                                        <h4 className="text-xs font-semibold text-gray-500 mb-1">Additional Comments:</h4>
                                                        <p className="text-sm text-gray-600">{group.additionalComment.comment}</p>
                                                    </div>
                                                )}
                                                {subScore != null && (
                                                    <div className={`mt-3 p-3 rounded-lg ${getRatingBgColor(subScore)}`}>
                                                        <p className="text-xs text-gray-500">Score</p>
                                                        <p className={`text-xl font-bold ${getRatingColor(subScore)}`}>{subScore.toFixed(1)}%</p>
                                                        <p className="text-xs text-gray-500">
                                                            {getScoreInterpretationForScore(subScore).label} - {getScoreInterpretationForScore(subScore).recommendation}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* ✅ Active Formula Section (Now actually used) */}
                {/* ✅ Active Formula Section - Fixed property names */}
{canSeeFormula && activeFormula && (
    <div className="border border-gray-200 rounded-lg p-4 mt-4">
        <h3 className="text-md font-semibold text-gray-800 mb-3 pb-2 border-b flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#044f76]" /> 
            ACTIVE SCORING FORMULA 
            <span className="text-xs text-purple-600 font-normal ml-2">(Admin Only)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
                <p className="text-gray-600"><strong>Name:</strong> {activeFormula.name || "—"}</p>
                {/* ✅ Fixed: formula not expression */}
                <p className="text-gray-600 mt-1">
                    <strong>Formula:</strong>{" "}
                    <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                        {activeFormula.formula || "—"}
                    </code>
                </p>
                {activeFormula.description && (
                    <p className="text-gray-600 mt-1"><strong>Description:</strong> {activeFormula.description}</p>
                )}
                {activeFormula.variables && Object.keys(activeFormula.variables).length > 0 && (
                    <div className="mt-2">
                        <strong className="text-gray-600">Variables:</strong>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {Object.entries(activeFormula.variables).map(([key, value]) => (
                                <span key={key} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                                    {key}: {value}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className="p-3 bg-gray-50 rounded text-xs text-gray-500 space-y-1">
                <p><strong>Max Rating:</strong> {maxRatingValue ?? "—"}</p>
                <p><strong>Score Range:</strong> {activeFormula.minScore ?? "—"} - {activeFormula.maxScore ?? "—"}</p>
                <p><strong>Clamp Range:</strong> {activeFormula.clampMin ?? "—"} - {activeFormula.clampMax ?? "—"}</p>
                <p><strong>Decimal Places:</strong> {activeFormula.decimalPlaces ?? "—"}</p>
                <p><strong>Status:</strong>{" "}
                    {activeFormula.isActive ? (
                        <span className="text-green-600 font-medium">Active</span>
                    ) : (
                        <span className="text-red-600 font-medium">Inactive</span>
                    )}
                    {activeFormula.isDefault && <span className="text-yellow-600 font-medium ml-2">(Default)</span>}
                </p>
                {activeFormula.createdByName && (
                    <p><strong>Created By:</strong> {activeFormula.createdByName}</p>
                )}
                {activeFormula.updatedAt && (
                    <p><strong>Updated:</strong> {new Date(activeFormula.updatedAt).toLocaleDateString()}</p>
                )}
            </div>
        </div>
    </div>
)}

{/* Fallback: Use result data if no active formula */}
{canSeeFormula && !activeFormula && result?.formulaName && (
    <div className="border border-gray-200 rounded-lg p-4 mt-4">
        <h3 className="text-md font-semibold text-gray-800 mb-3 pb-2 border-b flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#044f76]" /> 
            SCORING FORMULA (from result)
            <span className="text-xs text-purple-600 font-normal ml-2">(Admin Only)</span>
        </h3>
        <div className="text-sm space-y-2">
            <p className="text-gray-600"><strong>Name:</strong> {result.formulaName}</p>
            {result.formulaExpression && (
                <p className="text-gray-600">
                    <strong>Formula:</strong>{" "}
                    <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">{result.formulaExpression}</code>
                </p>
            )}
            {result.formulaDescription && (
                <p className="text-gray-600"><strong>Description:</strong> {result.formulaDescription}</p>
            )}
            <div className="p-2 bg-gray-50 rounded text-xs text-gray-500">
                <p>Max Rating: {result.maxRating ?? "—"} | Score Range: {result.minScore ?? "—"}-{result.maxScore ?? "—"}</p>
                <p>Decimal Places: {result.decimalPlaces ?? "—"} | Clamp: {result.clampMin ?? "—"}-{result.clampMax ?? "—"}</p>
            </div>
        </div>
    </div>
)}

                {/* Footer */}
                <div className="text-center text-xs text-gray-400 pt-4 mt-4 border-t border-gray-200">
                    <p>Generated on {todayDate}</p>
                    <p className="mt-1">ACE Data Systems - Employee Performance Management System</p>
                </div>
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360ResultDetail;