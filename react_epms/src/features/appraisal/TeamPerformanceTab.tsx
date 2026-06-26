import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGetCycleAssignmentsQuery,
  useGetActiveCyclesQuery,
} from "./appraisalApi";
import { useGetMySubordinatesQuery } from "../../services/profileApi";
import {
  Loader2,
  Search,
  User,
  Eye,
  FileText,
  TrendingUp,
  Filter,
  X,
  Building2,
  Briefcase,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquare,
  Target,
  ThumbsUp,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Users,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import Toast from "../../components/Toast";

// Helper function to get level info
const getLevelInfo = (score: number) => {
  if (score >= 86)
    return {
      level: "Outstanding",
      color: "amber",
      bgColor: "bg-amber-100",
      textColor: "text-amber-700",
      icon: Trophy,
      description: "Performance exceptional and far exceeds expectations.",
    };
  if (score >= 71)
    return {
      level: "Good",
      color: "green",
      bgColor: "bg-green-100",
      textColor: "text-green-700",
      icon: ThumbsUp,
      description:
        "Performance is consistent. Clearly meets essential requirements.",
    };
  if (score >= 60)
    return {
      level: "Meet Requirement",
      color: "blue",
      bgColor: "bg-blue-100",
      textColor: "text-blue-700",
      icon: CheckCircle2,
      description:
        "Performance is satisfactory. Meets requirements of the job.",
    };
  if (score >= 40)
    return {
      level: "Need Improvement",
      color: "orange",
      bgColor: "bg-orange-100",
      textColor: "text-orange-700",
      icon: AlertTriangle,
      description:
        "Performance is inconsistent. Meets requirements occasionally.",
    };
  return {
    level: "Unsatisfactory",
    color: "red",
    bgColor: "bg-red-100",
    textColor: "text-red-700",
    icon: XCircle,
    description: "Performance does not meet minimum requirements.",
  };
};

// Helper function for user-friendly status messages
const getStatusMessage = (
  status: string | undefined,
  type: "self" | "appraisal",
) => {
  if (!status) {
    return type === "self"
      ? {
          text: "Not Started",
          color: "text-gray-400",
          bgColor: "bg-gray-100",
          icon: Clock,
        }
      : {
          text: "Not Started",
          color: "text-gray-400",
          bgColor: "bg-gray-100",
          icon: Clock,
        };
  }

  switch (status.toUpperCase()) {
    case "DRAFT":
      return {
        text: "Draft",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
        icon: FileText,
      };
    case "SUBMITTED":
      return {
        text: "Submitted",
        color: "text-green-600",
        bgColor: "bg-green-100",
        icon: CheckCircle2,
      };
    case "LOCKED":
      return {
        text: "Locked",
        color: "text-blue-600",
        bgColor: "bg-blue-100",
        icon: Lock,
      };
    case "REVIEWED":
      return {
        text: "Reviewed",
        color: "text-purple-600",
        bgColor: "bg-purple-100",
        icon: CheckCircle2,
      };
    default:
      return {
        text: status || "Pending",
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        icon: Clock,
      };
  }
};

// Helper to get auth token
const getAuthToken = () => {
  return (
    localStorage.getItem("accessToken") || sessionStorage.getItem("accessToken")
  );
};

// Helper to check if token is expired
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const exp = payload.exp * 1000;
    return Date.now() >= exp;
  } catch {
    return true;
  }
};

interface ExtendedTeamMember {
  employeeId: number;
  employeeName: string;
  employeeStaffNo: string;
  positionName: string;
  departmentName: string;
  selfScore?: number;
  selfResponseId?: number;
  selfTemplateId?: number;
  selfStatus?: string;
  appraisalScore?: number;
  appraisalResponseId?: number;
  appraisalStatus?: string;
  managerComment?: string;
  performanceLevel?: string;
  assignmentId?: number; // ✅ Added for appraisal form
  appraisalTemplateId?: number; // ✅ ADD THIS LINE for appraisal form
  appraisalTemplateName?: string; // ✅ For debugging
}

type SortField = "name" | "selfScore" | "appraisalScore" | "gap" | "status";
type SortOrder = "asc" | "desc";

const TeamPerformanceTab: React.FC = () => {
  const navigate = useNavigate();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Sorting States
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // UI States
  const [selectedMember, setSelectedMember] =
    useState<ExtendedTeamMember | null>(null);
  const [expandedMember, setExpandedMember] = useState<number | null>(null);
  const [isLoadingScores, setIsLoadingScores] = useState(false);

  const { data: activeCycles, isLoading: isLoadingCycles } =
    useGetActiveCyclesQuery();
  const activeCycle = activeCycles?.[0];
  const { data: mySubordinates, isLoading: isLoadingSubs } =
    useGetMySubordinatesQuery();
  const { data: assignments, isLoading: isLoadingAssignments } =
    useGetCycleAssignmentsQuery(activeCycle?.id!, { skip: !activeCycle?.id });

  const [teamMembers, setTeamMembers] = useState<ExtendedTeamMember[]>([]);
  useEffect(() => {
    const fetchTeamData = async () => {
      if (!mySubordinates || !assignments || !activeCycle) {
        return;
      }

      setIsLoadingScores(true);
      const token = getAuthToken();

      // Check token validity
      if (!token) {
        console.error("No token found, redirecting to login");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return;
      }

      if (isTokenExpired(token)) {
        console.error("Token expired, redirecting to login");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
        return;
      }

      // ✅ Use Promise.all for parallel execution
      const fetchPromises = mySubordinates.map(async (sub) => {
        if (sub.isActive === false) return null;

        const appraisalAssignment = assignments.find(
          (a: any) =>
            a.employeeId === sub.subordinateId && a.formType === "APPRAISAL",
        );

        const selfAssignment = assignments.find(
          (a: any) =>
            a.positionName === sub.subordinatePositionName &&
            a.formType === "SELF_ASSESSMENT",
        );

        const member: ExtendedTeamMember = {
          employeeId: sub.subordinateId,
          employeeName: sub.subordinateName || "Unknown",
          employeeStaffNo: sub.subordinateStaffNo || "",
          positionName: sub.subordinatePositionName || "",
          departmentName: sub.subordinateDepartmentName || "",
          appraisalResponseId: appraisalAssignment?.appraisalResponseId,
          appraisalStatus: appraisalAssignment?.appraisalStatus,
          selfResponseId: selfAssignment?.selfAssessmentResponseId,
          selfStatus: selfAssignment?.selfAssessmentStatus,
          assignmentId: appraisalAssignment?.id,
          appraisalTemplateId: appraisalAssignment?.templateId,
        };

        console.log(`🔍 [${sub.subordinateName}] Appraisal Assignment:`, {
          assignmentId: appraisalAssignment?.id,
          templateId: appraisalAssignment?.templateId,
          templateName: appraisalAssignment?.templateName,
          formType: appraisalAssignment?.formType,
        });

        console.log(`🔍 [${sub.subordinateName}] Member created:`, {
          assignmentId: member.assignmentId,
          appraisalTemplateId: member.appraisalTemplateId,
        });

        // ✅ Prepare fetch promises for this member
        const fetchPromisesForMember = [];

        // Fetch appraisal score
        if (member.appraisalResponseId) {
          const appraisalUrl = `http://localhost:8080/api/v1/appraisal/responses/${member.appraisalResponseId}`;
          fetchPromisesForMember.push(
            fetch(appraisalUrl, {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            })
              .then(async (response) => {
                if (response.ok) {
                  const data = await response.json();
                  member.appraisalScore = data.scorePercentage;
                  member.performanceLevel = data.status;
                  member.managerComment = data.comments;
                  member.appraisalStatus = data.status;
                  console.log(
                    `🔍 ${member.employeeName} - appraisalStatus: ${member.appraisalStatus}, score: ${member.appraisalScore}`,
                  );
                } else if (response.status === 401 || response.status === 403) {
                  throw new Error("UNAUTHORIZED");
                }
              })
              .catch((error) => {
                const err = error as Error;
                if (err.message === "UNAUTHORIZED") {
                  throw err;
                }
                console.error("Error fetching appraisal:", error);
              }),
          );
        }

        // Fetch self assessment score
        if (member.selfResponseId) {
          const selfUrl = `http://localhost:8080/api/v1/self-assessment/responses/${member.selfResponseId}`;
          fetchPromisesForMember.push(
            fetch(selfUrl, {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            })
              .then(async (response) => {
                if (response.ok) {
                  const data = await response.json();
                  member.selfScore = data.scorePercentage;
                  member.selfTemplateId = data.templateId;
                  if (data.managerComments) {
                    member.managerComment = data.managerComments;
                  }
                }
              })
              .catch((error) => {
                console.error("Error fetching self assessment:", error);
              }),
          );
        }

        // ✅ Wait for all fetches for this member
        try {
          await Promise.all(fetchPromisesForMember);
        } catch (error) {
          const err = error as Error;
          if (err.message === "UNAUTHORIZED") {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            window.location.href = "/login";
            return null;
          }
        }

        return member;
      });

      // ✅ Wait for all members
      try {
        const results = await Promise.all(fetchPromises);
        const members = results.filter((m) => m !== null);
        setTeamMembers(members);
      } catch (error) {
        const err = error as Error;
        if (err.message === "UNAUTHORIZED") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.location.href = "/login";
          return;
        }
        console.error("Error fetching team data:", error);
      } finally {
        setIsLoadingScores(false);
      }
    };

    fetchTeamData();
  }, [mySubordinates, assignments, activeCycle]);
  // Statistics
  const totalMembers = teamMembers.length;
  const completedAppraisals = teamMembers.filter(
    (m) => m.appraisalScore,
  ).length;
  const pendingAppraisals = totalMembers - completedAppraisals;
  const averageScore =
    totalMembers > 0
      ? teamMembers.reduce((sum, m) => sum + (m.appraisalScore || 0), 0) /
        totalMembers
      : 0;
  const atRiskCount = teamMembers.filter(
    (m) => (m.appraisalScore || 0) < 60,
  ).length;

  // Get unique filter options
  const departments = useMemo(
    () =>
      [
        ...new Set(teamMembers.map((m) => m.departmentName).filter(Boolean)),
      ].sort(),
    [teamMembers],
  );
  const positions = useMemo(
    () =>
      [
        ...new Set(teamMembers.map((m) => m.positionName).filter(Boolean)),
      ].sort(),
    [teamMembers],
  );
  const performanceLevels = [
    "Outstanding",
    "Good",
    "Meet Requirement",
    "Need Improvement",
    "Unsatisfactory",
  ];
  const statusOptions = [
    "Not Started", // No response yet
    "Draft", // ✅ Changed from "In Progress"
    "Submitted",
    "Locked",
    "Reviewed",
  ];
  // Filter and Sort Members
  const filteredAndSortedMembers = useMemo(() => {
    let filtered = teamMembers.filter((m) => {
      const matchesSearch =
        !searchTerm ||
        m.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.employeeStaffNo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept =
        selectedDepartment === "all" || m.departmentName === selectedDepartment;
      const matchesPos =
        selectedPosition === "all" || m.positionName === selectedPosition;

      let matchesLevel = true;
      if (selectedLevel !== "all" && m.appraisalScore) {
        const levelInfo = getLevelInfo(m.appraisalScore);
        matchesLevel = levelInfo.level === selectedLevel;
      } else if (selectedLevel !== "all" && !m.appraisalScore) {
        matchesLevel = false;
      }

      let matchesStatus = true;
      if (selectedStatus !== "all") {
        const statusInfo = getStatusMessage(m.appraisalStatus, "appraisal");
        matchesStatus = statusInfo.text === selectedStatus;
      }

      return (
        matchesSearch &&
        matchesDept &&
        matchesPos &&
        matchesLevel &&
        matchesStatus
      );
    });

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      switch (sortField) {
        case "name":
          aValue = a.employeeName;
          bValue = b.employeeName;
          break;
        case "selfScore":
          aValue = a.selfScore || -1;
          bValue = b.selfScore || -1;
          break;
        case "appraisalScore":
          aValue = a.appraisalScore || -1;
          bValue = b.appraisalScore || -1;
          break;
        case "gap":
          const aGap =
            a.selfScore && a.appraisalScore
              ? Math.abs(a.selfScore - a.appraisalScore)
              : -1;
          const bGap =
            b.selfScore && b.appraisalScore
              ? Math.abs(b.selfScore - b.appraisalScore)
              : -1;
          aValue = aGap;
          bValue = bGap;
          break;
        case "status":
          aValue = a.appraisalStatus || "";
          bValue = b.appraisalStatus || "";
          break;
        default:
          aValue = a.employeeName;
          bValue = b.employeeName;
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    teamMembers,
    searchTerm,
    selectedDepartment,
    selectedPosition,
    selectedLevel,
    selectedStatus,
    sortField,
    sortOrder,
  ]);

  // Pagination
  const totalItems = filteredAndSortedMembers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMembers = filteredAndSortedMembers.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedDepartment,
    selectedPosition,
    selectedLevel,
    selectedStatus,
    sortField,
    sortOrder,
  ]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedDepartment("all");
    setSelectedPosition("all");
    setSelectedLevel("all");
    setSelectedStatus("all");
  };

  const hasActiveFilters =
    searchTerm ||
    selectedDepartment !== "all" ||
    selectedPosition !== "all" ||
    selectedLevel !== "all" ||
    selectedStatus !== "all";

  // ✅ Updated: View Self Assessment (Manager Review)
  const handleViewSelfAssessment = (member: ExtendedTeamMember) => {
    if (member.selfResponseId && member.selfTemplateId && activeCycle) {
      navigate(
        `/self-assessment/manager-review/${activeCycle.id}/${member.selfResponseId}/${member.selfTemplateId}?from=performance&tab=team`,
      );
    } else {
      setToast({
        message: `Self assessment form is not available for ${member.employeeName}`,
        type: "info",
      });
    }
  };

  // ✅ NEW: Handle Appraisal Form (Start Appraisal)
  const handleStartAppraisal = (member: ExtendedTeamMember) => {
    console.log("🔍 Starting Appraisal with assignment data:", {
      employeeName: member.employeeName,
      assignmentId: member.assignmentId,
      cycleId: activeCycle?.id,
      appraisalTemplateId: member.appraisalTemplateId,
      appraisalTemplateName: member.appraisalTemplateName,
    });

    if (!member.assignmentId) {
      setToast({
        message: `No appraisal assignment found for ${member.employeeName}`,
        type: "error",
      });
      return;
    }

    if (!member.appraisalTemplateId) {
      setToast({
        message: `No form template assigned for ${member.employeeName}. Please contact HR.`,
        type: "error",
      });
      return;
    }

    if (!activeCycle?.id) {
      setToast({
        message: "No active appraisal cycle found",
        type: "error",
      });
      return;
    }

    // Use the template ID from the assignment
    navigate(
      `/appraisal/submit/${activeCycle.id}/${member.assignmentId}/${member.appraisalTemplateId}`,
    );
  };

  // ✅ Keep for existing appraisal results
  const handleViewAppraisalResult = (member: ExtendedTeamMember) => {
    if (member.appraisalResponseId && member.assignmentId && activeCycle) {
      navigate(
        `/appraisal/submit/${activeCycle.id}/${member.assignmentId}/${member.appraisalTemplateId}/${member.employeeId}?from=performance&tab=team`,
      );
    } else {
      setToast({
        message: "Appraisal result is not available yet",
        type: "info",
      });
    }
  };

  const toggleExpand = (memberId: number) => {
    setExpandedMember(expandedMember === memberId ? null : memberId);
  };

  const isLoading =
    isLoadingSubs || isLoadingAssignments || isLoadingCycles || isLoadingScores;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Title */}
      <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
        <Users className="w-5 h-5 text-blue-500" />
        <h2 className="text-lg font-semibold text-gray-800">
          Team Performance Dashboard
        </h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <p className="text-xs text-blue-600">Team Members</p>
          </div>
          <p className="text-2xl font-bold text-blue-700">{totalMembers}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <p className="text-xs text-green-600">Completed</p>
          </div>
          <p className="text-2xl font-bold text-green-700">
            {completedAppraisals}
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-3 border border-yellow-200">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-600" />
            <p className="text-xs text-yellow-600">Pending</p>
          </div>
          <p className="text-2xl font-bold text-yellow-700">
            {pendingAppraisals}
          </p>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <p className="text-xs text-purple-600">Team Average</p>
          </div>
          <p className="text-2xl font-bold text-purple-700">
            {totalMembers > 0 ? `${averageScore.toFixed(1)}%` : "No data yet"}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-3 border border-red-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <p className="text-xs text-red-600">At Risk (&lt;60%)</p>
          </div>
          <p className="text-2xl font-bold text-red-700">{atRiskCount}</p>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <p className="text-sm font-medium text-gray-700">Filters</p>
            {hasActiveFilters && (
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Active Filters
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or staff no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Department Filter */}
          <div className="relative">
            <Building2 className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Position Filter */}
          <div className="relative">
            <Briefcase className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <select
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Positions</option>
              {positions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Performance Level Filter */}
          <div className="relative">
            <Trophy className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Levels</option>
              {performanceLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full pl-7 pr-2 py-1.5 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mt-3 pt-2 border-t border-gray-100">
            {searchTerm && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full">
                Search: {searchTerm}
                <button
                  onClick={() => setSearchTerm("")}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            )}
            {selectedDepartment !== "all" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full">
                Dept: {selectedDepartment}
                <button
                  onClick={() => setSelectedDepartment("all")}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            )}
            {selectedPosition !== "all" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full">
                Position: {selectedPosition}
                <button
                  onClick={() => setSelectedPosition("all")}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            )}
            {selectedLevel !== "all" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full">
                Level: {selectedLevel}
                <button
                  onClick={() => setSelectedLevel("all")}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            )}
            {selectedStatus !== "all" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 rounded-full">
                Status: {selectedStatus}
                <button
                  onClick={() => setSelectedStatus("all")}
                  className="hover:text-red-500"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Count & Items Per Page */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          Showing {startIndex + 1} to{" "}
          {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} team
          members
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Show:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="px-2 py-1 text-xs border rounded-md"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Team Members List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {/* Table Header with Sort */}
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 grid grid-cols-12 gap-2 text-xs font-medium text-gray-500">
          <div
            className="col-span-4 flex items-center gap-1 cursor-pointer"
            onClick={() => handleSort("name")}
          >
            Employee
            <ArrowUpDown className="w-3 h-3" />
          </div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer"
            onClick={() => handleSort("selfScore")}
          >
            Self Score
            <ArrowUpDown className="w-3 h-3" />
          </div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer"
            onClick={() => handleSort("appraisalScore")}
          >
            Appraisal
            <ArrowUpDown className="w-3 h-3" />
          </div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer"
            onClick={() => handleSort("gap")}
          >
            Gap
            <ArrowUpDown className="w-3 h-3" />
          </div>
          <div
            className="col-span-2 flex items-center gap-1 cursor-pointer"
            onClick={() => handleSort("status")}
          >
            Status
            <ArrowUpDown className="w-3 h-3" />
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {paginatedMembers.map((member) => {
            const levelInfo = member.appraisalScore
              ? getLevelInfo(member.appraisalScore)
              : null;
            const isExpanded = expandedMember === member.employeeId;
            const gap =
              member.selfScore && member.appraisalScore
                ? Math.abs(member.selfScore - member.appraisalScore)
                : null;
            const isSelfHigher =
              member.selfScore && member.appraisalScore
                ? member.selfScore > member.appraisalScore
                : false;
            const appraisalStatusInfo = getStatusMessage(
              member.appraisalStatus,
              "appraisal",
            );
            const selfStatusInfo = getStatusMessage(member.selfStatus, "self");
            const StatusIcon = appraisalStatusInfo.icon;

            return (
              <div
                key={member.employeeId}
                className="hover:bg-gray-50 transition-colors"
              >
                {/* Main Row */}
                <div
                  className="px-4 py-3 grid grid-cols-12 gap-2 items-center cursor-pointer"
                  onClick={() => toggleExpand(member.employeeId)}
                >
                  {/* Employee Info */}
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800 text-sm truncate">
                        {member.employeeName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {member.employeeStaffNo}
                      </p>
                    </div>
                  </div>

                  {/* Self Score */}
                  <div className="col-span-2">
                    {member.selfScore ? (
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-purple-600">
                          {member.selfScore}%
                        </span>
                        <span className={`text-xs ${selfStatusInfo.color}`}>
                          {selfStatusInfo.text}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">
                        Not started yet
                      </span>
                    )}
                  </div>

                  {/* Appraisal Score */}
                  <div className="col-span-2">
                    {member.appraisalScore ? (
                      <div className="flex flex-col">
                        <span
                          className={`text-sm font-semibold ${levelInfo?.textColor}`}
                        >
                          {member.appraisalScore}%
                        </span>
                        <span
                          className={`text-xs ${appraisalStatusInfo.color}`}
                        >
                          {appraisalStatusInfo.text}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">
                        Pending review
                      </span>
                    )}
                  </div>

                  {/* Gap */}
                  <div className="col-span-2">
                    {gap !== null ? (
                      <div
                        className={`flex items-center gap-1 ${gap > 20 ? "text-red-500" : gap > 10 ? "text-orange-500" : "text-green-500"}`}
                      >
                        <span className="text-sm font-medium">
                          {gap.toFixed(1)}%
                        </span>
                        <span className="text-xs">
                          {isSelfHigher ? "↑" : "↓"}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </div>

                  {/* Status */}
                  <div className="col-span-2 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${appraisalStatusInfo.bgColor} ${appraisalStatusInfo.color}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {appraisalStatusInfo.text}
                    </span>
                    <button className="p-1 text-gray-400">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 py-4 bg-gray-50 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left Column - Scores */}
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-purple-50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs text-purple-600 font-medium">
                                Self Assessment
                              </p>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full ${selfStatusInfo.bgColor} ${selfStatusInfo.color}`}
                              >
                                {selfStatusInfo.text}
                              </span>
                            </div>
                            <p className="text-2xl font-bold text-purple-700">
                              {member.selfScore
                                ? `${member.selfScore}%`
                                : "Not started"}
                            </p>
                            {!member.selfScore && (
                              <p className="text-xs text-purple-500 mt-1">
                                Waiting for employee to submit
                              </p>
                            )}
                          </div>
                          <div className="bg-blue-50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs text-blue-600 font-medium">
                                Manager Appraisal
                              </p>
                              <span
                                className={`text-xs px-2 py-0.5 rounded-full ${appraisalStatusInfo.bgColor} ${appraisalStatusInfo.color}`}
                              >
                                {appraisalStatusInfo.text}
                              </span>
                            </div>
                            <p className="text-2xl font-bold text-blue-700">
                              {member.appraisalScore
                                ? `${member.appraisalScore}%`
                                : "Not evaluated"}
                            </p>
                            {!member.appraisalScore && member.selfScore && (
                              <p className="text-xs text-blue-500 mt-1">
                                Ready for your review
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Gap Analysis */}
                        {member.selfScore && member.appraisalScore && (
                          <div
                            className={`rounded-lg p-3 ${gap && gap > 20 ? "bg-red-50" : "bg-amber-50"}`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-amber-600" />
                              <p className="text-xs font-medium text-amber-600">
                                Score Gap Analysis
                              </p>
                            </div>
                            <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                              <div
                                className="absolute h-2 bg-purple-500 rounded-full"
                                style={{ width: `${member.selfScore}%` }}
                              />
                              <div
                                className="absolute h-2 bg-blue-500 rounded-full opacity-60"
                                style={{ width: `${member.appraisalScore}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs mb-2">
                              <span className="text-purple-600">
                                Self: {member.selfScore}%
                              </span>
                              <span className="text-blue-600">
                                Manager: {member.appraisalScore}%
                              </span>
                            </div>
                            <p className="text-xs">
                              {gap && gap > 20
                                ? `⚠️ Large gap of ${gap.toFixed(1)}% - Schedule a calibration meeting`
                                : gap && gap > 10
                                  ? `📊 Moderate gap of ${gap.toFixed(1)}% - Consider discussion`
                                  : `✅ Well aligned with ${gap?.toFixed(1)}% gap`}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right Column - Info & Actions */}
                      <div className="space-y-3">
                        {/* Position & Department */}
                        <div className="bg-white rounded-lg p-3 border border-gray-100">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-xs text-gray-500">Position</p>
                              <p className="text-sm font-medium text-gray-800">
                                {member.positionName || "Not assigned"}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">
                                Department
                              </p>
                              <p className="text-sm font-medium text-gray-800">
                                {member.departmentName || "Not assigned"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Performance Level */}
                        {member.appraisalScore && levelInfo && (
                          <div
                            className={`rounded-lg p-3 ${levelInfo.bgColor}`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <levelInfo.icon
                                className={`w-4 h-4 ${levelInfo.textColor}`}
                              />
                              <p className="text-xs font-medium text-gray-600">
                                Performance Level
                              </p>
                            </div>
                            <p
                              className={`font-bold text-base ${levelInfo.textColor}`}
                            >
                              {levelInfo.level}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                              {levelInfo.description}
                            </p>
                          </div>
                        )}

                        {/* Manager Comment - FROM SELF ASSESSMENT */}
                        {member.managerComment && (
                          <div className="bg-pink-50 rounded-lg p-3 border border-pink-100">
                            <div className="flex items-center gap-2 mb-1">
                              <MessageSquare className="w-3.5 h-3.5 text-pink-500" />
                              <p className="text-xs font-medium text-pink-600">
                                Manager's Comment on Self Assessment
                              </p>
                            </div>
                            <p className="text-sm text-gray-700 italic line-clamp-2">
                              "{member.managerComment}"
                            </p>
                          </div>
                        )}
                        {/* Action Buttons */}
                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          {/* Self Assessment Button */}
                          {member.selfResponseId ? (
                            <button
                              onClick={() => handleViewSelfAssessment(member)}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-xs font-medium transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              {member.selfScore
                                ? "Review Self Form"
                                : "View Self Form"}
                            </button>
                          ) : (
                            <div className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-400 rounded-md text-xs text-center">
                              No self form yet
                            </div>
                          )}

                          {/* ✅ Appraisal Button - Priority: responseId first, then assignmentId */}
                          {member.appraisalResponseId ? (
                            // Already has response - show results (read-only)
                            <button
                              onClick={() => handleViewAppraisalResult(member)}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs font-medium transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View Results
                            </button>
                          ) : member.assignmentId ? (
                            // Has assignment but no response yet - start new appraisal
                            <button
                              onClick={() => handleStartAppraisal(member)}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 text-xs font-medium transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Start Appraisal
                            </button>
                          ) : member.selfScore ? (
                            // No assignment yet
                            <div className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-400 rounded-md text-xs text-center">
                              No appraisal yet
                            </div>
                          ) : (
                            <div className="flex-1 px-3 py-1.5 bg-gray-100 text-gray-400 rounded-md text-xs text-center">
                              Pending
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredAndSortedMembers.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No team members found</p>
            <p className="text-xs mt-1">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between py-3">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 text-sm rounded-md transition-colors ${
                    currentPage === pageNum
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default TeamPerformanceTab;
