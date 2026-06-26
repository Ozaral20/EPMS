import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeft,
  Save,
  Users,
  UserCheck,
  Building2,
  Settings,
  Bell,
  Calendar,
  Clock,
  Info,
  CheckCircle2,
  ArrowRight,
  Mail,
  Eye,
  BellRing,
  Shield,
  Award,
  Target,
} from "lucide-react";
import { useGetAllActiveFormsQuery } from "../../services/feedback360FormService";
import {
  useCreateCycleMutation,
  useUpdateCycleMutation,
  useGetFeedback360CycleByIdQuery,
  useGetDefaultReminderSettingsQuery,
} from "../../services/feedback360CycleService";
import Toast from "../../components/Toast";
import { format, isValid, parseISO } from "date-fns";
import DateInput from "../../components/DateInput";
interface CycleFormData {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  formTemplateId: number;
  participantLevelFrom: number;
  participantLevelTo: number;
  numberOfPeers: number;
  numberOfSubordinates: number;
  peerSameDepartmentOnly: boolean;
  minPeersRequired: number;
  minSubordinatesRequired: number;
  requireManager: boolean;
  requireSelf: boolean;
  reminderEnabled: boolean;
  reminderDaysBefore: number | null;
  reminderDeliveryMethod: string;
}

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const parseDisplayDate = (dateStr: string): Date | null => {
  if (!dateStr) return null;

  const [day, month, year] = dateStr.split("/");

  return new Date(Number(year), Number(month) - 1, Number(day));
};
const toApiDate = (displayDate: string): string => {
  if (!displayDate) return "";

  const [day, month, year] = displayDate.split("/");

  return `${year}-${month}-${day}`;
};
const apiDateToDisplay = (apiDate: string) => {
  const [year, month, day] = apiDate.split("-");
  return `${day}/${month}/${year}`;
};
const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  isLoading,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#044f76]/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-[#044f76]" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed mb-6 whitespace-pre-line">
          {message}
        </p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="px-5 py-2.5 bg-[#044f76] text-white rounded-xl hover:bg-[#033d5a] transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            {isLoading && (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

// Step indicator component
const StepIndicator: React.FC<{
  steps: string[];
  currentStep: number;
  onStepClick: (index: number) => void;
  isValidStep: (index: number) => boolean;
}> = ({ steps, currentStep, onStepClick, isValidStep }) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-0">
      <div className="flex items-center gap-1">
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <button
              type="button"
              onClick={() => onStepClick(index)}
              className={`
                                relative px-5 py-3 text-sm font-medium transition-all
                                ${
                                  currentStep === index
                                    ? "text-[#044f76] border-b-2 border-[#044f76] -mb-px"
                                    : "text-gray-500 hover:text-gray-700"
                                }
                                ${isValidStep(index) && index < currentStep ? "text-green-600" : ""}
                            `}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`
                                    w-5 h-5 rounded-full flex items-center justify-center text-xs
                                    ${
                                      currentStep === index
                                        ? "bg-[#044f76] text-white"
                                        : isValidStep(index) &&
                                            index < currentStep
                                          ? "bg-green-500 text-white"
                                          : "bg-gray-200 text-gray-500"
                                    }
                                `}
                >
                  {isValidStep(index) && index < currentStep ? "✓" : index + 1}
                </span>
                {step}
              </div>
            </button>
            {index < steps.length - 1 && (
              <div className="w-8 h-px bg-gray-200" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

const getToday = () => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
};
const Feedback360CycleForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditMode = !!id;
  const today = getToday();

  const [currentStep, setCurrentStep] = useState(0);
  const [stepValid, setStepValid] = useState<boolean[]>([
    false,
    false,
    false,
    false,
  ]);

  const [formData, setFormData] = useState<CycleFormData>({
    name: "",
    description: "",
    startDate: today,
    endDate: "",
    formTemplateId: 0,
    participantLevelFrom: 3,
    participantLevelTo: 8,
    numberOfPeers: 3,
    numberOfSubordinates: 2,
    peerSameDepartmentOnly: true,
    minPeersRequired: 2,
    minSubordinatesRequired: 0,
    requireManager: true,
    requireSelf: true,
    reminderEnabled: true,
    reminderDaysBefore: null,
    reminderDeliveryMethod: "BOTH",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const { data: forms, isLoading: formsLoading } = useGetAllActiveFormsQuery();
  const { data: existingCycle, isLoading: cycleLoading } =
    useGetFeedback360CycleByIdQuery(Number(id), { skip: !isEditMode });
  const { data: defaultReminderSettings } =
    useGetDefaultReminderSettingsQuery();
  const [createCycle, { isLoading: isCreating }] = useCreateCycleMutation();
  const [updateCycle, { isLoading: isUpdating }] = useUpdateCycleMutation();

  const steps = ["Basic Info", "Providers", "Requirements", "Reminders"];

  useEffect(() => {
    if (existingCycle && isEditMode) {
      setFormData({
        name: existingCycle.name,
        description: existingCycle.description || "",
        startDate: apiDateToDisplay(existingCycle.startDate),
        endDate: apiDateToDisplay(existingCycle.endDate),
        formTemplateId: existingCycle.formTemplateId,
        participantLevelFrom: existingCycle.participantLevelFrom || 3,
        participantLevelTo: existingCycle.participantLevelTo || 8,
        numberOfPeers: existingCycle.numberOfPeers || 3,
        numberOfSubordinates: existingCycle.numberOfSubordinates || 2,
        peerSameDepartmentOnly: existingCycle.peerSameDepartmentOnly !== false,
        minPeersRequired: existingCycle.minPeersRequired || 2,
        minSubordinatesRequired: existingCycle.minSubordinatesRequired || 0,
        requireManager: existingCycle.requireManager !== false,
        requireSelf: existingCycle.requireSelf !== false,
        reminderEnabled: existingCycle.reminderEnabled !== false,
        reminderDaysBefore: existingCycle.reminderDaysBefore ?? null,
        reminderDeliveryMethod: existingCycle.reminderDeliveryMethod || "BOTH",
      });
    } else if (defaultReminderSettings && !isEditMode) {
      setFormData((prev) => ({
        ...prev,
        reminderEnabled: defaultReminderSettings.reminderEnabled,
        reminderDaysBefore: null,
        reminderDeliveryMethod:
          defaultReminderSettings.reminderDeliveryMethod || "BOTH",
      }));
    }
  }, [existingCycle, isEditMode, defaultReminderSettings]);

  // Validate steps individually
  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0: // Basic Info
        return (
          !!formData.name.trim() &&
          !!formData.startDate &&
          !!formData.endDate &&
          !!formData.formTemplateId
        );
      case 1: // Providers
        return (
          formData.participantLevelFrom <= formData.participantLevelTo &&
          formData.numberOfPeers >= 0 &&
          formData.numberOfPeers <= 5 &&
          formData.numberOfSubordinates >= 0 &&
          formData.numberOfSubordinates <= 5
        );
      case 2: // Requirements
        return (
          formData.minPeersRequired <= formData.numberOfPeers &&
          formData.minSubordinatesRequired <= formData.numberOfSubordinates
        );
      case 3: // Reminders
        return true;
      default:
        return false;
    }
  };

  useEffect(() => {
    const newStepValid = steps.map((_, idx) => validateStep(idx));
    setStepValid(newStepValid);
  }, [formData]);

  const handleChange = (field: keyof CycleFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const calculateTotalProviders = () => {
    let total = 0;
    if (formData.requireSelf) total += 1;
    if (formData.requireManager) total += 1;
    total += formData.numberOfPeers;
    total += formData.numberOfSubordinates;
    return total;
  };

  const fullValidate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Cycle name is required";
    if (!formData.startDate) newErrors.startDate = "Start date is required";
    if (!formData.endDate) newErrors.endDate = "End date is required";
    if (!formData.formTemplateId)
      newErrors.formTemplateId = "Please select a feedback form template";
    if (
      formData.startDate &&
      formData.endDate &&
      parseDisplayDate(formData.startDate)! >
        parseDisplayDate(formData.endDate)!
    ) {
      newErrors.endDate = "End date must be after start date";
    }
    if (formData.participantLevelFrom > formData.participantLevelTo) {
      newErrors.participantLevelFrom =
        "Starting level cannot be higher than ending level";
    }
    const totalProviders = calculateTotalProviders();
    if (totalProviders < 3 || totalProviders > 5) {
      newErrors.providerTotal = `Total providers must be between 3 and 5 (currently ${totalProviders})`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    } else {
      setToast({
        message: `Please complete all fields in ${steps[currentStep]} before continuing.`,
        type: "error",
      });
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullValidate()) {
      setShowConfirm(true);
    } else {
      setToast({
        message: "Please correct all errors before submitting.",
        type: "error",
      });
    }
  };

  const handleConfirmSubmit = async () => {
    setShowConfirm(false);
    try {
      const submitData = {
        name: formData.name,
        description: formData.description,
        startDate: toApiDate(formData.startDate),
        endDate: toApiDate(formData.endDate),
        formTemplateId: formData.formTemplateId,
        participantLevelFrom: formData.participantLevelFrom,
        participantLevelTo: formData.participantLevelTo,
        numberOfPeers: formData.numberOfPeers,
        numberOfSubordinates: formData.numberOfSubordinates,
        peerSameDepartmentOnly: formData.peerSameDepartmentOnly,
        minPeersRequired: formData.minPeersRequired,
        minSubordinatesRequired: formData.minSubordinatesRequired,
        requireManager: formData.requireManager,
        requireSelf: formData.requireSelf,
        reminderEnabled: formData.reminderEnabled,
        reminderDaysBefore:
          formData.reminderDaysBefore === 0
            ? 0
            : formData.reminderDaysBefore || null,
        reminderDeliveryMethod: formData.reminderDeliveryMethod,
      };

      if (isEditMode && existingCycle) {
        await updateCycle({ id: existingCycle.id, data: submitData }).unwrap();
        setToast({ message: "Cycle updated successfully.", type: "success" });
      } else {
        await createCycle(submitData).unwrap();
        setToast({ message: "Cycle created successfully.", type: "success" });
      }
      setTimeout(() => navigate("/360-feedback-cycles"), 1500);
    } catch (err: any) {
      setToast({
        message: err.data?.message || "Failed to save cycle. Please try again.",
        type: "error",
      });
    }
  };

  const formatDisplayDate = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = parseISO(dateString);
      if (isValid(date)) return format(date, "dd/MM/yyyy");
    } catch {}
    return dateString;
  };

  const getReminderDateFromDays = (daysBefore: number): string => {
    if (!formData.endDate) return "N/A";
    const date = new Date(formData.endDate);
    date.setDate(date.getDate() - daysBefore);
    return formatDisplayDate(date.toISOString().split("T")[0]);
  };

  const levelOptions = [
    { value: 1, label: "L01 - Top Executive" },
    { value: 2, label: "L02 - Senior Executive" },
    { value: 3, label: "L03 - Director / General Manager" },
    { value: 4, label: "L04 - Department Head / Senior Officer" },
    { value: 5, label: "L05 - Manager / Supervisor" },
    { value: 6, label: "L06 - Team Lead / Senior Professional" },
    { value: 7, label: "L07 - Professional / Officer" },
    { value: 8, label: "L08 - Trainee / Intern" },
    { value: 9, label: "L09 - Support Staff" },
  ];

  const totalProviders = calculateTotalProviders();
  const peerOptions = [0, 1, 2, 3, 4, 5];
  const subordinateOptions = [0, 1, 2, 3, 4, 5];

  if (formsLoading || cycleLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate("/360-feedback-cycles")}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="p-2 rounded-xl bg-[#044f76] shadow-sm">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {isEditMode
                ? "Edit 360° Feedback Cycle"
                : "Create 360° Feedback Cycle"}
            </h1>
            <p className="text-sm text-gray-500">
              {isEditMode
                ? "Modify cycle configuration"
                : "Configure a new feedback cycle"}
            </p>
          </div>
        </div>

        {/* Step Tabs - Horizontal */}
        <StepIndicator
          steps={steps}
          currentStep={currentStep}
          onStepClick={(idx) => {
            if (idx <= currentStep || stepValid[idx - 1]) setCurrentStep(idx);
          }}
          isValidStep={(idx) => stepValid[idx]}
        />

        <form
          onSubmit={handleSubmitAttempt}
          className="bg-white rounded-b-xl shadow-sm border border-t-0 border-gray-200"
        >
          <div className="p-8">
            {/* Step 0: Basic Info */}
            {currentStep === 0 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Basic Information
                </h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cycle Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
                    placeholder="e.g., Q2 Performance Review 2026"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) =>
                      handleChange("description", e.target.value)
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg resize-none"
                    placeholder="Describe the purpose of this feedback cycle..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <DateInput
                      value={formData.startDate}
                      onChange={(value) => {
                        handleChange("startDate", value);

                        if (
                          formData.endDate &&
                          parseDisplayDate(formData.endDate)! <
                            parseDisplayDate(value)!
                        ) {
                          handleChange("endDate", "");
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <DateInput
                      value={formData.endDate}
                      onChange={(value) => handleChange("endDate", value)}
                      minDate={parseDisplayDate(formData.startDate)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Form Template <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.formTemplateId}
                    onChange={(e) =>
                      handleChange("formTemplateId", Number(e.target.value))
                    }
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg"
                  >
                    <option value={0}>Select a form...</option>
                    {forms?.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} (v{f.version})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 1: Providers */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Feedback Providers
                </h2>
                <div className="grid grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg">
                  <div>
                    <label className="text-sm font-medium">From Level</label>
                    <select
                      value={formData.participantLevelFrom}
                      onChange={(e) =>
                        handleChange(
                          "participantLevelFrom",
                          Number(e.target.value),
                        )
                      }
                      className="w-full mt-1 px-3 py-2 border rounded-lg"
                    >
                      {levelOptions.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">To Level</label>
                    <select
                      value={formData.participantLevelTo}
                      onChange={(e) =>
                        handleChange(
                          "participantLevelTo",
                          Number(e.target.value),
                        )
                      }
                      className="w-full mt-1 px-3 py-2 border rounded-lg"
                    >
                      {levelOptions.map((l) => (
                        <option key={l.value} value={l.value}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="border p-4 rounded-lg">
                  <label className="flex items-center gap-2 mb-2">
                    <UserCheck className="w-4 h-4" /> Peers
                  </label>
                  <select
                    value={formData.numberOfPeers}
                    onChange={(e) =>
                      handleChange("numberOfPeers", Number(e.target.value))
                    }
                    className="w-48 px-3 py-2 border rounded-lg"
                  >
                    {peerOptions.map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "peer" : "peers"}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 mt-3">
                    <input
                      type="checkbox"
                      checked={formData.peerSameDepartmentOnly}
                      onChange={(e) =>
                        handleChange("peerSameDepartmentOnly", e.target.checked)
                      }
                    />{" "}
                    Same department only
                  </label>
                </div>
                <div className="border p-4 rounded-lg">
                  <label className="flex items-center gap-2 mb-2">
                    <Building2 className="w-4 h-4" /> Subordinates
                  </label>
                  <select
                    value={formData.numberOfSubordinates}
                    onChange={(e) =>
                      handleChange(
                        "numberOfSubordinates",
                        Number(e.target.value),
                      )
                    }
                    className="w-48 px-3 py-2 border rounded-lg"
                  >
                    {subordinateOptions.map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "subordinate" : "subordinates"}
                      </option>
                    ))}
                  </select>
                </div>
                <div
                  className={`p-4 rounded-lg ${totalProviders >= 3 && totalProviders <= 5 ? "bg-green-50" : "bg-red-50"}`}
                >
                  <p>
                    Total providers per participant:{" "}
                    <strong>{totalProviders}</strong>{" "}
                    {totalProviders < 3 && "(minimum 3 required)"}
                  </p>
                </div>
              </div>
            )}

            {/* Step 2: Requirements */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Completion Requirements
                </h2>
                <div>
                  <label className="text-sm font-medium">
                    Minimum Peer Responses
                  </label>
                  <select
                    value={formData.minPeersRequired}
                    onChange={(e) =>
                      handleChange("minPeersRequired", Number(e.target.value))
                    }
                    className="w-64 mt-1 px-3 py-2 border rounded-lg"
                  >
                    {[...Array(formData.numberOfPeers + 1).keys()].map((n) => (
                      <option key={n} value={n}>
                        At least {n} of {formData.numberOfPeers} peers
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">
                    Minimum Subordinate Responses
                  </label>
                  <select
                    value={formData.minSubordinatesRequired}
                    onChange={(e) =>
                      handleChange(
                        "minSubordinatesRequired",
                        Number(e.target.value),
                      )
                    }
                    className="w-64 mt-1 px-3 py-2 border rounded-lg"
                  >
                    {[...Array(formData.numberOfSubordinates + 1).keys()].map(
                      (n) => (
                        <option key={n} value={n}>
                          At least {n} of {formData.numberOfSubordinates}{" "}
                          subordinates
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div className="flex gap-6">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.requireManager}
                      onChange={(e) =>
                        handleChange("requireManager", e.target.checked)
                      }
                    />{" "}
                    Require manager feedback
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.requireSelf}
                      onChange={(e) =>
                        handleChange("requireSelf", e.target.checked)
                      }
                    />{" "}
                    Require self evaluation
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Reminders */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Reminder Settings
                </h2>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.reminderEnabled}
                    onChange={(e) =>
                      handleChange("reminderEnabled", e.target.checked)
                    }
                  />
                  <span>Enable deadline reminders</span>
                </label>
                {formData.reminderEnabled && (
                  <>
                    <div>
                      <label className="text-sm font-medium">
                        Notification Method
                      </label>
                      <div className="flex gap-2 mt-2">
                        {[
                          { value: "BOTH", label: "In-App & Email" },
                          { value: "SYSTEM", label: "In-App Only" },
                          { value: "EMAIL", label: "Email Only" },
                        ].map((m) => (
                          <label
                            key={m.value}
                            className={`px-3 py-1 border rounded-lg cursor-pointer ${formData.reminderDeliveryMethod === m.value ? "bg-blue-50 border-blue-500" : ""}`}
                          >
                            <input
                              type="radio"
                              name="method"
                              value={m.value}
                              checked={
                                formData.reminderDeliveryMethod === m.value
                              }
                              onChange={(e) =>
                                handleChange(
                                  "reminderDeliveryMethod",
                                  e.target.value,
                                )
                              }
                              className="sr-only"
                            />{" "}
                            {m.label}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">
                        Reminder Timing
                      </label>
                      <select
                        value={
                          formData.reminderDaysBefore === null
                            ? ""
                            : formData.reminderDaysBefore
                        }
                        onChange={(e) =>
                          handleChange(
                            "reminderDaysBefore",
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                          )
                        }
                        className="w-64 mt-1 px-3 py-2 border rounded-lg"
                      >
                        <option value="">Use Global Default</option>
                        <option value={0}>Same day (on end date)</option>
                        <option value={1}>1 day before</option>
                        <option value={2}>2 days before</option>
                        <option value={3}>3 days before</option>
                        <option value={5}>5 days before</option>
                        <option value={7}>7 days before</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-between items-center px-8 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="px-4 py-2 border rounded-lg text-gray-600 disabled:opacity-50"
            >
              Previous
            </button>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate("/360-feedback-cycles")}
                className="px-4 py-2 border rounded-lg text-gray-600"
              >
                Cancel
              </button>
              {currentStep === steps.length - 1 ? (
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#044f76] text-white rounded-lg flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />{" "}
                  {isEditMode ? "Update" : "Create"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2 bg-[#044f76] text-white rounded-lg flex items-center gap-2"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </form>

        <ConfirmDialog
          isOpen={showConfirm}
          title={isEditMode ? "Update Cycle" : "Create Cycle"}
          message={`${isEditMode ? `Update "${formData.name}"?` : `Create "${formData.name}"?\n\nTotal providers: ${totalProviders}`}`}
          confirmLabel={isEditMode ? "Update" : "Create"}
          onConfirm={handleConfirmSubmit}
          onCancel={() => setShowConfirm(false)}
          isLoading={isCreating || isUpdating}
        />

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </div>
  );
};

export default Feedback360CycleForm;
