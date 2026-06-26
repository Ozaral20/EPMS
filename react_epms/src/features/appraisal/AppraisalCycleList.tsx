// src/features/appraisal/AppraisalCycleList.tsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {formatDate} from "../../utils/dateUtils";
import {
  Plus,
  Play,
  Lock,
  Calendar,
  Edit2,
  AlertCircle,
  RefreshCw,
  Loader2,
  Clock,
  Info,
  Search,
  Layers,
  ChevronLeft,
  ChevronRight,
  Lock as LockIcon,
  Eye,
  RotateCcw,
  Zap,
  Timer,
  ExternalLink,
  TrendingUp,
  ArrowRight,
  BarChart3,
  Trash2,
  Archive,
  RotateCw,
} from "lucide-react";
import {
  useGetAppraisalCyclesQuery,
  useActivateCycleMutation,
  useManualCloseCycleMutation,
  useReopenCycleMutation,
  useSoftDeleteCycleMutation,
  useRestoreCycleMutation,
} from "./appraisalApi";
import Toast from "../../components/Toast";
import type { AppraisalCycle } from "./appraisalTypes";
import CycleAssignmentsModal from "./CycleAssignmentsModal";

// ==================== PERMISSION CONSTANTS ====================
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  READ: "Appraisal:READ",
  READ_OWN: "Appraisal:READ_OWN",
  READ_TEAM: "Appraisal:READ_TEAM",
  READ_ALL: "Appraisal:READ_ALL",
  UPDATE: "Appraisal:UPDATE",
  DELETE: "Appraisal:DELETE",
} as const;

const PERMISSION_LEVEL: Record<string, number> = {
  [APPRAISAL_PERMISSIONS.READ_OWN]: 1,
  [APPRAISAL_PERMISSIONS.READ_TEAM]: 2,
  [APPRAISAL_PERMISSIONS.READ_ALL]: 3,
  [APPRAISAL_PERMISSIONS.CREATE]: 3,
  [APPRAISAL_PERMISSIONS.UPDATE]: 3,
  [APPRAISAL_PERMISSIONS.DELETE]: 3,
};

// ==================== HELPER FUNCTIONS ====================
const getCycleTypeFromDays = (periodDays?: number): string => {
  if (!periodDays) return "CUSTOM";
  if (periodDays >= 350 && periodDays <= 366) return "ANNUAL";
  if (periodDays >= 175 && periodDays <= 184) return "SEMI_ANNUAL";
  if (periodDays >= 85 && periodDays <= 92) return "QUARTER";
  return "CUSTOM";
};

const getCycleTypeIcon = (periodDays?: number) => {
  const type = getCycleTypeFromDays(periodDays);
  switch (type) {
    case "ANNUAL":
      return <TrendingUp className="w-4 h-4 text-purple-500" />;
    case "SEMI_ANNUAL":
      return <BarChart3 className="w-4 h-4 text-blue-500" />;
    case "QUARTER":
      return <Timer className="w-4 h-4 text-cyan-500" />;
    default:
      return <Calendar className="w-4 h-4 text-gray-500" />;
  }
};



const formatDateLong = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isDatePassed = (endDate: string) => new Date(endDate) < new Date();
const isDateFuture = (date: string) => new Date(date) > new Date();

const getDaysRemaining = (endDate: string) => {
  const diffTime = new Date(endDate).getTime() - new Date().getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getDaysUntilStart = (startDate: string) => {
  const diffTime = new Date(startDate).getTime() - new Date().getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// ==================== SKELETON LOADER ====================
const SkeletonRow: React.FC = () => (
  <tr className="animate-pulse">
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-48"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-20"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-32"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-28"></div>
    </td>
    <td className="px-6 py-4">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
    </td>
    <td className="px-6 py-4">
      <div className="flex gap-2 justify-end">
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
        <div className="h-8 w-8 bg-gray-200 rounded"></div>
      </div>
    </td>
  </tr>
);

// ==================== MAIN COMPONENT ====================
const AppraisalCycleList: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Modal states
  const [manualCloseId, setManualCloseId] = useState<number | null>(null);
  const [closeReason, setCloseReason] = useState("");
  const [showReopenConfirm, setShowReopenConfirm] = useState(false);
  const [showExpiredWarning, setShowExpiredWarning] = useState(false);
  const [showActivateConfirm, setShowActivateConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<AppraisalCycle | null>(
    null,
  );
  const [pendingActivateCycle, setPendingActivateCycle] =
    useState<AppraisalCycle | null>(null);
  const [showAssignmentsModal, setShowAssignmentsModal] = useState(false);
  const [selectedCycleForAssignments, setSelectedCycleForAssignments] =
    useState<AppraisalCycle | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const { data: cycles, isLoading, refetch } = useGetAppraisalCyclesQuery();
  const [activateCycle, { isLoading: isActivating }] =
    useActivateCycleMutation();
  const [manualCloseCycle, { isLoading: isManualClosing }] =
    useManualCloseCycleMutation();
  const [reopenCycle, { isLoading: isReopening }] = useReopenCycleMutation();
  const [softDeleteCycle, { isLoading: isDeleting }] =
    useSoftDeleteCycleMutation();
  const [restoreCycle, { isLoading: isRestoring }] = useRestoreCycleMutation();

  // ==================== PERMISSION CHECK FUNCTIONS ====================
  const getUserPermissions = (): string[] => user?.permissions || [];
  const getUserRole = (): string => {
    if (!user) return "";
    if (typeof user.role === "string") return user.role;
    return user.role?.role || "";
  };
  const getHighestReadPermission = (): number => {
    let highestLevel = 0;
    for (const perm of getUserPermissions()) {
      const level = PERMISSION_LEVEL[perm] || 0;
      if (level > highestLevel) highestLevel = level;
    }
    return highestLevel;
  };
  const isAdmin = () => getUserRole() === "ADMIN";
  const hasReadAllPermission = () =>
    isAdmin() || getHighestReadPermission() >= 3;
  const hasReadTeamPermission = () =>
    isAdmin() || getUserPermissions().includes(APPRAISAL_PERMISSIONS.READ_TEAM);
  const hasReadOwnPermission = () =>
    isAdmin() ||
    getUserPermissions().includes(APPRAISAL_PERMISSIONS.READ_OWN) ||
    getHighestReadPermission() >= 1;
  const hasAppraisalViewPermission = (): boolean => {
    const permissions = getUserPermissions();
    const allowedPermissions: string[] = [
      APPRAISAL_PERMISSIONS.READ,
      APPRAISAL_PERMISSIONS.READ_OWN,
      APPRAISAL_PERMISSIONS.READ_TEAM,
      APPRAISAL_PERMISSIONS.READ_ALL,
      APPRAISAL_PERMISSIONS.CREATE,
      APPRAISAL_PERMISSIONS.UPDATE,
      APPRAISAL_PERMISSIONS.DELETE,
    ];
    return permissions.some((p) => allowedPermissions.includes(p));
  };
  const canViewCycles = () =>
    !!user && (isAdmin() || hasAppraisalViewPermission());
  const canCreateCycle = () =>
    !!user &&
    (isAdmin() || getUserPermissions().includes(APPRAISAL_PERMISSIONS.CREATE));
  const canEditCycle = () =>
    !!user &&
    (isAdmin() ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.CREATE) ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.UPDATE));
  const canActivateCycle = () =>
    !!user &&
    (isAdmin() ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.UPDATE) ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.DELETE));
  const canReopenCycle = () =>
    !!user &&
    (isAdmin() ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.UPDATE) ||
      getUserPermissions().includes(APPRAISAL_PERMISSIONS.DELETE));
  const canCloseCycle = () =>
    !!user &&
    (isAdmin() || getUserPermissions().includes(APPRAISAL_PERMISSIONS.DELETE));
  const canDeleteCycle = () =>
    !!user &&
    (isAdmin() || getUserPermissions().includes(APPRAISAL_PERMISSIONS.DELETE));
  const canRestoreCycle = () =>
    !!user &&
    (isAdmin() || getUserPermissions().includes(APPRAISAL_PERMISSIONS.DELETE));
  const canSeeActionsColumn = () =>
    canEditCycle() ||
    canActivateCycle() ||
    canReopenCycle() ||
    canCloseCycle() ||
    canDeleteCycle() ||
    canRestoreCycle();

  // ==================== DATA FILTERING ====================
  const filterCyclesByPermission = (
    cyclesData?: AppraisalCycle[],
  ): AppraisalCycle[] => {
    if (!cyclesData) return [];
    if (isAdmin()) return cyclesData;
    const highestLevel = getHighestReadPermission();
    if (highestLevel >= 3) return cyclesData;
    if (highestLevel >= 2) return cyclesData;
    if (highestLevel >= 1)
      return cyclesData.filter((c) => c.createdByAdminId === user?.id);
    return [];
  };

  const permissionFilteredCycles = filterCyclesByPermission(cycles);
  const hasActiveCycle = permissionFilteredCycles?.some(
    (c) => c.status === "ACTIVE" && c.isActive !== false,
  );
  const activeCycleName =
    permissionFilteredCycles?.find(
      (c) => c.status === "ACTIVE" && c.isActive !== false,
    )?.name || "";

  // ✅ Trash (Soft Deleted) Cycles
  const trashedCycles =
    permissionFilteredCycles?.filter((c) => c.isActive === false) || [];
  const activeCyclesOnly =
    permissionFilteredCycles?.filter((c) => c.isActive !== false) || [];

  // Filters
  const filteredCycles = useMemo(() => {
    const source = filterStatus === "TRASH" ? trashedCycles : activeCyclesOnly;
    return source.filter((cycle) => {
      const matchesSearch = cycle.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const actualCycleType = getCycleTypeFromDays(cycle.periodDays);
      const matchesType =
        filterType === "all" || actualCycleType === filterType;
      const matchesStatus =
        filterStatus === "all" ||
        filterStatus === "TRASH" ||
        cycle.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [activeCyclesOnly, trashedCycles, searchTerm, filterType, filterStatus]);

  // Pagination
  const totalItems = filteredCycles?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCycles = filteredCycles?.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterStatus]);

  // Stats
  const stats = useMemo(
    () => ({
      total: activeCyclesOnly?.length || 0,
      active:
        activeCyclesOnly?.filter((c) => c.status === "ACTIVE").length || 0,
      draft: activeCyclesOnly?.filter((c) => c.status === "DRAFT").length || 0,
      closed:
        activeCyclesOnly?.filter((c) => c.status === "CLOSED").length || 0,
      expired:
        activeCyclesOnly?.filter(
          (c) => c.status === "DRAFT" && isDatePassed(c.endDate),
        ).length || 0,
      trash: trashedCycles.length || 0,
    }),
    [activeCyclesOnly, trashedCycles],
  );

  // ==================== ACTION HANDLERS ====================
  const handleActivateClick = (cycle: AppraisalCycle) => {
    if (!canActivateCycle()) {
      setToast({
        message: "You don't have permission to activate cycles",
        type: "error",
      });
      return;
    }
    if (hasActiveCycle) {
      setToast({
        message: `⚠️ Cannot activate. "${activeCycleName}" is already active. Please close it first.`,
        type: "error",
      });
      return;
    }
    if (isCycleExpired(cycle)) {
      setSelectedCycle(cycle);
      setPendingActivateCycle(cycle);
      setShowExpiredWarning(true);
      return;
    }
    setSelectedCycle(cycle);
    setShowActivateConfirm(true);
  };
  const confirmActivate = async () => {
    if (!selectedCycle) return;
    try {
      await activateCycle(selectedCycle.id).unwrap();
      setToast({
        message: `✅ "${selectedCycle.name}" activated successfully!`,
        type: "success",
      });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to activate cycle",
        type: "error",
      });
    } finally {
      setShowActivateConfirm(false);
      setSelectedCycle(null);
    }
  };
  const handleReopenClick = (cycle: AppraisalCycle) => {
    if (!canReopenCycle()) {
      setToast({
        message: "You don't have permission to reopen cycles",
        type: "error",
      });
      return;
    }
    setSelectedCycle(cycle);
    setShowReopenConfirm(true);
  };
  const confirmReopen = async () => {
    if (!selectedCycle) return;
    try {
      await reopenCycle(selectedCycle.id).unwrap();
      setToast({
        message: `🔄 "${selectedCycle.name}" reopened successfully!`,
        type: "success",
      });
      setShowReopenConfirm(false);
      setSelectedCycle(null);
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to reopen cycle",
        type: "error",
      });
    }
  };
  const handleManualClose = async () => {
    if (!canCloseCycle()) {
      setToast({
        message: "You don't have permission to close cycles",
        type: "error",
      });
      return;
    }
    if (!manualCloseId || !closeReason.trim()) {
      setToast({
        message: "Please provide a reason for closing the cycle",
        type: "error",
      });
      return;
    }
    try {
      await manualCloseCycle({
        id: manualCloseId,
        reason: closeReason,
      }).unwrap();
      setToast({
        message: `🔒 Cycle "${selectedCycle?.name}" closed successfully!`,
        type: "success",
      });
      setManualCloseId(null);
      setCloseReason("");
      setSelectedCycle(null);
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to close cycle",
        type: "error",
      });
    }
  };
  const handleSoftDelete = async () => {
    if (!selectedCycle) return;
    try {
      await softDeleteCycle(selectedCycle.id).unwrap();
      setToast({
        message: `🗑️ "${selectedCycle.name}" moved to trash!`,
        type: "success",
      });
      setShowDeleteConfirm(false);
      setSelectedCycle(null);
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to delete cycle",
        type: "error",
      });
    }
  };
  const handleRestore = async () => {
    if (!selectedCycle) return;
    try {
      await restoreCycle(selectedCycle.id).unwrap();
      setToast({
        message: `♻️ "${selectedCycle.name}" restored successfully!`,
        type: "success",
      });
      setShowRestoreConfirm(false);
      setSelectedCycle(null);
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to restore cycle",
        type: "error",
      });
    }
  };
  const handleViewAssignments = (cycle: AppraisalCycle) => {
    setSelectedCycleForAssignments(cycle);
    setShowAssignmentsModal(true);
  };
  const handleGoToDashboard = () => {
    const canViewTeam = hasReadTeamPermission() || isAdmin();
    if (canViewTeam) {
      navigate("/dashboard/manager");
    } else {
      navigate("/dashboard/employee");
    }
  };
  const handleGoToEdit = (cycleId: number) => {
    setShowExpiredWarning(false);
    setSelectedCycle(null);
    setPendingActivateCycle(null);
    navigate(`/appraisal/cycles/${cycleId}/edit`);
  };
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };
  const isCycleExpired = (cycle: AppraisalCycle) => isDatePassed(cycle.endDate);

  // ==================== RENDER HELPERS ====================
  const getStatusBadge = (status: string, manuallyClosed?: boolean) => {
    const badges: Record<
      string,
      {
        bg: string;
        text: string;
        border: string;
        icon: React.ElementType;
        label: string;
      }
    > = {
      ACTIVE: {
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        icon: Play,
        label: "Active",
      },
      CLOSED: manuallyClosed
        ? {
            bg: "bg-orange-50",
            text: "text-orange-700",
            border: "border-orange-200",
            icon: AlertCircle,
            label: "Manually Closed",
          }
        : {
            bg: "bg-gray-100",
            text: "text-gray-600",
            border: "border-gray-200",
            icon: Lock,
            label: "Closed",
          },
      DRAFT: {
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        icon: Clock,
        label: "Draft",
      },
    };
    const badge = badges[status] || badges.DRAFT;
    const Icon = badge.icon;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${badge.bg} ${badge.text} border ${badge.border}`}
      >
        <Icon className="w-3 h-3" /> {badge.label}
      </span>
    );
  };

  const getTypeBadge = (periodDays?: number) => {
    const cycleType = getCycleTypeFromDays(periodDays);
    const types: Record<
      string,
      {
        bg: string;
        text: string;
        border: string;
        label: string;
        icon: React.ElementType;
      }
    > = {
      ANNUAL: {
        bg: "bg-purple-50",
        text: "text-purple-700",
        border: "border-purple-200",
        label: "Annual",
        icon: TrendingUp,
      },
      SEMI_ANNUAL: {
        bg: "bg-blue-50",
        text: "text-blue-700",
        border: "border-blue-200",
        label: "Semi-Annual",
        icon: BarChart3,
      },
      QUARTER: {
        bg: "bg-cyan-50",
        text: "text-cyan-700",
        border: "border-cyan-200",
        label: "Quarterly",
        icon: Timer,
      },
    };
    const type = types[cycleType];
    if (type) {
      const Icon = type.icon;
      return (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${type.bg} ${type.text} border ${type.border} flex items-center gap-1`}
        >
          <Icon className="w-3 h-3" /> {type.label}
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border border-purple-200 flex items-center gap-1">
        <Layers className="w-3 h-3" /> Custom{" "}
        {periodDays ? `(${periodDays}d)` : ""}
      </span>
    );
  };

  // ==================== ACCESS DENIED ====================
  if (!canViewCycles()) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LockIcon className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-2 max-w-md mx-auto">
            You don't have permission to view appraisal cycles. Please contact
            your administrator.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-6 px-6 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all font-medium"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ==================== MAIN RENDER ====================
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-7 h-7 text-[#044f76]" /> Appraisal Cycles
          </h1>
          <p className="text-gray-500 mt-1">
            Manage and monitor performance evaluation periods
          </p>
        </div>
        <div className="flex gap-2">
          {canCreateCycle() && (
            <button
              onClick={() =>
                navigate("/appraisal/cycles/create-with-assignments")
              }
              className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-all flex items-center gap-2 shadow-sm font-medium"
            >
              <Plus className="w-4 h-4" /> Create New Cycle
            </button>
          )}
        </div>
      </div>

      {/* ===== PERMISSION INFO BANNER ===== */}
      <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
        <p className="text-sm text-blue-700 flex items-center gap-2">
          <Eye className="w-4 h-4" />
          {hasReadAllPermission() && "🔓 You have full access to all cycles."}
          {!hasReadAllPermission() &&
            hasReadTeamPermission() &&
            "👥 You can view cycles from your team."}
          {!hasReadAllPermission() &&
            !hasReadTeamPermission() &&
            hasReadOwnPermission() &&
            "👤 You can only view cycles you created."}
        </p>
      </div>

      {/* ===== STATS CARDS ===== */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          {
            label: "Total Cycles",
            value: stats.total,
            icon: Calendar,
            bgColor: "bg-blue-50",
            textColor: "text-blue-600",
          },
          {
            label: "Active",
            value: stats.active,
            icon: Play,
            bgColor: "bg-emerald-50",
            textColor: "text-emerald-600",
          },
          {
            label: "Draft",
            value: stats.draft,
            icon: Clock,
            bgColor: "bg-amber-50",
            textColor: "text-amber-600",
          },
          {
            label: "Closed",
            value: stats.closed,
            icon: Lock,
            bgColor: "bg-gray-100",
            textColor: "text-gray-600",
          },
          {
            label: "Trash",
            value: stats.trash,
            icon: Trash2,
            bgColor: "bg-red-50",
            textColor: "text-red-600",
          },
        ].map((stat, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium">
                  {stat.label}
                </p>
                <p className={`text-2xl font-bold ${stat.textColor} mt-0.5`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-2.5 ${stat.bgColor} rounded-full`}>
                <stat.icon className={`w-4 h-4 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ===== ACTIVE CYCLE WARNING BANNER ===== */}
      {hasActiveCycle && (
        <div className="mb-4 p-4 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-xl">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 text-emerald-700">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <div>
                <p className="font-medium text-sm">
                  ⚡ <strong>"{activeCycleName}"</strong> is currently active.
                </p>
                <p className="text-xs text-emerald-600 mt-0.5">
                  You must close the active cycle before activating another.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== TRASH BANNER ===== */}
      {stats.trash > 0 && filterStatus !== "TRASH" && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
          <p className="text-sm text-red-700 flex items-center gap-2">
            <Trash2 className="w-4 h-4" />
            {stats.trash} cycle{stats.trash !== 1 ? "s" : ""} in trash.
          </p>
          <button
            onClick={() => setFilterStatus("TRASH")}
            className="text-xs text-red-600 hover:text-red-800 underline font-medium"
          >
            View Trash
          </button>
        </div>
      )}

      {/* ===== SEARCH & FILTER BAR ===== */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search cycles by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] transition-all bg-white"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {["all", "ANNUAL", "SEMI_ANNUAL", "QUARTER", "CUSTOM"].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-2 rounded-lg transition-all text-xs font-medium ${filterType === type ? "bg-[#044f76] text-white shadow-sm" : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
            >
              {type === "all"
                ? "All Types"
                : type === "SEMI_ANNUAL"
                  ? "Semi-Annual"
                  : type === "ANNUAL"
                    ? "Annual"
                    : type === "QUARTER"
                      ? "Quarter"
                      : "Custom"}
            </button>
          ))}
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-[#044f76]"
        >
          <option value="all">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="CLOSED">Closed</option>
          <option value="TRASH">🗑️ Trash</option>
        </select>
        <button
          onClick={() => refetch()}
          className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-all border border-gray-200"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* ===== ITEMS PER PAGE ===== */}
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-500">
          {totalItems > 0
            ? `Showing ${startIndex + 1} to ${Math.min(endIndex, totalItems)} of ${totalItems} cycles`
            : "No cycles found"}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500">Show:</label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 py-1 border border-gray-200 rounded-lg text-sm bg-white"
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ===== CYCLES TABLE ===== */}
      {isLoading ? (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Cycle Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Assignments
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Created By
                </th>
                {canSeeActionsColumn() && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[1, 2, 3, 4, 5].map((i) => (
                <SkeletonRow key={i} />
              ))}
            </tbody>
          </table>
        </div>
      ) : currentCycles && currentCycles.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cycle Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Period
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assignments
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created By
                  </th>
                  {canSeeActionsColumn() && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentCycles.map((cycle) => {
                  // ✅ LOG: Check full cycle object
                  console.log(
                    "🔍 CYCLE OBJECT:",
                    JSON.stringify(cycle, null, 2),
                  );
                  console.log(
                    "🔍 Cycle ID:",
                    cycle.id,
                    "Type:",
                    typeof cycle.id,
                  );
                  console.log(
                    "🔍 Cycle Name:",
                    cycle.name,
                    "Status:",
                    cycle.status,
                  );

                  const isExpired =
                    cycle.status === "DRAFT" && isCycleExpired(cycle);
                  const daysRemaining =
                    cycle.status === "ACTIVE"
                      ? getDaysRemaining(cycle.endDate)
                      : null;
                  const daysUntilStart =
                    cycle.status === "DRAFT" && isDateFuture(cycle.startDate)
                      ? getDaysUntilStart(cycle.startDate)
                      : null;
                  const isTrashed = cycle.isActive === false;

                  return (
                    <tr
                      key={cycle.id}
                      className={`hover:bg-gray-50 transition-colors group relative ${isTrashed ? "opacity-60 bg-gray-50" : ""}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          {getCycleTypeIcon(cycle.periodDays)}
                          <span
                            className={`font-medium ${isTrashed ? "text-gray-400" : "text-gray-800"}`}
                          >
                            {cycle.name}
                          </span>
                          {isTrashed && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700 flex items-center gap-1">
                              <Trash2 className="w-3 h-3" /> Trashed
                            </span>
                          )}
                          {isExpired && !isTrashed && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> Expired
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getTypeBadge(cycle.periodDays)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">
                          {formatDate(cycle.startDate)}{" "}
                          <ArrowRight className="w-3 h-3 inline mx-1 text-gray-400" />{" "}
                          {formatDate(cycle.endDate)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {isTrashed ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-red-50 text-red-700 border border-red-200">
                            <Trash2 className="w-3 h-3" /> Trashed
                          </span>
                        ) : (
                          getStatusBadge(cycle.status, cycle.manuallyClosed)
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {!isTrashed && (
                          <button
                            onClick={() => {
                              console.log(
                                "👁️ VIEW ASSIGNMENTS - Cycle ID:",
                                cycle.id,
                              );
                              handleViewAssignments(cycle);
                            }}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-gray-50 text-gray-600 hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-gray-200 hover:border-indigo-200"
                          >
                            <Layers className="w-3 h-3" /> View (
                            {cycle.assignmentCount || 0})
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          {cycle.createdByAdminName}
                        </div>
                      </td>
                      {canSeeActionsColumn() && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {/* EDIT BUTTON */}
                            {!isTrashed &&
                              cycle.status === "DRAFT" &&
                              canEditCycle() && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "✏️ EDIT - Cycle ID:",
                                      cycle.id,
                                      "Type:",
                                      typeof cycle.id,
                                    );
                                    console.log("✏️ EDIT - Full cycle:", cycle);
                                    navigate(
                                      `/appraisal/cycles/${cycle.id}/edit`,
                                    );
                                  }}
                                  className="p-2 text-gray-400 hover:text-blue-600 transition-all rounded-lg hover:bg-blue-50"
                                  title="Edit Cycle"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                            {/* ACTIVATE BUTTON */}
                            {!isTrashed &&
                              cycle.status === "DRAFT" &&
                              canActivateCycle() &&
                              !isExpired && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "🚀 ACTIVATE - Cycle ID:",
                                      cycle.id,
                                      "Type:",
                                      typeof cycle.id,
                                    );
                                    handleActivateClick(cycle);
                                  }}
                                  disabled={hasActiveCycle || isActivating}
                                  className={`p-2 transition-all rounded-lg ${hasActiveCycle ? "text-gray-300 cursor-not-allowed" : "text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50"} disabled:opacity-50`}
                                  title={
                                    hasActiveCycle
                                      ? `Cannot activate - "${activeCycleName}" is currently active`
                                      : "Activate Cycle"
                                  }
                                >
                                  {isActivating ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Zap className="w-4 h-4" />
                                  )}
                                </button>
                              )}
                            {/* EXPIRED ACTIVATE */}
                            {!isTrashed &&
                              cycle.status === "DRAFT" &&
                              canActivateCycle() &&
                              isExpired && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "⚠️ EXPIRED ACTIVATE - Cycle ID:",
                                      cycle.id,
                                    );
                                    setSelectedCycle(cycle);
                                    setPendingActivateCycle(cycle);
                                    setShowExpiredWarning(true);
                                  }}
                                  className="p-2 text-amber-500 hover:text-amber-700 transition-all rounded-lg hover:bg-amber-50"
                                  title="Cannot activate - End date has passed"
                                >
                                  <AlertCircle className="w-4 h-4" />
                                </button>
                              )}
                            {/* CLOSE BUTTON */}
                            {!isTrashed &&
                              cycle.status === "ACTIVE" &&
                              canCloseCycle() && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "🔒 CLOSE - Cycle ID:",
                                      cycle.id,
                                    );
                                    setSelectedCycle(cycle);
                                    setManualCloseId(cycle.id);
                                  }}
                                  className="p-2 text-red-400 hover:text-red-600 transition-all rounded-lg hover:bg-red-50"
                                  title="Close Cycle"
                                >
                                  <Lock className="w-4 h-4" />
                                </button>
                              )}
                            {/* REOPEN BUTTON */}
                            {!isTrashed &&
                              cycle.status === "CLOSED" &&
                              canReopenCycle() && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "🔄 REOPEN - Cycle ID:",
                                      cycle.id,
                                    );
                                    handleReopenClick(cycle);
                                  }}
                                  disabled={isReopening}
                                  className="p-2 text-blue-400 hover:text-blue-600 transition-all rounded-lg hover:bg-blue-50 disabled:opacity-50"
                                  title="Reopen Cycle"
                                >
                                  {isReopening ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <RotateCcw className="w-4 h-4" />
                                  )}
                                </button>
                              )}
                            {/* DELETE BUTTON */}
                            {!isTrashed &&
                              cycle.status === "DRAFT" &&
                              canDeleteCycle() && (
                                <button
                                  onClick={() => {
                                    console.log(
                                      "🗑️ DELETE - Cycle ID:",
                                      cycle.id,
                                    );
                                    setSelectedCycle(cycle);
                                    setShowDeleteConfirm(true);
                                  }}
                                  className="p-2 text-gray-400 hover:text-red-500 transition-all rounded-lg hover:bg-red-50"
                                  title="Move to Trash"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            {/* RESTORE BUTTON */}
                            {isTrashed && canRestoreCycle() && (
                              <button
                                onClick={() => {
                                  console.log(
                                    "♻️ RESTORE - Cycle ID:",
                                    cycle.id,
                                  );
                                  setSelectedCycle(cycle);
                                  setShowRestoreConfirm(true);
                                }}
                                className="p-2 text-green-500 hover:text-green-700 transition-all rounded-lg hover:bg-green-50"
                                title="Restore Cycle"
                              >
                                {isRestoring ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <RotateCw className="w-4 h-4" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <Calendar className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">
            No Appraisal Cycles Found
          </h3>
          <p className="text-gray-400 max-w-md mx-auto mb-6">
            {searchTerm || filterType !== "all" || filterStatus !== "all"
              ? "Try adjusting your search or filters to find what you're looking for."
              : canCreateCycle()
                ? "Get started by creating your first appraisal cycle with form assignments."
                : "No cycles are available for you to view."}
          </p>
          {canCreateCycle() &&
            !searchTerm &&
            filterType === "all" &&
            filterStatus === "all" && (
              <button
                onClick={() =>
                  navigate("/appraisal/cycles/create-with-assignments")
                }
                className="px-5 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033a58] transition-all flex items-center gap-2 mx-auto shadow-sm font-medium"
              >
                <Plus className="w-4 h-4" /> Create New Cycle
              </button>
            )}
        </div>
      )}

      {/* ===== PAGINATION ===== */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) pageNum = i + 1;
              else if (currentPage <= 3) pageNum = i + 1;
              else if (currentPage >= totalPages - 2)
                pageNum = totalPages - 4 + i;
              else pageNum = currentPage - 2 + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`w-10 h-10 rounded-xl transition-all font-medium text-sm ${currentPage === pageNum ? "bg-[#044f76] text-white shadow-md" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===== MODALS ===== */}
      {showAssignmentsModal && selectedCycleForAssignments && (
        <CycleAssignmentsModal
          cycle={selectedCycleForAssignments}
          onClose={() => {
            setShowAssignmentsModal(false);
            setSelectedCycleForAssignments(null);
          }}
        />
      )}

      {/* Manual Close Modal */}
      {manualCloseId && selectedCycle && canCloseCycle() && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Close Cycle Early
                  </h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    <strong>{selectedCycle.name}</strong> will be manually
                    closed
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-4 mb-5">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Current End Date:</span>
                  <span className="font-semibold">
                    {formatDate(selectedCycle.endDate)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Days Since Start:</span>
                  <span className="font-semibold">
                    {Math.ceil(
                      (new Date().getTime() -
                        new Date(selectedCycle.startDate).getTime()) /
                        (1000 * 3600 * 24),
                    )}{" "}
                    days
                  </span>
                </div>
              </div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Reason for early closure <span className="text-red-500">*</span>
              </label>
              <textarea
                value={closeReason}
                onChange={(e) => setCloseReason(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all"
                rows={3}
                placeholder="e.g., All evaluations completed, organizational changes..."
                autoFocus
              />
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mt-4 mb-6">
                <p className="text-sm text-amber-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  Once closed, employees cannot submit evaluations. You can
                  reopen later.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setManualCloseId(null);
                    setCloseReason("");
                    setSelectedCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleManualClose}
                  disabled={!closeReason.trim() || isManualClosing}
                  className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {isManualClosing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}{" "}
                  Close Cycle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Activate Confirmation Modal */}
      {showActivateConfirm && selectedCycle && canActivateCycle() && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Activate Cycle Early
                  </h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    Start <strong>{selectedCycle.name}</strong> before scheduled
                    date
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-4 mb-5">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Scheduled Start:</span>
                  <span className="font-semibold">
                    {formatDateLong(selectedCycle.startDate)}
                  </span>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">End Date:</span>
                  <span className="font-semibold">
                    {formatDate(selectedCycle.endDate)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Duration:</span>
                  <span className="font-semibold">
                    {selectedCycle.periodDays} days
                  </span>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6">
                <p className="text-sm text-blue-700 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  Once activated, all assigned employees can start their
                  evaluations immediately.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowActivateConfirm(false);
                    setSelectedCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmActivate}
                  disabled={isActivating}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl hover:from-emerald-600 hover:to-green-600 transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {isActivating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}{" "}
                  Activate Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reopen Confirmation Modal */}
      {showReopenConfirm && selectedCycle && canReopenCycle() && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <RotateCcw className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Reopen Cycle</h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    Reopen <strong>{selectedCycle.name}</strong> for editing
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Original Period:</span>
                  <span className="font-semibold">
                    {formatDate(selectedCycle.startDate)} →{" "}
                    {formatDate(selectedCycle.endDate)}
                  </span>
                </div>
                {selectedCycle.manuallyClosed && selectedCycle.closeReason && (
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                    <span className="text-gray-500">Close Reason:</span>
                    <span className="font-semibold text-orange-600">
                      {selectedCycle.closeReason}
                    </span>
                  </div>
                )}
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6">
                <p className="text-sm text-blue-700 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  Status will change to <strong>DRAFT</strong>. You can then
                  edit dates and reactivate.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowReopenConfirm(false);
                    setSelectedCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmReopen}
                  disabled={isReopening}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {isReopening ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}{" "}
                  Reopen Cycle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expired Warning Modal */}
      {showExpiredWarning && selectedCycle && pendingActivateCycle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-amber-500 to-red-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <AlertCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Cannot Activate
                  </h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    <strong>{selectedCycle.name}</strong> has expired dates
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                <p className="text-sm text-red-700">
                  End date <strong>{formatDate(selectedCycle.endDate)}</strong>{" "}
                  has already passed.
                </p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-sm font-medium text-blue-700 mb-2">
                  To fix this:
                </p>
                <ol className="text-sm text-blue-700 list-decimal ml-4 space-y-1">
                  <li>Edit the cycle and set a future end date</li>
                  <li>Then click Activate</li>
                </ol>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowExpiredWarning(false);
                    setSelectedCycle(null);
                    setPendingActivateCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleGoToEdit(selectedCycle.id)}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all flex items-center gap-2 font-medium"
                >
                  <Edit2 className="w-4 h-4" /> Edit Cycle Dates
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedCycle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-red-500 to-pink-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <Trash2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Move to Trash
                  </h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    This cycle will be moved to trash
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Are you sure you want to move{" "}
                <strong>"{selectedCycle.name}"</strong> to trash?
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
                <p className="text-sm text-amber-700 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  You can restore it later from the Trash tab. Audit logs will
                  be preserved.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setSelectedCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSoftDelete}
                  disabled={isDeleting}
                  className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:to-pink-600 transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}{" "}
                  Move to Trash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {showRestoreConfirm && selectedCycle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-full">
                  <RotateCw className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Restore Cycle
                  </h3>
                  <p className="text-white/80 text-sm mt-0.5">
                    Restore <strong>"{selectedCycle.name}"</strong> from trash
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">
                Are you sure you want to restore{" "}
                <strong>"{selectedCycle.name}"</strong>?
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6">
                <p className="text-sm text-blue-700 flex items-start gap-2">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  The cycle will be restored to <strong>DRAFT</strong> status
                  and will appear in the active cycles list.
                </p>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowRestoreConfirm(false);
                    setSelectedCycle(null);
                  }}
                  className="px-5 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRestore}
                  disabled={isRestoring}
                  className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                >
                  {isRestoring ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCw className="w-4 h-4" />
                  )}{" "}
                  Restore Cycle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppraisalCycleList;
