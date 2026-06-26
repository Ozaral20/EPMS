import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus, Search, Edit, Trash2, Eye,
    ChevronLeft, ChevronRight, Calendar, Users,
    Play, CheckCircle, Archive, X, Loader2, ListFilter,
    RefreshCw,
} from "lucide-react";
import { 
    useGetCyclesQuery, 
    useDeleteCycleMutation, 
    useActivateFeedback360CycleMutation, 
    useCompleteCycleMutation, 
    useArchiveCycleMutation,
    useCancelActivationMutation 
} from "../../services/feedback360CycleService";
import { useFeedback360Permissions } from "../../hooks/useFeedback360Permissions";
import ConfirmationModal from "../../components/ConfirmationModal";
import Toast from "../../components/Toast";
import { format } from "date-fns";
import {formatDate} from "../../utils/dateUtils";
interface ModalState {
    isOpen: boolean;
    type: "delete" | "activate" | "complete" | "archive" | null;
    cycleId: number | null;
    cycleName: string;
    forceEarly?: boolean;
    startDate?: string;
}

type ProcessingStage = "idle" | "generating" | "sending" | "activating" | "done" | "error";

const generatePageNumbers = (current: number, total: number): (number | string)[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);
    const pages: (number | string)[] = [0];
    if (current > 3) pages.push("...");
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) pages.push(i);
    if (current < total - 4) pages.push("...");
    if (total > 1) pages.push(total - 1);
    return pages;
};

const Feedback360CycleList: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [statusFilter, setStatusFilter] = useState<string>("");
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null, cycleId: null, cycleName: "" });
    const [processingStage, setProcessingStage] = useState<ProcessingStage>("idle");
    const [processingCycleName, setProcessingCycleName] = useState("");
    const [activeProcessingId, setActiveProcessingId] = useState<number | null>(null);

    const { canCreateFormsCycles, canEditFormsCycles, canDeleteFormsCycles, canActivateCycles, canManageProviders } = useFeedback360Permissions();

    const { data: response, isLoading, refetch } = useGetCyclesQuery({
        page: currentPage, size: itemsPerPage,
        search: searchTerm || undefined, status: statusFilter || undefined,
    });

    const [deleteCycle, { isLoading: isDeleting }] = useDeleteCycleMutation();
    const [activateCycle] = useActivateFeedback360CycleMutation();
    const [completeCycle] = useCompleteCycleMutation();
    const [archiveCycle] = useArchiveCycleMutation();
    const [cancelActivation] = useCancelActivationMutation();

    const cycles = response?.content || [];
    const totalPages = response?.totalPages || 1;
    const totalElements = response?.totalElements || 0;

    React.useEffect(() => { setCurrentPage(0); }, [searchTerm, statusFilter, itemsPerPage]);

    const showToast = (message: string, type: "success" | "error" | "info") => {
        setToast({ message, type });
    };

    const closeModal = () => setModal({ isOpen: false, type: null, cycleId: null, cycleName: "" });

    const handleCancelProcessing = async () => {
        if (activeProcessingId) {
            try { await cancelActivation(activeProcessingId).unwrap(); } catch {}
            showToast("🛑 Processing cancelled. No changes were saved.", "info");
        }
        setProcessingStage("idle");
        setProcessingCycleName("");
        setActiveProcessingId(null);
        refetch();
    };

    const handleCreate = () => navigate("/360-feedback-cycles/create");
    const handleEdit = (id: number) => navigate(`/360-feedback-cycles/edit/${id}`);
    const handleViewDetails = (id: number) => navigate(`/360-feedback-cycles/${id}`);
    const handleManageProviders = (id: number) => navigate(`/360-feedback-cycles/${id}/providers`);

    const showDeleteModal = (id: number, name: string) => setModal({ isOpen: true, type: "delete", cycleId: id, cycleName: name });
    const showCompleteModal = (id: number, name: string) => setModal({ isOpen: true, type: "complete", cycleId: id, cycleName: name });
    const showArchiveModal = (id: number, name: string) => setModal({ isOpen: true, type: "archive", cycleId: id, cycleName: name });

    const showActivateModal = (id: number, name: string, startDate?: string) => {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const start = startDate ? new Date(startDate) : new Date(); start.setHours(0, 0, 0, 0);
        setModal({ isOpen: true, type: "activate", cycleId: id, cycleName: name, forceEarly: start > today, startDate });
    };

    const handleConfirmAction = async () => {
        if (!modal.cycleId) return;
        const cycleId = modal.cycleId;
        const cycleName = modal.cycleName;
        const forceEarly = modal.forceEarly || false;

        if (modal.type === "activate") {
            closeModal();
            setActiveProcessingId(cycleId);
            setProcessingCycleName(cycleName);
            setProcessingStage("generating");
            try {
                const timer1 = setTimeout(() => setProcessingStage("sending"), 1500);
                await activateCycle({ id: cycleId, forceEarlyStart: forceEarly }).unwrap();
                clearTimeout(timer1);
                setProcessingStage("done");
                showToast(`✅ "${cycleName}" activated successfully!${forceEarly ? " (Early activation)" : ""}`, "success");
                refetch();
            } catch (err: any) {
                setProcessingStage("error");
                const errorMsg = err?.data?.message || "Activation failed";
                if (errorMsg.includes("INVITATIONS_FAILED")) showToast("⚠️ Providers saved but invitations failed. You can send them manually.", "info");
                else if (errorMsg.includes("CANCELLED")) showToast("Activation cancelled. No changes saved.", "info");
                else showToast(errorMsg, "error");
                refetch();
            } finally {
                setTimeout(() => { setProcessingStage("idle"); setProcessingCycleName(""); setActiveProcessingId(null); }, 4000);
            }
            return;
        }

        try {
            switch (modal.type) {
                case "delete": await deleteCycle({ id: cycleId, reason: "Deleted by admin" }).unwrap(); showToast(`🗑️ "${cycleName}" deleted successfully`, "success"); break;
                case "complete": await completeCycle(cycleId).unwrap(); showToast(`✅ "${cycleName}" completed successfully`, "success"); break;
                case "archive": await archiveCycle(cycleId).unwrap(); showToast(`📦 "${cycleName}" archived successfully`, "success"); break;
            }
            refetch();
            closeModal();
        } catch (err: any) {
            showToast(err?.data?.message || `Failed to ${modal.type} cycle`, "error");
        }
    };

    const getModalContent = () => {
        switch (modal.type) {
            case "delete": return { title: "🗑️ Delete Cycle", message: `Are you sure you want to delete "${modal.cycleName}"?`, details: ["⚠️ This action cannot be undone", "All providers and responses will be permanently removed"], confirmText: "Delete Cycle", confirmVariant: "danger" as const };
            case "activate": {
                const isEarly = modal.forceEarly && modal.startDate;
                const startDateStr = modal.startDate ? format(new Date(modal.startDate), "dd MMM yyyy") : "";
                const daysUntil = modal.startDate ? Math.ceil((new Date(modal.startDate).getTime() - new Date().setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24)) : 0;
                return { title: isEarly ? "⚠️ Early Activation" : "🚀 Activate Cycle", message: isEarly ? `Start date is ${startDateStr} (${daysUntil} days from now). Activate now?` : `Ready to activate "${modal.cycleName}"?`, details: isEarly ? [`📅 Original start: ${startDateStr} → Today`, "📧 Providers generated & invitations sent", "⚠️ Cannot be undone"] : ["👥 Generate providers automatically", "📧 Send invitations to all participants", "⚠️ Cannot be undone"], confirmText: isEarly ? "Activate Early" : "Activate Now", confirmVariant: isEarly ? "warning" as const : "success" as const };
            }
            case "complete": return { title: "✅ Complete Cycle", message: `Complete "${modal.cycleName}"?`, details: ["🚫 No more feedback will be accepted", "📊 Results will become available for viewing"], confirmText: "Complete Cycle", confirmVariant: "info" as const };
            case "archive": return { title: "📦 Archive Cycle", message: `Archive "${modal.cycleName}"?`, details: ["📁 Moved to archive history", "👁️ Viewable but no longer modifiable"], confirmText: "Archive", confirmVariant: "warning" as const };
            default: return null;
        }
    };

    const getStatusBadge = (status: string) => {
    switch (status) {
        case "DRAFT":
            return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200"> Draft</span>;
        case "ACTIVE":
            return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200"> Active</span>;
        case "COMPLETED":
            return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200"> Completed</span>;
        case "ARCHIVED":
            return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200"> Archived</span>;
        default:
            return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{status}</span>;
    }
};

    const clearFilters = () => { setSearchTerm(""); setStatusFilter(""); };
    const modalContent = getModalContent();
    const isActionLoading = isDeleting;

    const startItem = totalElements === 0 ? 0 : currentPage * itemsPerPage + 1;
    const endItem = Math.min((currentPage + 1) * itemsPerPage, totalElements);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-80">
                <Loader2 className="animate-spin h-12 w-12 text-[#044f76]" />
                <p className="mt-4 text-gray-500 font-medium">Loading cycles...</p>
                <p className="text-xs text-gray-400 mt-1">Please wait a moment</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-md">
                        <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">360 Feedback Cycles</h1>
                        <p className="text-gray-500 text-sm mt-0.5">Create and manage 360-degree feedback cycles</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => refetch()} className="p-2.5 hover:bg-gray-100 rounded-lg transition-all" title="Refresh">
                        <RefreshCw className="w-5 h-5 text-gray-500" />
                    </button>
                    {canCreateFormsCycles && (
                        <button onClick={handleCreate} className="px-5 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all flex items-center gap-2 shadow-md">
                            <Plus className="w-4 h-4" /> Create Cycle
                        </button>
                    )}
                </div>
            </div>

            {/* Processing Progress */}
            {processingStage !== "idle" && (
                <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-5 animate-in fade-in">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            {processingStage !== "done" && processingStage !== "error" && (
                                <Loader2 className="animate-spin h-5 w-5 text-[#044f76]" />
                            )}
                            <div>
                                <h3 className="text-sm font-semibold text-gray-800">
                                    {processingCycleName && <span>"{processingCycleName}" — </span>}
                                    {processingStage === "generating" && "Generating Providers"}
                                    {processingStage === "sending" && "Sending Invitations"}
                                    {processingStage === "done" && "✅ Activation Complete!"}
                                    {processingStage === "error" && "❌ Activation Failed"}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {processingStage === "generating" && "Creating provider assignments for all participants..."}
                                    {processingStage === "sending" && "Sending email and system notifications..."}
                                    {processingStage === "done" && "The cycle is now active and accepting feedback."}
                                    {processingStage === "error" && "Something went wrong. Please try again."}
                                </p>
                            </div>
                        </div>
                        {(processingStage === "generating" || processingStage === "sending") && (
                            <button onClick={handleCancelProcessing} className="px-4 py-1.5 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all border border-red-200">
                                Cancel
                            </button>
                        )}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full transition-all duration-700 ease-in-out ${
                            processingStage === "generating" ? "bg-yellow-500 w-1/3" :
                            processingStage === "sending" ? "bg-blue-500 w-2/3" :
                            processingStage === "done" ? "bg-green-500 w-full" : "bg-red-500 w-full"
                        }`} />
                    </div>
                </div>
            )}

            {/* Search, Filter & Page Size */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
                <div className="p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="flex-1 relative w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search cycles by name..." value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all text-sm" />
                    </div>
                    <div className="flex gap-2 items-center flex-wrap">
                        <div className="flex items-center gap-2">
                            <ListFilter className="w-4 h-4 text-gray-400" />
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] text-sm">
                                <option value="">All Status</option>
                                <option value="DRAFT">📝 Draft</option>
                                <option value="ACTIVE">🟢 Active</option>
                                <option value="COMPLETED">✅ Completed</option>
                                <option value="ARCHIVED">📦 Archived</option>
                            </select>
                        </div>
                        {(searchTerm || statusFilter) && (
                            <button onClick={clearFilters} className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-1.5 text-sm">
                                <X className="w-4 h-4" /> Clear
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Page Size + Info - ABOVE table */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Rows per page:</span>
                    <select value={itemsPerPage}
                        onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(0); }}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] font-medium">
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
                <div className="text-sm text-gray-500">
                    {totalElements > 0 ? (
                        <>Showing <span className="font-semibold text-gray-700">{startItem}-{endItem}</span> of <span className="font-semibold text-gray-700">{totalElements}</span> cycles</>
                    ) : (
                        <span className="text-gray-400">No cycles found</span>
                    )}
                </div>
            </div>

            {/* Cycles Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Name</th>
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Period</th>
                                <th className="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Form Template</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Providers</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-5 py-3.5 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-48">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {cycles.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                                        <p className="text-gray-500 font-medium text-lg">
                                            {searchTerm || statusFilter ? "No cycles match your filters" : "No cycles yet"}
                                        </p>
                                        <p className="text-gray-400 text-sm mt-1">
                                            {searchTerm || statusFilter ? "Try adjusting your search or filter" : "Create your first 360 feedback cycle to get started"}
                                        </p>
                                        {!searchTerm && !statusFilter && canCreateFormsCycles && (
                                            <button onClick={handleCreate} className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-all inline-flex items-center gap-2">
                                                <Plus className="w-4 h-4" /> Create First Cycle
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )}
                            {cycles.map((cycle) => (
                                <tr key={cycle.id} className="hover:bg-blue-50/30 transition-colors duration-150 group">
                                    <td className="px-5 py-4">
                                        <p className="text-sm font-semibold text-gray-900 group-hover:text-[#044f76] transition-colors">{cycle.name}</p>
                                        {cycle.description && <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{cycle.description}</p>}
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-600 whitespace-nowrap">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                            {formatDate(cycle.startDate)} - {formatDate(cycle.endDate)}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-gray-600">{cycle.formTemplateName || "—"}</td>
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                                            <Users className="w-3 h-3" />
                                            {cycle.providerCount || 0}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-center">{getStatusBadge(cycle.status)}</td>
                                    {/* <td className="px-5 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <button onClick={() => handleViewDetails(cycle.id)}
                                                className="p-2 text-gray-500 hover:text-[#044f76] hover:bg-blue-50 rounded-lg transition-all" title="View Details">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            {cycle.status === "DRAFT" && canEditFormsCycles && (
                                                <button onClick={() => handleEdit(cycle.id)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Edit">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                            )}
                                            {cycle.status === "DRAFT" && canManageProviders && (
                                                <button onClick={() => handleManageProviders(cycle.id)}
                                                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-all" title="Manage Providers">
                                                    <Users className="w-4 h-4" />
                                                </button>
                                            )}
                                            {cycle.status === "DRAFT" && canActivateCycles && (
                                                <button onClick={() => showActivateModal(cycle.id, cycle.name, cycle.startDate)}
                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Activate">
                                                    <Play className="w-4 h-4" />
                                                </button>
                                            )}
                                            {cycle.status === "ACTIVE" && (
                                                <button onClick={() => showCompleteModal(cycle.id, cycle.name)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Complete">
                                                    <CheckCircle className="w-4 h-4" />
                                                </button>
                                            )}
                                            {(cycle.status === "COMPLETED" || cycle.status === "DRAFT") && canActivateCycles && (
                                                <button onClick={() => showArchiveModal(cycle.id, cycle.name)}
                                                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-all" title="Archive">
                                                    <Archive className="w-4 h-4" />
                                                </button>
                                            )}
                                            {cycle.status === "DRAFT" && canDeleteFormsCycles && (
                                                <button onClick={() => showDeleteModal(cycle.id, cycle.name)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Delete">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td> */}
                                    <td className="px-5 py-4">
    <div className="flex items-center justify-center gap-1">
        {/* View Details - ALWAYS show for ALL statuses */}
        <button onClick={() => handleViewDetails(cycle.id)}
            className="p-2 text-gray-500 hover:text-[#044f76] hover:bg-blue-50 rounded-lg transition-all" 
            title="View Details">
            <Eye className="w-4 h-4" />
        </button>
        
        {/* EDIT - Only for DRAFT */}
        {cycle.status === "DRAFT" && canEditFormsCycles && (
            <button onClick={() => handleEdit(cycle.id)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                title="Edit">
                <Edit className="w-4 h-4" />
            </button>
        )}
        
        {/* MANAGE PROVIDERS - Only for DRAFT and ACTIVE */}
        {/* Manage Providers - Show for ALL statuses */}
{canManageProviders && (
    <button 
        onClick={() => handleManageProviders(cycle.id)}
        className={`p-2 rounded-lg transition-all ${
            cycle.status === "COMPLETED" || cycle.status === "ARCHIVED"
                ? "text-gray-500 hover:bg-gray-100" 
                : "text-purple-600 hover:bg-purple-50"
        }`} 
        title={cycle.status === "COMPLETED" || cycle.status === "ARCHIVED" 
            ? "View providers (read-only)" 
            : "Manage providers"}
    >
        <Users className="w-4 h-4" />
    </button>
)}
        
        {/* ACTIVATE - Only for DRAFT */}
        {cycle.status === "DRAFT" && canActivateCycles && (
            <button onClick={() => showActivateModal(cycle.id, cycle.name, cycle.startDate)}
                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                title="Activate">
                <Play className="w-4 h-4" />
            </button>
        )}
        
        {/* COMPLETE - Only for ACTIVE */}
        {cycle.status === "ACTIVE" && (
            <button onClick={() => showCompleteModal(cycle.id, cycle.name)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                title="Complete">
                <CheckCircle className="w-4 h-4" />
            </button>
        )}
        
        {/* ARCHIVE - Only for COMPLETED or DRAFT (but not ARCHIVED) */}
        {(cycle.status === "COMPLETED" || cycle.status === "DRAFT") && canActivateCycles && (
            <button onClick={() => showArchiveModal(cycle.id, cycle.name)}
                className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                title="Archive">
                <Archive className="w-4 h-4" />
            </button>
        )}
        
        {/* DELETE - Only for DRAFT */}
        {cycle.status === "DRAFT" && canDeleteFormsCycles && (
            <button onClick={() => showDeleteModal(cycle.id, cycle.name)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all" 
                title="Delete">
                <Trash2 className="w-4 h-4" />
            </button>
        )}
    </div>
</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bottom Pagination */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                    <button onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))} disabled={currentPage === 0}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                    <div className="flex items-center gap-1">
                        {generatePageNumbers(currentPage, totalPages).map((pageNum, idx) =>
                            pageNum === "..." ? (
                                <span key={`dots-${idx}`} className="px-3 py-2 text-gray-400 text-sm">...</span>
                            ) : (
                                <button key={pageNum} onClick={() => setCurrentPage(Number(pageNum))}
                                    className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all ${
                                        currentPage === Number(pageNum)
                                            ? "bg-[#044f76] text-white shadow-md"
                                            : "border border-gray-300 hover:bg-white hover:shadow-sm text-gray-600"
                                    }`}>
                                    {Number(pageNum) + 1}
                                </button>
                            )
                        )}
                    </div>
                    <button onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))} disabled={currentPage >= totalPages - 1}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        Next <ChevronRight className="w-4 h-4" />
                    </button>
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
                    onConfirm={handleConfirmAction}
                    onCancel={closeModal}
                    isLoading={isActionLoading}
                />
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

export default Feedback360CycleList;