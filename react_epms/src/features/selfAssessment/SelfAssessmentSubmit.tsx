import React, { useState, useEffect, useMemo, useCallback } from "react";
// import { useNavigate, useParams } from "react-router-dom";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Star,
  User,
  PenTool,
  Calculator,
  Save,
  HelpCircle,
  Check,
  Send,
  Loader2,
  AlertCircle,
  Eye,
  ImageIcon,
} from "lucide-react";
import { formatDate } from "../../utils/dateUtils";
import SignatureComponent from "../../components/SignatureComponent";
import Toast from "../../components/Toast";
import {
  useGetMyCurrentSelfAssessmentQuery,
  useSaveSelfAssessmentDraftMutation,
  useSubmitSelfAssessmentMutation,
  useGetSelfAssessmentTemplateByIdQuery,
  useGetSelfAssessmentResponseByIdQuery,
  useSubmitManagerReviewMutation,
  useGetAccessTypeQuery,
} from "./selfAssessmentApi";
import {
  useGetMyReportingLinesQuery,
  useGetMyInfoQuery,
} from "../../services/profileApi";
import {
  useGetRatingScalesQuery,
  useGetFormulasByModuleQuery,
} from "../appraisal/appraisalApi";
import type {
  SelfAssessmentQuestion,
  SelfAssessmentAnswer,
  SelfAssessmentResponse,
} from "./selfAssessmentTypes";

// ==================== TYPES ====================
interface ScoreExplanation {
  minScore: number;
  maxScore: number;
  label: string;
  description: string;
}

interface ExtendedUser {
  id: number;
  staffName?: string;
  staffNo?: string;
  email: string;
  role?: string | { role: string };
  permissions?: string[];
  positionName?: string;
  departmentName?: string;
}

interface ValidationErrors {
  employeeName?: string;
  employeeId?: string;
  assessmentDate?: string;
  signature?: string;
  signatureDate?: string;
  answers?: string;
  managerComment?: string;
  managerSignature?: string;
}

// ==================== DEFAULT FALLBACKS ====================
const DEFAULT_RATING_SCALE: Record<string, string> = {
  "1": "Poor",
  "2": "Fair",
  "3": "Good",
  "4": "Very Good",
  "5": "Excellent",
};

const DEFAULT_SCORE_EXPLANATIONS: ScoreExplanation[] = [
  {
    minScore: 86,
    maxScore: 100,
    label: "Outstanding",
    description:
      "Performance exceptional and far exceeds expectations. Consistently demonstrates excellent standards in all job requirement.",
  },
  {
    minScore: 71,
    maxScore: 85,
    label: "Good",
    description:
      "Performance is consistent. Clearly meets essential requirements of job.",
  },
  {
    minScore: 60,
    maxScore: 70,
    label: "Meet Requirement",
    description: "Performance is satisfactory. Meets requirements of the job.",
  },
  {
    minScore: 40,
    maxScore: 59,
    label: "Need Improvement",
    description:
      "Performance is inconsistent. Meets requirements of the job occasionally. Supervision and training is required for most problem areas.",
  },
  {
    minScore: 0,
    maxScore: 39,
    label: "Unsatisfactory",
    description:
      "Performance does not meet the minimum requirement of the job.",
  },
];

const SelfAssessmentSubmit: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const from = searchParams.get("from"); // "performance" or "pending"
  const {
    cycleId,
    assignmentId: urlAssignmentId,
    templateId: urlTemplateId,
    responseId: urlResponseId,
    mode,
  } = useParams<{
    cycleId: string;
    assignmentId: string;
    templateId?: string;
    responseId?: string;
    mode?: string;
  }>();

  const { user } = useSelector((state: RootState) => state.auth);
  const extendedUser = user as ExtendedUser;

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );

  // ✅ NEW: Call permission API to check access type
  const { data: accessData, isLoading: isLoadingAccess } =
    useGetAccessTypeQuery(urlResponseId ? Number(urlResponseId) : 0, {
      skip: !urlResponseId,
    });

  // ✅ NEW: Determine mode based on API response (with fallback for backward compatibility)
  const isManagerReview = (() => {
    // If we have permission data from API, use it
    if (accessData?.accessType === "MANAGER_REVIEW") {
      return true;
    }
    // If access type is SELF, it's not manager review
    if (accessData?.accessType === "SELF") {
      return false;
    }
    // If no responseId, it's employee mode
    if (!urlResponseId) {
      return false;
    }
    // Fallback to URL mode (for backward compatibility)
    return (mode === "manager-review" || urlResponseId) && !!urlResponseId;
  })();

  // ✅ NEW: Handle redirect if employee tries to review their own self-assessment
  useEffect(() => {
    if (accessData?.accessType === "SELF" && urlResponseId && cycleId) {
      setToast({
        message:
          "This is your own self assessment. Please use the Self Assessment tab.",
        type: "info",
      });
      // Redirect to self assessment submit page
      navigate(
        `/my-self-assessment/submit/${cycleId}/${urlAssignmentId || ""}/${urlTemplateId || ""}`,
      );
    }
  }, [
    accessData?.accessType,
    urlResponseId,
    cycleId,
    urlAssignmentId,
    urlTemplateId,
    navigate,
  ]);
  const isViewOnly = isManagerReview; //above line is start to check manager review

  // ==================== Store assignmentId ====================
  const assignmentId = urlAssignmentId ? Number(urlAssignmentId) : undefined;

  // ==================== API QUERIES ====================
  // For Employee Mode: Get own response
  const shouldFetchEmployeeResponse = !!cycleId && !isManagerReview;

  const {
    data: existingResponse,
    refetch: refetchResponse,
    isLoading: isLoadingResponse,
  } = useGetMyCurrentSelfAssessmentQuery(
    shouldFetchEmployeeResponse ? Number(cycleId) : 0,
    {
      skip: !shouldFetchEmployeeResponse,
    },
  );

  // For Manager Review Mode: Get employee's response by ID
  const shouldFetchManagerResponse = isManagerReview && !!urlResponseId;

  const { data: managerReviewResponse, isLoading: isLoadingManagerResponse } =
    useGetSelfAssessmentResponseByIdQuery(
      shouldFetchManagerResponse ? Number(urlResponseId) : 0,
      {
        skip: !shouldFetchManagerResponse,
      },
    );

  // Use the appropriate response data
  const activeResponse = (
    isManagerReview ? managerReviewResponse : existingResponse
  ) as SelfAssessmentResponse | null;

  const templateId = urlTemplateId
    ? Number(urlTemplateId)
    : activeResponse?.templateId;

  const { data: template, isLoading: isLoadingTemplate } =
    useGetSelfAssessmentTemplateByIdQuery(templateId!, { skip: !templateId });

  const { data: ratingScalesFromDB, isLoading: isLoadingScales } =
    useGetRatingScalesQuery("Self Assessment");

  const { data: formulasFromDB, isLoading: isLoadingFormulas } =
    useGetFormulasByModuleQuery("SELF_ASSESSMENT");

  const [saveDraft] = useSaveSelfAssessmentDraftMutation();
  const [submitAssessment] = useSubmitSelfAssessmentMutation();
  const [submitManagerReview] = useSubmitManagerReviewMutation();

  // ==================== AUTO FETCH EMPLOYEE INFO using useGetMyInfoQuery ====================
  const { data: myInfo, isLoading: isLoadingMyInfo } = useGetMyInfoQuery(
    undefined,
    {
      skip: isManagerReview || !!activeResponse, // Skip if manager review or already have response
    },
  );

  // ==================== DYNAMIC STATE ====================
  const [ratingScaleDetails, setRatingScaleDetails] =
    useState<Record<string, string>>(DEFAULT_RATING_SCALE);
  const [scoreExplanations, setScoreExplanations] = useState<
    ScoreExplanation[]
  >(DEFAULT_SCORE_EXPLANATIONS);
  const [formulaDetails, setFormulaDetails] = useState<any>(null);
  const [sortedRatings, setSortedRatings] = useState<number[]>([5, 4, 3, 2, 1]);

  // Form state
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [assessmentDate, setAssessmentDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [managerName, setManagerName] = useState("");

  const [answers, setAnswers] = useState<SelfAssessmentAnswer[]>([]);
  const [remarks, setRemarks] = useState("");

  // Employee signature
  const [employeeSignature, setEmployeeSignature] = useState("");
  const [employeeSignatureType, setEmployeeSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [employeeSignatureDate, setEmployeeSignatureDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [signatureFileError, setSignatureFileError] = useState("");

  // Manager review specific state
  const [managerComment, setManagerComment] = useState("");
  const [managerSignature, setManagerSignature] = useState("");
  const [managerSignatureType, setManagerSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [managerSignatureDate, setManagerSignatureDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const { data: reportingLines } = useGetMyReportingLinesQuery();

  // Check if already submitted (for employee mode only)
  const isSubmitted =
    !isManagerReview &&
    (activeResponse?.status === "SUBMITTED" ||
      activeResponse?.status === "REVIEWED");
  // const isReadOnly: boolean = !!(isSubmitted || isManagerReview);
  const isEmployeeFieldsReadOnly: boolean = (isSubmitted ||
    isManagerReview) as boolean;
  // const isFormReadOnly: boolean = isSubmitted;
  const isFormReadOnly = (isSubmitted ||
    (isManagerReview && activeResponse?.status === "REVIEWED")) as boolean;
  // ==================== DYNAMIC: Load Rating Scale ====================
  useEffect(() => {
    if (template?.ratingScale && Object.keys(template.ratingScale).length > 0) {
      setRatingScaleDetails(template.ratingScale as any);
      const ratings = Object.keys(template.ratingScale)
        .map(Number)
        .filter((r) => !isNaN(r))
        .sort((a, b) => b - a);
      setSortedRatings(ratings);
    } else {
      setRatingScaleDetails(DEFAULT_RATING_SCALE);
      setSortedRatings([5, 4, 3, 2, 1]);
    }
  }, [template]);

  // ==================== DYNAMIC: Load Score Explanation ====================
  // Helper function to get default description for level labels (fallback)
const getDefaultDescriptionForLevel = (label: string): string => {
  const descriptions: Record<string, string> = {
    "Outstanding": "Performance exceptional and far exceeds expectations. Consistently demonstrates excellent standards.",
    "Excellent": "Performance exceptional and far exceeds expectations.",
    "Very Good": "Performance exceeds expectations in many areas.",
    "Good": "Performance is consistent. Clearly meets essential requirements.",
    "Meet Requirement": "Performance is satisfactory. Meets requirements of the job.",
    "Needs Improvement": "Performance is inconsistent. Supervision and training required.",
    "Unsatisfactory": "Performance does not meet the minimum requirement.",
    "Poor": "Performance does not meet expectations.",
    "Fair": "Performance meets some requirements but needs improvement.",
  };
  return descriptions[label] || "No description available.";
};
  // ==================== DYNAMIC: Load Score Explanation from Rating Scale ====================
// ==================== DYNAMIC: Load Score Explanation from Rating Scale ====================
// ==================== DYNAMIC: Load Score Explanation from Rating Scale ====================
useEffect(() => {
  const loadScoreExplanations = () => {
    let explanations: ScoreExplanation[] = [];

    const scaleId = template?.ratingScaleId;

    // Helper function to extract ranges from any object
    const extractRanges = (obj: any): ScoreExplanation[] => {
      const result: ScoreExplanation[] = [];
      if (obj?.ranges && Array.isArray(obj.ranges)) {
        obj.ranges.forEach((range: any) => {
          result.push({
            minScore: range.min ?? 0,
            maxScore: range.max ?? 100,
            label: range.label ?? "",
            description: range.description ?? "",
          });
        });
      }
      return result;
    };

    // ✅ Priority 1: From ratingScalesFromDB
    if (scaleId && ratingScalesFromDB?.length) {
      const foundScale = ratingScalesFromDB.find((s: any) => s.id === scaleId);
      if (foundScale?.scaleDefinition) {
        let definition = foundScale.scaleDefinition;
        if (typeof definition === "string") {
          try {
            definition = JSON.parse(definition);
          } catch (e) {
            console.error("Failed to parse:", e);
          }
        }
        explanations = extractRanges(definition);
        if (explanations.length) {
          console.log(`✅ Loaded from DB: ${foundScale.name}`);
        }
      }
    }

    // ✅ Priority 2: From embedded ratingScale
    if (!explanations.length && template?.ratingScale) {
      explanations = extractRanges(template.ratingScale);
      if (explanations.length) {
        console.log(`✅ Loaded from embedded rating scale`);
      }
    }

    // ✅ Set explanations
    if (explanations.length) {
      explanations.sort((a, b) => a.minScore - b.minScore);
      setScoreExplanations(explanations);
    } else {
      setScoreExplanations([]);
      console.warn("⚠️ No ranges found");
    }
  };

  loadScoreExplanations();
}, [template?.ratingScaleId, template?.ratingScale, ratingScalesFromDB]);

  // ==================== DYNAMIC: Load Formula ====================
  useEffect(() => {
    const loadFormula = () => {
      const formulaId = template?.formulaConfigId;

      if (formulaId && formulasFromDB && formulasFromDB.length > 0) {
        const foundFormula = formulasFromDB.find(
          (f: any) => f.id === formulaId,
        );
        if (foundFormula) {
          setFormulaDetails(foundFormula);
          return;
        }
      }
      setFormulaDetails(null);
    };

    loadFormula();
  }, [template?.formulaConfigId, formulasFromDB]);

  // ==================== Load Employee Info from myInfo API ====================
  useEffect(() => {
    if (myInfo && !activeResponse && !isManagerReview) {
      if (!employeeName && myInfo.staffName) setEmployeeName(myInfo.staffName);
      if (!employeeId && myInfo.staffNo) setEmployeeId(myInfo.staffNo);
      if (!position && myInfo.positionName) setPosition(myInfo.positionName);
      if (!department && myInfo.departmentName)
        setDepartment(myInfo.departmentName);
    }
  }, [
    myInfo,
    activeResponse,
    isManagerReview,
    employeeName,
    employeeId,
    position,
    department,
  ]);

  // ==================== Load Employee Info from extendedUser (fallback) ====================
  useEffect(() => {
    if (!activeResponse && !isManagerReview && !myInfo) {
      if (extendedUser?.staffName && !employeeName)
        setEmployeeName(extendedUser.staffName);
      if (extendedUser?.staffNo && !employeeId)
        setEmployeeId(extendedUser.staffNo);
      if (extendedUser?.positionName && !position)
        setPosition(extendedUser.positionName);
      if (extendedUser?.departmentName && !department)
        setDepartment(extendedUser.departmentName);
    }
  }, [
    extendedUser,
    activeResponse,
    isManagerReview,
    myInfo,
    employeeName,
    employeeId,
    position,
    department,
  ]);
  useEffect(() => {
    if (activeResponse) {
      const response = activeResponse as any;


      
      // ✅ DEBUG: Check all manager-related fields
      console.log("📦 ===== MANAGER DATA DEBUG =====");
      console.log("📦 managerComments:", response.managerComments);
      console.log("📦 managerComment:", response.managerComment);
      console.log("📦 managerSignature:", response.managerSignature);
      console.log("📦 managerSignatureType:", response.managerSignatureType);
      console.log("📦 managerSignatureDate:", response.managerSignatureDate);
      console.log("📦 FULL response keys:", Object.keys(response));

      if (response.signatures && Array.isArray(response.signatures)) {
        const appraiseeSig = response.signatures.find(
          (s: any) => s.signerType === "APPRAISEE",
        );
        console.log("🔑 APPRAISEE signature:", appraiseeSig);
        console.log("🔑 APPRAISEE signatureData:", appraiseeSig?.signatureData);
      }

      // Employee basic info
      if (activeResponse.employeeName && !employeeName)
        setEmployeeName(activeResponse.employeeName);
      if (activeResponse.employeeStaffNo && !employeeId)
        setEmployeeId(activeResponse.employeeStaffNo);
      if (activeResponse.positionName && !position)
        setPosition(activeResponse.positionName);
      if (activeResponse.departmentName && !department)
        setDepartment(activeResponse.departmentName);

      if (activeResponse.submittedAt) {
        setAssessmentDate(activeResponse.submittedAt.split("T")[0]);
      }

      // ✅ Load signature
      if (response.signatureData) {
        console.log("✅ Setting employeeSignature from response.signatureData");
        setEmployeeSignature(response.signatureData);
        setEmployeeSignatureType(response.signatureType || "UPLOAD");
      } else {
        console.log("❌ No signatureData in response");
      }

      // ✅ Signature date
      if (response.signatureDate) {
        setEmployeeSignatureDate(response.signatureDate);
      }

      if (activeResponse.employeeRemarks) {
        setRemarks(activeResponse.employeeRemarks);
      }

      // Manager review data
      if (response.managerComments) {
        setManagerComment(response.managerComments);
      }
      if (response.managerSignature) {
        setManagerSignature(response.managerSignature);
        setManagerSignatureType(response.managerSignatureType || "UPLOAD");
      }
      if (response.managerSignatureDate) {
        setManagerSignatureDate(response.managerSignatureDate);
      }
    }
  }, [activeResponse, employeeName, employeeId, position, department]);
  // ==================== Load Answers from Response ====================
  useEffect(() => {
    if (activeResponse?.details) {
      const existingAnswers: SelfAssessmentAnswer[] =
        activeResponse.details.map((detail: any) => ({
          questionNumber: detail.questionNumber,
          ratingValue: detail.ratingValue,
          yesNoValue: detail.yesNoValue,
          textValue: detail.textValue,
          isRequired: true,
        }));
      setAnswers(existingAnswers);
    }
  }, [activeResponse]);

  // ==================== Load Manager Name ====================
  useEffect(() => {
    if (reportingLines && reportingLines.length > 0 && !isManagerReview) {
      const primaryManager = reportingLines.find(
        (rl: any) => rl.isPrimary === true || rl.is_primary === true,
      );
      if (primaryManager?.managerName) {
        setManagerName(primaryManager.managerName);
      } else if (reportingLines[0]?.managerName) {
        setManagerName(reportingLines[0].managerName);
      }
    }
  }, [reportingLines, isManagerReview]);

  // ==================== VALIDATION ====================
  const validateAllFields = (): boolean => {
    const errors: ValidationErrors = {};

    if (!isManagerReview) {
      // Employee mode validations
      if (!employeeName.trim()) {
        errors.employeeName = "Please enter your name";
      }
      if (!employeeId.trim()) {
        errors.employeeId = "Please enter your employee ID";
      }
      if (!assessmentDate) {
        errors.assessmentDate = "Please select the assessment date";
      }
      if (template?.questions) {
        const unansweredRequired = template.questions
          .filter((q: SelfAssessmentQuestion) => q.isRequired)
          .filter((q: SelfAssessmentQuestion) => {
            const answer = answers.find(
              (a) => a.questionNumber === q.questionNumber,
            );
            if (q.questionType === "RATING") return !answer?.ratingValue;
            if (q.questionType === "YES_NO")
              return answer?.yesNoValue === undefined;
            if (q.questionType === "TEXT") return !answer?.textValue?.trim();
            return true;
          });
        if (unansweredRequired.length > 0) {
          errors.answers = `Please answer all required questions (${unansweredRequired.length} remaining)`;
        }
      }
      if (!employeeSignature || employeeSignature.trim() === "") {
        errors.signature = "Please provide your signature";
      }
      if (!employeeSignatureDate) {
        errors.signatureDate = "Please select the signature date";
      }
    } else {
      // Manager review mode validations
      if (!managerComment.trim()) {
        errors.managerComment = "Please provide your feedback comment";
      }
      if (!managerSignature || managerSignature.trim() === "") {
        errors.managerSignature = "Please provide your signature";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ==================== HANDLERS ====================
  const handleRatingSelect = useCallback(
    (questionNumber: number, rating: number) => {
      if (isEmployeeFieldsReadOnly) return;
      setAnswers((prev) => {
        const existingIndex = prev.findIndex(
          (a) => a.questionNumber === questionNumber,
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            ratingValue: rating,
          };
          return updated;
        }
        return [
          ...prev,
          { questionNumber, ratingValue: rating, isRequired: true },
        ];
      });
      setValidationErrors((prev) => ({ ...prev, answers: undefined }));
    },
    [isEmployeeFieldsReadOnly],
  );

  const handleBackNavigation = () => {
    console.log("🔍 SelfAssessment back navigation, from:", from);

    // Get tab parameter if exists
    const tabParam = searchParams.get("tab");

    if (from === "performance") {
      const targetTab = tabParam || "all";
      console.log(`✅ Going back to /performance?tab=${targetTab}`);
      // navigate(`/performance?tab=${targetTab}`);
      navigate(-1);
    } else if (from === "pending") {
      // ✅ ADD THIS - preserve tab when going back to pending
      const targetTab = tabParam || "team";
      console.log(`✅ Going back to /appraisal/pending?tab=${targetTab}`);
      navigate(`/appraisal/pending?tab=${targetTab}`);
    } else {
      console.log("✅ Going back to /appraisal/pending");
      navigate("/appraisal/pending");
    }
  };

  const handleYesNoSelect = (questionNumber: number, value: boolean) => {
    if (isEmployeeFieldsReadOnly) return;
    setAnswers((prev) => {
      const existingIndex = prev.findIndex(
        (a) => a.questionNumber === questionNumber,
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          yesNoValue: value,
        };
        return updated;
      }
      return [...prev, { questionNumber, yesNoValue: value, isRequired: true }];
    });
    setValidationErrors((prev) => ({ ...prev, answers: undefined }));
  };

  const handleTextChange = (questionNumber: number, text: string) => {
    if (isEmployeeFieldsReadOnly) return;
    setAnswers((prev) => {
      const existingIndex = prev.findIndex(
        (a) => a.questionNumber === questionNumber,
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], textValue: text };
        return updated;
      }
      return [...prev, { questionNumber, textValue: text, isRequired: true }];
    });
    setValidationErrors((prev) => ({ ...prev, answers: undefined }));
  };

  const getCurrentRating = (questionNumber: number): number | undefined => {
    return answers.find((a) => a.questionNumber === questionNumber)
      ?.ratingValue;
  };

  const getCurrentYesNo = (questionNumber: number): boolean | undefined => {
    return answers.find((a) => a.questionNumber === questionNumber)?.yesNoValue;
  };

  const getCurrentText = (questionNumber: number): string => {
    return (
      answers.find((a) => a.questionNumber === questionNumber)?.textValue || ""
    );
  };

  const handleSaveDraft = async () => {
    if (isFormReadOnly) return;

    if (!templateId || !cycleId) {
      setToast({
        message: "Something went wrong. Please try again.",
        type: "error",
      });
      return;
    }

    // ✅ payload ကို log ထုတ်ပါ
    const payload = {
      templateId,
      appraisalCycleId: Number(cycleId),
      answers,
      remarks: remarks || "",
      signatureData: employeeSignature || "",
      signatureType: employeeSignatureType || "UPLOAD",
      assignmentId: assignmentId ? Number(assignmentId) : undefined,
      signatureDate: employeeSignatureDate, // ဒီ value ကို စစ်ပါ
    };

    console.log("📤 Sending payload:", JSON.stringify(payload, null, 2));
    console.log("📅 signatureDate value:", employeeSignatureDate);
    console.log("📅 signatureDate type:", typeof employeeSignatureDate);

    setIsSaving(true);
    try {
      await saveDraft(payload).unwrap();

      setToast({ message: "Your progress has been saved!", type: "success" });
      refetchResponse();
    } catch (error: any) {
      console.error("❌ Full error:", error);
      console.error("❌ Error data:", error?.data);
      setToast({
        message: error?.data?.message || "Unable to save. Please try again.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== HANDLE SUBMIT ====================
  const handleSubmit = async () => {
    if (isFormReadOnly) return;
    if (!templateId || !cycleId) {
      setToast({
        message: "Something went wrong. Please try again.",
        type: "error",
      });
      return;
    }

    if (!validateAllFields()) {
      setToast({
        message: isManagerReview
          ? "Please complete all required fields before submitting your review."
          : "Please complete all required fields before submitting.",
        type: "info",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);
    try {
      if (isManagerReview) {
        await submitManagerReview({
          responseId: Number(urlResponseId),
          managerComment,
          managerSignature,
          managerSignatureType,
          managerSignatureDate,
        }).unwrap();
        setToast({
          message:
            "Your review has been submitted successfully! The employee has been notified.",
          type: "success",
        });
        setTimeout(() => navigate("/appraisal/pending"), 2000);
      } else {
        await submitAssessment({
          templateId,
          appraisalCycleId: Number(cycleId),
          answers,
          remarks,
          signatureData: employeeSignature,
          signatureType: employeeSignatureType,
          assignmentId: assignmentId,
        }).unwrap();
        setToast({
          message:
            "Your self assessment has been submitted successfully! Your manager has been notified.",
          type: "success",
        });
        setTimeout(() => navigate("/appraisal/pending"), 2000);
      }
    } catch (error: any) {
      console.error("❌ Submit error:", error);
      setToast({
        message: error.data?.message || "Unable to submit. Please try again.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading =
    isLoadingTemplate ||
    isLoadingResponse ||
    isLoadingManagerResponse ||
    isLoadingScales ||
    isLoadingFormulas ||
    isLoadingMyInfo;
  const showYesNoColumn = template?.includeYesNoColumn === true;

  // ==================== LOADING ====================
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#044f76] mx-auto mb-4" />
          <p className="text-gray-500">
            {isManagerReview
              ? "Loading employee's self assessment..."
              : "Loading your form..."}
          </p>
        </div>
      </div>
    );
  }

  // ==================== FORM NOT FOUND ====================
  if (!template) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-amber-700 mb-2">
            Form Not Available
          </h2>
          <p className="text-amber-600 text-lg mb-6">
            We couldn't find the self-assessment form. Please contact your
            administrator for help.
          </p>
          <button
            onClick={handleBackNavigation}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            {isManagerReview
              ? from === "performance"
                ? "Back to Performance"
                : "Back to Pending Evaluations"
              : from === "performance"
                ? "Back to Performance"
                : "Back to My Evaluations"}
          </button>
        </div>
      </div>
    );
  }

  // ==================== MAIN FORM ====================
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBackNavigation} // ✅ ဒီဟာကို ပြောင်းပါ
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            {isManagerReview
              ? from === "performance"
                ? "Back to Performance"
                : "Back to Pending Evaluations"
              : from === "performance"
                ? "Back to Performance"
                : "Back to My Evaluations"}
          </button>
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${isManagerReview ? "bg-purple-50" : "bg-green-50"}`}
          >
            {isManagerReview ? (
              <>
                <Eye className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-700">
                  Manager Review Mode
                </span>
              </>
            ) : (
              <>
                <PenTool className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">
                  Self Assessment Form
                </span>
              </>
            )}
          </div>
        </div>

        {/* Manager Review Banner */}
        {isManagerReview && (
          <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Eye className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-purple-800">
                  Reviewing: {employeeName || "Employee"} -{" "}
                  {position || "Position"}
                </p>
                <p className="text-sm text-purple-600">
                  You are reviewing this employee's self-assessment. Add your
                  feedback and signature below.
                </p>
              </div>
            </div>
          </div>
        )}
        {/* ✅ NEW: Manager Reviewed Banner - REVIEWED status မှာပြမယ် */}
        {isManagerReview && activeResponse?.status === "REVIEWED" && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-green-800">
                  ✅ Already Reviewed
                </p>
                <p className="text-sm text-green-600">
                  This self-assessment has been reviewed. View only mode.
                </p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={handleBackNavigation}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Back to{" "}
                  {from === "performance" ? "Performance" : "My Evaluations"}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Submitted Banner (Employee Mode) */}
        {!isManagerReview && isSubmitted && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-green-800">
                  Self Assessment Submitted
                </p>
                <p className="text-sm text-green-600">
                  Submitted on{" "}
                  {activeResponse?.submittedAt
                    ? new Date(activeResponse.submittedAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )
                    : "N/A"}
                </p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={handleBackNavigation}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  {from === "performance"
                    ? "Back to Performance"
                    : "Back to My Evaluations"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Validation Summary */}
        {!isEmployeeFieldsReadOnly &&
          Object.keys(validationErrors).length > 0 && (
            <div className="mb-6 p-5 bg-amber-50 border border-amber-200 rounded-xl shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-semibold text-amber-800 text-lg mb-2">
                    Almost there! Just a few things to complete:
                  </p>
                  <ul className="space-y-2">
                    {validationErrors.employeeName && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.employeeName}
                      </li>
                    )}
                    {validationErrors.employeeId && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.employeeId}
                      </li>
                    )}
                    {validationErrors.assessmentDate && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.assessmentDate}
                      </li>
                    )}
                    {validationErrors.answers && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.answers}
                      </li>
                    )}
                    {validationErrors.signature && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.signature}
                      </li>
                    )}
                    {validationErrors.signatureDate && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.signatureDate}
                      </li>
                    )}
                    {validationErrors.managerComment && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.managerComment}
                      </li>
                    )}
                    {validationErrors.managerSignature && (
                      <li className="flex items-center gap-2 text-sm text-amber-700">
                        <span className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0"></span>
                        {validationErrors.managerSignature}
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          )}
        {/* Form Container */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Form Header */}
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white">
            <h1 className="text-2xl font-medium text-gray-800">
              {template.name || "Employee Self-assessment Form"}
            </h1>
            {template.description && (
              <p className="text-sm text-gray-500 mt-1">
                {template.description}
              </p>
            )}
            {template.instructions && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
                <strong>Instructions:</strong> {template.instructions}
              </div>
            )}
            {isEmployeeFieldsReadOnly && !isManagerReview && (
              <div className="flex items-center gap-2 mt-2">
                <Eye className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  View Only - This form has been submitted
                </span>
              </div>
            )}
          </div>

          {/* Employee Information */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Employee Information
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={employeeName}
                  disabled={true}
                  className="w-full px-3 py-2 border rounded-lg bg-gray-50 text-gray-700 border-gray-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={employeeId}
                  disabled={true}
                  className="w-full px-3 py-2 border rounded-lg bg-gray-50 text-gray-700 border-gray-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position
                </label>
                <input
                  type="text"
                  value={position}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assessment Date
                </label>
                <input
                  type="date"
                  //value={assessmentDate}
                  value ={formatDate(assessmentDate, 'DD/MM/YYYY')}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manager
                </label>
                <input
                  type="text"
                  value={
                    managerName ||
                    (isManagerReview ? "HR/Admin" : "Not assigned yet")
                  }
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                />
              </div>
            </div>
          </div>

          {/* Rating Scale */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-amber-500" />
              <h2 className="text-base font-medium text-gray-700">
                Rating Scale
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {sortedRatings.map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-amber-700">
                      {rating}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {ratingScaleDetails[rating.toString()] || `Level ${rating}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Formula Info */}
          {formulaDetails && (
            <div className="p-6 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-700">
                  Calculation Formula
                </span>
                <span className="text-xs text-gray-400 ml-2">
                  ({formulaDetails.name})
                </span>
              </div>
              <code className="block px-3 py-2 bg-white rounded border border-gray-200 text-blue-600 font-mono text-sm">
                {formulaDetails.formula}
              </code>
              {formulaDetails.description && (
                <p className="text-xs text-gray-500 mt-2">
                  {formulaDetails.description}
                </p>
              )}
            </div>
          )}

          {/* Assessment Questions */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-medium text-gray-700">
                Assessment Questions
              </h2>
              {!isManagerReview && validationErrors.answers && (
                <span className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full font-medium">
                  {validationErrors.answers}
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
                    >
                      No
                    </th>
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-4 py-2 text-left text-sm font-medium text-gray-600"
                    >
                      Question
                    </th>
                    {showYesNoColumn && (
                      <>
                        <th
                          rowSpan={2}
                          className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
                        >
                          Yes
                        </th>
                        <th
                          rowSpan={2}
                          className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-20"
                        >
                          No
                        </th>
                      </>
                    )}
                    <th
                      colSpan={sortedRatings.length}
                      className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600"
                    >
                      Rating
                    </th>
                  </tr>
                  <tr className="bg-gray-50">
                    {sortedRatings.map((rating) => (
                      <th
                        key={rating}
                        className="border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-600 w-12"
                      >
                        {rating}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {template.questions?.map(
                    (item: SelfAssessmentQuestion, idx: number) => {
                      const currentRating = getCurrentRating(
                        item.questionNumber,
                      );
                      const currentYesNo = getCurrentYesNo(item.questionNumber);
                      const currentText = getCurrentText(item.questionNumber);
                      const isTextType = item.questionType === "TEXT";

                      return (
                        <tr
                          key={idx}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="border border-gray-300 px-4 py-2 text-center text-sm text-gray-500">
                            {item.questionNumber}
                          </td>
                          <td className="border border-gray-300 px-4 py-2 text-sm text-gray-800">
                            {item.questionText}
                            {item.isRequired && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                            {isTextType && (
                              <span className="ml-2 text-xs text-gray-400">
                                (Text answer)
                              </span>
                            )}
                          </td>
                          {showYesNoColumn && (
                            <>
                              <td className="border border-gray-300 px-4 py-2 text-center">
                                {isEmployeeFieldsReadOnly ? (
                                  currentYesNo === true ? (
                                    <Check className="w-4 h-4 text-green-600 mx-auto" />
                                  ) : (
                                    <div className="w-4 h-4 mx-auto"></div>
                                  )
                                ) : (
                                  <input
                                    type="checkbox"
                                    checked={currentYesNo === true}
                                    onChange={() =>
                                      handleYesNoSelect(
                                        item.questionNumber,
                                        true,
                                      )
                                    }
                                    disabled={isEmployeeFieldsReadOnly}
                                    className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-[#044f76]"
                                  />
                                )}
                              </td>
                              <td className="border border-gray-300 px-4 py-2 text-center">
                                {isEmployeeFieldsReadOnly ? (
                                  currentYesNo === false ? (
                                    <Check className="w-4 h-4 text-green-600 mx-auto" />
                                  ) : (
                                    <div className="w-4 h-4 mx-auto"></div>
                                  )
                                ) : (
                                  <input
                                    type="checkbox"
                                    checked={currentYesNo === false}
                                    onChange={() =>
                                      handleYesNoSelect(
                                        item.questionNumber,
                                        false,
                                      )
                                    }
                                    disabled={isEmployeeFieldsReadOnly}
                                    className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-[#044f76]"
                                  />
                                )}
                              </td>
                            </>
                          )}
                          {isTextType ? (
                            <td
                              colSpan={sortedRatings.length}
                              className="border border-gray-300 px-4 py-2"
                            >
                              {isEmployeeFieldsReadOnly ? (
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                  {currentText || (
                                    <span className="text-gray-400 italic">
                                      No answer provided
                                    </span>
                                  )}
                                </p>
                              ) : (
                                <textarea
                                  value={currentText}
                                  onChange={(e) =>
                                    handleTextChange(
                                      item.questionNumber,
                                      e.target.value,
                                    )
                                  }
                                  rows={2}
                                  placeholder="Type your answer here..."
                                  disabled={isEmployeeFieldsReadOnly}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]"
                                />
                              )}
                            </td>
                          ) : (
                            sortedRatings.map((rating) => {
                              const isSelected = currentRating === rating;
                              return (
                                <td
                                  key={rating}
                                  className={`border border-gray-300 px-4 py-2 text-center ${!isEmployeeFieldsReadOnly ? "cursor-pointer hover:bg-blue-50" : ""} transition-colors`}
                                  onClick={() =>
                                    !isEmployeeFieldsReadOnly &&
                                    handleRatingSelect(
                                      item.questionNumber,
                                      rating,
                                    )
                                  }
                                >
                                  <div className="flex items-center justify-center min-h-[32px]">
                                    {isSelected ? (
                                      <div className="w-7 h-7 rounded-full bg-[#044f76] text-white flex items-center justify-center shadow-sm">
                                        <Check className="w-3.5 h-3.5" />
                                      </div>
                                    ) : isEmployeeFieldsReadOnly ? (
                                      <div className="w-7 h-7"></div>
                                    ) : (
                                      <div className="w-7 h-7"></div>
                                    )}
                                  </div>
                                </td>
                              );
                            })
                          )}
                        </tr>
                      );
                    },
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Other Remarks */}
          <div className="p-6 border-b border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Other Remarks:
            </label>
            {isEmployeeFieldsReadOnly ? (
              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                {remarks || (
                  <span className="text-gray-400 italic">
                    No remarks provided
                  </span>
                )}
              </p>
            ) : (
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                placeholder="Any other remarks you'd like to add..."
                disabled={isEmployeeFieldsReadOnly}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76]"
              />
            )}
          </div>

          {/* Employee Signature */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <PenTool className="w-4 h-4 text-gray-400" />
              <h2 className="text-base font-medium text-gray-700">
                Employee Signature
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Debug: Show if signature exists
{employeeSignature && employeeSignature.length > 0 && (
  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded">
    <p className="text-sm font-medium text-green-800 mb-2">
      ✅ Signature loaded ({employeeSignature.length} chars)
    </p>
    <img 
      src={employeeSignature} 
      alt="Signature preview"
      style={{ maxHeight: '80px', border: '1px solid #ccc' }}
      onLoad={() => console.log("✅ Image loaded successfully!")}
      onError={(e) => console.log("❌ Image failed to load:", e)}
    />
  </div>
)} */}
              {/* Left Side - Signature */}
              <div>
                {/* ✅ FIX: Use SignatureComponent for BOTH readOnly AND edit mode */}
                <SignatureComponent
                key={employeeSignature || "empty"}
                  label="Signature of Employee"
                  signerType="APPRAISEE"
                  value={employeeSignature}
                  signatureType={employeeSignatureType}
                  onChange={(data, type) => {
                    if (!isEmployeeFieldsReadOnly) {
                      setEmployeeSignature(data);
                      setEmployeeSignatureType(type);
                      setValidationErrors((prev) => ({
                        ...prev,
                        signature: undefined,
                      }));
                      setSignatureFileError("");
                    }
                  }}
                  onClear={() => {
                    if (!isEmployeeFieldsReadOnly) {
                      setEmployeeSignature("");
                      setEmployeeSignatureType("UPLOAD");
                      setSignatureFileError("");
                    }
                  }}
                  readOnly={isEmployeeFieldsReadOnly}
                  showClearButton={
                    !isEmployeeFieldsReadOnly && !!employeeSignature
                  }
                  showSaveButton={false}
                />
              </div>

              {/* Right Side - Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={employeeSignatureDate}
                  onChange={(e) => {
                    if (!isEmployeeFieldsReadOnly) {
                      setEmployeeSignatureDate(e.target.value);
                      setValidationErrors((prev) => ({
                        ...prev,
                        signatureDate: undefined,
                      }));
                    }
                  }}
                  disabled={isEmployeeFieldsReadOnly}
                  className={`w-full px-3 py-2 border rounded-lg ${isEmployeeFieldsReadOnly ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
                />
              </div>
            </div>

            {/* Validation Errors & Requirements - Full Width */}
            {validationErrors.signature && (
              <p className="text-xs text-red-500 mt-3 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {validationErrors.signature}
              </p>
            )}

            {!isEmployeeFieldsReadOnly && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg text-xs text-blue-700 flex items-start gap-2">
                <ImageIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Signature Requirements:</p>
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    <li>
                      Please upload an image file (JPEG, PNG, GIF, WebP, or SVG)
                    </li>
                    <li>Maximum file size: 5MB</li>
                    <li>Video files are not accepted</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Manager Review Section - ONLY for Manager Review Mode */}
          {isManagerReview && (
            // <>
            //   {/* Manager's Comment */}
            //   <div className="p-6 border-b border-gray-100">
            //     <label className="block text-sm font-medium text-gray-700 mb-1">
            //       Manager's Comment for self-assessment result{" "}
            //       <span className="text-red-500">*</span>
            //     </label>
            //     <textarea
            //       value={managerComment}
            //       onChange={(e) => {
            //         setManagerComment(e.target.value);
            //         setValidationErrors((prev) => ({
            //           ...prev,
            //           managerComment: undefined,
            //         }));
            //       }}
            //       rows={4}
            //       placeholder="Provide your feedback on the employee's self-assessment..."
            //       className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] ${validationErrors.managerComment ? "border-red-400 bg-red-50" : "border-gray-300"}`}
            //     />
            //     {validationErrors.managerComment && (
            //       <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
            //         <AlertCircle className="w-3 h-3" />{" "}
            //         {validationErrors.managerComment}
            //       </p>
            //     )}
            //   </div>

            //   {/* Manager Signature */}
            //   <div className="p-6 border-b border-gray-100">
            //     <div className="flex items-center gap-2 mb-4">
            //       <PenTool className="w-4 h-4 text-gray-400" />
            //       <h2 className="text-base font-medium text-gray-700">
            //         Manager Signature
            //       </h2>
            //     </div>
            //     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            //       <div>
            //         <SignatureComponent
            //           label="Signature of Manager"
            //           signerType="MANAGER"
            //           value={managerSignature}
            //           signatureType={managerSignatureType}
            //           onChange={(data, type) => {
            //             setManagerSignature(data);
            //             setManagerSignatureType(type);
            //             setValidationErrors((prev) => ({
            //               ...prev,
            //               managerSignature: undefined,
            //             }));
            //           }}
            //           onClear={() => {
            //             setManagerSignature("");
            //             setManagerSignatureType("UPLOAD");
            //           }}
            //           readOnly={false}
            //           showClearButton={!!managerSignature}
            //           showSaveButton={false}
            //         />
            //         {validationErrors.managerSignature && (
            //           <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
            //             <AlertCircle className="w-3 h-3" />{" "}
            //             {validationErrors.managerSignature}
            //           </p>
            //         )}
            //       </div>
            //       <div>
            //         <label className="block text-sm font-medium text-gray-700 mb-1">
            //           Date <span className="text-red-500">*</span>
            //         </label>
            //         <input
            //           type="date"
            //           value={managerSignatureDate}
            //           onChange={(e) => setManagerSignatureDate(e.target.value)}
            //           className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            //         />
            //       </div>
            //     </div>
            //   </div>
            // </>
            <>
              {/* Manager's Comment */}
              <div className="p-6 border-b border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manager's Comment for self-assessment result{" "}
                  <span className="text-red-500">*</span>
                </label>
                {activeResponse?.status === "REVIEWED" ? (
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {managerComment || (
                      <span className="text-gray-400 italic">
                        No comment provided
                      </span>
                    )}
                  </p>
                ) : (
                  <textarea
                    value={managerComment}
                    onChange={(e) => {
                      setManagerComment(e.target.value);
                      setValidationErrors((prev) => ({
                        ...prev,
                        managerComment: undefined,
                      }));
                    }}
                    rows={4}
                    placeholder="Provide your feedback on the employee's self-assessment..."
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#044f76] focus:border-[#044f76] ${validationErrors.managerComment ? "border-red-400 bg-red-50" : "border-gray-300"}`}
                  />
                )}
                {validationErrors.managerComment && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />{" "}
                    {validationErrors.managerComment}
                  </p>
                )}
              </div>

              {/* Manager Signature */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <PenTool className="w-4 h-4 text-gray-400" />
                  <h2 className="text-base font-medium text-gray-700">
                    Manager Signature
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <SignatureComponent
                     key={managerSignature || "empty"}
                      label="Signature of Manager"
                      signerType="MANAGER"
                      value={managerSignature}
                      signatureType={managerSignatureType}
                      onChange={(data, type) => {
                        setManagerSignature(data);
                        setManagerSignatureType(type);
                        setValidationErrors((prev) => ({
                          ...prev,
                          managerSignature: undefined,
                        }));
                      }}
                      onClear={() => {
                        setManagerSignature("");
                        setManagerSignatureType("UPLOAD");
                      }}
                      readOnly={activeResponse?.status === "REVIEWED"}
                      showClearButton={
                        activeResponse?.status !== "REVIEWED" &&
                        !!managerSignature
                      }
                      showSaveButton={false}
                    />
                    {validationErrors.managerSignature && (
                      <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />{" "}
                        {validationErrors.managerSignature}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={managerSignatureDate}
                      onChange={(e) => setManagerSignatureDate(e.target.value)}
                      disabled={activeResponse?.status === "REVIEWED"}
                      className={`w-full px-3 py-2 border rounded-lg ${activeResponse?.status === "REVIEWED" ? "bg-gray-50 text-gray-500" : "border-gray-300"}`}
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Score Explanation */}
          {scoreExplanations.length > 0 && (
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-4 h-4 text-purple-500" />
                <h2 className="text-base font-medium text-gray-700">
                  Score Explanation
                </h2>
              </div>
              <div className="space-y-3">
                {scoreExplanations.map((exp, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-lg p-3 bg-white"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg text-blue-600">
                        {exp.minScore}-{exp.maxScore}%
                      </span>
                      <span className="font-semibold text-gray-800">
                        {exp.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {!isFormReadOnly && (
            <div className="p-6 bg-gray-50 flex flex-col sm:flex-row justify-end gap-3 rounded-b-xl">
              {!isManagerReview && (
                <button
                  onClick={handleSaveDraft}
                  disabled={isSaving}
                  className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}{" "}
                  Save Progress
                </button>
              )}
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`px-6 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 ${
                  isManagerReview
                    ? "bg-purple-600 text-white hover:bg-purple-700"
                    : "bg-[#044f76] text-white hover:bg-[#033a58]"
                }`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}{" "}
                {isManagerReview ? "Submit Review" : "Submit Assessment"}
              </button>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-gray-400 py-6">
          Powered by ACE Data Systems Ltd.
        </div>
      </div>
    </div>
  );
};

export default SelfAssessmentSubmit;
