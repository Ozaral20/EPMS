// export default CreateCycleWithAssignments;
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Save,
  Loader2,
  CalendarDays,
  AlertCircle,
  Calendar,
  Users,
  Plus,
  Trash2,
  Search,
  ChevronDown,
  FileText,
  Lock,
  CheckSquare,
  Square,
  Briefcase,
  ChevronRight,
  CheckCircle,
  FileCheck,
  Sparkles,
  ClipboardList,
  LayoutDashboard,
  Clock,
  Building2,
  UserCheck,
  Layers,
  Eye,
  Edit3,
  ListChecks,
  TrendingUp,
  Award,
  Target,
  Zap,
  Shield,
  BarChart3,
  Settings,
  Mail,
  Bell,
  Download,
  Filter,
  MoreVertical,
  XCircle,
  Info,
} from "lucide-react";
import Toast from "../../components/Toast";
import {
  useCreateCycleWithAssignmentsMutation,
  useGetAppraisalFormsQuery,
} from "./appraisalApi";
import { useGetAllPositionsQuery } from "../employee/employeeApi";
import { useGetSelfAssessmentTemplatesQuery } from "../selfAssessment/selfAssessmentApi";
import type { CreateCycleWithAssignmentsRequest } from "./appraisalTypes";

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

// ==================== VALIDATION RESULT TYPE ====================
interface ValidationResult {
  isValid: boolean;
  mismatchedPositions: Array<{
    positionId: number;
    positionName: string;
    hasAppraisal: boolean;
    hasSelfAssessment: boolean;
  }>;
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
    name: "Review & Launch",
    icon: Zap,
    description: "Final confirmation",
    color: "purple",
  },
];

const APPRAISAL_PERMISSIONS = { CREATE: "Appraisal:CREATE" };

// ==================== DATE HELPER FUNCTIONS ====================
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

const getMinDate = (): string => {
  const today = new Date();
  return today.toISOString().split("T")[0];
};

// Get color classes based on color name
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
    green: {
      bg: "bg-green-50",
      text: "text-green-600",
      border: "border-green-200",
      hover: "hover:bg-green-50",
      gradient: "from-green-500 to-green-600",
    },
    red: {
      bg: "bg-red-50",
      text: "text-red-600",
      border: "border-red-200",
      hover: "hover:bg-red-50",
      gradient: "from-red-500 to-red-600",
    },
  };
  return colorMap[color] || colorMap.blue;
};

// Progress indicator component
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
        {/* Progress Line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-200">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progressWidth}%` }}
          />
        </div>

        {/* Steps */}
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
                  className={`
                    w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-lg
                    ${isCurrent ? `bg-gradient-to-r ${colorClass.gradient} ring-4 ring-opacity-30 ring-blue-400 scale-110` : ""}
                    ${isCompleted && !isCurrent ? "bg-green-500" : ""}
                    ${!isCurrent && !isCompleted ? "bg-white border-2 border-gray-200" : ""}
                  `}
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

// Stats Card Component
const StatsCard: React.FC<{
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ title, value, icon, color }) => {
  const colorClass = getColorClasses(color);

  return (
    <div
      className={`${colorClass.bg} rounded-xl p-4 border ${colorClass.border}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
            {title}
          </p>
          <p className={`text-2xl font-bold ${colorClass.text} mt-1`}>
            {value}
          </p>
        </div>
        <div
          className={`w-10 h-10 rounded-full ${colorClass.bg} flex items-center justify-center`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
};

// Assignment Card Component
const AssignmentCard: React.FC<{
  assignment: AssignmentItem;
  onRemove: () => void;
  type: "appraisal" | "self";
}> = ({ assignment, onRemove, type }) => {
  const isAppraisal = type === "appraisal";
  const bgColor = isAppraisal ? "bg-blue-50" : "bg-emerald-50";
  const borderColor = isAppraisal ? "border-blue-100" : "border-emerald-100";
  const iconColor = isAppraisal ? "text-blue-600" : "text-emerald-600";
  const badgeColor = isAppraisal
    ? "bg-blue-100 text-blue-700"
    : "bg-emerald-100 text-emerald-700";
  const Icon = isAppraisal ? FileText : ClipboardList;

  return (
    <div
      className={`flex items-center justify-between p-3 ${bgColor} rounded-xl border ${borderColor} group hover:shadow-md transition-all`}
    >
      <div className="flex items-center gap-3 flex-1">
        <div
          className={`w-8 h-8 rounded-full ${isAppraisal ? "bg-blue-200" : "bg-emerald-200"} flex items-center justify-center`}
        >
          <Briefcase className={`w-4 h-4 ${iconColor}`} />
        </div>
        <div>
          <p className="font-medium text-gray-800 text-sm">
            {assignment.positionName}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-xs px-2 py-0.5 rounded-full ${badgeColor}`}>
              {isAppraisal ? "Manager Evaluation" : "Self Evaluation"}
            </span>
            <div className="flex items-center gap-1">
              <Icon className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">
                {assignment.formName}
              </span>
            </div>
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

// Position Table Component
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
  const filteredPositions = useMemo(() => {
    return positions.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [positions, searchTerm]);

  const colorClass = getColorClasses(color);
  const checkboxColor =
    color === "blue"
      ? "focus:ring-blue-500"
      : color === "indigo"
        ? "focus:ring-indigo-500"
        : color === "emerald"
          ? "focus:ring-emerald-500"
          : "focus:ring-purple-500";

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div
        className={`px-4 py-3 ${colorClass.bg} border-b ${colorClass.border} flex justify-between items-center`}
      >
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={onToggleSelectAll}
            className={`rounded border-gray-300 ${colorClass.text} ${checkboxColor}`}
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

      {/* Table */}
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
                    className={`rounded border-gray-300 ${colorClass.text} ${checkboxColor}`}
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
                    className={`px-3 py-1.5 text-sm border rounded-lg min-w-[220px] focus:outline-none ${checkboxColor} ${
                      position.isSelected
                        ? "border-gray-200 bg-white"
                        : "border-gray-100 bg-gray-50 text-gray-400"
                    }`}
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

      {/* Footer */}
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

const CreateCycleWithAssignments: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // ==================== STEP STATE ====================
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  // ==================== CYCLE FORM STATE ====================
  const [cycleName, setCycleName] = useState("");
  const [durationMonths, setDurationMonths] = useState<number | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [cycleErrors, setCycleErrors] = useState<{
    name?: string;
    duration?: string;
    startDate?: string;
    endDate?: string;
  }>({});

  const displayStartDate = startDate ? formatToDMY(startDate) : "";
  const displayEndDate = endDate ? formatToDMY(endDate) : "";

  // Cycle name validation
  const validateCycleName = (name: string): boolean => {
    if (!name.trim()) return false;
    if (name.length < 3) return false;
    if (name.length > 100) return false;
    return true;
  };

  const handleCycleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCycleName(value);
    if (!value.trim()) {
      setCycleErrors((prev) => ({ ...prev, name: "Cycle name is required" }));
    } else if (value.length < 3) {
      setCycleErrors((prev) => ({
        ...prev,
        name: "Cycle name must be at least 3 characters",
      }));
    } else if (value.length > 100) {
      setCycleErrors((prev) => ({
        ...prev,
        name: "Cycle name must be less than 100 characters",
      }));
    } else {
      setCycleErrors((prev) => ({ ...prev, name: undefined }));
    }
  };

  // ==================== ASSIGNMENTS STATE ====================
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
  const [showBatchAppraisal, setShowBatchAppraisal] = useState(true);
  const [showBatchSelf, setShowBatchSelf] = useState(true);

  // API hooks
  const [createCycleWithAssignments] = useCreateCycleWithAssignmentsMutation();
  const { data: appraisalForms, isLoading: appraisalFormsLoading } =
    useGetAppraisalFormsQuery();
  const { data: selfAssessmentTemplates, isLoading: selfAssessmentLoading } =
    useGetSelfAssessmentTemplatesQuery();
  const { data: allPositions, isLoading: positionsLoading } =
    useGetAllPositionsQuery();

  const activeAppraisalForms = appraisalForms?.filter((f) => f.isActive) || [];
  const activeSelfAssessmentForms =
    selfAssessmentTemplates?.filter((t) => t.isActive) || [];

  // ==================== VALIDATION FUNCTION ====================
  const validateAssignmentsComplete = (): ValidationResult => {
    const allAppraisalPositionIds = new Set(
      appraisalAssignments.map((a) => a.positionId),
    );
    const allSelfPositionIds = new Set(
      selfAssessmentAssignments.map((a) => a.positionId),
    );

    const allPositionIds = new Set([
      ...allAppraisalPositionIds,
      ...allSelfPositionIds,
    ]);

    const mismatchedPositions: ValidationResult["mismatchedPositions"] = [];

    for (const positionId of allPositionIds) {
      const hasAppraisal = allAppraisalPositionIds.has(positionId);
      const hasSelfAssessment = allSelfPositionIds.has(positionId);

      const position = allPositions?.find((p) => p.id === positionId);
      const positionName = position?.name || `Position ID: ${positionId}`;

      if (hasAppraisal !== hasSelfAssessment) {
        mismatchedPositions.push({
          positionId,
          positionName,
          hasAppraisal,
          hasSelfAssessment,
        });
      }
    }

    return {
      isValid: mismatchedPositions.length === 0,
      mismatchedPositions,
    };
  };

  // ==================== PERMISSION CHECK ====================
  const canCreate = (): boolean => {
    if (!user) return false;
    if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return true;
    return user.permissions?.includes(APPRAISAL_PERMISSIONS.CREATE) || false;
  };

  // ==================== INITIALIZE POSITIONS ====================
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

  // Auto-calculate end date
  useEffect(() => {
    if (startDate && durationMonths !== null && durationMonths >= 1) {
      const start = parseDate(startDate);
      if (start) {
        const end = new Date(start);
        end.setMonth(end.getMonth() + durationMonths);
        end.setDate(end.getDate() - 1);
        const newEndDate = end.toISOString().split("T")[0];
        setEndDate(newEndDate);
        setCycleErrors((prev) => ({ ...prev, endDate: undefined }));
      }
    }
  }, [startDate, durationMonths]);

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEndDate = e.target.value;
    const start = parseDate(startDate);
    const end = parseDate(newEndDate);

    if (start && end && end < start) {
      setCycleErrors((prev) => ({
        ...prev,
        endDate: "End date cannot be earlier than start date",
      }));
    } else {
      setCycleErrors((prev) => ({ ...prev, endDate: undefined }));
    }
    setEndDate(newEndDate);
  };

  // ==================== VALIDATION FUNCTIONS ====================
  const isStepValid = (stepId: number): boolean => {
    if (stepId === 1) {
      return (
        validateCycleName(cycleName) &&
        !!startDate &&
        !!endDate &&
        durationMonths !== null &&
        durationMonths >= 1 &&
        parseDate(endDate)! > parseDate(startDate)!
      );
    }
    return true;
  };

  const validateCycleInfo = (): boolean => {
    const errors: {
      name?: string;
      duration?: string;
      startDate?: string;
      endDate?: string;
    } = {};

    if (!cycleName.trim()) {
      errors.name = "Cycle name is required";
    } else if (cycleName.length < 3) {
      errors.name = "Cycle name must be at least 3 characters";
    } else if (cycleName.length > 100) {
      errors.name = "Cycle name must be less than 100 characters";
    }

    if (
      durationMonths === null ||
      durationMonths === undefined ||
      durationMonths < 1
    ) {
      errors.duration = "Please select a duration";
    }

    if (!startDate) {
      errors.startDate = "Start date is required";
    }

    if (!endDate) {
      errors.endDate = "End date is required";
    } else {
      const start = parseDate(startDate);
      const end = parseDate(endDate);
      if (start && end && end <= start) {
        errors.endDate = "End date must be after start date";
      }
    }

    setCycleErrors(errors);
    const isValid = Object.keys(errors).length === 0;

    if (isValid) {
      setCompletedSteps((prev) => new Set([...prev, 1]));
    }

    return isValid;
  };

  // ==================== STEP NAVIGATION ====================
  const goToNextStep = () => {
    if (currentStep === 1) {
      if (validateCycleInfo()) {
        setCompletedSteps((prev) => new Set([...prev, 1]));
        setCurrentStep(2);
      }
    } else if (currentStep === 2) {
      setCompletedSteps((prev) => new Set([...prev, 2]));
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCompletedSteps((prev) => new Set([...prev, 3]));
      setCurrentStep(4);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const goToStep = (step: number) => {
    if (step === 1) {
      setCurrentStep(1);
    } else if (step === 2 && isStepValid(1)) {
      setCurrentStep(2);
    } else if (step === 3 && isStepValid(1)) {
      setCurrentStep(3);
    } else if (step === 4 && isStepValid(1)) {
      setCurrentStep(4);
    }
  };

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
    const skippedPositions: string[] = [];

    for (const pos of selectedPositions) {
      const form = activeAppraisalForms.find(
        (f) => f.id === pos.selectedFormId,
      );
      if (!form) continue;

      const alreadyExists = appraisalAssignments.some(
        (a) => a.positionId === pos.id,
      );
      if (alreadyExists) {
        skippedPositions.push(pos.name);
        continue;
      }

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

    if (newAssignments.length > 0) {
      setAppraisalAssignments((prev) => [...prev, ...newAssignments]);
    }

    setAppraisalPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: false, selectedFormId: 0 })),
    );
    setSelectedAppraisalFormForBatch(0);
    setAppraisalSearchTerm("");

    if (skippedPositions.length > 0) {
      setToast({
        message: `Added ${newAssignments.length} assignment(s). Skipped ${skippedPositions.length}`,
        type: "info",
      });
    } else if (newAssignments.length > 0) {
      setToast({
        message: `Successfully added ${newAssignments.length} appraisal assignment(s)!`,
        type: "success",
      });
    }
  };

  const removeAppraisalAssignment = (id: string) => {
    const assignment = appraisalAssignments.find((a) => a.id === id);
    setAppraisalAssignments(appraisalAssignments.filter((a) => a.id !== id));
    if (assignment) {
      setToast({
        message: `Removed ${assignment.positionName} from appraisal`,
        type: "info",
      });
    }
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
    console.log(
      "🔍 [DEBUG] Selected Self Assessment Positions:",
      selectedPositions,
    );
    console.log("🔍 [DEBUG] Selected count:", selectedPositions.length);
    if (selectedPositions.length === 0) {
      setToast({
        message: "Please select positions and assign self assessment forms",
        type: "error",
      });
      return;
    }

    const newAssignments: AssignmentItem[] = [];
    const skippedPositions: string[] = [];

    for (const pos of selectedPositions) {
      const form = activeSelfAssessmentForms.find(
        (f) => f.id === pos.selectedFormId,
      );
      if (!form) continue;

      const alreadyExists = selfAssessmentAssignments.some(
        (a) => a.positionId === pos.id,
      );
      if (alreadyExists) {
        skippedPositions.push(pos.name);
        continue;
      }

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

    if (newAssignments.length > 0) {
      setSelfAssessmentAssignments((prev) => [...prev, ...newAssignments]);
    }

    setSelfAssessmentPositions((prev) =>
      prev.map((p) => ({ ...p, isSelected: false, selectedFormId: 0 })),
    );
    setSelectedSelfFormForBatch(0);
    setSelfAssessmentSearchTerm("");

    if (skippedPositions.length > 0) {
      setToast({
        message: `Added ${newAssignments.length} assignment(s). Skipped ${skippedPositions.length}`,
        type: "info",
      });
    } else if (newAssignments.length > 0) {
      setToast({
        message: `Successfully added ${newAssignments.length} self assessment assignment(s)!`,
        type: "success",
      });
    }
  };

  const removeSelfAssessmentAssignment = (id: string) => {
    const assignment = selfAssessmentAssignments.find((a) => a.id === id);
    setSelfAssessmentAssignments(
      selfAssessmentAssignments.filter((a) => a.id !== id),
    );
    if (assignment) {
      setToast({
        message: `Removed ${assignment.positionName} from self assessment`,
        type: "info",
      });
    }
  };

  // ==================== SUBMIT WITH VALIDATION ====================
  // ==================== SUBMIT WITH VALIDATION ====================
  const handleSubmit = async () => {
    if (!canCreate()) {
      setToast({
        message: "You don't have permission to create cycles",
        type: "error",
      });
      return;
    }

    if (!validateCycleInfo()) {
      setToast({
        message: "Please fix cycle information errors",
        type: "error",
      });
      setCurrentStep(1);
      return;
    }

    if (
      appraisalAssignments.length === 0 &&
      selfAssessmentAssignments.length === 0
    ) {
      setToast({
        message: "Please add at least one form assignment",
        type: "error",
      });
      return;
    }

    // ✅ STRICT VALIDATION
    const validationResult = validateAssignmentsComplete();

    if (!validationResult.isValid) {
      const positionsWithOnlyAppraisal =
        validationResult.mismatchedPositions.filter(
          (p) => p.hasAppraisal && !p.hasSelfAssessment,
        );
      const positionsWithOnlySelf = validationResult.mismatchedPositions.filter(
        (p) => !p.hasAppraisal && p.hasSelfAssessment,
      );

      let errorMessage = "";
      if (positionsWithOnlyAppraisal.length > 0) {
        errorMessage += `❌ ${positionsWithOnlyAppraisal.length} position(s) have Appraisal but missing Self Assessment: ${positionsWithOnlyAppraisal.map((p) => p.positionName).join(", ")}. `;
      }
      if (positionsWithOnlySelf.length > 0) {
        errorMessage += `❌ ${positionsWithOnlySelf.length} position(s) have Self Assessment but missing Appraisal: ${positionsWithOnlySelf.map((p) => p.positionName).join(", ")}. `;
      }
      errorMessage +=
        "Please ensure every position has both Appraisal AND Self Assessment forms assigned.";

      setToast({
        message: errorMessage,
        type: "error",
      });
      return;
    }

    // ✅ FIXED: Combine both appraisal and self assessment into single array
    const allAssignments = [
      ...appraisalAssignments.map((a) => ({
        positionId: a.positionId,
        templateId: a.formId,
        cycleId: null,
        assignmentType: "POSITION" as const,
        formType: "APPRAISAL" as const,
      })),
      ...selfAssessmentAssignments.map((a) => ({
        positionId: a.positionId,
        templateId: a.formId,
        cycleId: null,
        assignmentType: "POSITION" as const,
        formType: "SELF_ASSESSMENT" as const,
      })),
    ];
    console.log("📤 [DEBUG] Total assignments:", allAssignments.length);
    console.log(
      "📤 [DEBUG] Appraisal assignments:",
      appraisalAssignments.length,
    );
    console.log(
      "📤 [DEBUG] Self Assessment assignments:",
      selfAssessmentAssignments.length,
    );
    console.log(
      "📤 [DEBUG] Full payload:",
      JSON.stringify(
        {
          cycle: { name: cycleName, startDate, endDate },
          assignments: allAssignments,
        },
        null,
        2,
      ),
    );
    const payload: CreateCycleWithAssignmentsRequest = {
      cycle: {
        name: cycleName,
        durationMonths: durationMonths !== null ? durationMonths : 3,
        startDate: startDate,
        endDate: endDate,
      },
      assignments: allAssignments, // ✅ Single array with both types
    };

    setIsSubmitting(true);

    try {
      const result = await createCycleWithAssignments(payload).unwrap();
      setToast({
        message: `✅ Cycle "${result.cycle.name}" created successfully!`,
        type: "success",
      });
      setTimeout(() => navigate("/appraisal/cycles"), 2000);
    } catch (error: any) {
      console.error("Create cycle error:", error);
      setToast({
        message:
          error.data?.message || error.message || "Failed to create cycle",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==================== HELPER VALUES ====================
  const appraisalSelectedCount = appraisalPositions.filter(
    (p) => p.isSelected,
  ).length;
  const appraisalAllSelected =
    appraisalPositions.length > 0 &&
    appraisalPositions.every((p) => p.isSelected);
  const selfAssessmentSelectedCount = selfAssessmentPositions.filter(
    (p) => p.isSelected,
  ).length;
  const selfAssessmentAllSelected =
    selfAssessmentPositions.length > 0 &&
    selfAssessmentPositions.every((p) => p.isSelected);

  const totalAssignments =
    appraisalAssignments.length + selfAssessmentAssignments.length;
  const totalPositions = allPositions?.length || 0;
  const totalDays =
    startDate && endDate
      ? Math.ceil(
          (parseDate(endDate)!.getTime() - parseDate(startDate)!.getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;

  // ✅ Get validation result for display in review step
  const validationResult = validateAssignmentsComplete();
  const hasIncompleteAssignments = !validationResult.isValid;
  const positionsWithOnlyAppraisal =
    validationResult.mismatchedPositions.filter(
      (p) => p.hasAppraisal && !p.hasSelfAssessment,
    );
  const positionsWithOnlySelf = validationResult.mismatchedPositions.filter(
    (p) => !p.hasAppraisal && p.hasSelfAssessment,
  );

  const isLoading =
    appraisalFormsLoading || selfAssessmentLoading || positionsLoading;
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!canCreate()) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to create cycles.
          </p>
          <button
            onClick={() => navigate("/appraisal/cycles")}
            className="mt-4 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800"
          >
            Back to Cycles
          </button>
        </div>
      </div>
    );
  }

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
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Create New Appraisal Cycle
            </h1>
            <p className="text-gray-500 mt-1">
              Configure evaluation period and assign forms to positions
            </p>
          </div>
        </div>

        {/* Step Progress */}
        <StepProgress
          steps={STEPS}
          currentStep={currentStep}
          completedSteps={completedSteps}
          isStepValid={isStepValid}
          onStepClick={goToStep}
        />

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Step 1: Cycle Setup - UPDATED LAYOUT */}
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
                    Set up the basic details for your appraisal cycle
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* FIRST ROW: Cycle Name + Duration */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Cycle Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Cycle Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={cycleName}
                      onChange={handleCycleNameChange}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 transition-all ${
                        cycleErrors.name
                          ? "border-red-500 bg-red-50"
                          : "border-gray-200 focus:border-blue-500"
                      }`}
                      placeholder="e.g., Q1 Performance Review 2026"
                    />
                    {cycleErrors.name ? (
                      <p className="mt-1 text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> {cycleErrors.name}
                      </p>
                    ) : cycleName && validateCycleName(cycleName) ? (
                      <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Cycle name is valid
                      </p>
                    ) : null}
                  </div>

                  {/* Duration - with sequential months */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Duration <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={durationMonths === null ? "" : durationMonths}
                      onChange={(e) => {
                        const value = e.target.value;
                        setDurationMonths(
                          value === "" ? null : parseInt(value),
                        );
                        setCycleErrors((prev) => ({
                          ...prev,
                          duration: undefined,
                        }));
                      }}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${
                        cycleErrors.duration
                          ? "border-red-500 bg-red-50"
                          : "border-gray-200"
                      }`}
                    >
                      <option value="">-- Select duration --</option>
                      <option value={1}>1 Month</option>
                      <option value={2}>2 Months</option>
                      <option value={3}>3 Months (Quarterly)</option>
                      <option value={4}>4 Months</option>
                      <option value={5}>5 Months</option>
                      <option value={6}>6 Months (Semi-annual)</option>
                      <option value={7}>7 Months</option>
                      <option value={8}>8 Months</option>
                      <option value={9}>9 Months</option>
                      <option value={10}>10 Months</option>
                      <option value={11}>11 Months</option>
                      <option value={12}>12 Months (Annual)</option>
                    </select>
                    {cycleErrors.duration && (
                      <p className="mt-1 text-sm text-red-500">
                        {cycleErrors.duration}
                      </p>
                    )}
                  </div>
                </div>

                {/* SECOND ROW: Start Date + End Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        setCycleErrors((prev) => ({
                          ...prev,
                          startDate: undefined,
                        }));
                      }}
                      min={getMinDate()}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${
                        cycleErrors.startDate
                          ? "border-red-500 bg-red-50"
                          : "border-gray-200"
                      }`}
                    />
                    {startDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {getWeekdayName(startDate)} • {displayStartDate}
                      </p>
                    )}
                    {cycleErrors.startDate && (
                      <p className="text-sm text-red-500 mt-1">
                        {cycleErrors.startDate}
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
                      onChange={handleEndDateChange}
                      min={startDate || getMinDate()}
                      className={`w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 ${
                        cycleErrors.endDate
                          ? "border-red-500 bg-red-50"
                          : "border-gray-200"
                      }`}
                    />
                    {endDate && (
                      <p className="text-xs text-gray-500 mt-1">
                        {getWeekdayName(endDate)} • {displayEndDate}
                      </p>
                    )}
                    {cycleErrors.endDate && (
                      <p className="text-sm text-red-500 mt-1">
                        {cycleErrors.endDate}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Period Preview */}
              {startDate &&
                endDate &&
                durationMonths !== null &&
                !cycleErrors.endDate && (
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
                            {durationMonths} Month
                            {durationMonths > 1 ? "s" : ""}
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

          {/* Step 2: Manager Evaluation (Appraisal Forms) */}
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
                    Assign appraisal forms for manager evaluation. Each position
                    will have one appraisal form.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Batch Assignment */}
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
                        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white"
                      >
                        <option value={0}>Select appraisal form</option>
                        {activeAppraisalForms.map((form) => (
                          <option key={form.id} value={form.id}>
                            {form.name} (v{form.version})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!selectedAppraisalFormForBatch) {
                            setToast({
                              message: "Please select a form first",
                              type: "error",
                            });
                            return;
                          }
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
                          setToast({
                            message: `Applied form to ${appraisalSelectedCount} selected position(s)`,
                            type: "success",
                          });
                        }}
                        disabled={
                          appraisalSelectedCount === 0 ||
                          !selectedAppraisalFormForBatch
                        }
                        className="px-3 py-1.5 text-sm bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-50"
                      >
                        Apply to {appraisalSelectedCount}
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
                    selectedCount={appraisalSelectedCount}
                    allSelected={appraisalAllSelected}
                    title="Appraisal Form"
                    color="indigo"
                  />

                  <button
                    onClick={addAppraisalAssignments}
                    disabled={appraisalSelectedCount === 0}
                    className="w-full py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add {appraisalSelectedCount}{" "}
                    Assignment{appraisalSelectedCount !== 1 ? "s" : ""}
                  </button>
                </div>

                {/* Right: Current Assignments */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-700 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Current Assignments ({appraisalAssignments.length})
                    </h3>
                    {appraisalAssignments.length > 0 && (
                      <button
                        onClick={() => setAppraisalAssignments([])}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                    {appraisalAssignments.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                        <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm text-gray-400">
                          No assignments added yet
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Select positions and forms from the left panel
                        </p>
                      </div>
                    ) : (
                      appraisalAssignments.map((assignment) => (
                        <AssignmentCard
                          key={assignment.id}
                          assignment={assignment}
                          onRemove={() =>
                            removeAppraisalAssignment(assignment.id)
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

          {/* Step 3: Self Evaluation (Self Assessment Forms) */}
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
                    Assign self assessment forms for employee self-evaluation.
                    Each position can have one self assessment form.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Batch Assignment */}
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
                        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg bg-white"
                      >
                        <option value={0}>Select self assessment form</option>
                        {activeSelfAssessmentForms.map((form) => (
                          <option key={form.id} value={form.id}>
                            {form.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (!selectedSelfFormForBatch) {
                            setToast({
                              message: "Please select a form first",
                              type: "error",
                            });
                            return;
                          }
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
                          setToast({
                            message: `Applied form to ${selfAssessmentSelectedCount} selected position(s)`,
                            type: "success",
                          });
                        }}
                        disabled={
                          selfAssessmentSelectedCount === 0 ||
                          !selectedSelfFormForBatch
                        }
                        className="px-3 py-1.5 text-sm bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50"
                      >
                        Apply to {selfAssessmentSelectedCount}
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
                    selectedCount={selfAssessmentSelectedCount}
                    allSelected={selfAssessmentAllSelected}
                    title="Self Assessment Form"
                    color="emerald"
                  />

                  <button
                    onClick={addSelfAssessmentAssignments}
                    disabled={selfAssessmentSelectedCount === 0}
                    className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add{" "}
                    {selfAssessmentSelectedCount} Assignment
                    {selfAssessmentSelectedCount !== 1 ? "s" : ""}
                  </button>
                </div>

                {/* Right: Current Assignments */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-700 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Current Assignments ({selfAssessmentAssignments.length})
                    </h3>
                    {selfAssessmentAssignments.length > 0 && (
                      <button
                        onClick={() => setSelfAssessmentAssignments([])}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                    {selfAssessmentAssignments.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                        <ClipboardList className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm text-gray-400">
                          No assignments added yet
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Select positions and forms from the left panel
                        </p>
                      </div>
                    ) : (
                      selfAssessmentAssignments.map((assignment) => (
                        <AssignmentCard
                          key={assignment.id}
                          assignment={assignment}
                          onRemove={() =>
                            removeSelfAssessmentAssignment(assignment.id)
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

          {/* Step 4: Review & Launch - WITH USER-FRIENDLY VALIDATION MESSAGE */}
          {currentStep === 4 && (
            <div className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-xl">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    Review & Launch
                  </h2>
                  <p className="text-sm text-gray-500">
                    Review all settings before creating the cycle
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Cycle Summary */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-blue-600" />
                      Cycle Summary
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Cycle Name:</span>
                        <span className="font-medium text-gray-800">
                          {cycleName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Duration:</span>
                        <span className="font-medium">
                          {durationMonths} Month
                          {durationMonths !== 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Period:</span>
                        <span className="font-medium">{totalDays} days</span>
                      </div>
                      <div className="pt-2 border-t border-blue-200">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Start:</span>
                          <span>{formatDateLong(startDate)}</span>
                        </div>
                        <div className="flex justify-between text-xs mt-1">
                          <span className="text-gray-500">End:</span>
                          <span>{formatDateLong(endDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <StatsCard
                      title="Manager Evaluations"
                      value={appraisalAssignments.length}
                      icon={<FileCheck className="w-5 h-5" />}
                      color="indigo"
                    />
                    <StatsCard
                      title="Self Evaluations"
                      value={selfAssessmentAssignments.length}
                      icon={<ClipboardList className="w-5 h-5" />}
                      color="emerald"
                    />
                  </div>
                </div>

                {/* Right: Assignment Lists */}
                <div className="lg:col-span-2 space-y-4">
                  {appraisalAssignments.length > 0 && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <div className="bg-indigo-50 px-4 py-3 border-b border-indigo-100">
                        <h3 className="font-medium text-indigo-700 flex items-center gap-2">
                          <FileCheck className="w-4 h-4" />
                          Manager Evaluation Assignments (
                          {appraisalAssignments.length})
                        </h3>
                      </div>
                      <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                        {appraisalAssignments.map((a) => (
                          <div
                            key={a.id}
                            className="px-4 py-2 flex justify-between items-center text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">
                                {a.positionName}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <FileText className="w-3 h-3 text-gray-400" />
                              <span className="text-gray-500">
                                {a.formName}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selfAssessmentAssignments.length > 0 && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <div className="bg-emerald-50 px-4 py-3 border-b border-emerald-100">
                        <h3 className="font-medium text-emerald-700 flex items-center gap-2">
                          <ClipboardList className="w-4 h-4" />
                          Self Evaluation Assignments (
                          {selfAssessmentAssignments.length})
                        </h3>
                      </div>
                      <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                        {selfAssessmentAssignments.map((a) => (
                          <div
                            key={a.id}
                            className="px-4 py-2 flex justify-between items-center text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">
                                {a.positionName}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <ClipboardList className="w-3 h-3 text-gray-400" />
                              <span className="text-gray-500">
                                {a.formName}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {totalAssignments === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                      <AlertCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-gray-400">No assignments added yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* ✅ USER-FRIENDLY VALIDATION ERROR MESSAGE */}
              {hasIncompleteAssignments && (
                <div className="mt-6 p-5 bg-red-50 rounded-xl border border-red-200">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <XCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="text-sm text-red-700">
                      <p className="font-semibold text-red-800">
                        ⚠️ Some positions are missing required forms
                      </p>
                      <p className="mt-2">
                        <strong className="font-semibold">
                          {" "}
                          Every position must have BOTH forms
                        </strong>
                        :
                      </p>
                      <ul className="mt-2 space-y-1 ml-4">
                        <li>
                          📋 <strong>Manager Evaluation Form</strong> (for
                          supervisor assessment)
                        </li>
                        <li>
                          📝 <strong>Self Evaluation Form</strong> (for employee
                          self-assessment)
                        </li>
                      </ul>

                      {positionsWithOnlyAppraisal.length > 0 && (
                        <div className="mt-3 p-3 bg-red-100 rounded-lg">
                          <p className="font-semibold text-red-800 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Missing Self Evaluation Forms:
                          </p>
                          <ul className="mt-1 ml-6 space-y-0.5 list-disc">
                            {positionsWithOnlyAppraisal.map((p) => (
                              <li key={p.positionId}>
                                <span className="font-medium">
                                  {p.positionName}
                                </span>
                                <span className="text-red-600 text-xs ml-2">
                                  (has Manager form, needs Self form)
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {positionsWithOnlySelf.length > 0 && (
                        <div className="mt-3 p-3 bg-red-100 rounded-lg">
                          <p className="font-semibold text-red-800 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Missing Manager Evaluation Forms:
                          </p>
                          <ul className="mt-1 ml-6 space-y-0.5 list-disc">
                            {positionsWithOnlySelf.map((p) => (
                              <li key={p.positionId}>
                                <span className="font-medium">
                                  {p.positionName}
                                </span>
                                <span className="text-red-600 text-xs ml-2">
                                  (has Self form, needs Manager form)
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-3 pt-2 border-t border-red-200">
                        <p className="text-red-700">
                          💡 <strong>How to fix:</strong> Go back to
                          <strong className="mx-1">Step 2</strong> or
                          <strong className="mx-1">Step 3</strong> and add the
                          missing forms for these positions.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Informational Note */}
              <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-700">
                    <p className="font-medium">📌 Important Information:</p>
                    <ul className="mt-1 space-y-0.5 list-disc list-inside">
                      <li>
                        Cycle will be created in <strong>DRAFT</strong> status
                        (not yet active)
                      </li>
                      <li>
                        You can <strong>activate</strong> the cycle later from
                        the Cycles page
                      </li>
                      <li>
                        <strong>Both forms are required</strong> for complete
                        performance evaluation
                      </li>
                      <li>
                        Assignments cannot be changed after the cycle is
                        activated
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button
            onClick={goToPreviousStep}
            className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
              currentStep === 1
                ? "invisible"
                : "border border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            ← Back
          </button>
          {currentStep < 4 ? (
            <button
              onClick={goToNextStep}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all flex items-center gap-2 shadow-sm"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                totalAssignments === 0 ||
                hasIncompleteAssignments
              }
              className={`px-8 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-md ${
                hasIncompleteAssignments
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700"
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
              {isSubmitting
                ? "Creating..."
                : hasIncompleteAssignments
                  ? "⚠️ Complete Missing Forms First"
                  : `✅ Launch Cycle (${totalAssignments})`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateCycleWithAssignments;
