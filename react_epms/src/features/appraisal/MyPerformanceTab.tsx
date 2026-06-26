import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  useGetMyPerformanceQuery,
  useGetPerformanceHistoryQuery,
} from "./appraisalApi";
import type { PerformanceHistoryDTO } from "./appraisalTypes";
import {
  Loader2,
  Eye,
  Trophy,
  Calendar,
  TrendingUp,
  AlertCircle,
  User,
  PenTool,
  Target,
  ThumbsUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  X,
  FileText,
  MessageSquare,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Toast from "../../components/Toast";

// Helper function to get level info
const getLevelInfo = (score: number) => {
  if (score >= 86)
    return {
      level: "Outstanding",
      color: "amber",
      icon: Trophy,
      description: "Performance exceptional and far exceeds expectations.",
    };
  if (score >= 71)
    return {
      level: "Good",
      color: "green",
      icon: ThumbsUp,
      description:
        "Performance is consistent. Clearly meets essential requirements.",
    };
  if (score >= 60)
    return {
      level: "Meet Requirement",
      color: "blue",
      icon: CheckCircle2,
      description:
        "Performance is satisfactory. Meets requirements of the job.",
    };
  if (score >= 40)
    return {
      level: "Need Improvement",
      color: "orange",
      icon: AlertTriangle,
      description:
        "Performance is inconsistent. Meets requirements occasionally.",
    };
  return {
    level: "Unsatisfactory",
    color: "red",
    icon: XCircle,
    description: "Performance does not meet minimum requirements.",
  };
};

const scoreExplanations = [
  {
    minScore: 86,
    maxScore: 100,
    label: "Outstanding",
    color: "amber",
    description: "Performance exceptional and far exceeds expectations.",
  },
  {
    minScore: 71,
    maxScore: 85,
    label: "Good",
    color: "green",
    description:
      "Performance is consistent. Clearly meets essential requirements.",
  },
  {
    minScore: 60,
    maxScore: 70,
    label: "Meet Requirement",
    color: "blue",
    description: "Performance is satisfactory. Meets requirements of the job.",
  },
  {
    minScore: 40,
    maxScore: 59,
    label: "Need Improvement",
    color: "orange",
    description:
      "Performance is inconsistent. Meets requirements occasionally.",
  },
  {
    minScore: 0,
    maxScore: 39,
    label: "Unsatisfactory",
    color: "red",
    description: "Performance does not meet minimum requirements.",
  },
];

// Format gap to 1 decimal place
const formatGap = (gap: number): string => {
  return gap.toFixed(1);
};

// Progress bar with animation
const AnimatedProgressBar: React.FC<{ percentage: number; color: string }> = ({
  percentage,
  color,
}) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
      <div
        className={`h-2 bg-${color}-600 rounded-full transition-all duration-1000 ease-out`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
};

// Extended interface for current cycle with response IDs
interface ExtendedCycleDTO {
  cycleId: number;
  cycleName: string;
  startDate: string;
  endDate: string;
  selfAssessmentScore?: number | null;
  appraisalScore?: number | null;
  performanceLevel?: string | null;
  selfAssessmentResponseId?: number | null;
  appraisalResponseId?: number | null;
  selfAssessmentTemplateId?: number | null;
  managerComment?: string | null;
}

const MyPerformanceTab: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const employeeId = user?.id;

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [selectedCycle, setSelectedCycle] =
    useState<PerformanceHistoryDTO | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Filter and Pagination State
  const [searchTerm, setSearchTerm] = useState("");
  const [filterYear, setFilterYear] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // ✅ ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const {
    data: myPerformance,
    isLoading: isLoadingMy,
    error: myError,
  } = useGetMyPerformanceQuery(undefined, {
    skip: !employeeId,
  });

  const {
    data: historyData,
    isLoading: isLoadingHistory,
    error: historyError,
  } = useGetPerformanceHistoryQuery(employeeId!, {
    skip: !employeeId,
  });

  const isLoading = isLoadingMy || isLoadingHistory;

  // ✅ Move all other hooks before conditional returns
  const history = historyData || [];
  const currentCycle = myPerformance?.currentCycle as ExtendedCycleDTO | null;

  // Get available years for filter
  const availableYears = [
    ...new Set(history.map((item) => new Date(item.startDate).getFullYear())),
  ].sort((a, b) => b - a);

  // Filter history by search term and year
  const filteredHistory = history.filter((item) => {
    if (filterYear !== "all") {
      const itemYear = new Date(item.startDate).getFullYear().toString();
      if (itemYear !== filterYear) return false;
    }
    if (searchTerm.trim() !== "") {
      return item.cycleName.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const totalItems = filteredHistory.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHistory = filteredHistory.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterYear, itemsPerPage]);

  // Get response IDs from history for current cycle
  const getCurrentCycleResponseIds = () => {
    if (!currentCycle)
      return {
        selfId: null,
        appraisalId: null,
        templateId: null,
        managerComment: null,
      };
    const historyItem = history.find((h) => h.cycleId === currentCycle.cycleId);
    return {
      selfId:
        historyItem?.selfAssessmentResponseId ||
        (currentCycle as any)?.selfAssessmentResponseId ||
        null,
      appraisalId:
        historyItem?.appraisalResponseId ||
        (currentCycle as any)?.appraisalResponseId ||
        null,
      templateId:
        historyItem?.selfAssessmentTemplateId ||
        (currentCycle as any)?.selfAssessmentTemplateId ||
        null,
      managerComment:
        (currentCycle as any)?.managerComment ||
        historyItem?.managerComment ||
        null,
    };
  };

  const { selfId, appraisalId, templateId, managerComment } =
    getCurrentCycleResponseIds();

  const currentSelfScore = currentCycle?.selfAssessmentScore;
  const currentAppraisalScore = currentCycle?.appraisalScore;
  const currentGap =
    currentSelfScore && currentAppraisalScore
      ? Math.abs(currentSelfScore - currentAppraisalScore)
      : null;
  const currentIsSelfHigher =
    currentSelfScore && currentAppraisalScore
      ? currentSelfScore > currentAppraisalScore
      : false;

  // Event handlers
  const handleViewDetail = (cycle: PerformanceHistoryDTO) => {
    setSelectedCycle(cycle);
    setShowDetailModal(true);
  };
  const handleGoToPending = () => {
    navigate("/appraisal/pending");
  };

  const handleViewSelfAssessmentForm = () => {
    if (currentCycle && selfId && templateId) {
      navigate(
        `/my-self-assessment/submit/${currentCycle.cycleId}/${selfId}/${templateId}?from=performance&tab=my`,
      );
    } else {
      setToast({ message: "Self assessment not available", type: "info" });
    }
  };
  const formatDate = (dateString: string): string => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return dateString;
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const year = date.getFullYear();
      return `${month}-${day}-${year}`;
    } catch {
      return dateString;
    }
  };
  const handleViewSelfAssessmentFromHistory = (
    cycle: PerformanceHistoryDTO,
  ) => {
    if (cycle.selfAssessmentResponseId && cycle.selfAssessmentTemplateId) {
      // ✅ Add from=performance&tab=my
      navigate(
        `/my-self-assessment/submit/${cycle.cycleId}/${cycle.selfAssessmentResponseId}/${cycle.selfAssessmentTemplateId}?from=performance&tab=my`,
      );
    } else {
      setToast({ message: "Self assessment not available", type: "info" });
    }
  };

  const handleViewAppraisalResult = (responseId: number) => {
    if (responseId) {
      // ✅ Add from=performance&tab=my
      navigate(`/appraisal-results/${responseId}?from=performance&tab=my`);
    } else {
      setToast({ message: "Appraisal result not available", type: "info" });
    }
  };

  const handleViewAppraisalResultFromHistory = (
    cycle: PerformanceHistoryDTO,
  ) => {
    if (cycle.appraisalResponseId) {
      // ✅ Add from=performance&tab=my
      navigate(
        `/appraisal-results/${cycle.appraisalResponseId}?from=performance&tab=my`,
      );
    } else {
      setToast({ message: "Appraisal result not available", type: "info" });
    }
  };

  const isSelfAssessmentPending = () => {
    return currentCycle && !currentCycle.selfAssessmentScore;
  };

  const isAppraisalPending = () => {
    return currentCycle && !currentCycle.appraisalScore;
  };

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // ✅ NOW we can do conditional returns AFTER all hooks
  if (myError || historyError) {
    console.error("API Errors:", { myError, historyError });
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-[#044f76]" />
      </div>
    );
  }

  // ✅ Rest of your JSX return here (same as before)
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
        <Trophy className="w-5 h-5 text-amber-500" />
        <h2 className="text-lg font-semibold text-gray-800">
          My Performance Summary
        </h2>
      </div>

      {/* Current Cycle - Self vs Appraisal Cards */}
      {currentCycle && (
        <>
          {/* ✅ Add this line to show cycle date range */}
          <div className="text-center mb-2">
            <p className="text-xs text-gray-500">
              {formatDate(currentCycle.startDate)} →{" "}
              {formatDate(currentCycle.endDate)}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Self Assessment Card */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-purple-800 text-sm">
                    📝 Self Assessment
                  </h3>
                  <p className="text-xs text-purple-500">
                    Your self evaluation
                  </p>
                </div>
                <button
                  onClick={
                    currentSelfScore
                      ? handleViewSelfAssessmentForm
                      : handleGoToPending
                  }
                  className={`flex items-center gap-1 px-2 py-0.5 text-xs rounded-md transition-colors ${
                    currentSelfScore
                      ? "bg-white text-purple-600 hover:bg-purple-50 border border-purple-200"
                      : "bg-amber-600 text-white hover:bg-amber-700"
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  {currentSelfScore ? "View Form" : "Go to Pending"}
                </button>
              </div>
              {currentSelfScore ? (
                <>
                  <div className="flex items-baseline gap-2 mt-2">
                    <p className="text-3xl font-bold text-purple-700">
                      {currentSelfScore}%
                    </p>
                    <span
                      className={`text-xs font-medium bg-${getLevelInfo(currentSelfScore).color}-100 text-${getLevelInfo(currentSelfScore).color}-600 px-2 py-0.5 rounded-full`}
                    >
                      {getLevelInfo(currentSelfScore).level}
                    </span>
                  </div>
                  <div className="mt-2">
                    <AnimatedProgressBar
                      percentage={currentSelfScore}
                      color="purple"
                    />
                  </div>
                </>
              ) : (
                <div className="text-center py-3">
                  <p className="text-purple-500 text-sm">Not submitted yet</p>
                  <p className="text-xs text-purple-400 mt-0.5">
                    Click "Start" to begin
                  </p>
                </div>
              )}
            </div>

            {/* Manager Appraisal Card */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200 shadow-sm">
              <div>
                <h3 className="font-semibold text-blue-800 text-sm">
                  ⭐ Manager Appraisal
                </h3>
                <p className="text-xs text-blue-500">Manager's evaluation</p>
              </div>
              {currentAppraisalScore ? (
                <>
                  <div className="flex items-baseline gap-2 mt-2">
                    <p className="text-3xl font-bold text-blue-700">
                      {currentAppraisalScore}%
                    </p>
                    <span
                      className={`text-xs font-medium bg-${getLevelInfo(currentAppraisalScore).color}-100 text-${getLevelInfo(currentAppraisalScore).color}-600 px-2 py-0.5 rounded-full`}
                    >
                      {getLevelInfo(currentAppraisalScore).level}
                    </span>
                  </div>
                  <div className="mt-2">
                    <AnimatedProgressBar
                      percentage={currentAppraisalScore}
                      color="blue"
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-blue-500">
                    <span>
                      Status: {currentCycle.performanceLevel || "Completed"}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center py-3">
                  <p className="text-blue-500 text-sm">Pending evaluation</p>
                  {currentSelfScore && (
                    <p className="text-xs text-blue-400 mt-0.5">
                      Waiting for manager
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Manager Comment Section */}
          {managerComment && (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <MessageSquare className="w-4 h-4 text-pink-500" />
                <h3 className="font-semibold text-gray-800 text-sm">
                  Manager's Feedback
                </h3>
              </div>
              <p className="text-gray-700 italic text-sm bg-white p-2 rounded border border-gray-100">
                "{managerComment}"
              </p>
            </div>
          )}

          {/* Gap Analysis for Current Cycle */}
          {currentSelfScore && currentAppraisalScore && (
            <div className="bg-white rounded-lg border border-amber-200 p-3 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-gray-800 text-sm">
                  Self vs Manager Gap Analysis
                </h3>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-purple-600">
                      Self: {currentSelfScore}%
                    </span>
                    <span className="text-blue-600">
                      Manager: {currentAppraisalScore}%
                    </span>
                  </div>
                  <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="absolute h-2 bg-purple-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${currentSelfScore}%` }}
                    />
                    <div
                      className="absolute h-2 bg-blue-500 rounded-full opacity-60 transition-all duration-1000 ease-out"
                      style={{ width: `${currentAppraisalScore}%` }}
                    />
                  </div>
                </div>
                <div
                  className={`flex items-center gap-2 p-2 rounded-md ${currentGap && currentGap > 20 ? "bg-red-50" : "bg-amber-50"}`}
                >
                  <AlertCircle
                    className={`w-3 h-3 ${currentGap && currentGap > 20 ? "text-red-500" : "text-amber-500"}`}
                  />
                  <p className="text-xs">
                    Gap: {currentGap ? formatGap(currentGap) : "0"}% -{" "}
                    {currentIsSelfHigher
                      ? "Self higher than manager"
                      : "Manager higher than self"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Waiting Messages */}
          {isSelfAssessmentPending() && (
            <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                <p className="text-sm font-medium text-yellow-700">
                  Self Assessment Not Started
                </p>
              </div>
            </div>
          )}

          {isAppraisalPending() && currentSelfScore && (
            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                <p className="text-sm font-medium text-blue-700">
                  Waiting for Manager Appraisal
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Performance History with Filters and Pagination */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <h3 className="font-semibold text-gray-800 text-sm">
                Performance History
              </h3>
              <span className="text-xs text-gray-400">
                ({totalItems} cycles)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Show:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-2 py-1 text-xs border rounded-md focus:ring-2 focus:ring-indigo-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mt-3">
            <div className="flex-1 relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by cycle name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 text-xs border rounded-md focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-3 py-1.5 text-xs border rounded-md focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Years</option>
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          {totalItems > 0 && (
            <div className="text-xs text-gray-500 mt-2">
              Showing {startIndex + 1} to {Math.min(endIndex, totalItems)} of{" "}
              {totalItems} cycles
            </div>
          )}
        </div>

        {totalItems === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <Calendar className="w-10 h-10 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No performance history available</p>
            <p className="text-xs mt-1">
              {searchTerm || filterYear !== "all"
                ? "Try adjusting your search or filter"
                : "Complete an appraisal cycle to see your history here"}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {paginatedHistory.map((item, idx) => {
                const finalScore = item.finalScore || item.appraisalScore;
                const levelInfo = finalScore
                  ? getLevelInfo(finalScore)
                  : { level: "N/A", color: "gray", icon: Trophy };
                const LevelIcon = levelInfo.icon;
                return (
                  <div
                    key={idx}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-${levelInfo.color}-100`}
                      >
                        <LevelIcon
                          className={`w-4 h-4 text-${levelInfo.color}-500`}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">
                          {item.cycleName}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap mt-0.5">
                          <span className="text-xs text-gray-500">
                            {formatDate(item.startDate)} →{" "}
                            {formatDate(item.endDate)}
                          </span>

                          {finalScore && (
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${levelInfo.color}-100 text-${levelInfo.color}-700`}
                            >
                              {levelInfo.level} - {finalScore}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {item.selfAssessmentResponseId && (
                        <button
                          onClick={() =>
                            handleViewSelfAssessmentFromHistory(item)
                          }
                          className="flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors"
                        >
                          <FileText className="w-3 h-3" />
                          Self
                        </button>
                      )}
                      {item.appraisalResponseId && (
                        <button
                          onClick={() =>
                            handleViewAppraisalResultFromHistory(item)
                          }
                          className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          Result
                        </button>
                      )}
                      <button
                        onClick={() => handleViewDetail(item)}
                        className="flex items-center gap-1 px-2 py-1 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all"
                      >
                        <Eye className="w-3 h-3" />
                        Detail
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-2 py-1 text-xs border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-3 h-3" />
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
                          onClick={() => goToPage(pageNum)}
                          className={`w-6 h-6 text-xs rounded-md transition-colors ${
                            currentPage === pageNum
                              ? "bg-indigo-600 text-white"
                              : "hover:bg-gray-200"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-2 py-1 text-xs border rounded-md hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Score Explanation Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle className="w-4 h-4 text-purple-500" />
          <h3 className="font-semibold text-gray-800 text-sm">
            Score Explanation
          </h3>
        </div>
        <div className="space-y-1">
          {scoreExplanations.map((exp, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 p-1 rounded-md hover:bg-gray-50 transition-colors"
            >
              <div
                className={`w-20 text-center px-2 py-0.5 rounded-full text-xs font-medium bg-${exp.color}-100 text-${exp.color}-700`}
              >
                {exp.minScore}-{exp.maxScore}%
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-800">{exp.label}</p>
                <p className="text-xs text-gray-500">{exp.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedCycle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  {selectedCycle.cycleName}
                </h3>
                <p className="text-sm text-gray-500">
                  {formatDate(selectedCycle.startDate)} →{" "}
                  {formatDate(selectedCycle.endDate)}
                </p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-purple-600" />
                    <p className="text-xs text-purple-600 font-medium">
                      Self Assessment
                    </p>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-purple-700">
                      {selectedCycle.selfAssessmentScore || "N/A"}%
                    </p>
                    {selectedCycle.selfAssessmentScore && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedCycle.selfAssessmentScore).color}-100 text-${getLevelInfo(selectedCycle.selfAssessmentScore).color}-700`}
                      >
                        {getLevelInfo(selectedCycle.selfAssessmentScore).level}
                      </span>
                    )}
                  </div>
                  {selectedCycle.selfAssessmentScore && (
                    <div className="mt-2">
                      <AnimatedProgressBar
                        percentage={selectedCycle.selfAssessmentScore}
                        color="purple"
                      />
                    </div>
                  )}
                </div>
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <PenTool className="w-4 h-4 text-blue-600" />
                    <p className="text-xs text-blue-600 font-medium">
                      Manager Appraisal
                    </p>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-blue-700">
                      {selectedCycle.appraisalScore || "N/A"}%
                    </p>
                    {selectedCycle.appraisalScore && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full bg-${getLevelInfo(selectedCycle.appraisalScore).color}-100 text-${getLevelInfo(selectedCycle.appraisalScore).color}-700`}
                      >
                        {getLevelInfo(selectedCycle.appraisalScore).level}
                      </span>
                    )}
                  </div>
                  {selectedCycle.appraisalScore && (
                    <div className="mt-2">
                      <AnimatedProgressBar
                        percentage={selectedCycle.appraisalScore}
                        color="blue"
                      />
                    </div>
                  )}
                </div>
              </div>

              {selectedCycle.managerComment && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-pink-500" />
                    <p className="text-xs font-medium text-gray-600">
                      Manager's Feedback
                    </p>
                  </div>
                  <p className="text-gray-700 italic">
                    "{selectedCycle.managerComment}"
                  </p>
                </div>
              )}

              {selectedCycle.selfAssessmentScore &&
                selectedCycle.appraisalScore && (
                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-4 h-4 text-amber-600" />
                      <p className="text-xs font-medium text-amber-600">
                        Gap Analysis
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-purple-600">
                          Self: {selectedCycle.selfAssessmentScore}%
                        </span>
                        <span className="text-blue-600">
                          Manager: {selectedCycle.appraisalScore}%
                        </span>
                      </div>
                      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="absolute h-2 bg-purple-500 rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${selectedCycle.selfAssessmentScore}%`,
                          }}
                        />
                        <div
                          className="absolute h-2 bg-blue-500 rounded-full opacity-60 transition-all duration-1000 ease-out"
                          style={{ width: `${selectedCycle.appraisalScore}%` }}
                        />
                      </div>
                      <p className="text-sm font-medium">
                        Gap:{" "}
                        {Math.abs(
                          selectedCycle.selfAssessmentScore -
                            selectedCycle.appraisalScore,
                        ).toFixed(1)}
                        % -{" "}
                        {selectedCycle.selfAssessmentScore >
                        selectedCycle.appraisalScore
                          ? "Self assessment higher"
                          : "Manager rating higher"}
                      </p>
                    </div>
                  </div>
                )}

              {selectedCycle.performanceLevel && (
                <div
                  className={`rounded-xl p-4 border bg-${getLevelInfo(selectedCycle.finalScore || selectedCycle.appraisalScore || 0).color}-50`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-gray-500" />
                    <p className="text-xs text-gray-500">Performance Level</p>
                  </div>
                  <p className="font-bold text-gray-800 text-lg">
                    {selectedCycle.performanceLevel}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {
                      getLevelInfo(
                        selectedCycle.finalScore ||
                          selectedCycle.appraisalScore ||
                          0,
                      ).description
                    }
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                {selectedCycle.selfAssessmentResponseId && (
                  <button
                    onClick={() =>
                      handleViewSelfAssessmentFromHistory(selectedCycle)
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-sm font-medium"
                  >
                    <FileText className="w-4 h-4" />
                    View Self Assessment
                  </button>
                )}
                {/* {selectedCycle.appraisalResponseId && (
                  <button
                    onClick={() =>
                      handleViewAppraisalResultFromHistory(selectedCycle)
                    }
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    View Appraisal Result
                  </button>
                )} */}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <HelpCircle className="w-4 h-4 text-purple-500" />
                  <h3 className="font-semibold text-gray-800">
                    Score Explanation
                  </h3>
                </div>
                <div className="space-y-2">
                  {scoreExplanations.map((exp, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-lg p-2 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-full bg-${exp.color}-100 text-${exp.color}-700`}
                        >
                          {exp.minScore}-{exp.maxScore}%
                        </span>
                        <span className="text-sm font-medium text-gray-800">
                          {exp.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {exp.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPerformanceTab;
