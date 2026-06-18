import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, BriefcaseBusiness, ClipboardList, GraduationCap, IdCard, LayoutDashboard, LogOut, UserRound, Sun, Moon, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const navItems = [
  ["/dashboard",      "Dashboard",      LayoutDashboard],
  ["/profile",        "Profile",        UserRound],
  ["/assessments",    "Assessments",    ClipboardList],
  ["/passport",       "Skill Passport",  IdCard],
  ["/recommendations","Jobs",           BriefcaseBusiness],
  ["/analytics",      "Analytics",      BarChart3]
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name?.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) || "?";
  const avatarSrc = user?.avatarUrl
    ? user.avatarUrl.startsWith("http")
      ? user.avatarUrl
      : `${(import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "")}${user.avatarUrl}`
    : null;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 dark:bg-slate-950 text-white border-r border-slate-800">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">PlaceMux</span>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer controls & User info */}
      <div className="border-t border-slate-800 p-4 space-y-3">
        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-800 bg-slate-800/40 hover:bg-slate-800 text-slate-300 hover:text-white transition-all duration-200"
        >
          <span className="flex items-center gap-2.5">
            {theme === "dark" ? <Moon size={16} className="text-emerald-400" /> : <Sun size={16} className="text-amber-400" />}
            {theme === "dark" ? "Dark Mode" : "Light Mode"}
          </span>
          <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">toggle</span>
        </button>

        {/* User Block */}
        <div className="flex items-center gap-3 p-1.5 rounded-xl bg-slate-950/40 border border-slate-800/30">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={user?.name}
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-800"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-200 truncate leading-snug">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
          </div>
        </div>

        {/* Sign out */}
        <button
          className="w-full flex items-center justify-center gap-2 border border-slate-800 hover:border-red-500/20 bg-slate-950/20 hover:bg-red-500/5 text-slate-400 hover:text-red-400 text-sm py-2.5 rounded-xl transition-all"
          onClick={logout}
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:flex flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden flex flex-col"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800/80 px-4 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md bg-white/80 dark:bg-slate-900/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <GraduationCap size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">PlaceMux</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Menu size={20} />
          </button>
        </header>

        {/* Content Outlet */}
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
