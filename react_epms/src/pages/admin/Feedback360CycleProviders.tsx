
import React, { useState,useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
    ChevronLeft, Mail, Trash2, RefreshCw, Users, Filter, 
    X, Send, AlertCircle, Loader2, UserCheck, User,
    Calendar, Clock, CheckCircle, MailCheck, Search, ChevronRight,
    Eye, UserPlus, BarChart3, Building2
} from "lucide-react";
import { useGetFeedback360CycleByIdQuery, useGetProvidersQuery, useSendInvitationsMutation, useResendInvitationMutation, useRemoveProviderMutation, useGenerateProvidersMutation } from "../../services/feedback360CycleService";
import { useFeedback360Permissions } from "../../hooks/useFeedback360Permissions";
import ConfirmationModal from "../../components/ConfirmationModal";
import Toast from "../../components/Toast";
import {formatDate} from "../../utils/dateUtils";
interface ModalState {
    isOpen: boolean;
    type: "regenerate" | "remove" | "resend" | null;
    providerId?: number;
    providerName?: string;
    revieweeName?: string;
}

type ViewMode = "reviewee" | "provider";

const generatePageNumbers = (current: number, total: number): (number | string)[] => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);
    const pages: (number | string)[] = [0];
    if (current > 3) pages.push("...");
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) pages.push(i);
    if (current < total - 4) pages.push("...");
    if (total > 1) pages.push(total - 1);
    return pages;
};

const formatDateDisplay = (dateString: string): string => {
    if (!dateString) return "—";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "Invalid date";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${day}/${month}/${year} ${displayHour}:${minutes} ${ampm}`;
};

const Feedback360CycleProviders: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const cycleId = Number(id);
    
    const [viewMode, setViewMode] = useState<ViewMode>("reviewee");
    const [filterStatus, setFilterStatus] = useState<string>("");
    const [filterDepartment, setFilterDepartment] = useState<string>("");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [expandedReviewee, setExpandedReviewee] = useState<number | null>(null);
    const [expandedProvider, setExpandedProvider] = useState<number | null>(null);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
    const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null });

    const { canManageProviders } = useFeedback360Permissions();

    const { data: cycle, refetch: refetchCycle } = useGetFeedback360CycleByIdQuery(cycleId);
    const { data: providers, isLoading, refetch: refetchProviders, error: providersError } = useGetProvidersQuery(cycleId);
    
    const [sendInvitations, { isLoading: isSendingInvites }] = useSendInvitationsMutation();
    const [resendInvitation, { isLoading: isResending }] = useResendInvitationMutation();
    const [removeProvider, { isLoading: isRemoving }] = useRemoveProviderMutation();
    const [generateProviders, { isLoading: isGenerating }] = useGenerateProvidersMutation();

    const closeModal = () => setModal({ isOpen: false, type: null });
    // Add these after your existing useState declarations
const [isRefreshing, setIsRefreshing] = useState(false);
const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
const [autoRefresh, setAutoRefresh] = useState(true);
    const handleSendInvitations = async () => {
        const pendingCount = providers?.filter(p => p.status === "GENERATED").length || 0;
        if (pendingCount === 0) { setToast({ message: "No pending providers to invite", type: "info" }); return; }
        try {
            await sendInvitations(cycleId).unwrap();
            setToast({ message: `✓ Invitations sent to ${pendingCount} providers`, type: "success" });
            refetchProviders(); refetchCycle();
        } catch (err: any) { setToast({ message: err.data?.message || "Failed to send invitations", type: "error" }); }
    };

    const showResendModal = (providerId: number, providerName: string, revieweeName: string) => {
        setModal({ isOpen: true, type: "resend", providerId, providerName, revieweeName });
    };

    const handleResend = async () => {
        if (!modal.providerId) return;
        try {
            await resendInvitation({ cycleId, providerId: modal.providerId }).unwrap();
            setToast({ message: `✓ Invitation resent to ${modal.providerName}`, type: "success" });
            refetchProviders(); closeModal();
        } catch (err: any) { setToast({ message: err.data?.message || "Failed to resend", type: "error" }); }
    };

    const showRemoveModal = (providerId: number, providerName: string, revieweeName: string) => {
        setModal({ isOpen: true, type: "remove", providerId, providerName, revieweeName });
    };

    const handleRemove = async () => {
        if (!modal.providerId) return;
        try {
            await removeProvider({ providerId: modal.providerId, reason: "Removed by admin" }).unwrap();
            setToast({ message: `✓ Provider "${modal.providerName}" removed`, type: "success" });
            refetchProviders(); refetchCycle(); closeModal();
        } catch (err: any) { setToast({ message: err.data?.message || "Failed to remove", type: "error" }); }
    };

    const showRegenerateModal = () => setModal({ isOpen: true, type: "regenerate" });

    const handleRegenerate = async () => {
        try {
            await generateProviders(cycleId).unwrap();
            setToast({ message: "✓ Providers regenerated successfully", type: "success" });
            refetchProviders(); refetchCycle(); closeModal();
        } catch (err: any) { setToast({ message: err.data?.message || "Failed to regenerate", type: "error" }); }
    };

    const clearFilters = () => { setFilterStatus(""); setFilterDepartment(""); setSearchTerm(""); };

    const uniqueDepartments = useMemo(() => {
        if (!providers) return [];
        const depts = new Set<string>();
        providers.forEach(p => {
            if (p.providerDepartment) depts.add(p.providerDepartment);
            if (p.revieweeDepartment) depts.add(p.revieweeDepartment);
        });
        return [...depts].sort();
    }, [providers]);

    // Manual refresh handler
const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
        await refetchProviders();
        setLastUpdated(new Date());
        setToast({ message: "✓ Provider list refreshed", type: "success" });
    } catch (error) {
        setToast({ message: "Failed to refresh", type: "error" });
    } finally {
        setIsRefreshing(false);
    }
};
    // GROUP BY REVIEVEE
    const revieweeGroups = useMemo(() => {
        if (!providers) return [];
        const grouped: Record<string, any> = {};
        providers.forEach(p => {
            const key = `${p.revieweeId}`;
            if (!grouped[key]) {
                grouped[key] = { 
                    revieweeId: p.revieweeId, revieweeName: p.revieweeName, 
                    revieweeStaffNo: p.revieweeStaffNo || "",
                    revieweeLevel: p.revieweeLevel ?? 0, 
                    revieweeDepartment: p.revieweeDepartment || "",
                    totalProviders: 0, submitted: 0, 
                    generated: 0, invited: 0,
                    providers: [] 
                };
            }
            grouped[key].totalProviders++;
            if (p.status === "SUBMITTED") grouped[key].submitted++;
            if (p.status === "GENERATED") grouped[key].generated++;
            if (p.status === "INVITED") grouped[key].invited++;
            grouped[key].providers.push(p);
        });
        return Object.values(grouped);
    }, [providers]);

    // GROUP BY PROVIDER
    const providerGroups = useMemo(() => {
        if (!providers) return [];
        const grouped: Record<string, any> = {};
        providers.forEach(p => {
            const key = `${p.providerId}`;
            if (!grouped[key]) {
                grouped[key] = { 
                    providerId: p.providerId, providerName: p.providerName, 
                    providerStaffNo: p.providerStaffNo || "",
                    providerLevel: p.providerLevel ?? 0, 
                    providerDepartment: p.providerDepartment || "",
                    totalToGive: 0, submitted: 0, 
                    generated: 0, invited: 0,
                    providers: [] 
                };
            }
            grouped[key].totalToGive++;
            if (p.status === "SUBMITTED") grouped[key].submitted++;
            if (p.status === "GENERATED") grouped[key].generated++;
            if (p.status === "INVITED") grouped[key].invited++;
            grouped[key].providers.push(p);
        });
        return Object.values(grouped);
    }, [providers]);

    // Filter and search
    const filteredData = useMemo(() => {
        const data = viewMode === "reviewee" ? revieweeGroups : providerGroups;
        return data.filter(item => {
            const name = viewMode === "reviewee" ? item.revieweeName : item.providerName;
            const dept = viewMode === "reviewee" ? item.revieweeDepartment : item.providerDepartment;
            const totalCount = viewMode === "reviewee" ? item.totalProviders : item.totalToGive;
            const staffNo = viewMode === "reviewee" ? item.revieweeStaffNo : item.providerStaffNo;
            
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                if (!name?.toLowerCase().includes(term) && !staffNo?.toLowerCase().includes(term)) return false;
            }
            // Filter by individual provider status
            if (filterStatus) {
                const hasStatus = item.providers.some((p: any) => p.status === filterStatus);
                if (!hasStatus) return false;
            }
            if (filterDepartment && dept !== filterDepartment) return false;
            return true;
        });
    }, [viewMode, revieweeGroups, providerGroups, searchTerm, filterStatus, filterDepartment]);

    const totalElements = filteredData.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / itemsPerPage));
    const paginatedData = filteredData.slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage);

    React.useEffect(() => { setCurrentPage(0); }, [viewMode, filterStatus, filterDepartment, searchTerm, itemsPerPage]);

    const stats = {
        total: providers?.length || 0,
        submitted: providers?.filter(p => p.status === "SUBMITTED").length || 0,
        invited: providers?.filter(p => p.status === "INVITED").length || 0,
        generated: providers?.filter(p => p.status === "GENERATED").length || 0,
    };

    const isAnyActionLoading = isGenerating || isSendingInvites || isResending || isRemoving;
    const isDraft = cycle?.status === "DRAFT";
    const isActive = cycle?.status === "ACTIVE";
    const startItem = totalElements === 0 ? 0 : currentPage * itemsPerPage + 1;
    const endItem = Math.min((currentPage + 1) * itemsPerPage, totalElements);

// Auto-refresh every 30 seconds
// Auto-refresh every 30 seconds
useEffect(() => {
    const interval = setInterval(() => {
        if (autoRefresh && !document.hidden && (isActive || isDraft)) {
            console.log("🔄 Auto-refreshing provider data...");
            refetchProviders();
            setLastUpdated(new Date());
        }
    }, 25000);
    
    return () => clearInterval(interval);
}, [refetchProviders, autoRefresh, isActive, isDraft]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-80">
                <Loader2 className="animate-spin h-12 w-12 text-[#044f76]" />
                <p className="mt-4 text-gray-500 font-medium">Loading providers...</p>
            </div>
        );
    }

    if (providersError) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                    <h2 className="text-lg font-semibold text-red-700">Error Loading Providers</h2>
                    <button onClick={() => refetchProviders()} className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a]">Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Header */}
            {/* <div className="mb-6">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Feedback Providers</h1>
                        <p className="text-gray-500 text-sm mt-0.5">{cycle?.name} — Manage feedback assignments</p>
                    </div>
                </div>
            </div> */}
            {/* Header with Refresh Button */}
<div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#044f76] to-[#066a9e] shadow-sm">
            <Users className="w-6 h-6 text-white" />
        </div>
        <div>
            <h1 className="text-2xl font-bold text-gray-800">Feedback Providers</h1>
            <p className="text-gray-500 text-sm mt-0.5">{cycle?.name} — Manage feedback assignments</p>
        </div>
    </div>
    
    <div className="flex items-center gap-3">
        <div className="text-right">
            <p className="text-[10px] text-gray-400">Last updated</p>
            <p className="text-xs font-medium text-gray-600">{lastUpdated.toLocaleTimeString()}</p>
        </div>
        <button 
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50 shadow-sm"
            title="Refresh data"
        >
            <RefreshCw className={`w-5 h-5 text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
    </div>
</div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={<Users className="w-5 h-5 text-gray-600" />} value={stats.total} label="Total Assignments" bg="bg-gray-100" />
                <StatCard icon={<CheckCircle className="w-5 h-5 text-green-600" />} value={stats.submitted} label="Submitted" bg="bg-green-100" textColor="text-green-600" />
                <StatCard icon={<MailCheck className="w-5 h-5 text-blue-600" />} value={stats.invited} label="Invited" bg="bg-blue-100" textColor="text-blue-600" />
                <StatCard icon={<Clock className="w-5 h-5 text-yellow-600" />} value={stats.generated} label="Generated" bg="bg-yellow-100" textColor="text-yellow-600" />
            </div>

            {/* View Mode Tabs */}
            <div className="flex gap-1 mb-4 bg-white rounded-lg p-1 shadow-sm border">
                <button onClick={() => setViewMode("reviewee")}
                    className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${viewMode === "reviewee" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}>
                    <UserPlus className="w-4 h-4" /> By Reviewee
                </button>
                <button onClick={() => setViewMode("provider")}
                    className={`flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${viewMode === "provider" ? "bg-[#044f76] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}>
                    <Users className="w-4 h-4" /> By Provider
                </button>
            </div>

            {/* Actions Bar */}
            {canManageProviders && (isDraft || isActive) && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
                    <div className="flex flex-wrap gap-3">
                        {isActive && stats.generated > 0 && (
                            <button onClick={handleSendInvitations} disabled={isAnyActionLoading}
                                className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm">
                                {isSendingInvites ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                {isSendingInvites ? "Sending..." : `Send Invitations (${stats.generated} pending)`}
                            </button>
                        )}
                        {isDraft && (
                            <button onClick={showRegenerateModal} disabled={isAnyActionLoading}
                                className="px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm">
                                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                {isGenerating ? (stats.total === 0 ? "Generating..." : "Regenerating...") : (stats.total === 0 ? "Generate Providers" : "Regenerate Providers")}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Search & Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
                <div className="p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="flex-1 relative w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or staff no..." value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76] transition-all text-sm" />
                    </div>
                    <div className="flex gap-2 items-center flex-wrap">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-gray-400" />
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]">
                                <option value="">All Status</option>
                                <option value="GENERATED">Generated</option>
                                <option value="INVITED">Invited</option>
                                <option value="SUBMITTED">Submitted</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            <select value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]">
                                <option value="">All Departments</option>
                                {uniqueDepartments.map(dept => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>
                        {(filterStatus || filterDepartment || searchTerm) && (
                            <button onClick={clearFilters}
                                className="px-3 py-2.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-1.5 text-sm">
                                <X className="w-4 h-4" /> Clear
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Page Size + Info */}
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
                        <>Showing <span className="font-semibold text-gray-700">{startItem}-{endItem}</span> of <span className="font-semibold text-gray-700">{totalElements}</span> {viewMode === "reviewee" ? "reviewees" : "providers"}</>
                    ) : (
                        <span className="text-gray-400">No results match filters</span>
                    )}
                </div>
            </div>

            {/* ==================== REVIEVEE VIEW ==================== */}
            {/* ==================== REVIEVEE VIEW ==================== */}
{/* ==================== REVIEVEE VIEW ==================== */}
{viewMode === "reviewee" && (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Reviewee</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">ID</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Dept</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Lvl</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Submitted</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Progress</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Role</th>
                        {isActive && <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-28">Actions</th>}
                        {/* ✅ ADDED - Expand column */}
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-12">View</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {paginatedData.length === 0 && (
                        <tr><td colSpan={isActive ? 9 : 8} className="px-6 py-16 text-center text-gray-400">No reviewees match your filters</td></tr>
                    )}
                    {paginatedData.map((item: any, idx: number) => {
                        const progress = item.totalProviders > 0 ? Math.round((item.submitted / item.totalProviders) * 100) : 0;
                        const isExpanded = expandedReviewee === idx;
                        const progressColor = progress === 100 ? 'bg-green-500' : progress > 0 ? 'bg-blue-500' : 'bg-gray-300';
                        const textColor = progress === 100 ? 'text-green-600' : progress > 0 ? 'text-blue-600' : 'text-gray-500';
                        
                        // Get unique roles for this reviewee
                        const uniqueRoles = Array.from(new Set(item.providers.map((p: any) => p.providerRole)));
                        
                        return (
                            <React.Fragment key={idx}>
                                <tr className={`hover:bg-blue-50/30 transition-colors duration-150 ${isExpanded ? 'bg-blue-50/20' : ''}`}>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>
                                        <p className="text-sm font-semibold text-gray-900">{item.revieweeName}</p>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>
                                        <span className="text-xs text-gray-500 font-mono">{item.revieweeStaffNo || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>
                                        <span className="text-xs text-gray-600 truncate max-w-[100px] block">{item.revieweeDepartment || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 text-center text-xs text-gray-500 cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>L{item.revieweeLevel}</td>
                                    <td className="px-4 py-3 text-center cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                            item.submitted === item.totalProviders 
                                                ? 'bg-green-50 text-green-700 border-green-200' 
                                                : 'bg-blue-50 text-blue-700 border-blue-100'
                                        }`}>
                                            <CheckCircle className="w-3 h-3" /> {item.submitted}/{item.totalProviders}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedReviewee(isExpanded ? null : idx)}>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2.5 max-w-[80px]">
                                                <div className={`h-2.5 rounded-full transition-all ${progressColor}`} style={{ width: `${progress}%` }} />
                                            </div>
                                            <span className={`text-xs font-semibold whitespace-nowrap ${textColor}`}>
                                                {progress}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-center gap-1 flex-wrap">
                                            {uniqueRoles.map((role: any, roleIdx: number) => (
                                                <RoleBadge key={roleIdx} role={role} />
                                            ))}
                                        </div>
                                    </td>
                                    {isActive && (
                                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-1">
                                                {item.submitted < item.totalProviders && canManageProviders && (
                                                    <button onClick={() => {
                                                        const pending = item.providers.find((p: any) => p.status !== "SUBMITTED");
                                                        if (pending) showResendModal(pending.id, pending.providerName, item.revieweeName);
                                                    }}
                                                        disabled={isAnyActionLoading}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50" title="Resend invitation">
                                                        <Mail className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {item.submitted === 0 && canManageProviders && (
                                                    <button onClick={() => {
                                                        const first = item.providers[0];
                                                        if (first) showRemoveModal(first.id, first.providerName, item.revieweeName);
                                                    }}
                                                        disabled={isAnyActionLoading}
                                                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50" title="Remove provider">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                    {/* ✅ ADDED - Expand/Collapse Button */}
                                    <td className="px-4 py-3 text-center">
                                        <button
                                            onClick={() => setExpandedReviewee(isExpanded ? null : idx)}
                                            className={`p-1.5 rounded-lg transition-all duration-200 ${
                                                isExpanded 
                                                    ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                                                    : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'
                                            }`}
                                            title={isExpanded ? "Hide details" : "Show details"}
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                                {/* Expanded row */}
                                {isExpanded && (
                                    <tr>
                                        <td colSpan={isActive ? 9 : 8} className="px-0 py-0 bg-gray-50/50">
                                            <div className="px-6 py-3 border-t border-gray-100">
                                                <div className="flex items-center justify-between mb-3">
                                                    <p className="text-xs font-semibold text-gray-500 uppercase">
                                                        Providers for {item.revieweeName} ({item.providers.length})
                                                    </p>
                                                    <button 
                                                        onClick={() => setExpandedReviewee(null)}
                                                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                                                    >
                                                        <X className="w-3 h-3" /> Close
                                                    </button>
                                                </div>
                                                <div className="space-y-1.5">
                                                    {item.providers.map((p: any) => (
                                                        <div key={p.id} className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-gray-700 font-medium">{p.providerName}</span>
                                                                {p.providerStaffNo && <span className="text-xs text-gray-400 font-mono">{p.providerStaffNo}</span>}
                                                                <span className="text-xs text-gray-400">L{p.providerLevel}</span>
                                                                {p.providerDepartment && <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{p.providerDepartment}</span>}
                                                                <StatusBadge status={p.status} />
                                                                <RoleBadge role={p.providerRole} />
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                                {p.invitationSentAt && <span><Calendar className="w-3 h-3 inline mr-1" />{formatDate(p.invitationSentAt)}</span>}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
)}

{/* ==================== PROVIDER VIEW ==================== */}
{/* ==================== PROVIDER VIEW ==================== */}
{viewMode === "provider" && (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Provider</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">ID</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Dept</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Lvl</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Submitted</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Progress</th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Role</th>
                        {isActive && <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-28">Actions</th>}
                        {/* ✅ ADDED - Expand column */}
                        <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider w-12">View</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {paginatedData.length === 0 && (
                        <tr><td colSpan={isActive ? 9 : 8} className="px-6 py-16 text-center text-gray-400">No providers match your filters</td></tr>
                    )}
                    {paginatedData.map((item: any, idx: number) => {
                        const progress = item.totalToGive > 0 ? Math.round((item.submitted / item.totalToGive) * 100) : 0;
                        const isExpanded = expandedProvider === idx;
                        const progressColor = progress === 100 ? 'bg-green-500' : progress > 0 ? 'bg-purple-500' : 'bg-gray-300';
                        const textColor = progress === 100 ? 'text-green-600' : progress > 0 ? 'text-purple-600' : 'text-gray-500';
                        
                        // Get unique roles for this provider
                        const uniqueRoles = Array.from(new Set(item.providers.map((p: any) => p.providerRole)));
                        
                        return (
                            <React.Fragment key={idx}>
                                <tr className={`hover:bg-blue-50/30 transition-colors duration-150 ${isExpanded ? 'bg-blue-50/20' : ''}`}>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>
                                        <p className="text-sm font-semibold text-gray-900">{item.providerName}</p>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>
                                        <span className="text-xs text-gray-500 font-mono">{item.providerStaffNo || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>
                                        <span className="text-xs text-gray-600 truncate max-w-[100px] block">{item.providerDepartment || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 text-center text-xs text-gray-500 cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>L{item.providerLevel}</td>
                                    <td className="px-4 py-3 text-center cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                            item.submitted === item.totalToGive 
                                                ? 'bg-green-50 text-green-700 border-green-200' 
                                                : 'bg-purple-50 text-purple-700 border-purple-100'
                                        }`}>
                                            <CheckCircle className="w-3 h-3" /> {item.submitted}/{item.totalToGive}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 cursor-pointer" onClick={() => setExpandedProvider(isExpanded ? null : idx)}>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 bg-gray-200 rounded-full h-2.5 max-w-[80px]">
                                                <div className={`h-2.5 rounded-full transition-all ${progressColor}`} style={{ width: `${progress}%` }} />
                                            </div>
                                            <span className={`text-xs font-semibold whitespace-nowrap ${textColor}`}>
                                                {progress}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-center gap-1 flex-wrap">
                                            {uniqueRoles.map((role: any, roleIdx: number) => (
                                                <RoleBadge key={roleIdx} role={role} />
                                            ))}
                                        </div>
                                    </td>
                                    {isActive && (
                                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-center gap-1">
                                                {item.submitted < item.totalToGive && canManageProviders && (
                                                    <button onClick={() => {
                                                        const pending = item.providers.find((p: any) => p.status !== "SUBMITTED");
                                                        if (pending) showResendModal(pending.id, item.providerName, pending.revieweeName);
                                                    }}
                                                        disabled={isAnyActionLoading}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50" title="Resend invitation">
                                                        <Mail className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                    {/* ✅ ADDED - Expand/Collapse Button */}
                                    <td className="px-4 py-3 text-center">
                                        <button
                                            onClick={() => setExpandedProvider(isExpanded ? null : idx)}
                                            className={`p-1.5 rounded-lg transition-all duration-200 ${
                                                isExpanded 
                                                    ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                                                    : 'text-gray-400 hover:text-purple-600 hover:bg-purple-50'
                                            }`}
                                            title={isExpanded ? "Hide details" : "Show details"}
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                                {/* Expanded row */}
                                {isExpanded && (
                                    <tr>
                                        <td colSpan={isActive ? 9 : 8} className="px-0 py-0 bg-gray-50/50">
                                            <div className="px-6 py-3 border-t border-gray-100">
                                                <div className="flex items-center justify-between mb-3">
                                                    <p className="text-xs font-semibold text-gray-500 uppercase">
                                                        Feedback for {item.providerName} to give ({item.providers.length})
                                                    </p>
                                                    <button 
                                                        onClick={() => setExpandedProvider(null)}
                                                        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                                                    >
                                                        <X className="w-3 h-3" /> Close
                                                    </button>
                                                </div>
                                                <div className="space-y-1.5">
                                                    {item.providers.map((p: any) => (
                                                        <div key={p.id} className="flex items-center justify-between text-sm bg-white px-3 py-2 rounded-lg border border-gray-100 hover:border-purple-200 transition-colors">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-gray-700 font-medium">{p.revieweeName}</span>
                                                                {p.revieweeStaffNo && <span className="text-xs text-gray-400 font-mono">{p.revieweeStaffNo}</span>}
                                                                <span className="text-xs text-gray-400">L{p.revieweeLevel}</span>
                                                                {p.revieweeDepartment && <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{p.revieweeDepartment}</span>}
                                                                <StatusBadge status={p.status} />
                                                                <RoleBadge role={p.providerRole} />
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                                                {p.invitationSentAt && <span><Calendar className="w-3 h-3 inline mr-1" />{formatDateDisplay(p.invitationSentAt)}</span>}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </React.Fragment>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
)}

            {/* Bottom Pagination */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2">
                    <button onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))} disabled={currentPage === 0}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        <ChevronLeft className="w-4 h-4" />Previous
                    </button>
                    <div className="flex items-center gap-1">
                        {generatePageNumbers(currentPage, totalPages).map((pageNum, idx) =>
                            pageNum === "..." ? (
                                <span key={`dots-${idx}`} className="px-3 py-2 text-gray-400 text-sm">...</span>
                            ) : (
                                <button key={pageNum} onClick={() => setCurrentPage(Number(pageNum))}
                                    className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all ${currentPage === Number(pageNum) ? "bg-[#044f76] text-white shadow-md" : "border border-gray-300 hover:bg-white hover:shadow-sm text-gray-600"}`}>
                                    {Number(pageNum) + 1}
                                </button>
                            )
                        )}
                    </div>
                    <button onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))} disabled={currentPage >= totalPages - 1}
                        className="px-4 py-2 rounded-lg border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white hover:shadow-sm flex items-center gap-1.5 text-sm font-medium transition-all">
                        Next<ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Confirmation Modals */}
            <ConfirmationModal
                isOpen={modal.isOpen && modal.type === "regenerate"}
                title={stats.total === 0 ? "Generate Providers" : "Regenerate Providers"}
                message={stats.total === 0 ? `Generate providers for "${cycle?.name}"?` : `Regenerate all providers for "${cycle?.name}"?`}
                details={stats.total === 0 
                    ? ["Create feedback assignments based on cycle configuration", "Each reviewee gets 3-5 providers", "You can regenerate anytime while in DRAFT"]
                    : ["Existing provider assignments will be deleted and recreated", "New providers will be selected based on current configuration", "You can regenerate as many times as needed while in DRAFT"]
                }
                confirmText={stats.total === 0 ? "Generate Providers" : "Regenerate Providers"}
                confirmVariant={stats.total === 0 ? "info" : "warning"}
                onConfirm={handleRegenerate}
                onCancel={closeModal}
                isLoading={isGenerating}
            />
            <ConfirmationModal
                isOpen={modal.isOpen && modal.type === "resend"}
                title="Resend Invitation"
                message={`Resend invitation to "${modal.providerName}"?`}
                details={["Provider will receive a new email invitation", "Previous invitation link will be invalidated"]}
                confirmText="Resend Invitation"
                confirmVariant="info"
                onConfirm={handleResend}
                onCancel={closeModal}
                isLoading={isResending}
            />
            <ConfirmationModal
                isOpen={modal.isOpen && modal.type === "remove"}
                title="Remove Provider"
                message={`Remove "${modal.providerName}" as provider for "${modal.revieweeName}"?`}
                details={["This provider will no longer be able to submit feedback", "Any feedback already submitted will be preserved"]}
                confirmText="Remove Provider"
                confirmVariant="danger"
                onConfirm={handleRemove}
                onCancel={closeModal}
                isLoading={isRemoving}
            />

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
};

// Status Badge Component
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    switch (status) {
        case "SUBMITTED": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">Submitted</span>;
        case "INVITED": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Invited</span>;
        case "GENERATED": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Generated</span>;
        default: return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{status}</span>;
    }
};
// Role Badge Component - ADD THIS after StatusBadge
const RoleBadge: React.FC<{ role: string }> = ({ role }) => {
    switch (role) {
        case "SELF": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200">Self</span>;
        case "MANAGER": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-200">Manager</span>;
        case "PEER": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">Peer</span>;
        case "SUBORDINATE": return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200">Subordinate</span>;
        default: return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">{role}</span>;
    }
};
// Stat Card Component
const StatCard: React.FC<{ icon: React.ReactNode; value: number; label: string; bg: string; textColor?: string }> = ({ icon, value, label, bg, textColor }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-center hover:shadow-md transition-shadow">
        <div className={`w-10 h-10 rounded-full ${bg} flex items-center justify-center mx-auto mb-2`}>{icon}</div>
        <p className={`text-2xl font-bold ${textColor || "text-gray-800"}`}>{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
    </div>
);

export default Feedback360CycleProviders;