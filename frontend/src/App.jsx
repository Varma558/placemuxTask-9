import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import PortalRouter from "./layouts/PortalRouter";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import VerifyOtp from "./pages/Auth/VerifyOtp";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";
import ForcePasswordChange from "./pages/Auth/ForcePasswordChange";
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";
import AssessmentList from "./pages/Assessment/AssessmentList";
import AssessmentRunner from "./pages/Assessment/AssessmentRunner";
import AssessmentResult from "./pages/Assessment/AssessmentResult";
import SkillPassport from "./pages/Passport/SkillPassport";
import RecommendationPage from "./pages/Recommendation/RecommendationPage";
import AnalyticsPage from "./pages/Analytics/AnalyticsPage";
import AdminDashboard from "./pages/Admin/Dashboard/AdminDashboard";
import UserManagement from "./pages/Admin/Users/UserManagement";
import SystemSettings from "./pages/Admin/Settings/SystemSettings";
import AssessmentManager from "./pages/Admin/Assessments/AssessmentManager";
import QuestionManager from "./pages/Admin/Assessments/QuestionManager";
import AuditLogViewer from "./pages/Admin/AuditLogs/AuditLogViewer";
import ProctoringQueue from "./pages/Admin/Proctoring/ProctoringQueue";
import AccessRequests from "./pages/Admin/AccessRequests/AccessRequests";

import CompanyDashboard from "./pages/Company/Dashboard/CompanyDashboard";
import JobManager from "./pages/Company/Jobs/JobManager";
import CandidateDiscovery from "./pages/Company/Candidates/CandidateDiscovery";
import CandidateProfile from "./pages/Company/Candidates/CandidateProfile";

import CollegeDashboard from "./pages/College/Dashboard/CollegeDashboard";
import CollegeStudents from "./pages/College/Students/CollegeStudents";
import CollegeStudentDetail from "./pages/College/Students/CollegeStudentDetail";
import CollegePlacements from "./pages/College/Placements/CollegePlacements";
import CollegeAnalytics from "./pages/College/Analytics/CollegeAnalytics";

export default function App() {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/force-password-change" element={<ForcePasswordChange />} />
          <Route element={<PortalRouter />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/assessments" element={<AssessmentList />} />
            <Route path="/assessments/:sessionId/run" element={<AssessmentRunner />} />
            <Route path="/assessments/:sessionId/result" element={<AssessmentResult />} />
            <Route path="/passport" element={<SkillPassport />} />
            <Route path="/recommendations" element={<RecommendationPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/settings" element={<SystemSettings />} />
            <Route path="/admin/assessments" element={<AssessmentManager />} />
            <Route path="/admin/assessments/:assessmentId/questions" element={<QuestionManager />} />
            <Route path="/admin/audit-logs" element={<AuditLogViewer />} />
            <Route path="/admin/proctoring" element={<ProctoringQueue />} />
            <Route path="/admin/access-requests" element={<AccessRequests />} />

            {/* Company Routes */}
            <Route path="/company/dashboard" element={<CompanyDashboard />} />
            <Route path="/company/jobs" element={<JobManager />} />
            <Route path="/company/candidates" element={<CandidateDiscovery />} />
            <Route path="/company/candidates/:id" element={<CandidateProfile />} />

            {/* College Routes */}
            <Route path="/college/dashboard" element={<CollegeDashboard />} />
            <Route path="/college/students" element={<CollegeStudents />} />
            <Route path="/college/students/:id" element={<CollegeStudentDetail />} />
            <Route path="/college/placements" element={<CollegePlacements />} />
            <Route path="/college/analytics" element={<CollegeAnalytics />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
