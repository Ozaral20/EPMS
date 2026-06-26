import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
    ChevronLeft, Calendar, Users, Send, Play, 
    CheckCircle, Archive, RefreshCw, Bell, Eye, Edit,
    AlertCircle, BarChart3, ListTodo, Lock,
    Loader2, Filter, X, Search, Clock, UserCheck,
    TrendingUp, Award, Mail, Settings, ExternalLink
} from "lucide-react";
import { 
    useGetFeedback360CycleByIdQuery, 
    useGetSubmissionStatusQuery, 
    useGetProvidersQuery, 
    useSendInvitationsMutation, 
    useActivateFeedback360CycleMutation, 
    useCompleteCycleMutation, 
    useArchiveCycleMutation, 
    useGenerateProvidersMutation,
    useLazyCheckActiveCycleQuery
} from "../../services/feedback360CycleService";
import { useFeedback360Permissions } from "../../hooks/useFeedback360Permissions";
import { useGetDefaultReminderSettingsQuery } from "../../services/feedback360CycleService";
import Toast from "../../components/Toast";
import ConfirmationModal from "../../components/ConfirmationModal";
import { format } from "date-fns";

interface ModalState {
    isOpen: boolean;
    type: "activate" | "complete" | "archive" | "generate" | null;
}

type ProcessingStage = "idle" | "generating" | "activating" | "done" | "error";

const Feedback360CycleDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const cycleId = Number(id);
   
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null });
    const [processingStage, setProcessingStage] = useState<ProcessingStage>("idle");

    const { canCreateFormsCycles, canEditFormsCycles, canActivateCycles, canManageProviders, isAdmin } = useFeedback360Permissions();

    const { data: cycle, isLoading: cycleLoading, refetch: refetchCycle, error: cycleError } = useGetFeedback360CycleByIdQuery(cycleId);
    const { data: submissionStatus, refetch: refetchStatus } = useGetSubmissionStatusQuery(cycleId);
    const { data: providers, isLoading: providersLoading, refetch: refetchProviders } = useGetProvidersQuery(cycleId);
    
    const [checkActiveCycle] = useLazyCheckActiveCycleQuery();

    const [activateCycle] = useActivateFeedback360CycleMutation();
    const [completeCycle] = useCompleteCycleMutation();
    const [archiveCycle] = useArchiveCycleMutation();
    const [generateProviders] = useGenerateProvidersMutation();

    const hasProviders = (submissionStatus?.totalProviders || 0) > 0;
    const isProcessing = actionLoading !== null;

    // Date status
    const getDateStatus = () => {
        if (!cycle) return { 
            isEarly: false, isExpired: false, isOnTime: false, 
            daysUntilStart: 0, daysUntilEnd: 0,
            startDate: null, endDate: null 
        };
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startDate = new Date(cycle.startDate);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(cycle.endDate);
        endDate.setHours(0, 0, 0, 0);
        
        return {
            isEarly: startDate > today,
            isExpired: endDate < today,
            isOnTime: startDate <= today && endDate >= today,
            daysUntilStart: Math.ceil((startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
            daysUntilEnd: Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
            startDate,
            endDate,
        };
    };

    const dateStatus = getDateStatus();

    const closeModal = () => setModal({ isOpen: false, type: null });

    // GENERATE PROVIDERS
    const handleGenerateProviders = async () => {
        setActionLoading("generate");
        setProcessingStage("generating");
        closeModal();
        try {
            await generateProviders(cycleId).unwrap();
            setProcessingStage("done");
            setToast({ message: "✓ Providers generated successfully", type: "success" });
            await refetchStatus();
            await refetchCycle();
        } catch (err: any) {
            setProcessingStage("error");
            setToast({ message: err.data?.message || "Failed to generate providers", type: "error" });
        } finally {
            setActionLoading(null);
            setTimeout(() => setProcessingStage("idle"), 3000);
        }
    };

    useEffect(() => {
        if (!id || id === "undefined" || isNaN(cycleId) || cycleId <= 0) {
            console.error("❌ Invalid cycle ID, redirecting...");
            navigate("/360-feedback-cycles");
        }
    }, [id, cycleId, navigate]);

    // ACTIVATE CYCLE
    const handleActivate = async () => {
        if (!id || id === "undefined" || !cycleId || isNaN(cycleId) || cycleId <= 0) {
            setToast({ message: "Invalid cycle ID. Please navigate back and try again.", type: "error" });
            closeModal();
            return;
        }

        try {
            const activeCheck = await checkActiveCycle().unwrap();
            if (activeCheck.hasActiveCycle) {
                setToast({ 
                    message: `Cannot activate. Cycle "${activeCheck.activeCycleName}" is already active. Complete it first.`, 
                    type: "error" 
                });
                closeModal();
                return;
            }
        } catch (err: any) {
            console.log("Active cycle check failed:", err?.status);
        }
        
        setActionLoading("activate");
        setProcessingStage("activating");
        closeModal();
        
        try {
            await activateCycle({ 
                id: Number(cycleId),
                forceEarlyStart: dateStatus.isEarly 
            }).unwrap();
            
            setProcessingStage("done");
            setToast({ 
                message: dateStatus.isEarly 
                    ? "✓ Cycle activated early! Start date updated to today." 
                    : "✓ Cycle activated successfully! Invitations sent.", 
                type: "success" 
            });
            await refetchCycle();
            await refetchStatus();
        } catch (err: any) {
            setProcessingStage("error");
            const errorMsg = err?.data?.message || "Failed to activate cycle";
            
            if (errorMsg.includes("CYCLE_ACTIVATED_BUT_INVITATIONS_FAILED")) {
                setToast({ 
                    message: "⚠️ Cycle activated but invitations failed. Go to Providers page to send manually.", 
                    type: "info" 
                });
                await refetchCycle();
                await refetchStatus();
            } else {
                setToast({ message: errorMsg, type: "error" });
            }
        } finally {
            setActionLoading(null);
            setTimeout(() => setProcessingStage("idle"), 5000);
        }
    };
    
    // COMPLETE CYCLE
    const handleComplete = async () => {
        setActionLoading("complete");
        closeModal();
        try {
            await completeCycle(cycleId).unwrap();
            setToast({ message: "✓ Cycle completed successfully", type: "success" });
            await refetchCycle();
            await refetchStatus();
        } catch (err: any) {
            setToast({ message: err.data?.message || "Failed to complete cycle", type: "error" });
        } finally {
            setActionLoading(null);
        }
    };

    // ARCHIVE CYCLE
    const handleArchive = async () => {
        setActionLoading("archive");
        closeModal();
        try {
            await archiveCycle(cycleId).unwrap();
            setToast({ message: "✓ Cycle archived successfully", type: "success" });
            await refetchCycle();
        } catch (err: any) {
            setToast({ message: err.data?.message || "Failed to archive cycle", type: "error" });
        } finally {
            setActionLoading(null);
        }
    };

    const showConfirmModal = (type: ModalState["type"]) => setModal({ isOpen: true, type });

    const getModalContent = () => {
        switch (modal.type) {
            case "activate": {
                const startDateStr = dateStatus.startDate 
                    ? format(dateStatus.startDate, "dd MMM yyyy") 
                    : "N/A";
                
                return {
                    title: dateStatus.isEarly ? "⚠️ Early Activation" : "Activate Cycle",
                    message: dateStatus.isEarly 
                        ? `This cycle starts in ${dateStatus.daysUntilStart} days (${startDateStr}). Activate now?`
                        : `Activate "${cycle?.name}"?`,
                    details: dateStatus.isEarly 
                        ? [
                            `Start date will be updated from ${startDateStr} to today`,
                            "Invitations will be sent to all providers",
                            "The feedback period begins immediately",
                            ...(hasProviders ? [] : ["Providers will be auto-generated first"]),
                            "⚠️ Once activated, the cycle cannot be returned to draft"
                          ]
                        : [
                            ...(hasProviders ? [] : ["Generate feedback providers"]),
                            "Send invitation emails to all providers",
                            "Start the feedback collection period",
                            "⚠️ Once activated, the cycle cannot be returned to draft"
                          ],
                    confirmText: dateStatus.isEarly ? "Activate Early" : "Activate Cycle",
                    confirmVariant: dateStatus.isEarly ? "warning" as const : "success" as const,
                };
            }
            case "complete":
                return {
                    title: "Complete Cycle",
                    message: `Complete "${cycle?.name}"?`,
                    details: ["No more feedback can be submitted", "Results will be available for viewing"],
                    confirmText: "Complete Cycle",
                    confirmVariant: "info" as const,
                };
            case "archive":
                return {
                    title: "Archive Cycle",
                    message: `Archive "${cycle?.name}"?`,
                    details: ["Move to history", "Can be viewed but not modified", "Results remain accessible"],
                    confirmText: "Archive Cycle",
                    confirmVariant: "warning" as const,
                };
            case "generate":
                return {
                    title: hasProviders ? "Regenerate Providers" : "Generate Providers",
                    message: hasProviders 
                        ? `Regenerate all providers for "${cycle?.name}"?`
                        : `Generate providers for "${cycle?.name}"?`,
                    details: hasProviders 
                        ? [
                            "Existing provider assignments will be deleted and recreated",
                            "New providers will be selected based on current configuration",
                            "You can regenerate as many times as needed while in DRAFT"
                          ]
                        : [
                            "Create feedback assignments based on configuration",
                            "Each reviewee gets 3-5 providers (Self, Manager, Peers, Subordinates)",
                            "You can regenerate anytime while the cycle is in DRAFT status"
                          ],
                    confirmText: hasProviders ? "Regenerate Providers" : "Generate Providers",
                    confirmVariant: hasProviders ? "warning" as const : "info" as const,
                };
            default:
                return null;
        }
    };

    useEffect(() => {
    if (cycle) {
        console.log("🔍 Cycle data:", {
            reminderDaysBefore: cycle.reminderDaysBefore,
            reminderSent: cycle.reminderSent,
            reminderEnabled: cycle.reminderEnabled,
            status: cycle.status
        });
    }
}, [cycle]);

    const { data: defaultReminderSettings } = useGetDefaultReminderSettingsQuery();
    const modalContent = getModalContent();

    if (cycleLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-80">
                <Loader2 className="animate-spin h-12 w-12 text-[#044f76]" />
                <p className="mt-4 text-gray-500 font-medium">Loading cycle details...</p>
            </div>
        );
    }

    if (cycleError || !cycle) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-red-700 mb-2">Cycle Not Found</h2>
                    <p className="text-gray-600 mb-6">The requested cycle does not exist or you don't have access.</p>
                    <button onClick={() => navigate("/360-feedback-cycles")}
                        className="px-5 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-all font-medium">
                        Back to Cycles
                    </button>
                </div>
            </div>
        );
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "DRAFT": return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">📝 Draft</span>;
            case "ACTIVE": return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">🟢 Active</span>;
            case "COMPLETED": return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">✅ Completed</span>;
            case "ARCHIVED": return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200">📦 Archived</span>;
            default: return <span className="text-xs">{status}</span>;
        }
    };

    const getAvailableActions = () => {
        const isDraft = cycle.status === "DRAFT";
        const isActive = cycle.status === "ACTIVE";
        const isCompleted = cycle.status === "COMPLETED";
        const isArchived = cycle.status === "ARCHIVED";
        
        return {
            canGenerateProviders: isDraft && canCreateFormsCycles,
            canActivate: isDraft && canActivateCycles && !dateStatus.isExpired,
            canComplete: isActive,
            canArchive: (isCompleted || isDraft) && canActivateCycles,
            canEdit: isDraft && canEditFormsCycles,
            canViewProviders: true,
            canViewResults: isCompleted || isArchived,
            isArchived: isArchived,
        };
    };

    const actions = getAvailableActions();
    const isDraft = cycle.status === "DRAFT";
    const isActive = cycle.status === "ACTIVE";
    const isCompleted = cycle.status === "COMPLETED";
    const isArchived = cycle.status === "ARCHIVED";

    // Calculate progress percentage
    const progressPercentage = submissionStatus?.completionPercentage || 0;
    const submittedCount = submissionStatus?.submittedCount || 0;
    const totalProviders = submissionStatus?.totalProviders || 0;

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => navigate("/360-feedback-cycles")} 
                        className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-200"
                    >
                        <ChevronLeft className="w-5 h-5 text-gray-500" />
                    </button>
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-md">
                        <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-800">{cycle.name}</h1>
                        {cycle.description && <p className="text-gray-500 text-sm mt-0.5">{cycle.description}</p>}
                    </div>
                    <div className="ml-auto">{getStatusBadge(cycle.status)}</div>
                </div>
            </div>

            {/* Processing Progress Bar */}
            {processingStage !== "idle" && (
                <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-5 animate-in fade-in">
                    <div className="flex items-center gap-3 mb-3">
                        {processingStage !== "done" && processingStage !== "error" && (
                            <Loader2 className="animate-spin h-5 w-5 text-[#044f76]" />
                        )}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-800">
                                {processingStage === "generating" && "⚙️ Generating Providers..."}
                                {processingStage === "activating" && "🚀 Activating Cycle..."}
                                {processingStage === "done" && "✅ Process Complete!"}
                                {processingStage === "error" && "❌ Process Failed"}
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {processingStage === "generating" && "Creating provider assignments for all participants..."}
                                {processingStage === "activating" && "Updating cycle status and sending notifications..."}
                                {processingStage === "done" && "The operation completed successfully."}
                                {processingStage === "error" && "Something went wrong. Please try again."}
                            </p>
                        </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full transition-all duration-700 ease-in-out ${
                            processingStage === "generating" ? "bg-yellow-500 w-1/3" :
                            processingStage === "activating" ? "bg-indigo-500 w-2/3" :
                            processingStage === "done" ? "bg-green-500 w-full" : "bg-red-500 w-full"
                        }`} />
                    </div>
                </div>
            )}

            {/* Info Alerts */}
            {isDraft && dateStatus.isEarly && dateStatus.startDate && (
                <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-amber-800">Scheduled Start</p>
                            <p className="text-sm text-amber-700">
                                Starts on {format(dateStatus.startDate, "dd MMM yyyy")} 
                                ({dateStatus.daysUntilStart} days from now). 
                                The cycle will auto-activate on its start date, or you can activate it early.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {isActive && dateStatus.endDate && (
                <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <Clock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-blue-800">Active Cycle</p>
                            <p className="text-sm text-blue-700">
                                Ends on {format(dateStatus.endDate, "dd MMM yyyy")} 
                                ({dateStatus.daysUntilEnd} days remaining). 
                                The cycle will auto-complete after the end date.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Panel - Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Cycle Information Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="border-b border-gray-100 px-5 py-3 bg-gradient-to-r from-gray-50 to-white">
                            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                <Settings className="w-4 h-4 text-[#044f76]" />
                                Cycle Information
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Period</p>
                                    <p className="text-sm font-medium text-gray-800 mt-1">
                                        {format(new Date(cycle.startDate), "dd MMM yyyy")} — {format(new Date(cycle.endDate), "dd MMM yyyy")}
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Form Template</p>
                                    <p className="text-sm font-medium text-gray-800 mt-1">{cycle.formTemplateName}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Created By</p>
                                    <p className="text-sm font-medium text-gray-800 mt-1">{cycle.createdByAdminName}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Last Updated</p>
                                    <p className="text-sm font-medium text-gray-800 mt-1">
                                        {cycle.updatedAt ? format(new Date(cycle.updatedAt), "dd MMM yyyy") : "—"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

 {/* Reminder Settings */}
{cycle.reminderEnabled && (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-3 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#044f76]" />
                Reminder Settings
            </h2>
        </div>
        <div className="p-5">
            <div className="grid grid-cols-2 gap-4">
                {/* Status */}
                <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Status</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                        {cycle.status === "ACTIVE" ? (
                            cycle.reminderSent ? "✅ Sent" : "⏳ Scheduled"
                        ) : cycle.status === "DRAFT" ? (
                            "⏳ Will activate on start date"
                        ) : (
                            "📦 Completed"
                        )}
                    </p>
                </div>
                
                {/* Delivery Method */}
                <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Delivery Method</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                        {cycle.reminderDeliveryMethod === "BOTH" ? "System + Email" :
                         cycle.reminderDeliveryMethod === "SYSTEM" ? "In-App Only" :
                         cycle.reminderDeliveryMethod === "EMAIL" ? "Email Only" : "N/A"}
                    </p>
                </div>
                
                {/* Reminder Timing - FIXED */}
                <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Reminder Timing</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                        {cycle.reminderDaysBefore !== null && cycle.reminderDaysBefore !== undefined ? (
                            cycle.reminderDaysBefore === 0 
                                ? "Same day (on end date)"
                                : `${cycle.reminderDaysBefore} day(s) before end date`
                        ) : cycle.reminderDate ? (
                            `Specific date: ${format(new Date(cycle.reminderDate), "dd MMM yyyy")}`
                        ) : (
                            `Using global default (${defaultReminderSettings?.daysBefore || 1} day(s) before end date)`
                        )}
                    </p>
                </div>
                
                {/* End Date */}
                <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">End Date</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                        {format(new Date(cycle.endDate), "dd MMM yyyy")}
                    </p>
                </div>
            </div>
            
            {/* Show info when using global default */}
            {cycle.reminderDaysBefore === null && defaultReminderSettings && (
                <div className="mt-4 bg-blue-50 rounded-lg p-3 border border-blue-100">
                    <p className="text-xs text-blue-700">
                        ℹ️ Using global default settings: 
                        <strong> {defaultReminderSettings.daysBefore} day(s)</strong> before end date, 
                        delivered at <strong>{defaultReminderSettings.triggerTime}</strong> via <strong>{defaultReminderSettings.reminderDeliveryMethod}</strong>
                    </p>
                </div>
            )}
        </div>
    </div>
)}

                    {/* Provider Configuration */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="border-b border-gray-100 px-5 py-3 bg-gradient-to-r from-gray-50 to-white">
                            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                <Users className="w-4 h-4 text-[#044f76]" />
                                Provider Configuration
                            </h2>
                        </div>
                        <div className="p-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Participant Levels</p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">L{cycle.participantLevelFrom} — L{cycle.participantLevelTo}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Number of Peers</p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{cycle.numberOfPeers}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Subordinates per Reviewee</p>
                                    <p className="text-lg font-semibold text-gray-800 mt-1">{cycle.numberOfSubordinates}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Peer Selection</p>
                                    <p className="text-sm font-medium text-gray-700 mt-1">{cycle.peerSameDepartmentOnly ? "Same Department Only" : "Any Department"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submission Status */}
                    {totalProviders > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="border-b border-gray-100 px-5 py-3 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
                                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                                    <BarChart3 className="w-4 h-4 text-[#044f76]" />
                                    Submission Status
                                </h2>
                                <button 
                                    onClick={() => navigate(`/360-feedback-cycles/${cycle.id}/providers`)}
                                    className="text-xs text-[#044f76] hover:text-[#033d5a] font-medium flex items-center gap-1 transition-colors"
                                >
                                    Manage Providers
                                    <ExternalLink className="w-3 h-3" />
                                </button>
                            </div>
                            <div className="p-5">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-sm text-gray-500">Completion Progress</span>
                                    <span className="text-lg font-bold text-[#044f76]">{progressPercentage}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                                    <div 
                                        className="bg-[#044f76] rounded-full h-3 transition-all duration-500" 
                                        style={{ width: `${progressPercentage}%` }} 
                                    />
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-3 bg-gray-50 rounded-lg hover:shadow-sm transition-all">
                                        <p className="text-2xl font-bold text-gray-800">{totalProviders}</p>
                                        <p className="text-xs text-gray-500">Total</p>
                                    </div>
                                    <div className="text-center p-3 bg-green-50 rounded-lg hover:shadow-sm transition-all">
                                        <p className="text-2xl font-bold text-green-600">{submittedCount}</p>
                                        <p className="text-xs text-gray-500">Submitted</p>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-lg hover:shadow-sm transition-all">
                                        <p className="text-2xl font-bold text-blue-600">{submissionStatus?.invitedCount || 0}</p>
                                        <p className="text-xs text-gray-500">Invited</p>
                                    </div>
                                    <div className="text-center p-3 bg-yellow-50 rounded-lg hover:shadow-sm transition-all">
                                        <p className="text-2xl font-bold text-yellow-600">{submissionStatus?.generatedCount || 0}</p>
                                        <p className="text-xs text-gray-500">Generated</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Panel - Actions */}
                <div className="space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-6">
                        <div className="border-b border-gray-100 px-5 py-3 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                                <Play className="w-4 h-4 text-[#044f76]" />
                                Cycle Actions
                            </h3>
                        </div>
                        <div className="p-4 space-y-3">
                            {actions.canGenerateProviders && (
                                <button 
                                    onClick={() => showConfirmModal("generate")} 
                                    disabled={isProcessing}
                                    className="w-full px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    {hasProviders ? "Regenerate Providers" : "Generate Providers"}
                                </button>
                            )}

                            {actions.canActivate && (
                                <button 
                                    onClick={() => showConfirmModal("activate")} 
                                    disabled={isProcessing}
                                    className="w-full px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                                >
                                    <Play className="w-4 h-4" />
                                    {dateStatus.isEarly ? "Activate Early" : "Activate Cycle"}
                                </button>
                            )}

                            {actions.canComplete && (
                                <button 
                                    onClick={() => showConfirmModal("complete")} 
                                    disabled={isProcessing}
                                    className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                                >
                                    <CheckCircle className="w-4 h-4" /> 
                                    Complete Cycle
                                </button>
                            )}

                            {actions.canArchive && (
                                <button 
                                    onClick={() => showConfirmModal("archive")} 
                                    disabled={isProcessing}
                                    className="w-full px-4 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
                                >
                                    <Archive className="w-4 h-4" /> 
                                    Archive Cycle
                                </button>
                            )}

                            {actions.canEdit && (
                                <button 
                                    onClick={() => navigate(`/360-feedback-cycles/edit/${cycle.id}`)}
                                    className="w-full px-4 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center justify-center gap-2 shadow-sm"
                                >
                                    <Edit className="w-4 h-4" /> 
                                    Edit Cycle
                                </button>
                            )}

                            {actions.canViewProviders && totalProviders > 0 && (
                                <button 
                                    onClick={() => navigate(`/360-feedback-cycles/${cycle.id}/providers`)}
                                    className="w-full px-4 py-2.5 border border-purple-200 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-all flex items-center justify-center gap-2"
                                >
                                    <Users className="w-4 h-4" /> 
                                    {isCompleted || isArchived ? "View Providers" : "Manage Providers"}
                                </button>
                            )}

                            {actions.canViewResults && (
                                <button 
                                    onClick={() => navigate(`/360-feedback-results?cycleId=${cycle.id}`)}
                                    className="w-full px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                                >
                                    <Eye className="w-4 h-4" /> 
                                    View Results
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Quick Stats Card */}
                    {/* Quick Stats Card */}

                </div>
            </div>
                            {/* Quick Stats Card */}
{totalProviders > 0 && (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-5 py-3 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#044f76]" />
                Quick Stats
            </h3>
        </div>
        <div className="p-4 space-y-3">
            <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Response Rate</span>
                <span className="text-sm font-bold text-[#044f76]">{progressPercentage}%</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pending Responses</span>
                <span className="text-sm font-medium text-amber-600">{totalProviders - submittedCount}</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Submitted</span>
                <span className="text-sm font-medium text-green-600">{submittedCount}</span>
            </div>
            <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Providers</span>
                <span className="text-sm font-medium text-gray-800">{totalProviders}</span>
            </div>
            {/* Calculate unique reviewees from providers data - with safety check */}
            {providers && providers.length > 0 && (
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                    <span className="text-sm text-gray-600">Participants (Reviewees)</span>
                    <span className="text-sm font-medium text-gray-800">
                        {new Set(providers?.map(p => p.revieweeId) || []).size}
                    </span>
                </div>
            )}
        </div>
    </div>
)}
            {/* Confirmation Modal */}
            {modal.isOpen && modalContent && (
                <ConfirmationModal
                    isOpen={modal.isOpen}
                    title={modalContent.title}
                    message={modalContent.message}
                    details={modalContent.details}
                    confirmText={modalContent.confirmText}
                    confirmVariant={modalContent.confirmVariant}
                    onConfirm={() => {
                        switch (modal.type) {
                            case "activate": handleActivate(); break;
                            case "complete": handleComplete(); break;
                            case "archive": handleArchive(); break;
                            case "generate": handleGenerateProviders(); break;
                        }
                    }}
                    onCancel={closeModal}
                    isLoading={isProcessing}
                />
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360CycleDetail;