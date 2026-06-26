import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom"; // ✅ ADD useSearchParams
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import {
  Clock,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  FileText,
  CheckCircle2,
  Search,
  Users,
  ClipboardList,
  Calendar,
  FileCheck,
  Eye,
  Building2,
} from "lucide-react";
import {
  useGetActiveCyclesQuery,
  useGetCycleAssignmentsQuery,
} from "./appraisalApi";
import { useGetMySubordinatesQuery } from "../../services/profileApi";
import Toast from "../../components/Toast";
import DepartmentReviewTab from "./DepartmentReviewTab";
import {formatDate} from "../../utils/dateUtils";
// ==================== TYPES ====================
interface SubordinateItem {
  id: number;
  name: string;
  staffNo: string;
  positionName: string;
  departmentName: string;
  email: string;
  assignmentId?: number;
  templateId?: number;
  isEvaluated?: boolean;
  selfAssessmentStatus?: string;
  selfAssessmentResponseId?: number;
  selfAssessmentAssignmentId?: number;
}

type TabType = "team" | "self" | "department-review";

const PendingAppraisals: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const authState = useSelector((state: RootState) => state.auth as any);
  const extendedUser = authState?.user as any;

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  // ✅ Get tab from URL parameter
  const tabParam = searchParams.get("tab");
  const getDefaultTab = (): TabType => {
    if (tabParam === "self") return "self";
    if (tabParam === "department-review") return "department-review";
    return "team";
  };

  const [activeTab, setActiveTab] = useState<TabType>(getDefaultTab);
  const [isLoadingView, setIsLoadingView] = useState(false);

  // ✅ Update URL when tab changes
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // ✅ Helper function
  const isSelfAssessmentDone = (status: string | undefined) => {
    return status === "SUBMITTED" || status === "REVIEWED";
  };

  // API Queries
  const { data: activeCycles, isLoading: isLoadingCycles } =
    useGetActiveCyclesQuery();
  const { data: mySubordinates, isLoading: isLoadingSubs } =
    useGetMySubordinatesQuery();
  const activeCycle = activeCycles?.[0];
  const { data: assignments, isLoading: isLoadingAssignments } =
    useGetCycleAssignmentsQuery(activeCycle?.id!, { skip: !activeCycle?.id ,pollingInterval: 10000, });

  const isLoading = isLoadingCycles || isLoadingSubs || isLoadingAssignments;

  // Check roles
  const isManager = mySubordinates && mySubordinates.length > 0;
  const myPositionName = extendedUser?.positionName || "";

  // Find my self-assessment
  const mySelfAssessment = (assignments as any[])?.find(
    (a: any) =>
      a.positionName === myPositionName && a.formType === "SELF_ASSESSMENT",
  );
  // ✅✅✅ ADD THIS FUNCTION
  const hasHRPermission = (): boolean => {
    const permissions = extendedUser?.permissions || [];
    const userRole =
      typeof extendedUser?.role === "string"
        ? extendedUser?.role
        : extendedUser?.role?.role || "";

    return (
      permissions.some((p: string) => p === "Appraisal:READ_ALL") ||
      userRole === "ADMIN"
    );
  };
  // Build team list with self-assessment data
//   const teamMembers: SubordinateItem[] = (mySubordinates || [])
//     .filter((sub: any) => sub.isActive !== false)
//     .map((sub: any) => {
//       const appraisalAssignment = (assignments as any[])?.find(
//         (a: any) =>
//           a.positionName === sub.subordinatePositionName &&
//           a.formType === "APPRAISAL",
//       );

//       // const selfAssessmentAssignment = (assignments as any[])?.find(
//       //   (a: any) =>
//       //     a.positionName === sub.subordinatePositionName &&
//       //     a.formType === "SELF_ASSESSMENT",
//       // );
//       const selfAssessmentAssignment = (assignments as any[])?.find(
//   (a: any) => 
//     a.employeeId === sub.subordinateId &&  // ← MUST use ID!
//     a.formType === "SELF_ASSESSMENT"
// );

//       return {
//         id: sub.subordinateId,
//         name: sub.subordinateName || "Unknown",
//         staffNo: sub.subordinateStaffNo || "",
//         positionName: sub.subordinatePositionName || "",
//         departmentName: sub.subordinateDepartmentName || "",
//         email: sub.subordinateEmail || "",
//         assignmentId: appraisalAssignment?.id,
//         templateId: appraisalAssignment?.templateId,
//         isEvaluated: false,
//         selfAssessmentStatus:
//           selfAssessmentAssignment?.selfAssessmentStatus || "NOT_STARTED",
//         selfAssessmentResponseId:
//           selfAssessmentAssignment?.selfAssessmentResponseId,
//         selfAssessmentAssignmentId: selfAssessmentAssignment?.id,
        
//       };
//     });
// const teamMembers: SubordinateItem[] = (mySubordinates || [])
//   .filter((sub: any) => sub.isActive !== false)
//   .map((sub: any) => {
//     // ✅ APPRAISAL: Match by position name only (since no employeeId)
//     // Try by employeeId first, then fallback to position + department
// let appraisalAssignment = (assignments as any[])?.find(
//   (a: any) =>
//     a.employeeId === sub.subordinateId &&
//     a.formType === "APPRAISAL",
// );

// // If not found, try by position + department
// if (!appraisalAssignment) {
//   appraisalAssignment = (assignments as any[])?.find(
//     (a: any) =>
//       a.positionName === sub.subordinatePositionName &&
//       a.departmentName === sub.subordinateDepartmentName &&
//       a.formType === "APPRAISAL",
//   );
//   console.log(`⚠️ Using fallback for ${sub.subordinateName}`);
// }

// const selfAssessmentAssignment = (assignments as any[])?.find(
//   (a: any) => 
//     a.employeeId === sub.subordinateId &&
//     a.formType === "SELF_ASSESSMENT"
// );

//     return {
//       id: sub.subordinateId,
//       name: sub.subordinateName || "Unknown",
//       staffNo: sub.subordinateStaffNo || "",
//       positionName: sub.subordinatePositionName || "",
//       departmentName: sub.subordinateDepartmentName || "",
//       email: sub.subordinateEmail || "",
//       assignmentId: appraisalAssignment?.id,        // ← For Evaluate button
//       templateId: appraisalAssignment?.templateId,
//       isEvaluated: false,
//       selfAssessmentStatus: selfAssessmentAssignment?.selfAssessmentStatus || "NOT_STARTED",
//       selfAssessmentResponseId: selfAssessmentAssignment?.selfAssessmentResponseId,
//       selfAssessmentAssignmentId: selfAssessmentAssignment?.id,
//     };
//   });


const teamMembers: SubordinateItem[] = (mySubordinates || [])
  .filter((sub: any) => sub.isActive !== false)
  .map((sub: any) => {
    // ✅ APPRAISAL assignment
    let appraisalAssignment = (assignments as any[])?.find(
      (a: any) =>
        a.employeeId === sub.subordinateId &&
        a.formType === "APPRAISAL",
    );

    if (!appraisalAssignment) {
      appraisalAssignment = (assignments as any[])?.find(
        (a: any) =>
          a.positionName === sub.subordinatePositionName &&
          a.departmentName === sub.subordinateDepartmentName &&
          a.formType === "APPRAISAL",
      );
    }

    // ✅ SELF ASSESSMENT assignment
    const selfAssessmentAssignment = (assignments as any[])?.find(
      (a: any) => 
        a.employeeId === sub.subordinateId &&
        a.formType === "SELF_ASSESSMENT"
    );

    // ✅✅✅ FIX: Check if appraisal is completed
    // appraisalStatus can be: "DRAFT", "SUBMITTED", "LOCKED", "REVIEWED"
    const appraisalStatus = appraisalAssignment?.appraisalStatus;
    const isEvaluated = appraisalStatus === "LOCKED" || appraisalStatus === "REVIEWED";

    return {
      id: sub.subordinateId,
      name: sub.subordinateName || "Unknown",
      staffNo: sub.subordinateStaffNo || "",
      positionName: sub.subordinatePositionName || "",
      departmentName: sub.subordinateDepartmentName || "",
      email: sub.subordinateEmail || "",
      assignmentId: appraisalAssignment?.id,
      templateId: appraisalAssignment?.templateId,
      isEvaluated: isEvaluated,  // ✅ Now this will be true when appraisal is locked/reviewed
      selfAssessmentStatus: selfAssessmentAssignment?.selfAssessmentStatus || "NOT_STARTED",
      selfAssessmentResponseId: selfAssessmentAssignment?.selfAssessmentResponseId,
      selfAssessmentAssignmentId: selfAssessmentAssignment?.id,
    };
  });

  const filteredTeam = teamMembers.filter(
    (sub) =>
      sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.staffNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.positionName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Determine default tab

  useEffect(() => {
    // Only set default if no tab in URL
    if (!tabParam) {
      if (isManager) {
        setActiveTab("team");
      } else if (mySelfAssessment) {
        setActiveTab("self");
      }
    }
  }, [isManager, mySelfAssessment, tabParam]);

  const handleEvaluate = (sub: SubordinateItem) => {
    if (!activeCycle || !sub.assignmentId || !sub.templateId) {
      setToast({ message: "Assignment not found.", type: "error" });
      return;
    }
    navigate(
      `/appraisal/submit/${activeCycle.id}/${sub.assignmentId}/${sub.templateId}/${sub.id}?from=pending&tab=${activeTab}`,
    );
  };

  // const handleViewSelfAssessment = (sub: SubordinateItem) => {
  //   if (!activeCycle) return;

  //   const selfAssessmentData = assignments?.find(
  //     (a: any) =>
  //       a.positionName === sub.positionName && a.formType === "SELF_ASSESSMENT",
  //   );

  //   const responseId = selfAssessmentData?.selfAssessmentResponseId;
  //   const templateId = selfAssessmentData?.templateId;

  //   if (responseId && templateId) {
  //     navigate(
  //       `/self-assessment/manager-review/${activeCycle.id}/${responseId}/${templateId}?from=pending&tab=${activeTab}`,
  //     );
  //   } else {
  //     setToast({ message: "Self assessment မတွေ့ရသေးပါ။", type: "info" });
  //   }
  // };
  const handleViewSelfAssessment = (sub: SubordinateItem) => {
  if (!activeCycle) return;

  const responseId = sub.selfAssessmentResponseId;
  const assignmentId = sub.selfAssessmentAssignmentId;
  
  const selfAssessmentData = assignments?.find(
    (a: any) => a.id === assignmentId
  );
  
  const templateId = selfAssessmentData?.templateId;

  console.log("🔍 Viewing self assessment for:", {
    subordinateName: sub.name,
    subordinateId: sub.id,
    responseId: responseId,
    assignmentId: assignmentId,
    templateId: templateId,
    fullSelfAssessmentData: selfAssessmentData
  });

  // ✅ Also log what's in the assignment
  console.log("All self assessment assignments:", 
    assignments?.filter((a: any) => a.formType === "SELF_ASSESSMENT")
      .map((a: any) => ({
        id: a.id,
        employeeId: a.employeeId,
        employeeName: a.employeeName,
        responseId: a.selfAssessmentResponseId,
        status: a.selfAssessmentStatus
      }))
  );

  const actualResponseId = selfAssessmentData?.selfAssessmentResponseId;
  
  console.log("Response ID from sub:", responseId);
  console.log("Response ID from assignment:", actualResponseId);
  console.log("Employee ID being viewed:", sub.id);
  if (responseId && templateId) {
    navigate(
      `/self-assessment/manager-review/${activeCycle.id}/${responseId}/${templateId}?from=pending&tab=${activeTab}`
    );
  } else {
    setToast({ 
      message: `${sub.name} has not submitted self assessment yet.`, 
      type: "info" 
    });
  }
};

  const handleMySelfAssessment = () => {
    if (!activeCycle || !mySelfAssessment) return;
    const templateId =
      (mySelfAssessment as any).templateId ||
      (mySelfAssessment as any).selfAssessmentTemplateId;
    navigate(
      `/my-self-assessment/submit/${activeCycle.id}/${mySelfAssessment.id}/${templateId}?from=pending&tab=${activeTab}`,
    );
  };

  // ==================== LOADING ====================
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#044f76] mx-auto mb-4" />
          <p className="text-gray-500">Loading evaluations...</p>
        </div>
      </div>
    );
  }

  // ==================== NO ACTIVE CYCLE ====================
  if (!activeCycle) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center">
            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
              <Clock className="w-10 h-10 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              No Active Cycle
            </h2>
            <p className="text-gray-500 mb-6">
              There is no active appraisal cycle at the moment.
            </p>
            <button
              onClick={() => navigate("/appraisal/cycles")}
              className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors"
            >
              View All Cycles
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== NO ASSIGNMENTS ====================
  if (!isManager && !mySelfAssessment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-10 text-center">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
              <FileCheck className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              No Assignments
            </h2>
            <p className="text-gray-500 mb-6">
              You have no evaluations assigned for this cycle.
            </p>
            <button
              onClick={() => navigate("/appraisal/cycles")}
              className="px-6 py-2.5 bg-[#044f76] text-white rounded-lg hover:bg-[#033a58] transition-colors"
            >
              View All Cycles
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STATS ====================
  const teamPending = teamMembers.filter((s) => !s.isEvaluated).length;
  const teamCompleted = teamMembers.filter((s) => s.isEvaluated).length;
  // ✅ FIXED: Include both SUBMITTED and REVIEWED
  const selfAssessmentSubmitted = teamMembers.filter((s) =>
    isSelfAssessmentDone(s.selfAssessmentStatus),
  ).length;

  // ==================== MAIN CONTENT ====================
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl shadow-sm">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                My Evaluations
              </h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {isManager
                  ? "Manage team evaluations & complete your self-assessment"
                  : "Complete your self-assessment"}
              </p>
            </div>
          </div>

          {/* Cycle Info Banner */}
          <div className="mt-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#044f76]" />
                <span className="font-semibold text-gray-800">
                  {activeCycle.name}
                </span>
              </div>
              <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                ACTIVE
              </span>
              <span className="text-gray-300">|</span>
              <span className="text-sm text-gray-600">
                {formatDate(activeCycle.startDate)} → {formatDate(activeCycle.endDate)}
              </span>
              <span className="text-sm text-gray-400">
                ({activeCycle.periodDays || 0} days)
              </span>
            </div>
          </div>
        </div>
        {/* TABS - Show for Manager OR HR/Admin */}
        {(isManager || hasHRPermission()) && (
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex gap-6">
                {/* ✅ Manager ပဲမြင်ရမယ် */}
                {isManager && (
                  <button
                    onClick={() => handleTabChange("team")}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                      activeTab === "team"
                        ? "border-[#044f76] text-[#044f76]"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    Team Evaluations
                    <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                      {teamMembers.length}
                    </span>
                  </button>
                )}

                {mySelfAssessment && (
                  <button
                    onClick={() => handleTabChange("self")}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                      activeTab === "self"
                        ? "border-[#044f76] text-[#044f76]"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <FileCheck className="w-4 h-4" />
                    My Self Assessment
                  </button>
                )}

                {/* ✅ HR/Admin ပဲမြင်ရမယ် */}
                {hasHRPermission() && (
                  <button
                    onClick={() => handleTabChange("department-review")}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                      activeTab === "department-review"
                        ? "border-[#044f76] text-[#044f76]"
                        : "border-transparent text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    Department Review
                  </button>
                )}
              </nav>
            </div>
          </div>
        )}

        {/* TAB: TEAM EVALUATIONS - Only for Manager */}
        {activeTab === "team" && isManager && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      Team Size
                    </p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">
                      {teamMembers.length}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      Pending
                    </p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">
                      {teamPending}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      Completed
                    </p>
                    <p className="text-3xl font-bold text-green-600 mt-1">
                      {teamCompleted}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-purple-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                      Self Assessed
                    </p>
                    <p className="text-3xl font-bold text-purple-600 mt-1">
                      {selfAssessmentSubmitted}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <FileCheck className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search team members by name, ID, or position..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#044f76] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Team List */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Users className="w-5 h-5 text-gray-400" /> Team Members
                  <span className="text-sm font-normal text-gray-400">
                    ({filteredTeam.length})
                  </span>
                </h2>
              </div>
              <div className="divide-y divide-gray-100">
                {filteredTeam.length === 0 ? (
                  <div className="px-6 py-12 text-center text-gray-400">
                    <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">No team members match your search</p>
                  </div>
                ) : (
                  filteredTeam.map((sub, idx) => (
                    <div
                      key={sub.id || idx}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                          <span className="text-white font-semibold text-sm">
                            {sub.name?.charAt(0)?.toUpperCase() || "?"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-800 truncate">
                            {sub.name}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap mt-0.5">
                            {sub.staffNo && (
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                {sub.staffNo}
                              </span>
                            )}
                            {sub.positionName && (
                              <span className="text-xs text-gray-500">
                                {sub.positionName}
                              </span>
                            )}
                            {isSelfAssessmentDone(sub.selfAssessmentStatus) && (
                              <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <FileCheck className="w-3 h-3" />{" "}
                                {sub.selfAssessmentStatus === "REVIEWED"
                                  ? "Reviewed"
                                  : "Self Assessed"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span
                          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${sub.isEvaluated ? "text-green-700 bg-green-50" : "text-amber-700 bg-amber-50"}`}
                        >
                          {sub.isEvaluated ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Evaluated
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5" /> Pending
                            </>
                          )}
                        </span>
                        {isSelfAssessmentDone(sub.selfAssessmentStatus) && (
                          <button
                            onClick={() => handleViewSelfAssessment(sub)}
                            disabled={isLoadingView}
                            className="flex items-center gap-1.5 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-all text-sm font-medium disabled:opacity-50"
                            title={
                              sub.selfAssessmentStatus === "REVIEWED"
                                ? "View reviewed self assessment"
                                : "View employee's self assessment"
                            }
                          >
                            {isLoadingView ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                            {sub.selfAssessmentStatus === "REVIEWED"
                              ? "View Reviewed"
                              : "View Self Assessment"}
                          </button>
                        )}
                        <button
                          onClick={() => handleEvaluate(sub)}
                          disabled={!sub.assignmentId}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all text-sm shadow-sm ${sub.assignmentId ? "bg-[#044f76] text-white hover:bg-[#033a58] hover:shadow-md active:scale-95" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}
                        >
                          <FileText className="w-4 h-4" /> Evaluate
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB: MY SELF ASSESSMENT - Only when self tab is active */}
        {activeTab === "self" && (
          <>
            {mySelfAssessment ? (
              <div className="bg-white rounded-xl border border-purple-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-xl">
                      <FileCheck className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">
                        Self Assessment
                      </h2>
                      <p className="text-sm text-gray-500">
                        Evaluate your own performance for this cycle
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2.5 py-1 rounded-full">
                          {(mySelfAssessment as any).templateName ||
                            "Self Assessment Form"}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Complete your self-assessment before{" "}
                        <span className="font-semibold text-gray-800">
                          {formatDate(activeCycle.endDate)}
                        </span>
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Your honest self-evaluation helps in the overall
                        appraisal process.
                      </p>
                    </div>
                    <button
                      onClick={handleMySelfAssessment}
                      className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all shadow-sm hover:shadow-md active:scale-95 font-medium"
                    >
                      <FileCheck className="w-5 h-5" /> Start Self Assessment
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-10 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <FileCheck className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No Self Assessment
                </h3>
                <p className="text-gray-500 text-sm max-w-md mx-auto">
                  You don't have a self-assessment form assigned for this cycle.
                  {isManager && " Only team evaluations are required from you."}
                </p>
              </div>
            )}
          </>
        )}

        {/* ✅✅✅ TAB: DEPARTMENT REVIEW */}
        {activeTab === "department-review" && hasHRPermission() && (
          <DepartmentReviewTab />
        )}
        {/* FOOTER NOTE */}
        <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700">
              <p className="font-medium mb-1">Important Notes:</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>
                  Please complete all evaluations before{" "}
                  <strong>{formatDate(activeCycle.endDate)}</strong>.
                </li>
                {isManager && (
                  <li>Each team member must be evaluated individually.</li>
                )}
                <li>You can save drafts and return later to complete them.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingAppraisals;
