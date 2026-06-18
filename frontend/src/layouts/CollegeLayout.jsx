import { Outlet, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Users, Briefcase, BarChart3, LogOut } from "lucide-react";

export default function CollegeLayout() {
  const { logout } = useAuth();
  
  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive ? "bg-white/20 font-semibold" : "hover:bg-white/10 text-blue-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <aside className="w-64 bg-blue-900 text-white p-5 flex flex-col">
        <h2 className="text-xl font-bold mb-8">College Portal</h2>
        <nav className="flex-1 space-y-2">
          <NavLink to="/college/dashboard" end className={navLinkClass}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/college/students" className={navLinkClass}>
            <Users size={20} /> Students
          </NavLink>
          <NavLink to="/college/placements" className={navLinkClass}>
            <Briefcase size={20} /> Placements
          </NavLink>
          <NavLink to="/college/analytics" className={navLinkClass}>
            <BarChart3 size={20} /> Analytics
          </NavLink>
        </nav>
        <button onClick={logout} className="mt-auto flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 p-3 rounded-lg transition-colors">
          <LogOut size={20} /> Logout
        </button>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
