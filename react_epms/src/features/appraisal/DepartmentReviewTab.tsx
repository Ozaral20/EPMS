import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Clock,
  Loader2,
  Search,
  Users,
  CheckCircle2,
  FileCheck,
  Eye,
  Building2,
  ClipboardCheck,
  Filter,
  X,
  Briefcase,
  User as UserIcon,
  Unlock,
  AlertCircle,
} from "lucide-react";
import {
  useGetActiveCyclesQuery,
  useGetCycleAssignmentsQuery,
  useUnlockAppraisalResponseMutation,
} from "./appraisalApi";
import Toast from "../../components/Toast";

// ==================== TYPES ====================
interface DepartmentReviewItem {
  id: number;
  name: string;
  staffNo: string;
  positionName: string;
  departmentName: string;
  email: string;
  assignmentId?: number;
  templateId?: number;
  selfAssessmentStatus?: string;
  selfAssessmentResponseId?: number;
  appraisalStatus?: string;
  appraisalResponseId?: number;
  isLocked?: boolean;
  isReviewed?: boolean;
}

const DepartmentReviewTab: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // ✅ ADD THIS
  const currentTab = searchParams.get("tab") || "department-review"; // ✅ Get current tab

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState<number | null>(null);

  // ✅ ADDED - for custom unlock modal
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [selectedUnlockItem, setSelectedUnlockItem] =
    useState<DepartmentReviewItem | null>(null);

  // ✅ Filter states
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "locked" | "reviewed"
  >("all");

  // API Queries
  const {
    data: activeCycles,
    isLoading: isLoadingCycles,
    refetch: refetchCycles,
  } = useGetActiveCyclesQuery();
  const activeCycle = activeCycles?.[0];
  const {
    data: assignments,
    isLoading: isLoadingAssignments,
    refetch: refetchAssignments,
  } = useGetCycleAssignmentsQuery(activeCycle?.id!, { skip: !activeCycle?.id });

  // ✅ Unlock mutation
  const [unlockAppraisal] = useUnlockAppraisalResponseMutation();

  const isLoading = isLoadingCycles || isLoadingAssignments;

  // ✅✅✅ ADD THIS useEffect HERE (after refetch declarations, before any other code)
  useEffect(() => {
    // Refetch data when component mounts
    refetchAssignments();
    refetchCycles();
  }, [refetchAssignments, refetchCycles]);

  // ✅ Helper
  const isSelfAssessmentDone = (status: string | undefined) => {
    return status === "SUBMITTED" || status === "REVIEWED";
  };

  // ✅ Build department review list
  const reviewItems: DepartmentReviewItem[] = (assignments as any[])
    ?.filter((a: any) => a.formType === "APPRAISAL")
    .map((a: any) => {
      const selfAssessmentAssignment = (assignments as any[])?.find(
        (sa: any) =>
          sa.positionName === a.positionName &&
          sa.formType === "SELF_ASSESSMENT",
      );

      return {
        id: a.employeeId || 0,
        name: a.employeeName || "Unknown",
        staffNo: a.employeeStaffNo || "",
        positionName: a.positionName || "",
        departmentName: a.departmentName || "No Department",
        email: "",
        assignmentId: a.id,
        templateId: a.templateId,
        selfAssessmentStatus:
          selfAssessmentAssignment?.selfAssessmentStatus || "NOT_STARTED",
        selfAssessmentResponseId:
          selfAssessmentAssignment?.selfAssessmentResponseId,
        appraisalStatus: a.appraisalStatus || "DRAFT",
        appraisalResponseId: a.appraisalResponseId,
        isLocked: a.appraisalStatus === "LOCKED",
        isReviewed: a.appraisalStatus === "REVIEWED",
      };
    })
    .filter((item: DepartmentReviewItem) => item.name !== "Unknown")
    .filter((item: DepartmentReviewItem) => item.isLocked || item.isReviewed);

  // ✅ Get unique departments
  const departments = useMemo(() => {
    const depts = new Set(
      reviewItems.map((item) => item.departmentName).filter(Boolean),
    );
    return ["all", ...Array.from(depts).sort()];
  }, [reviewItems]);

  // ✅ Positions filtered by selected department
  const positions = useMemo(() => {
    let items = reviewItems;
    if (selectedDepartment !== "all") {
      items = items.filter(
        (item) => item.departmentName === selectedDepartment,
      );
    }
    const pos = new Set(items.map((item) => item.positionName).filter(Boolean));
    return ["all", ...Array.from(pos).sort()];
  }, [reviewItems, selectedDepartment]);

  // ✅ Employees filtered by selected department + position
  const employees = useMemo(() => {
    let items = reviewItems;
    if (selectedDepartment !== "all") {
      items = items.filter(
        (item) => item.departmentName === selectedDepartment,
      );
    }
    if (selectedPosition !== "all") {
      items = items.filter((item) => item.positionName === selectedPosition);
    }
    return [
      "all",
      ...items.map((item) => `${item.name} (${item.staffNo})`).sort(),
    ];
  }, [reviewItems, selectedDepartment, selectedPosition]);

  // ✅ Apply all filters
  const filteredItems = reviewItems.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.staffNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.positionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.departmentName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDepartment =
      selectedDepartment === "all" ||
      item.departmentName === selectedDepartment;
    const matchesPosition =
      selectedPosition === "all" || item.positionName === selectedPosition;
    const matchesEmployee =
      selectedEmployee === "all" ||
      `${item.name} (${item.staffNo})` === selectedEmployee;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "locked" && item.isLocked) ||
      (statusFilter === "reviewed" && item.isReviewed);

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesPosition &&
      matchesEmployee &&
      matchesStatus
    );
  });

  // ✅ Reset dependent filters
  const handleDepartmentChange = (dept: string) => {
    setSelectedDepartment(dept);
    setSelectedPosition("all");
    setSelectedEmployee("all");
  };

  const handlePositionChange = (pos: string) => {
    setSelectedPosition(pos);
    setSelectedEmployee("all");
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedDepartment("all");
    setSelectedPosition("all");
    setSelectedEmployee("all");
    setStatusFilter("all");
  };

  const hasActiveFilters =
    selectedDepartment !== "all" ||
    selectedPosition !== "all" ||
    selectedEmployee !== "all" ||
    statusFilter !== "all" ||
    searchTerm !== "";

  const lockedCount = reviewItems.filter((i) => i.isLocked).length;
  const reviewedCount = reviewItems.filter((i) => i.isReviewed).length;

  const handleUnlock = (item: DepartmentReviewItem) => {
    if (!item.appraisalResponseId) {
      setToast({
        message: "No appraisal response found to unlock.",
        type: "error",
      });
      return;
    }
    // ✅ CHANGED: Show custom modal instead of window.confirm
    setSelectedUnlockItem(item);
    setShowUnlockModal(true);
  };

  // ✅ ADDED - Confirm unlock handler
  const handleConfirmUnlock = async () => {
    if (!selectedUnlockItem) return;

    setIsUnlocking(selectedUnlockItem.appraisalResponseId!);
    setShowUnlockModal(false);

    try {
      await unlockAppraisal({
        id: selectedUnlockItem.appraisalResponseId!,
        reason: `Unlocked by ${localStorage.getItem("userName") || "HR/Admin"}`,
      }).unwrap();

      setToast({
        message: `"${selectedUnlockItem.name}"'s appraisal has been unlocked. Manager can now edit.`,
        type: "success",
      });

      await refetchAssignments();
      await refetchCycles();
    } catch (error: any) {
      console.error("❌ Unlock failed:", error);
      setToast({
        message:
          error?.data?.message ||
          error?.message ||
          "Failed to unlock appraisal",
        type: "error",
      });
    } finally {
      setIsUnlocking(null);
      setSelectedUnlockItem(null);
    }
  };

  // ✅ ADDED - Cancel unlock handler
  const handleCancelUnlock = () => {
    setShowUnlockModal(false);
    setSelectedUnlockItem(null);
  };
  // ==================== HANDLERS ====================
  const handleHRReview = (item: DepartmentReviewItem) => {
    if (!activeCycle || !item.assignmentId || !item.templateId) {
      setToast({ message: "Assignment data not found.", type: "error" });
      return;
    }
    navigate(
      `/appraisal/hr-review/${activeCycle.id}/${item.assignmentId}/${item.templateId}/${item.id}?from=pending&tab=department-review`,
    );
  };

  const handleViewSelfAssessment = (item: DepartmentReviewItem) => {
    if (!activeCycle) return;
    const selfAssessmentData = (assignments as any[])?.find(
      (a: any) =>
        a.positionName === item.positionName &&
        a.formType === "SELF_ASSESSMENT",
    );
    const responseId = selfAssessmentData?.selfAssessmentResponseId;
    const templateId = selfAssessmentData?.templateId;
    if (responseId && templateId) {
      navigate(
        `/self-assessment/manager-review/${activeCycle.id}/${responseId}/${templateId}?from=pending&tab=department-review`,
      );
    } else {
      setToast({ message: "Self assessment not found.", type: "info" });
    }
  };

  // ==================== LOADING ====================
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#044f76] mx-auto mb-4" />
          <p className="text-gray-500">Loading department review data...</p>
        </div>
      </div>
    );
  }

  if (!activeCycle) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-10 text-center">
        <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-amber-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          No Active Cycle
        </h2>
        <p className="text-gray-500">
          There is no active appraisal cycle at the moment.
        </p>
      </div>
    );
  }

  // ==================== MAIN RENDER ====================
  return (
    <>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      {/* ✅ ADDED - Unlock Confirmation Modal */}
      {showUnlockModal && selectedUnlockItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Unlock className="w-5 h-5 text-amber-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Confirm Unlock
              </h3>
            </div>

            <p className="text-gray-600 mb-2">
              Are you sure you want to{" "}
              <span className="font-semibold text-amber-600">UNLOCK</span>{" "}
              <strong className="text-gray-800">
                {selectedUnlockItem.name}
              </strong>
              's appraisal?
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold text-gray-800 mb-1">
                    ⚠️ After unlock:
                  </p>
                  <ul className="text-xs text-gray-600 space-y-1">
                    <li>
                      • The manager will be able to edit the appraisal again
                    </li>
                    <li>
                      • Status will change from{" "}
                      <strong>{selectedUnlockItem.appraisalStatus}</strong> to{" "}
                      <strong>SUBMITTED</strong>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelUnlock}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmUnlock}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors flex items-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                Confirm Unlock
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">
                Total
              </p>
              <p className="text-3xl font-bold text-gray-800 mt-1">
                {reviewItems.length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">
                Pending
              </p>
              <p className="text-3xl font-bold text-amber-600 mt-1">
                {lockedCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase">
                Reviewed
              </p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {reviewedCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* ✅ Filters Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <p className="text-sm font-medium text-gray-700">Filters</p>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="ml-auto text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76]"
            />
          </div>

          {/* Department Filter */}
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedDepartment}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] appearance-none bg-white"
            >
              <option value="all">All Departments</option>
              {departments
                .filter((d) => d !== "all")
                .map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
            </select>
          </div>

          {/* Position Filter */}
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedPosition}
              onChange={(e) => handlePositionChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] appearance-none bg-white"
            >
              <option value="all">All Positions</option>
              {positions
                .filter((p) => p !== "all")
                .map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
            </select>
          </div>

          {/* Employee Filter */}
          <div className="relative">
            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] appearance-none bg-white"
            >
              <option value="all">All Employees</option>
              {employees
                .filter((e) => e !== "all")
                .map((emp) => (
                  <option key={emp} value={emp}>
                    {emp}
                  </option>
                ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | "locked" | "reviewed")
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="locked">⏳ Pending Review</option>
              <option value="reviewed">✅ Reviewed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <ClipboardCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            No Results
          </h3>
          <p className="text-gray-500 text-sm">
            {hasActiveFilters
              ? "No items match your filters."
              : "No locked appraisals waiting for HR review."}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-3">
            Showing {filteredItems.length} of {reviewItems.length} result
            {reviewItems.length !== 1 ? "s" : ""}
          </p>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-100">
              {filteredItems.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                      <span className="text-white font-semibold text-sm">
                        {item.name?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        {item.staffNo && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                            {item.staffNo}
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {item.positionName}
                        </span>
                        <span className="text-xs text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                          {item.departmentName}
                        </span>
                        {isSelfAssessmentDone(item.selfAssessmentStatus) && (
                          <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <FileCheck className="w-3 h-3" /> Self Assessed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span
                      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${item.isReviewed ? "text-green-700 bg-green-50" : "text-amber-700 bg-amber-50"}`}
                    >
                      {item.isReviewed ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Reviewed
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" /> Pending Review
                        </>
                      )}
                    </span>
                    {isSelfAssessmentDone(item.selfAssessmentStatus) && (
                      <button
                        onClick={() => handleViewSelfAssessment(item)}
                        disabled={isLoadingView}
                        className="flex items-center gap-1.5 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all text-sm font-medium disabled:opacity-50"
                      >
                        <Eye className="w-4 h-4" /> View Self
                      </button>
                    )}
                    {/* ✅ UNLOCK BUTTON */}
                    <button
                      onClick={() => handleUnlock(item)}
                      disabled={isUnlocking === item.appraisalResponseId}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all text-sm shadow-sm bg-amber-500 text-white hover:bg-amber-600 hover:shadow-md active:scale-95 disabled:opacity-50"
                    >
                      {isUnlocking === item.appraisalResponseId ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Unlock className="w-4 h-4" />
                      )}
                      Unlock
                    </button>
                    {/* HR Review Button */}
                    <button
                      onClick={() => handleHRReview(item)}
                      disabled={!item.assignmentId}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all text-sm shadow-sm ${item.isReviewed ? "bg-green-600 text-white hover:bg-green-700" : item.assignmentId ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-md active:scale-95" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      {item.isReviewed ? "View Review" : "HR Review"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default DepartmentReviewTab;
