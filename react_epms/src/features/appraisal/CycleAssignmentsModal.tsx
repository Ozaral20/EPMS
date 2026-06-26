
import React, { useState, useMemo, useCallback } from "react";
import {
  X,
  Loader2,
  Layers,
  FileText,
  ClipboardList,
  Building2,
  Calendar,
  Clock,
  User,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Info,
  Briefcase,
} from "lucide-react";
import { useGetCycleAssignmentsQuery } from "./appraisalApi";
import type { AppraisalCycle, CycleAssignment } from "./appraisalTypes";
import {formatDate} from "../../utils/dateUtils";
interface CycleAssignmentsModalProps {
  cycle: AppraisalCycle;
  onClose: () => void;
}

const CycleAssignmentsModal: React.FC<CycleAssignmentsModalProps> = ({
  cycle,
  onClose,
}) => {
  const { data: assignments, isLoading } = useGetCycleAssignmentsQuery(
    cycle.id,
  );

  const [expandedPositions, setExpandedPositions] = useState<Set<number>>(
    new Set(),
  );

  // ==================== GROUP BY POSITION ====================
  const groupedByPosition = useMemo(() => {
    if (!assignments || assignments.length === 0) return [];

    const groupMap = new Map<
      number,
      {
        positionId: number;
        positionName: string;
        appraisalForms: CycleAssignment[];
        selfAssessmentForms: CycleAssignment[];
      }
    >();

    for (const assignment of assignments) {
      const positionId = assignment.positionId;

      if (!groupMap.has(positionId)) {
        groupMap.set(positionId, {
          positionId: positionId,
          positionName: assignment.positionName || `Position #${positionId}`,
          appraisalForms: [],
          selfAssessmentForms: [],
        });
      }

      const group = groupMap.get(positionId)!;

      if (assignment.formType === "APPRAISAL") {
        group.appraisalForms.push(assignment);
      } else if (assignment.formType === "SELF_ASSESSMENT") {
        group.selfAssessmentForms.push(assignment);
      }
    }

    return Array.from(groupMap.values());
  }, [assignments]);

  // ==================== EXPAND/COLLAPSE ====================
  const allExpanded = useMemo(() => {
    return (
      groupedByPosition.length > 0 &&
      expandedPositions.size === groupedByPosition.length
    );
  }, [expandedPositions.size, groupedByPosition.length]);

  // Toggle ALL positions (Header Arrow အတွက်)
  const toggleAllPositions = useCallback(() => {
    if (allExpanded) {
      // အားလုံး Expanded ဖြစ်နေရင် Collapse All
      setExpandedPositions(new Set());
    } else {
      // တစ်ချို့ Collapsed ဖြစ်နေရင် Expand All
      const allIds = new Set(groupedByPosition.map((g) => g.positionId));
      setExpandedPositions(allIds);
    }
  }, [groupedByPosition, allExpanded]);
  const togglePosition = useCallback((positionId: number) => {
    setExpandedPositions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(positionId)) {
        newSet.delete(positionId);
      } else {
        newSet.add(positionId);
      }
      return newSet;
    });
  }, []);

  // Default: Expand all on first load
  React.useEffect(() => {
    if (groupedByPosition.length > 0) {
      const allIds = new Set(groupedByPosition.map((g) => g.positionId));
      setExpandedPositions(allIds);
    }
  }, [groupedByPosition.length]);

  // ==================== HELPERS ====================
 

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-emerald-100 text-emerald-700";
      case "CLOSED":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "Active";
      case "CLOSED":
        return "Closed";
      default:
        return "Draft";
    }
  };

  // ==================== TOTALS ====================
  const totalAppraisalForms = useMemo(
    () =>
      groupedByPosition.reduce((sum, g) => sum + g.appraisalForms.length, 0),
    [groupedByPosition],
  );

  const totalSelfForms = useMemo(
    () =>
      groupedByPosition.reduce(
        (sum, g) => sum + g.selfAssessmentForms.length,
        0,
      ),
    [groupedByPosition],
  );

  const completePositions = useMemo(
    () =>
      groupedByPosition.filter(
        (g) => g.appraisalForms.length > 0 && g.selfAssessmentForms.length > 0,
      ).length,
    [groupedByPosition],
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
        {/* ===== HEADER ===== */}
        <div className="bg-[#044f76] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Cycle Assignments
                </h3>
                <p className="text-white/80 text-sm mt-0.5">
                  {cycle.name} {cycle.version && `(v${cycle.version})`} •{" "}
                  {groupedByPosition.length} Position
                  {groupedByPosition.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        {/* ===== CONTENT ===== */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-130px)]">
          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#044f76]" />
            </div>
          ) : groupedByPosition.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Layers className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-700 mb-1">
                No Assignments Found
              </h4>
              <p className="text-gray-500 text-sm">
                No forms have been assigned to any positions for this appraisal
                cycle yet.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* ===== CYCLE INFO BAR ===== */}
              <div className="flex flex-wrap items-center gap-4 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">Period:</span>
                  <span className="font-medium text-gray-700">
                    {formatDate(cycle.startDate)} → {formatDate(cycle.endDate)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">Duration:</span>
                  <span className="font-medium text-gray-700">
                    {cycle.periodDays} days
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">Created By:</span>
                  <span className="font-medium text-gray-700">
                    {cycle.createdByAdminName || "—"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-2 h-2 rounded-full ${cycle.status === "ACTIVE" ? "bg-emerald-500" : cycle.status === "CLOSED" ? "bg-gray-500" : "bg-amber-500"}`}
                  />
                  <span className="text-gray-500">Status:</span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(cycle.status)}`}
                  >
                    {getStatusText(cycle.status)}
                  </span>
                </div>
              </div>

              {/* ===== LEGEND ===== */}
              <div className="flex items-center gap-3 px-1 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-indigo-100 border border-indigo-200"></div>
                  <span>Manager Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200"></div>
                  <span>Self Evaluation</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3 text-red-400" />
                  <span className="text-red-500">Missing</span>
                </div>
              </div>

              {/* ===== POSITION ASSIGNMENTS TABLE ===== */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {/* Table Header */}
                <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
                  <div className="flex items-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    {/* ✅ All Expand/Collapse Arrow Button */}
                    <button
                      onClick={toggleAllPositions}
                      className="w-8 flex-shrink-0 flex items-center justify-center hover:bg-gray-200 rounded p-0.5 transition-colors"
                      title={
                        allExpanded
                          ? "Collapse All Positions"
                          : "Expand All Positions"
                      }
                    >
                      {allExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                    <div className="flex-1">Position</div>
                    <div className="w-44 text-center">Manager Evaluation</div>
                    <div className="w-44 text-center">Self Evaluation</div>
                    <div className="w-24 text-center">Status</div>
                  </div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-gray-100">
                  {groupedByPosition.map((group) => {
                    const isExpanded = expandedPositions.has(group.positionId);
                    const hasBothForms =
                      group.appraisalForms.length > 0 &&
                      group.selfAssessmentForms.length > 0;
                    const isComplete = hasBothForms;

                    return (
                      <div key={group.positionId} className="group">
                        {/* Position Row */}
                        <div
                          className="flex items-center px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => togglePosition(group.positionId)}
                        >
                          {/* Individual Expand Icon */}
                          <div className="w-8 flex-shrink-0">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            )}
                          </div>

                          {/* Position Info */}
                          <div className="flex-1 flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-4 h-4 text-blue-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-800 text-sm truncate">
                                {group.positionName}
                              </p>
                            </div>
                          </div>

                          {/* Appraisal Form Badge */}
                          <div className="w-44 flex justify-center px-2">
                            {group.appraisalForms.length > 0 ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <FileText className="w-3 h-3" />
                                Assigned
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-red-50 text-red-500 border border-red-200">
                                <AlertCircle className="w-3 h-3" />
                                Missing
                              </span>
                            )}
                          </div>

                          {/* Self Assessment Form Badge */}
                          <div className="w-44 flex justify-center px-2">
                            {group.selfAssessmentForms.length > 0 ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <ClipboardList className="w-3 h-3" />
                                Assigned
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-red-50 text-red-500 border border-red-200">
                                <AlertCircle className="w-3 h-3" />
                                Missing
                              </span>
                            )}
                          </div>

                          {/* Status */}
                          <div className="w-24 flex justify-center">
                            {isComplete ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg bg-green-50 text-green-700 border border-green-200">
                                <CheckCircle2 className="w-3 h-3" />
                                Complete
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
                                <Info className="w-3 h-3" />
                                Incomplete
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="bg-gray-50/60 border-t border-gray-100">
                            <div className="grid grid-cols-2 gap-4 px-5 py-4 ml-11">
                              {/* Appraisal Forms */}
                              <div className="space-y-2">
                                <p className="text-xs font-semibold text-indigo-600 uppercase flex items-center gap-1.5">
                                  <div className="w-1.5 h-3.5 bg-indigo-500 rounded-full"></div>
                                  Manager Evaluation
                                </p>
                                {group.appraisalForms.length === 0 ? (
                                  <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>
                                      No manager evaluation form assigned.
                                    </span>
                                  </div>
                                ) : (
                                  group.appraisalForms.map((form) => (
                                    <div
                                      key={form.id}
                                      className="bg-white border border-indigo-100 rounded-lg px-3 py-2.5 flex items-center justify-between shadow-sm"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <FileText className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                                        <span className="text-sm font-medium text-gray-700 truncate">
                                          {form.templateName ||
                                            `Template #${form.templateId}`}
                                        </span>
                                      </div>
                                      <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                        v{form.templateVersion}
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>

                              {/* Self Assessment Forms */}
                              <div className="space-y-2">
                                <p className="text-xs font-semibold text-emerald-600 uppercase flex items-center gap-1.5">
                                  <div className="w-1.5 h-3.5 bg-emerald-500 rounded-full"></div>
                                  Self Evaluation
                                </p>
                                {group.selfAssessmentForms.length === 0 ? (
                                  <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                                    <span>
                                      No self evaluation form assigned.
                                    </span>
                                  </div>
                                ) : (
                                  group.selfAssessmentForms.map((form) => (
                                    <div
                                      key={form.id}
                                      className="bg-white border border-emerald-100 rounded-lg px-3 py-2.5 flex items-center justify-between shadow-sm"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <ClipboardList className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                                        <span className="text-sm font-medium text-gray-700 truncate">
                                          {form.templateName ||
                                            `Template #${form.templateId}`}
                                        </span>
                                      </div>
                                      <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                                        v{form.templateVersion}
                                      </span>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ===== SUMMARY ===== */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-800">
                      {groupedByPosition.length}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 font-medium">
                      Total Positions
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-indigo-600">
                      {totalAppraisalForms}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 font-medium">
                      Manager Evaluations
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-emerald-600">
                      {totalSelfForms}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 font-medium">
                      Self Evaluations
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {completePositions}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 font-medium">
                      Complete Positions
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 text-center">
                  <p className="text-sm text-gray-500">
                    Total: {totalAppraisalForms + totalSelfForms} form
                    assignments across {groupedByPosition.length} positions
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ===== FOOTER ===== */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CycleAssignmentsModal;
