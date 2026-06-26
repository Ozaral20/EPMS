import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  ArrowLeft,
  Edit,
  User,
  CheckCircle,
  Archive,
  AlertCircle,
  Star,
  Calculator,
  BarChart3,
  Eye,
  Save,
  Lock,
} from "lucide-react";
import SignatureComponent from "../../components/SignatureComponent";
import { useGetAppraisalFormByIdQuery } from "./appraisalApi";

// ==================== PERMISSION CONSTANTS ====================
const APPRAISAL_PERMISSIONS = {
  CREATE: "Appraisal:CREATE", // id: 8
  READ: "Appraisal:READ", // id: 9,10,11
  UPDATE: "Appraisal:UPDATE", // id: 12
  DELETE: "Appraisal:DELETE", // id: 13
} as const;

const AppraisalFormDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const formId = Number(id);

  // Permission Check
  const { user } = useSelector((state: RootState) => state.auth);

  const {
    data: form,
    isLoading: isLoadingForm,
    error,
  } = useGetAppraisalFormByIdQuery(formId, {
    skip: !formId,
  });

  const [selectedRatings, setSelectedRatings] = useState<
    Record<string, number>
  >({});

  // Signature states
  const [appraiseeSignature, setAppraiseeSignature] = useState<string>("");
  const [appraiseeSignatureType, setAppraiseeSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [appraiseeDate, setAppraiseeDate] = useState<string>("");

  const [appraiserSignature, setAppraiserSignature] = useState<string>("");
  const [appraiserSignatureType, setAppraiserSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [appraiserDate, setAppraiserDate] = useState<string>("");

  const [hrSignature, setHrSignature] = useState<string>("");
  const [hrSignatureType, setHrSignatureType] = useState<
    "UPLOAD" | "DRAW" | "TYPE"
  >("UPLOAD");
  const [hrDate, setHrDate] = useState<string>("");
  const [hrDesignation, setHrDesignation] = useState<string>("");

  // Employee info states
  const [employeeName, setEmployeeName] = useState<string>("");
  const [employeeId, setEmployeeId] = useState<string>("");
  const [currentPosition, setCurrentPosition] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [assessmentDate, setAssessmentDate] = useState<string>("");
  const [effectiveDate, setEffectiveDate] = useState<string>("");
  const [reviewBy, setReviewBy] = useState<string>("");
  const [reviewDate, setReviewDate] = useState<string>("");
  const [otherRemarks, setOtherRemarks] = useState<string>("");
  const [appraiserComment, setAppraiserComment] = useState<string>("");

  // ==================== PERMISSION CHECK FUNCTIONS ====================

  const getUserPermissions = (): string[] => {
    if (!user) return [];
    return user.permissions || [];
  };

  const getUserRole = (): string => {
    if (!user) return "";
    if (typeof user.role === "string") return user.role;
    return user.role?.role || "";
  };

  // ✅ Any Appraisal permission grants VIEW access
  const hasAppraisalViewPermission = (): boolean => {
    const permissions = getUserPermissions();
    return permissions.some(
      (p) =>
        p === "Appraisal:READ" ||
        p === "Appraisal:READ_OWN" ||
        p === "Appraisal:READ_TEAM" ||
        p === "Appraisal:READ_ALL" ||
        p === "Appraisal:CREATE" ||
        p === "Appraisal:UPDATE" ||
        p === "Appraisal:DELETE",
    );
  };

  // ✅ FIXED: canViewForm checks any Appraisal permission
  const canViewForm = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    return hasAppraisalViewPermission();
  };

  // ✅ FIXED: canEditForm requires UPDATE permission
  const canEditForm = (): boolean => {
    if (!user) return false;
    if (getUserRole() === "ADMIN") return true;
    const permissions = getUserPermissions();
    return permissions.includes(APPRAISAL_PERMISSIONS.UPDATE);
  };

  const getStatusBadge = (isActive: boolean) => {
    if (isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
          <CheckCircle className="w-3 h-3" /> Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">
        <Archive className="w-3 h-3" /> Inactive
      </span>
    );
  };

  const getRatingScaleDisplay = (): Record<string, string> => {
    if (form?.ratingScale) {
      if (typeof form.ratingScale === "object") {
        const keys = Object.keys(form.ratingScale);
        if (keys.length > 0 && keys.every((k) => !isNaN(Number(k)))) {
          return form.ratingScale as Record<string, string>;
        } else if (form.ratingScale.levels) {
          const scale: Record<string, string> = {};
          (
            form.ratingScale.levels as Array<{ rating: number; label: string }>
          ).forEach((level) => {
            scale[level.rating.toString()] = level.label;
          });
          return scale;
        }
      }
    }
    return {
      "5": "Excellent",
      "4": "Very Good",
      "3": "Good",
      "2": "Fair",
      "1": "Poor",
    };
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleRatingSelect = (criteriaKey: string, rating: number) => {
    setSelectedRatings((prev) => ({ ...prev, [criteriaKey]: rating }));
  };

  const handleSignatureChange = (
    data: string,
    type: "UPLOAD" | "DRAW" | "TYPE",
    setData: React.Dispatch<React.SetStateAction<string>>,
    setType: React.Dispatch<React.SetStateAction<"UPLOAD" | "DRAW" | "TYPE">>,
  ) => {
    setData(data);
    setType(type);
  };

  // Score explanation ranges
  const scoreExplanations = [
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
      label: "Meet requirement",
      description:
        "Performance is satisfactory. Meets requirements of the job.",
    },
    {
      minScore: 40,
      maxScore: 59,
      label: "Needs improvement",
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

  // Loading state
  if (isLoadingForm) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }

  // ✅ ACCESS DENIED UI
  if (!canViewForm()) {
    return (
      <div className="max-w-2xl mx-auto mt-10 px-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <Lock className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Access Denied</h2>
          <p className="text-red-600 mt-1">
            You don't have permission to view this appraisal form.
          </p>
          <button
            onClick={() => navigate("/appraisal/forms")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Back to Forms
          </button>
        </div>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-red-700">Form Not Found</h2>
          <p className="text-red-600 mt-1">
            The appraisal form you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate("/appraisal/forms")}
            className="mt-4 px-4 py-2 bg-[#044f76] text-white rounded-lg"
          >
            Back to Forms
          </button>
        </div>
      </div>
    );
  }

  const ratingScale = getRatingScaleDisplay();
  const ratings = Object.keys(ratingScale)
    .map(Number)
    .sort((a, b) => b - a);
  const maxRating = ratings.length > 0 ? Math.max(...ratings) : 5;
  const totalCriteria =
    form.sections?.reduce((acc, s) => acc + s.criteria.length, 0) || 0;

  let globalCounter = 0;
  const getNumber = () => ++globalCounter;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate("/appraisal/forms")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#044f76]"
          >
            <ArrowLeft className="w-5 h-5" /> Back to Forms
          </button>
          <div className="flex gap-3">
            {canEditForm() && (
              <button
                onClick={() => navigate(`/appraisal/forms/${form.id}/edit`)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" /> Edit Form
              </button>
            )}
          </div>
        </div>

        {/* Form Title */}
        <div className="bg-white rounded-t-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6 pb-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-medium text-gray-800">
                {form.name}
              </h1>
              <div className="text-xs text-gray-400">ACE Data Systems Ltd.</div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                Version {form.version}
              </span>
              {getStatusBadge(form.isActive)}
            </div>
            <p className="text-sm text-gray-500 mt-2">* Required field</p>
          </div>
        </div>

        {/* Employee Information */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" /> Employee Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Position
                </label>
                <input
                  type="text"
                  value={currentPosition}
                  onChange={(e) => setCurrentPosition(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Your answer"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assessment Date
                </label>
                <input
                  type="text"
                  value={assessmentDate}
                  onChange={(e) => setAssessmentDate(e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Effective Date
                </label>
                <input
                  type="text"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  placeholder="DD-MM-YYYY"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Rating Scale */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" /> Rating Scale
            </h2>
            <div className="flex flex-wrap gap-3">
              {ratings.map((rating) => (
                <div key={rating} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-amber-700">
                      {rating}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    {ratingScale[rating.toString()]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Formula Info */}
        {form.formulaConfigName && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
            <div className="p-6">
              <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-600" /> Calculation
                Formula
              </h2>
              <div className="bg-indigo-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-800">
                  {form.formulaConfigName}
                </p>
                <code className="text-xs text-gray-600 font-mono block mt-1">
                  {form.formulaExpression}
                </code>
              </div>
            </div>
          </div>
        )}

        {/* Evaluation Sections with Rating Buttons */}
        {form.sections?.map((section, sectionIdx) => {
          globalCounter = 0;
          return (
            <div
              key={sectionIdx}
              className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6"
            >
              <div className="p-6">
                <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
                  {section.sectionName}
                </h2>
                <div className="space-y-6">
                  {section.criteria.map((criteria, criteriaIdx) => {
                    const criteriaKey = `${sectionIdx}-${criteriaIdx}`;
                    const currentRating = selectedRatings[criteriaKey];
                    return (
                      <div
                        key={criteriaIdx}
                        className="border-b border-gray-100 pb-4 last:border-0"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <span className="text-sm font-medium text-gray-500 min-w-[30px]">
                            {getNumber()}.
                          </span>
                          <label className="text-sm font-medium text-gray-800 flex-1">
                            {criteria.criteriaName}
                            <span className="text-red-500 ml-1">*</span>
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-4 ml-8">
                          {ratings.map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() =>
                                handleRatingSelect(criteriaKey, rating)
                              }
                              className="flex items-center gap-2 group"
                            >
                              <div
                                className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${currentRating === rating ? "border-[#044f76] bg-[#044f76]" : "border-gray-400 group-hover:border-[#044f76]"}`}
                              >
                                {currentRating === rating && (
                                  <CheckCircle className="w-4 h-4 text-white" />
                                )}
                              </div>
                              <span
                                className={`text-sm ${currentRating === rating ? "text-[#044f76] font-medium" : "text-gray-600"}`}
                              >
                                {rating}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Comments */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4">
              Additional Comments
            </h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Other remarks:
              </label>
              <textarea
                rows={3}
                value={otherRemarks}
                onChange={(e) => setOtherRemarks(e.target.value)}
                placeholder="Your answer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Appraiser's Comment for Discussion:
              </label>
              <textarea
                rows={3}
                value={appraiserComment}
                onChange={(e) => setAppraiserComment(e.target.value)}
                placeholder="Your answer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Signatures Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Signatures
            </h2>

            {/* Appraisee Signature */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Appraisee
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="Signature"
                  signerType="APPRAISEE"
                  value={appraiseeSignature}
                  signatureType={appraiseeSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setAppraiseeSignature,
                      setAppraiseeSignatureType,
                    )
                  }
                  onClear={() => {
                    setAppraiseeSignature("");
                    setAppraiseeSignatureType("UPLOAD");
                  }}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={appraiseeDate}
                    onChange={(e) => setAppraiseeDate(e.target.value)}
                    placeholder="DD-MM-YYYY"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Appraiser Signature */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                Appraiser
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="Signature"
                  signerType="APPRAISER"
                  value={appraiserSignature}
                  signatureType={appraiserSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setAppraiserSignature,
                      setAppraiserSignatureType,
                    )
                  }
                  onClear={() => {
                    setAppraiserSignature("");
                    setAppraiserSignatureType("UPLOAD");
                  }}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={appraiserDate}
                    onChange={(e) => setAppraiserDate(e.target.value)}
                    placeholder="DD-MM-YYYY"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-4 pb-2 border-b border-gray-100">
              Review
            </h2>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review by
              </label>
              <input
                type="text"
                value={reviewBy}
                onChange={(e) => setReviewBy(e.target.value)}
                placeholder="Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Date
              </label>
              <input
                type="text"
                value={reviewDate}
                onChange={(e) => setReviewDate(e.target.value)}
                placeholder="DD-MM-YYYY"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* HR Approval */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                HR Approval
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SignatureComponent
                  label="HR Signature"
                  signerType="HR"
                  value={hrSignature}
                  signatureType={hrSignatureType}
                  onChange={(data, type) =>
                    handleSignatureChange(
                      data,
                      type,
                      setHrSignature,
                      setHrSignatureType,
                    )
                  }
                  onClear={() => {
                    setHrSignature("");
                    setHrSignatureType("UPLOAD");
                  }}
                />
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={hrDate}
                      onChange={(e) => setHrDate(e.target.value)}
                      placeholder="DD-MM-YYYY"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={hrDesignation}
                      onChange={(e) => setHrDesignation(e.target.value)}
                      placeholder="e.g., HR Manager"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <button className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors flex items-center gap-2">
            <Save className="w-4 h-4" /> Submit
          </button>
        </div>

        {/* Score Explanation */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-6">
          <div className="p-6">
            <h2 className="text-base font-medium text-gray-800 mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#044f76]" /> Score Explanation
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              The final percentage score will be calculated using the formula:
            </p>
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <code className="text-sm text-gray-700 font-mono">
                {form.formulaExpression ||
                  "(Total Points / (Total Questions × Max Rating)) × 100"}
              </code>
            </div>
            <div className="space-y-3">
              {scoreExplanations.map((level, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-lg p-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                    <span className="font-bold text-gray-700 text-sm min-w-[100px]">
                      {level.minScore}-{level.maxScore}%
                    </span>
                    <span className="font-semibold text-gray-800">
                      {level.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {level.description}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">
              💡 The actual percentage ranges are defined in the Rating Scales
              configuration.
            </p>
          </div>
        </div>

        <div className="text-center text-xs text-gray-400 py-6">
          <p>Powered by ACE Data Systems Ltd.</p>
        </div>
      </div>
    </div>
  );
};

export default AppraisalFormDetail;
