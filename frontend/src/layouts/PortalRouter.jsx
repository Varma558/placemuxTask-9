import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "./AppLayout";
import AdminLayout from "./AdminLayout";
import CompanyLayout from "./CompanyLayout";
import CollegeLayout from "./CollegeLayout";

export default function PortalRouter() {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/force-password-change" replace />;

  switch (user.role) {
    case "ADMIN":
      return <AdminLayout />;
    case "COMPANY_ADMIN":
    case "RECRUITER":
      return <CompanyLayout />;
    case "COLLEGE_ADMIN":
      return <CollegeLayout />;
    case "STUDENT":
    default:
      return <AppLayout />;
  }
}
