

import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { useEffect } from "react";
import { store, type RootState } from "./app/store";

// Layouts
import GuestLayout from "./layouts/GuestLayout";
import DashboardLayout from "./layouts/DashboardLayout";

// Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./features/profile/Profile";
import EmployeeList from "./pages/EmployeeList";
import EmployeeDetail from "./pages/EmployeeDetail";
import EmployeeDetailEdit from "./pages/EmployeeDetailEdit";
import EmployeeImport from "./pages/EmployeeImport";
import AccessControl from "./pages/AccessControl";
import CreateEmployee from "./pages/admin/CreateEmployee";
import Settings from "./pages/admin/Settings";
import AuditLog from "./features/auditLog/AuditLog";
import Feedback360FormPage from "./pages/admin/Feedback360FormPage";
import Feedback360FormManagement from "./pages/admin/Feedback360FormManagement";
import Feedback360FormPreview from "./pages/admin/Feedback360FormPreview";
import Feedback360VersionPage from "./pages/admin/Feedback360VersionPage";
import Feedback360CycleForm from "./pages/admin/Feedback360CycleForm";
import Feedback360CycleList from "./pages/admin/Feedback360CycleList";
import Feedback360CycleDetail from "./pages/admin/Feedback360CycleDetail";
import Feedback360CycleProviders from "./pages/admin/Feedback360CycleProviders";
import Feedback360Results from "./pages/admin/Feedback360Results";
import Feedback360ResultDetail from "./pages/admin/Feedback360ResultDetail";
import NotificationsPage from "./pages/NotificationPage";
import Feedback360SubmitPage from "./pages/Feedback360SubmitPage";
import ThemeProvider from "./components/ThemeProvider"; // ✅ Import ThemeProvider
import TeamAssignmentPage from "./pages/TeamAssignmentPage";

import AppraisalFormList from "./features/appraisal/AppraisalFormList";
import CreateAppraisalForm from "./features/appraisal/CreateAppraisalForm";
import EditAppraisalForm from "./features/appraisal/EditAppraisalForm";
import AppraisalCycleList from "./features/appraisal/AppraisalCycleList";
import EditAppraisalCycle from "./features/appraisal/EditAppraisalCycle";
import AppraisalAssignment from "./features/appraisal/AppraisalAssignment";
import AppraisalFormDetail from "./features/appraisal/AppraisalFormDetail";
import AppraisalFormVersions from "./features/appraisal/AppraisalFormVersions";
import AppraisalCycleDetail from "./features/appraisal/AppraisalCycleDetail";
import CreateCycleWithAssignments from "./features/appraisal/CreateCycleWithAssignments";
import SelfAssessmentTemplateList from "./features/selfAssessment/SelfAssessmentTemplateList";
import SelfAssessmentTemplateForm from "./features/selfAssessment/SelfAssessmentTemplateForm";
// PIP
import PipEmployeesPage from "./pages/PipEmployeesPage";
import CreatePipPage from './pages/CreatePipPage';
import PipDetailPage from './pages/PipDetailPage';
import CreatePipObjectivePage from './pages/CreatePipObjectivePage';
import CreatePipTaskPage from './pages/CreatePipTaskPage';
import PipsPage from "./pages/PipsPage";
//KPI
import KpiCreate from './pages/KpiCreate';
import KpiEdit from './pages/KpiEdit';
import KpiTemplateDetailPage from './pages/KpiTemplateDetail';
import KpiTemplates from './pages/KpiTemplates';
import KpiAssign from './pages/KpiAssign';
import KpiAssignmentDetail from './pages/KpiAssignmentDetail';
import KpiCategories from './pages/KpiCategories';
import KpiUnits from './pages/KpiUnits';
import KpiActualUpdate from './pages/KpiActualUpdate';
import KpiAssignmentEdit from './pages/KpiAssignmentEdit';

// ========== Feedback pages ==========
import FeedbackDetail from "./pages/FeedbackDetail";
import CreateFeedback from "./pages/CreateFeedback";
import AdminContinuousFeedback from "./pages/admin/AdminContinuousFeedback";
import UnifiedFeedbackList from "./pages/UnifiedFeedbackList";
import TemplateList from "./pages/admin/TemplateList";
// ========== Performance & Meeting pages ==========
import PerformanceHistory from "./pages/PerformanceHistory";
import MeetingsPage from "./pages/MeetingsPage";
//Employee meetings
import MeetingDetailPage from "./pages/MeetingDetailPage";
import PendingAppraisals from "./features/appraisal/PendingAppraisals";
import SelfAssessmentSubmit from "./features/selfAssessment/SelfAssessmentSubmit";
import PerformancePage from "./features/appraisal/PerformancePage";
import AppraisalSubmit from "./features/appraisal/AppraisalSubmit";
//Report
import AdminPerformanceReportPage from "./pages/AdminPerformanceReportPage";
import PerformanceSummaryPage from "./pages/PerformanceSummaryPage";
import DepartmentComparisonReport from "./features/reports/DepartmentComparisonReport";
import HighLowPerformerReportPage from "./pages/HighLowPerformerReportPage";
import PromotionRecommendationReportPage from "./pages/PromotionRecommendationReportPage";
//Orginzation Setup
import PositionManagement from "./pages/admin/PositionManagement";
import DepartmentManagement from "./pages/admin/DepartmentManagement";
import SmartParentRedirect from "./components/SmartParentRedirect";
import KPIReportPage from "./pages/KPIReportPage";
const AuthRedirectHandler = () => {
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      console.log("🚫 Logged out → redirect to login");
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  return null;
};

/**
 * 🚀 ROUTES
 */
const AppRoutes = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return (
    <>
      {/* Always active auth listener */}
      <AuthRedirectHandler />

      <Routes>
        {/* ================= PUBLIC ================= */}
        <Route element={<GuestLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/360-feedback/submit/:cycleId/:providerId" element={<Feedback360SubmitPage />} />
        </Route>

        {/* ================= PROTECTED ================= */}
        <Route
          element={
            isAuthenticated ? (
              <DashboardLayout />
            ) : (
              <Navigate to="/" replace />
            )
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          {/* ✅ Notifications Page */}
          <Route path="/notifications" element={<NotificationsPage />} />

          {/* Employees */}
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/import" element={<EmployeeImport />} />
          <Route path="/employees/create" element={<CreateEmployee />} />
          <Route path="/employee/detail/:id" element={<EmployeeDetail />} />
          <Route path="/employee/edit/:userId" element={<EmployeeDetailEdit />} />
          <Route path="/employee/add" element={<CreateEmployee />} />
          {/* Organization Setup */}
          <Route path="/departments" element={<DepartmentManagement />} />
          <Route path="/positions" element={<PositionManagement />} />
  {/* KPI Routes */}
          <Route path="/kpi/templates" element={<KpiTemplates />} />
          <Route path="/kpi/templates/create" element={<KpiCreate />} />
          <Route path="/kpi/templates/edit/:id" element={<KpiEdit />} />
          <Route path="/kpi/templates/detail/:id" element={<KpiTemplateDetailPage />} />
          
          {/* Assign KPI Routes */}
          <Route path="/kpi/assign" element={<KpiAssign />} />
          <Route path="/kpi/assignments/detail/:id" element={<KpiAssignmentDetail />} />
          <Route path="/kpi/report" element={<KPIReportPage />} />
          {/* Category & Unit Routes */}
          <Route path="/kpi/categories" element={<KpiCategories />} />
          <Route path="/kpi/units" element={<KpiUnits />} />
          <Route path="/kpi/assignments/edit/:id" element={<KpiAssignmentEdit />} />
          {/* ✅ Update Actual Values Route */}
          <Route path="/kpi/actual-update" element={<KpiActualUpdate />} />        

          {/* Appraisal */}
          <Route path="/appraisal/forms" element={<AppraisalFormList />} />
          <Route path="/appraisal/forms/create" element={<CreateAppraisalForm />}/>
          <Route path="/appraisal/forms/:id/edit" element={<EditAppraisalForm />}/>
          <Route path="/appraisal/cycles" element={<AppraisalCycleList />} />
          <Route path="/appraisal/cycles/create-with-assignments" element={<CreateCycleWithAssignments />}
          />
          <Route path="/appraisal/cycles/:id/edit" element={<EditAppraisalCycle />} />
          <Route path="/appraisal/assignments" element={<AppraisalAssignment />}/>
          <Route path="/appraisal/forms/:id" element={<AppraisalFormDetail />}/>
          <Route path="/appraisal/forms/:id/versions" element={<AppraisalFormVersions />}/>
          <Route path="/appraisal/cycles/:id" element={<AppraisalCycleDetail />}/>
          <Route path="/appraisal/submit/:cycleId/:assignmentId/:templateId?" element={<AppraisalSubmit />}/>
          <Route path="/appraisal/submit/:cycleId/:assignmentId/:templateId?/:employeeId?"element={<AppraisalSubmit />}/>
          {/* Self Assessment */}
          <Route path="/my-self-assessment/submit/:cycleId/:assignmentId/:templateId?" element={<SelfAssessmentSubmit />}
                    />
          <Route path="/self-assessment" element={<SelfAssessmentTemplateList />}/>
          <Route path="/self-assessment/templates/create" element={<SelfAssessmentTemplateForm />}/>
          <Route path="/self-assessment/templates/:id" element={<SelfAssessmentTemplateForm />}/>
          <Route path="/self-assessment/templates/:id/edit" element={<SelfAssessmentTemplateForm />}/>
          <Route path="/self-assessment/manager-review/:cycleId/:responseId/:templateId" element={<SelfAssessmentSubmit />}/>
          <Route path="/appraisal/pending" element={<PendingAppraisals />} />
          <Route path="/appraisal/hr-review/:cycleId/:assignmentId/:templateId/:employeeId" element={<AppraisalSubmit />}/> 
          <Route path="/performance-results" element={<PerformancePage />} />

          {/* Feedback360FormPage */}
          <Route path="/360-feedback-forms" element={<Feedback360FormManagement />} />
          <Route path="/360-feedback-forms/create" element={<Feedback360FormPage />} />
          <Route path="/360-feedback-forms/edit/:id" element={<Feedback360FormPage />} />
          <Route path="/360-feedback-forms/preview/:id" element={<Feedback360FormPreview />} />
          <Route path="/360-feedback-forms/versions/:id" element={<Feedback360VersionPage />} />
          {/* 360 Feedback Cycles */}
          <Route path="/360-feedback-cycles" element={<Feedback360CycleList />} />
          <Route path="/360-feedback-cycles/create" element={<Feedback360CycleForm />} />
          <Route path="/360-feedback-cycles/edit/:id" element={<Feedback360CycleForm />} />
          <Route path="/360-feedback-cycles/:id" element={<Feedback360CycleDetail />} />
          <Route path="/360-feedback-cycles/:id/providers" element={<Feedback360CycleProviders />} />

          {/* 360 Feedback Results */}
          <Route path="/360-feedback-results" element={<Feedback360Results />} />
          <Route path="/360-feedback-results/:id" element={<Feedback360ResultDetail />} />
        
          {/* PIP */}
          {/* <Route path="/pip" element={<Navigate to="/pip/all" replace />} /> */}
          <Route path="/pip/edit/:pipId" element={<CreatePipPage />} />
          <Route path="/pip/employees" element={<PipEmployeesPage />} />
          <Route path="/pip/all" element={<PipsPage />} /> 
          <Route path="/pip/create/:employeeId" element={<CreatePipPage />} />
          <Route path="/pip/:pipId" element={<PipDetailPage />} />
          <Route path="/pip/:pipId/objective/create" element={<CreatePipObjectivePage />} />
          <Route path="/pip/:pipId/objective/:objectiveId/task/create" element={<CreatePipTaskPage />} />

          {/* ========== REPORTS ========== */}
          <Route path="/reports/performance" element={<AdminPerformanceReportPage />} />
          <Route path="/reports/employee-preview/:employeeId" element={<PerformanceSummaryPage />} />
          <Route path="/reports/department-comparison" element={<DepartmentComparisonReport />} />
          <Route path="/reports/high-low-performer" element={<HighLowPerformerReportPage />} />
          <Route path="/reports/promotion-recommendation" element={<PromotionRecommendationReportPage />} />


          {/* Continuous Feedback        */}
          <Route path="/admin/templates" element={<TemplateList />} />
          <Route path="/admin/continuous-feedback" element={<AdminContinuousFeedback />} />
        
          {/* Feedback Routes */}
          {/* <Route path="/feedback" element={<FeedbackList />} /> */}
          <Route path="/feedback" element={<UnifiedFeedbackList />} />
          <Route path="/feedback/create" element={<CreateFeedback />} />
          {/* <Route path="/feedback/given" element={<GivenFeedbackList />} /> */}
          <Route path="/feedback/:id" element={<FeedbackDetail />} />
         
          <Route path="/performance-history" element={<PerformanceHistory />} />
          <Route path="/meetings" element={<MeetingsPage />} />
          {/* ✅ NEW: Meeting Detail (for both Manager & Employee) */}
          <Route path="/meetings/:id" element={<MeetingDetailPage />} />
           {/* Team Assignment */}
          <Route path="/team-management" element={<TeamAssignmentPage />}/>
          {/* Admin */}
          <Route path="/access-control" element={<AccessControl />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/audit-logs" element={<AuditLog />} />

          <Route path="/kpi" element={<SmartParentRedirect parentKey="kpi" />} />
    <Route path="/appraisal" element={<SmartParentRedirect parentKey="appraisals" />} />
    <Route path="/360-feedback" element={<SmartParentRedirect parentKey="360-feedback" />} />
    <Route path="/continuous-feedback" element={<SmartParentRedirect parentKey="continuous-feedback" />} />
    <Route path="/reports" element={<SmartParentRedirect parentKey="reports" />} />
    <Route path="/organization" element={<SmartParentRedirect parentKey="organization-setup" />} />
    <Route path="/pip" element={<SmartParentRedirect parentKey="performance-plans" />} />


        </Route>
      </Routes>
    </>
  );
};

function App() {
  useEffect(() => {
    const token =
      sessionStorage.getItem("accessToken") ||
      localStorage.getItem("accessToken");
    if (token) {
      // Dynamically import to avoid initial load issues
      import("./services/websocketService")
        .then(({ websocketService }) => {
          console.log("🔌 Initializing WebSocket connection...");
          websocketService.connect();
          return () => websocketService.disconnect();
        })
        .catch((err) => {
          console.error("Failed to load WebSocket service:", err);
        });
    }
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider> {/* ✅ Wrap with ThemeProvider */}
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;