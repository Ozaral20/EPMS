import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Clock,ChevronLeft, FileText, Send, AlertCircle, CheckCircle, Loader2, User, Award, X, Check } from "lucide-react";
import { useGetFeedback360CycleByIdQuery } from "../services/feedback360CycleService";
import { useGetFeedback360FormByIdQuery } from "../services/feedback360FormService";
import { useSubmitFeedbackMutation, useValidateTokenQuery } from "../services/feedback360ResponseService";
import { useGetMyInfoQuery } from "../services/profileApi";
import Toast from "../components/Toast";

interface RatingValues {
  [key: string]: number;
}

interface CommentValues {
  [key: string]: string;
}

const Feedback360SubmitPage: React.FC = () => {
  const { cycleId, providerId } = useParams<{ cycleId: string; providerId: string }>();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  
  // Form state
  const [ratings, setRatings] = useState<RatingValues>({});
  const [comments, setComments] = useState<CommentValues>({});
  const [additionalComments, setAdditionalComments] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // Employee info (auto-filled from tokenData - READ ONLY)
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [currentPosition, setCurrentPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [assessmentDate, setAssessmentDate] = useState("");
  const [effectiveDate, setEffectiveDate] = useState("");
  
  // Evaluator info (auto-filled from currentUser - READ ONLY)
  const [evaluatorName, setEvaluatorName] = useState("");
  const [evaluatorPosition, setEvaluatorPosition] = useState("");
  const [evaluatorDepartment, setEvaluatorDepartment] = useState("");
  const [evaluatorRole, setEvaluatorRole] = useState<string>("");
  
  // API Hooks
  const { data: currentUser } = useGetMyInfoQuery();
  
  const { data: tokenData, isLoading: tokenLoading, isError: tokenInvalid } = useValidateTokenQuery(
    { providerId: Number(providerId), token: token || "" },
    { skip: !token || !providerId }
  );
  
  const { data: cycle, isLoading: cycleLoading } = useGetFeedback360CycleByIdQuery(Number(cycleId), {
    skip: !cycleId || !tokenData?.valid
  });
  
  const { data: form, isLoading: formLoading } = useGetFeedback360FormByIdQuery(
    Number(cycle?.formTemplateId),
    { skip: !cycle?.formTemplateId }
  );
  
  const [submitFeedback] = useSubmitFeedbackMutation();
  
  // Format date to DD/MM/YYYY
  const formatDateDMY = (dateString: string): string => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  // Parse data from form
  const criteriaList: string[] = useMemo(() => {
    if (!form?.criteria) return [];
    try {
      return JSON.parse(form.criteria);
    } catch {
      return [];
    }
  }, [form]);
  
  const ratingScale: Record<string, string> = useMemo(() => {
    if (!form?.ratingScale) return {};
    try {
      return JSON.parse(form.ratingScale);
    } catch {
      return {};
    }
  }, [form]);
  
  const ratingEntries = Object.entries(ratingScale);
  const ratingCount = ratingEntries.length;
  
  // Get formatted assessment date
  const getFormattedAssessmentDate = (): string => {
    const today = new Date();
    const day = today.getDate().toString().padStart(2, "0");
    const month = (today.getMonth() + 1).toString().padStart(2, "0");
    const year = today.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  // Auto-fill data from APIs
  useEffect(() => {
    if (currentUser) {
      setEvaluatorName(currentUser.staffName || "");
      setEvaluatorPosition(currentUser.positionName || "");
      setEvaluatorDepartment(currentUser.departmentName || "");
    }
  }, [currentUser]);
  
  useEffect(() => {
    if (tokenData) {
      setEmployeeName(tokenData.revieweeName || "");
      setEmployeeId(tokenData.revieweeStaffNo || "");
      setCurrentPosition(tokenData.revieweePosition || "");
      setDepartment(tokenData.revieweeDepartment || "");
      setEvaluatorRole(tokenData.providerRole || "");
    }
  }, [tokenData]);
  
  // Set dates
  useEffect(() => {
    setAssessmentDate(getFormattedAssessmentDate());
    if (cycle?.endDate) {
      setEffectiveDate(formatDateDMY(cycle.endDate));
    }
  }, [cycle]);
  
  const handleRatingChange = (index: number, value: number) => {
    setRatings(prev => ({ ...prev, [index]: value }));
    if (errors[`rating_${index}`]) {
      setErrors(prev => ({ ...prev, [`rating_${index}`]: "" }));
    }
  };
  
  const handleCommentChange = (index: number, value: string) => {
    setComments(prev => ({ ...prev, [index]: value }));
  };
  
  // Check if ALL criteria have a rating selected
  const areAllRatingsSelected = (): boolean => {
    for (let i = 0; i < criteriaList.length; i++) {
      if (!ratings[i] || ratings[i] === 0) {
        return false;
      }
    }
    return true;
  };
  
  const openConfirmModal = () => {
    if (!areAllRatingsSelected()) {
      setToast({ message: "Please rate all criteria before submitting", type: "error" });
      return;
    }
    setShowConfirmModal(true);
  };
  

  const handleSubmit = async () => {
  setShowConfirmModal(false);
  setIsSubmitting(true);
  try {
    await submitFeedback({
      cycleId: Number(cycleId),
      providerId: Number(providerId),
      token: token || "",
      ratings,
      comments,
      additionalComments
    }).unwrap();
    
    setToast({ message: "✓ Feedback submitted successfully! Thank you for your contribution.", type: "success" });
    
    setTimeout(() => {
      navigate(-1); // ✅ Go back to previous page
    }, 3000);
    
  } catch (err: any) {
    setToast({ message: err.data?.message || "Failed to submit feedback", type: "error" });
  } finally {
    setIsSubmitting(false);
  }
};
  
  // Role options
  const roleOptions = [
    { value: "MANAGER", label: "Direct Manager" },
    { value: "PEER", label: "Peer" },
    { value: "SUBORDINATE", label: "Subordinate" },
    { value: "SELF", label: "Self" },
  ];
  
  // Loading state
  if (tokenLoading || cycleLoading || formLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#044f76]"></div>
      </div>
    );
  }
  
  // Invalid token
  // REPLACE: The "Invalid Link" condition
  if (tokenInvalid || !tokenData?.valid) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-red-700 mb-2">Invalid Link</h1>
          <p className="text-gray-600 mb-6">This feedback link is invalid or has been tampered with.</p>
          <button onClick={() => navigate(-1)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg">
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // REPLACE/ADD: The "Expired" condition
  if (tokenData?.expired) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-8 max-w-md text-center">
          <Clock className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-amber-700 mb-2">Cycle Expired</h1>
          <p className="text-gray-600">
            The feedback window for <strong>{tokenData.cycleName || "this cycle"}</strong> has closed.
          </p>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            You can no longer submit responses for {tokenData.revieweeName || "this employee"}.
          </p>
          <button onClick={() => navigate(-1)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg">
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // REPLACE: The "Already Submitted" condition
  if (tokenData?.alreadySubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 max-w-md text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-green-700 mb-2">Feedback Already Submitted</h1>
          <p className="text-gray-600 mb-6">Thank you! Your feedback for {tokenData.revieweeName} has already been recorded.</p>
          <button onClick={() => navigate(-1)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg">
            Go to Home
          </button>
        </div>
      </div>
    );
  }
  
  // Already submitted
  if (tokenData?.alreadySubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-8 max-w-md text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-green-700 mb-2">Feedback Already Submitted</h1>
          <p className="text-gray-600 mb-6">Thank you! Your feedback has already been recorded.</p>
          <button onClick={() => navigate(-1)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg">
            Go to Home
          </button>
        </div>
      </div>
    );
  }
  
  const todayDate = getFormattedAssessmentDate();
  const currentTime = new Date().toLocaleTimeString();
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="p-2 rounded-lg bg-gradient-to-br from-[#044f76] to-[#066a9e]">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">360° Feedback Form</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {form?.name} (Version {form?.version})
              </p>
            </div>
          </div>
        </div>
        
        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="text-center border-b border-gray-200 py-8 px-6 bg-[#044f76] text-white">
            <h2 className="text-3xl font-bold">{form?.name}</h2>
            <p className="text-blue-100 text-sm mt-2">Performance Evaluation Form</p>
            <p className="text-blue-200 text-xs mt-3 tracking-wide">ACE Data Systems Ltd.</p>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Employee Information */}
            <div>
              <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4 text-[#044f76]" />
                Employee Information
              </h3>
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                <div>
                  <label className="text-sm text-gray-500">Employee Name</label>
                  <p className="text-gray-800 font-medium">{employeeName || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Employee ID</label>
                  <p className="text-gray-800 font-medium">{employeeId || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Current Position</label>
                  <p className="text-gray-800">{currentPosition || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Department</label>
                  <p className="text-gray-800">{department || "—"}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Assessment Date</label>
                  <p className="text-gray-800">{todayDate}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">Effective Date</label>
                  <p className="text-gray-800">{effectiveDate || "—"}</p>
                </div>
              </div>
            </div>
            
            {/* Evaluator Information */}
            <div>
              <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#044f76]" />
                Evaluator Information
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500">Name</label>
                    <p className="text-gray-800 font-medium">{evaluatorName || "—"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Department</label>
                    <p className="text-gray-800">{evaluatorDepartment || "—"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Current Position</label>
                    <p className="text-gray-800">{evaluatorPosition || "—"}</p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500">Role</label>
                    <div className="flex gap-4 mt-1 flex-wrap">
                      {roleOptions.map((role) => (
                        <label key={role.value} className="flex items-center gap-2 cursor-default">
                          <input
                            type="checkbox"
                            checked={evaluatorRole === role.value}
                            readOnly
                            className="w-4 h-4 border-2 border-gray-400 rounded"
                          />
                          <span className={`text-sm ${evaluatorRole === role.value ? "text-[#044f76] font-medium" : "text-gray-600"}`}>
                            {role.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Evaluation Criteria Table */}
            <div>
              <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#044f76]" />
                Evaluation Criteria</h3>
              <div className="overflow-x-auto border rounded-lg">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#044f76] text-white">
                      <th className="px-4 py-2 text-left text-sm w-12">No.</th>
                      <th className="px-4 py-2 text-left text-sm">Criteria</th>
                      <th className="px-4 py-2 text-left text-sm w-80">Rating</th>
                      <th className="px-4 py-2 text-left text-sm w-80">Comments</th>
                    </tr>
                  </thead>
                  <tbody>
                    {criteriaList.map((criterion: string, idx: number) => (
                      <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-600 text-center">{idx + 1}</td>
                        <td className="px-4 py-3 text-sm text-gray-800">{criterion}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-3">
                            {ratingEntries.map(([value]) => (
                              <label key={value} className="flex items-center gap-1 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={ratings[idx] === parseInt(value)}
                                  onChange={() => handleRatingChange(idx, parseInt(value))}
                                  className="w-4 h-4 border-2 border-gray-400 rounded focus:ring-[#044f76]"
                                />
                                <span className={`text-sm ${ratings[idx] === parseInt(value) ? "text-[#044f76] font-medium" : "text-gray-600"}`}>
                                  {value}
                                </span>
                              </label>
                            ))}
                          </div>
                          {errors[`rating_${idx}`] && (
                            <p className="mt-1 text-xs text-red-500">{errors[`rating_${idx}`]}</p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="text"
                            value={comments[idx] || ""}
                            onChange={(e) => handleCommentChange(idx, e.target.value)}
                            placeholder="Enter comments..."
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#044f76]/20"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
             
            </div>
            
           {/* Additional Comments */}
<div className="mt-6">
  <h3 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
    <FileText className="w-4 h-4 text-[#044f76]" />Additional Comments</h3>
    
  <textarea
    value={additionalComments}
    onChange={(e) => setAdditionalComments(e.target.value)}
    rows={4}
    className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-[#044f76]/20 focus:border-[#044f76]"
    placeholder="Please provide any additional comments or feedback..."
  />
</div>

  {/* Rating Scale Reference */}
                    {Object.keys(ratingScale).length > 0 && (
                        <div className="border-t border-gray-100 pt-4">
                            <h3 className="text-md font-semibold text-gray-700 mb-3">Rating Scale Reference</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {Object.entries(ratingScale).map(([rating, label]) => (
                                    <div key={rating} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                                        <span className="w-8 text-sm font-medium text-gray-600">{rating}</span>
                                        <span className="text-gray-700">- {label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
            
            {/* Footer */}
            <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-100">
              <p>Generated on {todayDate} at {currentTime}</p>
              <p className="mt-1">ACE Data Systems - Employee Performance Management System</p>
              <p className="mt-1">Your feedback is anonymous and will be used for professional development</p>
            </div>
            
            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => navigate(-1)}// // Go back to previous page
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={openConfirmModal}
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <Send className="w-4 h-4" />
                Submit Feedback
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowConfirmModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Confirm Submission</h3>
              <button onClick={() => setShowConfirmModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="mb-6">
              <p className="text-gray-600">Are you sure you want to submit this feedback?</p>
              <p className="text-sm text-gray-500 mt-2">Once submitted, you cannot edit or change your responses.</p>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowConfirmModal(false)} className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleSubmit} className="px-4 py-2 bg-[#044f76] text-white rounded hover:bg-[#033d5a]">
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Feedback360SubmitPage;