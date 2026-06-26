// src/features/appraisal/EditAppraisalCycle.tsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Save,
  Loader2,
  CalendarDays,
  AlertCircle,
  Calendar,
  Plus,
  Trash2,
  Search,
  FileText,
  Lock,
  Briefcase,
  ChevronRight,
  CheckCircle,
  FileCheck,
  ClipboardList,
  Clock,
  Building2,
  Layers,
  Zap,
  XCircle,
  Info,
  Edit3,
  RotateCcw,
} from "lucide-react";
import Toast from "../../components/Toast";
import {
  useGetCycleByIdQuery,
  useUpdateCycleDatesMutation,
  useReopenCycleMutation,
  useGetAppraisalFormsQuery,
} from "./appraisalApi";
import { useGetAllPositionsQuery } from "../employee/employeeApi";
import { useGetSelfAssessmentTemplatesQuery } from "../selfAssessment/selfAssessmentApi";
import { useGetCycleAssignmentsQuery } from "./appraisalApi";
import type { AppraisalCycle, CycleAssignment } from "./appraisalTypes";

// ==================== TYPES ====================
interface AssignmentItem {
  id: string;
  positionId: number;
  positionName: string;
  formId: number;
  formName: string;
  formVersion: number;
  formType: "APPRAISAL" | "SELF_ASSESSMENT";
}

interface PositionWithSelection {
  id: number;
  name: string;
  levelCode?: string | null;
  isSelected: boolean;
  selectedFormId: number;
}

// ==================== STEP CONFIGURATION ====================
const STEPS = [
  {
    id: 1,
    name: "Cycle Setup",
    icon: CalendarDays,
    description: "Configure evaluation period",
    color: "blue",
  },
  {
    id: 2,
    name: "Manager Evaluation",
    icon: FileCheck,
    description: "Assign appraisal forms",
    color: "indigo",
  },
  {
    id: 3,
    name: "Self Evaluation",
    icon: ClipboardList,
    description: "Assign self-assessment forms",
    color: "emerald",
  },
  {
    id: 4,
    name: "Review & Save",
    icon: Zap,
    description: "Final confirmation",
    color: "purple",
  },
];

const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE",
  UPDATE: "Appraisal:UPDATE",
};

// ==================== HELPER FUNCTIONS ====================
const formatToDMY = (dateString: string): string => {
  if (!dateString) return "";
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const parseDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
};

const getWeekdayName = (dateString: string): string => {
  const date = parseDate(dateString);
  if (!date) return "";
  const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return weekdays[date.getDay()];
};

const formatDateLong = (dateString: string): string => {
  const date = parseDate(dateString);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMinDate = (): string => new Date().toISOString().split("T")[0];

const getColorClasses = (color: string) => {
  const colorMap: Record<
    string,
    {
      bg: string;
      text: string;
      border: string;
      hover: string;
      gradient: string;
    }
  > = {
    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      border: "border-blue-200",
      hover: "hover:bg-blue-50",
      gradient: "from-blue-500 to-blue-600",
    },
    indigo: {
      bg: "bg-indigo-50",
      text: "text-indigo-600",
      border: "border-indigo-200",
      hover: "hover:bg-indigo-50",
      gradient: "from-indigo-500 to-indigo-600",
    },
    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-200",
      hover: "hover:bg-emerald-50",
      gradient: "from-emerald-500 to-emerald-600",
    },
    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      border: "border-purple-200",
      hover: "hover:bg-purple-50",
      gradient: "from-purple-500 to-purple-600",
    },
  };
  return colorMap[color] || colorMap.blue;
};

// ==================== STEP PROGRESS ====================
const StepProgress: React.FC<{
  steps: typeof STEPS;
  currentStep: number;
  completedSteps: Set<number>;
  isStepValid: (stepId: number) => boolean;
  onStepClick: (stepId: number) => void;
}> = ({ steps, currentStep, completedSteps, isStepValid, onStepClick }) => {
  const progressWidth = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="mb-10">
      <div className="relative">
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progressWidth}%` }}
          />
        </div>
        <div className="relative flex justify-between">
          {steps.map((step) => {
            const isCompleted = completedSteps.has(step.id);
            const isCurrent = currentStep === step.id;
            const isValid = isStepValid(step.id);
            const isClickable = step.id === 1 || (step.id > 1 && isValid);
            const colorClass = getColorClasses(step.color);

            return (
              <button
                key={step.id}
                onClick={() => isClickable && onStepClick(step.id)}
                disabled={!isClickable}
                className="flex flex-col items-center group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-lg
                  ${isCurrent ? `bg-gradient-to-r ${colorClass.gradient} ring-4 ring-opacity-30 ring-blue-400 scale-110` : ""}
                  ${isCompleted && !isCurrent ? "bg-green-500" : ""}
                  ${!isCurrent && !isCompleted ? "bg-white border-2 border-gray-200" : ""}`}
                >
                  {isCompleted && !isCurrent ? (
                    <CheckCircle className="w-6 h-6 text-white" />
                  ) : (
                    <step.icon
                      className={`w-5 h-5 ${isCurrent ? "text-white" : isCompleted ? "text-white" : "text-gray-400"}`}
                    />
                  )}
                </div>
                <div className="mt-3 text-center">
                  <p
                    className={`text-sm font-semibold ${isCurrent ? "text-gray-900" : isCompleted ? "text-green-600" : "text-gray-500"}`}
                  >
                    {step.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
                    {step.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ==================== POSITION TABLE ====================
const PositionTable: React.FC<{
  positions: PositionWithSelection[];
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onToggleSelectAll: () => void;
  onToggleSelect: (id: number) => void;
  onUpdateForm: (id: number, formId: number) => void;
  forms: Array<{ id: number; name: string; version?: number }>;
  selectedCount: number;
  allSelected: boolean;
  title: string;
  color: "blue" | "indigo" | "emerald" | "purple";
}> = ({
  positions,
  searchTerm,
  onSearchChange,
  onToggleSelectAll,
  onToggleSelect,
  onUpdateForm,
  forms,
  selectedCount,
  allSelected,
  title,
  color,
}) => {
  const filteredPositions = useMemo(
    () =>
      positions.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [positions, searchTerm],
  );
  const colorClass = getColorClasses(color);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div
        className={`px-4 py-3 ${colorClass.bg} border-b ${colorClass.border} flex justify-between items-center`}
      >
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onToggleSelectAll}
            className={`rounded border-gray-300 ${colorClass.text}`}
          />
          <span className="text-sm font-medium text-gray-700">{title}</span>
          <span className="text-xs text-gray-400">
            ({positions.length} positions)
          </span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search positions..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>
      <div className="max-h-64 overflow-y-auto">
        <table className="w-full">
          <tbody className="divide-y divide-gray-100">
            {filteredPositions.map((position) => (
              <tr
                key={position.id}
                className={`${position.isSelected ? colorClass.bg : ""} ${colorClass.hover} transition-colors`}
              >
                <td className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={position.isSelected}
                    onChange={() => onToggleSelect(position.id)}
                    className={`rounded border-gray-300 ${colorClass.text}`}
                  />
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-800 text-sm">
                      {position.name}
                    </span>
                    {position.levelCode && (
                      <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                        {position.levelCode}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <select
                    value={position.selectedFormId || 0}
                    onChange={(e) =>
                      onUpdateForm(position.id, Number(e.target.value))
                    }
                    disabled={!position.isSelected}
                    className={`px-3 py-1.5 text-sm border rounded-lg min-w-[220px] focus:outline-none ${position.isSelected ? "border-gray-200 bg-white" : "border-gray-100 bg-gray-50 text-gray-400"}`}
                  >
                    <option value={0}>Select {title.toLowerCase()}</option>
                    {forms.map((form) => (
                      <option key={form.id} value={form.id}>
                        {form.name} {form.version ? `(v${form.version})` : ""}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {filteredPositions.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-400">
                  <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No positions found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selectedCount > 0 && (
        <div
          className={`px-4 py-2 ${colorClass.bg} border-t ${colorClass.border} text-xs ${colorClass.text}`}
        >
          {selectedCount} position{selectedCount !== 1 ? "s" : ""} selected
        </div>
      )}
    </div>
  );
};

// ==================== ASSIGNMENT CARD ====================
const AssignmentCard: React.FC<{
  assignment: AssignmentItem;
  onRemove: () => void;
  type: "appraisal" | "self";
}> = ({ assignment, onRemove, type }) => {
  const isAppraisal = type === "appraisal";
  return (
    <div
      className={`flex items-center justify-between p-3 ${isAppraisal ? "bg-blue-50 border-blue-100" : "bg-emerald-50 border-emerald-100"} rounded-xl border group hover:shadow-md transition-all`}
    >
      <div className="flex items-center gap-3 flex-1">
        <div
          className={`w-8 h-8 rounded-full ${isAppraisal ? "bg-blue-200" : "bg-emerald-200"} flex items-center justify-center`}
        >
          <Briefcase
            className={`w-4 h-4 ${isAppraisal ? "text-blue-600" : "text-emerald-600"}`}
          />
        </div>
        <div>
          <p className="font-medium text-gray-800 text-sm">
            {assignment.positionName}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${isAppraisal ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}
            >
              {isAppraisal ? "Manager Evaluation" : "Self Evaluation"}
            </span>
            <span className="text-xs text-gray-500">{assignment.formName}</span>
          </div>
        </div>
      </div>
      <button
        onClick={onRemove}
        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
const EditAppraisalCycle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const cycleId = Number(id);
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Step state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(
    new Set([1, 2, 3, 4]),
  );

  // Cycle state
  const [cycleName, setCycleName] = useState("");
  const [durationMonths, setDurationMonths] = useState<number | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isReopening, setIsReopening] = useState(false);

  // Assignment state
  const [appraisalAssignments, setAppraisalAssignments] = useState<
    AssignmentItem[]
  >([]);
  const [appraisalPositions, setAppraisalPositions] = useState<
    PositionWithSelection[]
  >([]);
  const [appraisalSearchTerm, setAppraisalSearchTerm] = useState("");
  const [selectedAppraisalFormForBatch, setSelectedAppraisalFormForBatch] =
    useState<number>(0);

  const [selfAssessmentAssignments, setSelfAssessmentAssignments] = useState<
    AssignmentItem[]
  >([]);
  const [selfAssessmentPositions, setSelfAssessmentPositions] = useState<
    PositionWithSelection[]
  >([]);
  const [selfAssessmentSearchTerm, setSelfAssessmentSearchTerm] = useState("");
  const [selectedSelfFormForBatch, setSelectedSelfFormForBatch] =
    useState<number>(0);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // API hooks
  const {
    data: cycle,
    isLoading: isLoadingCycle,
    error,
    refetch,
  } = useGetCycleByIdQuery(cycleId, { skip: !cycleId });
  const [updateCycleDates, { isLoading: isUpdating }] =
    useUpdateCycleDatesMutation();
  const [reopenCycle] = useReopenCycleMutation();
  const { data: appraisalForms } = useGetAppraisalFormsQuery();
  const { data: selfAssessmentTemplates } =
    useGetSelfAssessmentTemplatesQuery();
  const { data: allPositions } = useGetAllPositionsQuery();
  const { data: existingAssignments } = useGetCycleAssignmentsQuery(cycleId, {
    skip: !cycleId,
  });

  const activeAppraisalForms = appraisalForms?.filter((f) => f.isActive) || [];
  const activeSelfAssessmentForms =
    selfAssessmentTemplates?.filter((t) => t.isActive) || [];

  // Permission
  const canEdit = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return (
      user.permissions?.includes(APPRAISAL_PERMISSIONS.UPDATE) ||
      user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) ||
      false
    );
  };

  // Load cycle data
  useEffect(() => {
    if (cycle) {
      setCycleName(cycle.name);
      setStartDate(cycle.startDate);
      setEndDate(cycle.endDate);
      if (cycle.periodDays) {
        const months = Math.round(cycle.periodDays / 30);
        setDurationMonths(months >= 1 && months <= 12 ? months : 1);
      }
    }
  }, [cycle]);

  // Initialize positions
  useEffect(() => {
    if (allPositions && allPositions.length > 0) {
      setAppraisalPositions(
        allPositions.map((p) => ({
          id: p.id,
          name: p.name,
          levelCode: p.levelCode,
          isSelected: false,
          selectedFormId: 0,
        })),
      );
      setSelfAssessmentPositions(
        allPositions.map((p) => ({
          id: p.id,
          name: p.name,
          levelCode: p.levelCode,
          isSelected: false,
          selectedFormId: 0,
        })),
      );
    }
  }, [allPositions]);

  // Load existing assignments
  useEffect(() => {
    if (existingAssignments && existingAssignments.length > 0) {
      const appraisal: AssignmentItem[] = [];
      const self: AssignmentItem[] = [];

      for (const a of existingAssignments) {
        const item: AssignmentItem = {
          id: `existing-${a.id}`,
          positionId: a.positionId,
          positionName: a.positionName || `Position #${a.positionId}`,
          formId: a.templateId,
          formName: a.templateName || `Form #${a.templateId}`,
          formVersion: a.templateVersion,
          formType: a.formType as "APPRAISAL" | "SELF_ASSESSMENT",
        };

        if (a.formType === "APPRAISAL") appraisal.push(item);
        else self.push(item);
      }

      setAppraisalAssignments(appraisal);
      setSelfAssessmentAssignments(self);
    }
  }, [existingAssignments]);

  // Auto-calculate end date
  useEffect(() => {
    if (startDate && durationMonths !== null && durationMonths >= 1) {
      const start = parseDate(startDate);
      if (start) {
        const end = new Date(start);
        end.setMonth(end.getMonth() + durationMonths);
        end.setDate(end.getDate() - 1);
        setEndDate(end.toISOString().split("T")[0]);
      }
    }
  }, [startDate, durationMonths]);

  // ==================== APPRAISAL FUNCTIONS ====================
  const toggleSelectAllAppraisal = () => {
    const allSelected = appraisalPositions.every((p) => p.isSelected);
    setAppraisalPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: !allSelected })),
    );
  };

  const toggleSelectAppraisalPosition = (id: number) => {
    setAppraisalPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isSelected: !p.isSelected } : p)),
    );
  };

  const updateAppraisalPositionForm = (id: number, formId: number) => {
    setAppraisalPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selectedFormId: formId } : p)),
    );
  };

  const addAppraisalAssignments = () => {
    const selectedPositions = appraisalPositions.filter(
      (p) => p.isSelected && p.selectedFormId > 0,
    );
    if (selectedPositions.length === 0) {
      setToast({
        message: "Please select positions and assign appraisal forms",
        type: "error",
      });
      return;
    }

    const newAssignments: AssignmentItem[] = [];
    for (const pos of selectedPositions) {
      const form = activeAppraisalForms.find(
        (f) => f.id === pos.selectedFormId,
      );
      if (!form) continue;
      if (appraisalAssignments.some((a) => a.positionId === pos.id)) continue;

      newAssignments.push({
        id: `${Date.now()}-appraisal-${pos.id}`,
        positionId: pos.id,
        positionName: pos.name,
        formId: pos.selectedFormId,
        formName: form.name,
        formVersion: form.version,
        formType: "APPRAISAL",
      });
    }

    if (newAssignments.length > 0)
      setAppraisalAssignments((prev) => [...prev, ...newAssignments]);
    setAppraisalPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: false, selectedFormId: 0 })),
    );
    setSelectedAppraisalFormForBatch(0);
    setAppraisalSearchTerm("");
    if (newAssignments.length > 0)
      setToast({
        message: `Added ${newAssignments.length} appraisal assignment(s)!`,
        type: "success",
      });
  };

  const removeAppraisalAssignment = (id: string) => {
    setAppraisalAssignments(appraisalAssignments.filter((a) => a.id !== id));
  };

  // ==================== SELF ASSESSMENT FUNCTIONS ====================
  const toggleSelectAllSelfAssessment = () => {
    const allSelected = selfAssessmentPositions.every((p) => p.isSelected);
    setSelfAssessmentPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: !allSelected })),
    );
  };

  const toggleSelectSelfAssessmentPosition = (id: number) => {
    setSelfAssessmentPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isSelected: !p.isSelected } : p)),
    );
  };

  const updateSelfAssessmentPositionForm = (id: number, formId: number) => {
    setSelfAssessmentPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selectedFormId: formId } : p)),
    );
  };

  const addSelfAssessmentAssignments = () => {
    const selectedPositions = selfAssessmentPositions.filter(
      (p) => p.isSelected && p.selectedFormId > 0,
    );
    if (selectedPositions.length === 0) {
      setToast({
        message: "Please select positions and assign self assessment forms",
        type: "error",
      });
      return;
    }

    const newAssignments: AssignmentItem[] = [];
    for (const pos of selectedPositions) {
      const form = activeSelfAssessmentForms.find(
        (f) => f.id === pos.selectedFormId,
      );
      if (!form) continue;
      if (selfAssessmentAssignments.some((a) => a.positionId === pos.id))
        continue;

      newAssignments.push({
        id: `${Date.now()}-self-${pos.id}`,
        positionId: pos.id,
        positionName: pos.name,
        formId: pos.selectedFormId,
        formName: form.name,
        formVersion: form.version || 1,
        formType: "SELF_ASSESSMENT",
      });
    }

    if (newAssignments.length > 0)
      setSelfAssessmentAssignments((prev) => [...prev, ...newAssignments]);
    setSelfAssessmentPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: false, selectedFormId: 0 })),
    );
    setSelectedSelfFormForBatch(0);
    setSelfAssessmentSearchTerm("");
    if (newAssignments.length > 0)
      setToast({
        message: `Added ${newAssignments.length} self assessment assignment(s)!`,
        type: "success",
      });
  };

  const removeSelfAssessmentAssignment = (id: string) => {
    setSelfAssessmentAssignments(
      selfAssessmentAssignments.filter((a) => a.id !== id),
    );
  };

  // ==================== REOPEN & SUBMIT ====================
  const handleReopenAndEdit = async () => {
    setIsReopening(true);
    try {
      await reopenCycle(cycleId).unwrap();
      setToast({
        message: "Cycle reopened! You can now edit.",
        type: "success",
      });
      refetch();
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to reopen",
        type: "error",
      });
    } finally {
      setIsReopening(false);
    }
  };

  const handleSubmit = async () => {
    if (!cycleName.trim() || !startDate || !endDate || !durationMonths) {
      setToast({ message: "Please complete cycle information", type: "error" });
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    try {
      await updateCycleDates({ id: cycleId, startDate, endDate }).unwrap();
      setToast({ message: "✅ Cycle updated successfully!", type: "success" });
      setTimeout(() => navigate("/appraisal/cycles"), 1500);
    } catch (error: any) {
      setToast({
        message: error.data?.message || "Failed to update",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==================== HELPERS ====================
  const totalDays =
    startDate && endDate
      ? Math.ceil(
          (parseDate(endDate)!.getTime() - parseDate(startDate)!.getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  const isDraftCycle = cycle?.status === "DRAFT";
  const isClosedCycle = cycle?.status === "CLOSED";
  const canEditCycle = isDraftCycle;

  // Loading
  if (isLoadingCycle) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  // Error / Not Found
  if (error || !cycle) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">
            Cycle Not Found
          </h2>
          <button
            onClick={() => navigate("/appraisal/cycles")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Back to Cycles
          </button>
        </div>
      </div>
    );
  }

  // Access Denied
  if (!canEdit()) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <button
            onClick={() => navigate("/appraisal/cycles")}
            className="mt-4 px-4 py-2 bg-gray-700 text-white rounded-lg"
          >
            Back to Cycles
          </button>
        </div>
      </div>
    );
  }

  // Status Badge
  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> =
      {
        ACTIVE: {
          bg: "bg-emerald-100",
          text: "text-emerald-700",
          label: "Active",
        },
        CLOSED: { bg: "bg-gray-100", text: "text-gray-600", label: "Closed" },
        DRAFT: { bg: "bg-amber-100", text: "text-amber-700", label: "Draft" },
      };
    const b = badges[status] || badges.DRAFT;
    return (
      <span
        className={`px-2 py-1 text-xs rounded-full ${b.bg} ${b.text} font-medium`}
      >
        {b.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/appraisal/cycles")}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors mb-4 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Cycles
          </button>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <Edit3 className="w-6 h-6 text-[#044f76]" /> Edit Appraisal
                  Cycle
                </h1>
                {getStatusBadge(cycle.status)}
              </div>
              <p className="text-gray-500 mt-1">
                Update cycle configuration and form assignments
              </p>
            </div>
            <div className="flex gap-2">
              {isClosedCycle && (
                <button
                  onClick={handleReopenAndEdit}
                  disabled={isReopening}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center gap-2"
                >
                  {isReopening ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4" />
                  )}{" "}
                  Reopen to Edit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Not DRAFT Warning */}
        {!isDraftCycle && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-700">
                <p className="font-semibold">
                  ⚠️ This cycle is {cycle.status.toLowerCase()}
                </p>
                <p className="mt-1">
                  Only <strong>DRAFT</strong> cycles can be edited.
                </p>
                {isClosedCycle && (
                  <p className="mt-1">
                    💡 Click <strong>"Reopen to Edit"</strong> to modify this
                    cycle.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step Progress */}
        <StepProgress
          steps={STEPS}
          currentStep={currentStep}
          completedSteps={completedSteps}
          isStepValid={() => isDraftCycle}
          onStepClick={(step) => isDraftCycle && setCurrentStep(step)}
        />

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* ===== STEP 1: CYCLE SETUP ===== */}
          {currentStep === 1 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <CalendarDays className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Cycle Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Configure evaluation period
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Cycle Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={cycleName}
                      onChange={(e) => setCycleName(e.target.value)}
                      disabled={!isDraftCycle}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${!isDraftCycle ? "bg-gray-50 text-gray-500" : "border-gray-200"}`}
                      placeholder="e.g., Q1 Performance Review 2026"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Duration <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={durationMonths === null ? "" : durationMonths}
                      onChange={(e) =>
                        setDurationMonths(
                          e.target.value === ""
                            ? null
                            : parseInt(e.target.value),
                        )
                      }
                      disabled={!isDraftCycle}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${!isDraftCycle ? "bg-gray-50 text-gray-500" : "border-gray-200"}`}
                    >
                      <option value="">-- Select duration --</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} Month{i + 1 > 1 ? "s" : ""}
                          {i + 1 === 3
                            ? " (Quarterly)"
                            : i + 1 === 6
                              ? " (Semi-annual)"
                              : i + 1 === 12
                                ? " (Annual)"
                                : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      min={getMinDate()}
                      disabled={!isDraftCycle}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${!isDraftCycle ? "bg-gray-50 text-gray-500" : "border-gray-200"}`}
                    />
                    {startDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {getWeekdayName(startDate)} • {formatToDMY(startDate)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      min={startDate || getMinDate()}
                      disabled={!isDraftCycle}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${!isDraftCycle ? "bg-gray-50 text-gray-500" : "border-gray-200"}`}
                    />
                    {endDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {getWeekdayName(endDate)} • {formatToDMY(endDate)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {startDate && endDate && durationMonths && (
                <div className="mt-6 p-5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">
                          Evaluation Period
                        </p>
                        <p className="font-semibold text-gray-800">
                          {formatDateLong(startDate)} →{" "}
                          {formatDateLong(endDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="px-3 py-1.5 rounded-lg bg-blue-100 text-center">
                        <p className="text-xs text-blue-600">Duration</p>
                        <p className="font-bold text-blue-700">
                          {durationMonths} Month{durationMonths > 1 ? "s" : ""}
                        </p>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg bg-indigo-100 text-center">
                        <p className="text-xs text-indigo-600">Total Days</p>
                        <p className="font-bold text-indigo-700">
                          {totalDays} days
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== STEP 2: MANAGER EVALUATION ===== */}
          {currentStep === 2 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-100 rounded-xl">
                  <FileCheck className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Manager Evaluation Forms
                  </h2>
                  <p className="text-sm text-gray-500">
                    Manage appraisal form assignments
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-700 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-500" />
                      Batch Assignment
                    </h3>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedAppraisalFormForBatch}
                        onChange={(e) =>
                          setSelectedAppraisalFormForBatch(
                            Number(e.target.value),
                          )
                        }
                        disabled={!isDraftCycle}
                        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white disabled:bg-gray-50"
                      >
                        <option value={0}>Select form</option>
                        {activeAppraisalForms.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name} (v{f.version})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!selectedAppraisalFormForBatch) return;
                          setAppraisalPositions((prev) =>
                            prev.map((p) =>
                              p.isSelected
                                ? {
                                    ...p,
                                    selectedFormId:
                                      selectedAppraisalFormForBatch,
                                  }
                                : p,
                            ),
                          );
                          setToast({ message: "Applied!", type: "success" });
                        }}
                        disabled={
                          !isDraftCycle ||
                          appraisalPositions.filter((p) => p.isSelected)
                            .length === 0
                        }
                        className="px-3 py-1.5 text-sm bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                  <PositionTable
                    positions={appraisalPositions}
                    searchTerm={appraisalSearchTerm}
                    onSearchChange={setAppraisalSearchTerm}
                    onToggleSelectAll={toggleSelectAllAppraisal}
                    onToggleSelect={toggleSelectAppraisalPosition}
                    onUpdateForm={updateAppraisalPositionForm}
                    forms={activeAppraisalForms}
                    selectedCount={
                      appraisalPositions.filter((p) => p.isSelected).length
                    }
                    allSelected={
                      appraisalPositions.length > 0 &&
                      appraisalPositions.every((p) => p.isSelected)
                    }
                    title="Appraisal Form"
                    color="indigo"
                  />
                  <button
                    onClick={addAppraisalAssignments}
                    disabled={!isDraftCycle}
                    className="w-full py-2.5 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Assignments
                  </button>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700 mb-3">
                    Current ({appraisalAssignments.length})
                  </h3>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {appraisalAssignments.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                        <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm text-gray-400">No assignments</p>
                      </div>
                    ) : (
                      appraisalAssignments.map((a) => (
                        <AssignmentCard
                          key={a.id}
                          assignment={a}
                          onRemove={() =>
                            isDraftCycle && removeAppraisalAssignment(a.id)
                          }
                          type="appraisal"
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== STEP 3: SELF EVALUATION ===== */}
          {currentStep === 3 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <ClipboardList className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Self Evaluation Forms
                  </h2>
                  <p className="text-sm text-gray-500">
                    Manage self-assessment form assignments
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-700 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-500" />
                      Batch Assignment
                    </h3>
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedSelfFormForBatch}
                        onChange={(e) =>
                          setSelectedSelfFormForBatch(Number(e.target.value))
                        }
                        disabled={!isDraftCycle}
                        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white disabled:bg-gray-50"
                      >
                        <option value={0}>Select form</option>
                        {activeSelfAssessmentForms.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!selectedSelfFormForBatch) return;
                          setSelfAssessmentPositions((prev) =>
                            prev.map((p) =>
                              p.isSelected
                                ? {
                                    ...p,
                                    selectedFormId: selectedSelfFormForBatch,
                                  }
                                : p,
                            ),
                          );
                          setToast({ message: "Applied!", type: "success" });
                        }}
                        disabled={
                          !isDraftCycle ||
                          selfAssessmentPositions.filter((p) => p.isSelected)
                            .length === 0
                        }
                        className="px-3 py-1.5 text-sm bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                  <PositionTable
                    positions={selfAssessmentPositions}
                    searchTerm={selfAssessmentSearchTerm}
                    onSearchChange={setSelfAssessmentSearchTerm}
                    onToggleSelectAll={toggleSelectAllSelfAssessment}
                    onToggleSelect={toggleSelectSelfAssessmentPosition}
                    onUpdateForm={updateSelfAssessmentPositionForm}
                    forms={activeSelfAssessmentForms}
                    selectedCount={
                      selfAssessmentPositions.filter((p) => p.isSelected).length
                    }
                    allSelected={
                      selfAssessmentPositions.length > 0 &&
                      selfAssessmentPositions.every((p) => p.isSelected)
                    }
                    title="Self Assessment Form"
                    color="emerald"
                  />
                  <button
                    onClick={addSelfAssessmentAssignments}
                    disabled={!isDraftCycle}
                    className="w-full py-2.5 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Assignments
                  </button>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700 mb-3">
                    Current ({selfAssessmentAssignments.length})
                  </h3>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {selfAssessmentAssignments.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                        <ClipboardList className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm text-gray-400">No assignments</p>
                      </div>
                    ) : (
                      selfAssessmentAssignments.map((a) => (
                        <AssignmentCard
                          key={a.id}
                          assignment={a}
                          onRemove={() =>
                            isDraftCycle && removeSelfAssessmentAssignment(a.id)
                          }
                          type="self"
                        />
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== STEP 4: REVIEW & SAVE ===== */}
          {currentStep === 4 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Review & Save
                  </h2>
                  <p className="text-sm text-gray-500">
                    Review all changes before saving
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
                  <h3 className="font-semibold text-gray-800 mb-3">
                    Cycle Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">Name:</span>{" "}
                      <span className="font-medium">{cycleName}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Duration:</span>{" "}
                      <span className="font-medium">
                        {durationMonths} Month{durationMonths !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Start:</span>{" "}
                      <span className="font-medium">
                        {formatDateLong(startDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">End:</span>{" "}
                      <span className="font-medium">
                        {formatDateLong(endDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                    <h3 className="font-semibold text-indigo-700 mb-2">
                      Manager Evaluation ({appraisalAssignments.length})
                    </h3>
                    {appraisalAssignments.map((a) => (
                      <div key={a.id} className="text-sm text-indigo-600">
                        • {a.positionName} → {a.formName}
                      </div>
                    ))}
                    {appraisalAssignments.length === 0 && (
                      <p className="text-sm text-gray-400">None</p>
                    )}
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                    <h3 className="font-semibold text-emerald-700 mb-2">
                      Self Evaluation ({selfAssessmentAssignments.length})
                    </h3>
                    {selfAssessmentAssignments.map((a) => (
                      <div key={a.id} className="text-sm text-emerald-600">
                        • {a.positionName} → {a.formName}
                      </div>
                    ))}
                    {selfAssessmentAssignments.length === 0 && (
                      <p className="text-sm text-gray-400">None</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button
            onClick={() =>
              currentStep > 1
                ? setCurrentStep(currentStep - 1)
                : navigate("/appraisal/cycles")
            }
            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all"
          >
            ← {currentStep === 1 ? "Cancel" : "Back"}
          </button>
          {currentStep < 4 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all flex items-center gap-2"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !isDraftCycle}
              className={`px-8 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-md ${!isDraftCycle ? "bg-gray-400 text-white cursor-not-allowed" : "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700"}`}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditAppraisalCycle;
