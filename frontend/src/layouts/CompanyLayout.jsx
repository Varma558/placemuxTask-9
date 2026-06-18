import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Briefcase, Users, KanbanSquare, Activity, LogOut, Building2 } from "lucide-react";
import ThemeToggle from "../components/common/ThemeToggle";

export default function CompanyLayout() {
  const { user, logout } = useAuth();
  
  const navItems = [
    { name: "Dashboard", to: "/company/dashboard", icon: LayoutDashboard },
    { name: "Job Management", to: "/company/jobs", icon: Briefcase },
    { name: "Candidate Discovery", to: "/company/candidates", icon: Users },
    { name: "Hiring Pipeline", to: "/company/pipeline", icon: KanbanSquare },
    { name: "Analytics", to: "/company/analytics", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 sticky top-0 md:h-screen z-20">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Link to="/company/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center">
              <Building2 className="text-white w-5 h-5" />
            </div>
            <span className="font-black text-lg tracking-tight text-slate-900 dark:text-white">Recruit Hub</span>
          </Link>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-5 px-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Recruitment</p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.to}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200
                  ${isActive 
                    ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400" 
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                  }
                `}
              >
                <item.icon size={18} />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 mb-3">
            <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 dark:text-slate-400">
              {user?.name?.[0] || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold truncate text-slate-900 dark:text-white">{user?.name || "User"}</p>
              <p className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{user?.role || "Recruiter"}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl font-semibold text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all duration-200"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Top Navigation (Desktop) */}
        <header className="hidden md:flex h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 items-center justify-end px-8 sticky top-0 z-10">
          <ThemeToggle />
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
}
