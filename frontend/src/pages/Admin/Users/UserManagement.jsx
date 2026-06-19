import { useEffect, useState, useRef } from "react";
import { Search, Filter, ShieldCheck, ShieldAlert, ChevronLeft, ChevronRight, AlertTriangle, Plus, Edit2, Trash2, Key, Users, GraduationCap, Building2, School, Shield, Activity, MoreVertical, Loader2, Calendar } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";
import { motion, AnimatePresence } from "framer-motion";

const getInitials = (name) => {
  if (!name) return "U";
  return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  
  const [actionUser, setActionUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  const [openDropdown, setOpenDropdown] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [companies, setCompanies] = useState([]);
  const [colleges, setColleges] = useState([]);

  const [formData, setFormData] = useState({
    name: "", email: "", role: "STUDENT", password: "", sendEmail: false, isVerified: true, companyId: "", collegeId: ""
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.action-menu-container')) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUsers = () => {
    setLoading(true);
    adminApi.getUsers({ page, limit: 10, search, role })
      .then((res) => {
        setUsers(res.users);
        setTotalPages(res.totalPages);
        setStats(res.stats);
      })
      .catch((err) => toast.error(err.response?.data?.message || "Failed to load users"))
      .finally(() => setLoading(false));
  };

  const fetchLookups = async () => {
    try {
      const [comps, colls] = await Promise.all([
        adminApi.getCompanies(),
        adminApi.getColleges()
      ]);
      setCompanies(comps);
      setColleges(colls);
    } catch (err) {
      console.error("Failed to load lookups", err);
    }
  };

  useEffect(() => {
    fetchLookups();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [page, search, role]);

  const handleAction = async () => {
    if (!actionUser) return;
    setActionLoading(true);
    try {
      if (actionUser.action === "VERIFY" || actionUser.action === "SUSPEND") {
        const isVerified = actionUser.action === "VERIFY";
        await adminApi.updateUserStatus(actionUser.user.id, { isVerified });
        toast.success(`User ${isVerified ? "verified" : "suspended"} successfully`);
      } else if (actionUser.action === "DELETE") {
        await adminApi.deleteUser(actionUser.user.id);
        toast.success("User deleted successfully");
      } else if (actionUser.action === "RESET_PASSWORD") {
        await adminApi.resetUserPassword(actionUser.user.id);
        toast.success("Password reset and credentials sent");
      }
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    } finally {
      setActionLoading(false);
      setActionUser(null);
    }
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      if (isAddModalOpen) {
        await adminApi.createUser(formData);
        toast.success("User created successfully");
        setIsAddModalOpen(false);
      } else if (isEditModalOpen) {
        await adminApi.updateUser(currentUser.id, formData);
        toast.success("User updated successfully");
        setIsEditModalOpen(false);
      }
      fetchUsers();
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save user");
    } finally {
      setFormLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "", email: "", role: "STUDENT", password: "", sendEmail: false, isVerified: true, companyId: "", collegeId: ""
    });
    setCurrentUser(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const openEditModal = (user) => {
    setCurrentUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    });
    setIsEditModalOpen(true);
  };

  // Local status filter mapping
  const displayedUsers = users.filter(u => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "VERIFIED") return u.isVerified;
    if (statusFilter === "SUSPENDED") return !u.isVerified;
    return true;
  });

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">User Management</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">Manage accounts, roles, and platform access control.</p>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="space-y-4">
          {/* Primary Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCardPrimary title="Total Users" value={stats.totalUsers} icon={<Users size={20} />} color="text-blue-600" bg="bg-blue-100" />
            <StatCardPrimary title="Verified Users" value={stats.verified} icon={<ShieldCheck size={20} />} color="text-emerald-600" bg="bg-emerald-100" />
            <StatCardPrimary title="Suspended Users" value={stats.suspended} icon={<ShieldAlert size={20} />} color="text-red-600" bg="bg-red-100" />
            <StatCardPrimary title="Active Sessions" value={stats.activeSessions} icon={<Activity size={20} />} color="text-indigo-600" bg="bg-indigo-100" />
          </div>
          {/* Secondary Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCardSecondary title="Students" value={stats.students} />
            <StatCardSecondary title="Company Admins" value={stats.companyAdmins} />
            <StatCardSecondary title="College Admins" value={stats.collegeAdmins} />
            <StatCardSecondary title="Admins" value={stats.admins} />
          </div>
        </div>
      )}

      {/* Premium Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row flex-1 w-full gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          {/* Role Filter */}
          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500 appearance-none min-w-[160px] transition-colors"
            >
              <option value="ALL">All Roles</option>
              <option value="STUDENT">Students</option>
              <option value="COMPANY_ADMIN">Company Admins</option>
              <option value="COLLEGE_ADMIN">College Admins</option>
              <option value="ADMIN">Superadmins</option>
            </select>
          </div>
          {/* Status Filter */}
          <div className="relative">
            <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 outline-none focus:border-blue-500 appearance-none min-w-[160px] transition-colors"
            >
              <option value="ALL">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>
        </div>
        <button
          onClick={openAddModal}
          className="w-full lg:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <Plus size={18} /> Add User
        </button>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 backdrop-blur-md">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Organization</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {loading ? (
                <SkeletonLoader />
              ) : displayedUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="text-5xl mb-4 opacity-50">👥</div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No users match the current filters</h3>
                      <p className="text-sm text-slate-500 mb-6">Try adjusting search criteria or create a new user.</p>
                      <button onClick={openAddModal} className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">
                        + Add First User
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedUsers.map(u => (
                  <tr key={u.id} className="even:bg-slate-50/50 dark:even:bg-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white bg-gradient-to-br from-indigo-500 to-purple-600 shadow-sm shrink-0">
                          {getInitials(u.name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 dark:text-white text-[15px]">{u.name}</span>
                          <div className="mt-1 mb-0.5">
                            <RolePill role={u.role} />
                          </div>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {u.role === "COMPANY_ADMIN" && u.company ? u.company.name : 
                         u.role === "COLLEGE_ADMIN" && u.college ? u.college.name : 
                         u.role === "ADMIN" ? "PlaceMux Core" : "Independent"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill isVerified={u.isVerified} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="group/tooltip relative flex items-center gap-2 cursor-help">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                          {new Date(u.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        {/* Tooltip for Last Active */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all shadow-xl z-50">
                          Account created on {new Date(u.createdAt).toLocaleDateString()}
                          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="relative inline-block text-left action-menu-container">
                        <button
                          onClick={() => setOpenDropdown(openDropdown === u.id ? null : u.id)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          <MoreVertical size={18} />
                        </button>
                        <AnimatePresence>
                          {openDropdown === u.id && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              transition={{ duration: 0.15 }}
                              className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl py-2 z-[60]"
                            >
                              <button onClick={() => { openEditModal(u); setOpenDropdown(null); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                                <Edit2 size={16} className="text-slate-400" /> Edit User
                              </button>
                              <button onClick={() => { setActionUser({ user: u, action: "RESET_PASSWORD" }); setOpenDropdown(null); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                                <Key size={16} className="text-slate-400" /> Reset Password
                              </button>
                              {u.role !== "ADMIN" && (
                                <button onClick={() => { setActionUser({ user: u, action: u.isVerified ? "SUSPEND" : "VERIFY" }); setOpenDropdown(null); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                                  {u.isVerified ? <ShieldAlert size={16} className="text-red-400" /> : <ShieldCheck size={16} className="text-emerald-400" />}
                                  {u.isVerified ? "Suspend User" : "Verify User"}
                                </button>
                              )}
                              <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>
                              <button onClick={() => { setActionUser({ user: u, action: "DELETE" }); setOpenDropdown(null); }} className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2">
                                <Trash2 size={16} /> Delete User
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && displayedUsers.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
            <p className="text-xs text-slate-500 font-medium">Page {page} of {totalPages || 1}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors bg-transparent">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors bg-transparent">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {actionUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  actionUser.action === "VERIFY" ? "bg-emerald-100 text-emerald-600" :
                  actionUser.action === "DELETE" ? "bg-red-100 text-red-600" :
                  "bg-amber-100 text-amber-600"
                }`}>
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {actionUser.action === "VERIFY" ? "Verify User" : 
                     actionUser.action === "SUSPEND" ? "Suspend User" : 
                     actionUser.action === "DELETE" ? "Delete User" : "Reset Password"}
                  </h3>
                </div>
              </div>
              
              <div className="mb-8">
                {actionUser.action === "RESET_PASSWORD" ? (
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    This will generate a temporary password and force the user to change it on their next login. Are you sure you want to reset the password for <strong>{actionUser.user.name}</strong>?
                  </p>
                ) : (
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Are you sure you want to {
                      actionUser.action === "VERIFY" ? "verify" : 
                      actionUser.action === "SUSPEND" ? "suspend" : 
                      "permanently delete"
                    } <strong>{actionUser.user.name}</strong> ({actionUser.user.email})?
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setActionUser(null)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAction}
                  disabled={actionLoading}
                  className={`flex-1 px-4 py-2.5 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-80 ${
                    actionUser.action === "VERIFY" ? "bg-emerald-600 hover:bg-emerald-700" : 
                    actionUser.action === "DELETE" || actionUser.action === "RESET_PASSWORD" ? "bg-red-600 hover:bg-red-700" :
                    "bg-amber-600 hover:bg-amber-700"
                  }`}
                >
                  {actionLoading ? <Loader2 size={18} className="animate-spin" /> : null}
                  {actionUser.action === "VERIFY" ? "Verify" : 
                   actionUser.action === "SUSPEND" ? "Suspend" : 
                   actionUser.action === "DELETE" ? "Delete User" : "Reset Password"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal (Glassmorphism) */}
      <AnimatePresence>
        {(isAddModalOpen || isEditModalOpen) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6">
                {isAddModalOpen ? "Add New User" : "Edit User"}
              </h3>
              
              <form onSubmit={handleSaveUser} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Role</label>
                    <select
                      value={formData.role}
                      onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors appearance-none"
                    >
                      <option value="STUDENT">Student</option>
                      <option value="COMPANY_ADMIN">Company Admin</option>
                      <option value="COLLEGE_ADMIN">College Admin</option>
                      <option value="ADMIN">Superadmin</option>
                    </select>
                  </div>
                  
                  {isEditModalOpen && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                      <select
                        value={formData.isVerified}
                        onChange={e => setFormData({ ...formData, isVerified: e.target.value === "true" })}
                        className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors appearance-none"
                      >
                        <option value="true">Verified</option>
                        <option value="false">Suspended</option>
                      </select>
                    </div>
                  )}
                </div>

                {isAddModalOpen && formData.role === "COMPANY_ADMIN" && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select Company</label>
                    <select
                      required
                      value={formData.companyId}
                      onChange={e => setFormData({ ...formData, companyId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors appearance-none"
                    >
                      <option value="">-- Choose Company --</option>
                      {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}

                {isAddModalOpen && formData.role === "COLLEGE_ADMIN" && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Select College</label>
                    <select
                      required
                      value={formData.collegeId}
                      onChange={e => setFormData({ ...formData, collegeId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:border-blue-500 text-slate-900 dark:text-white transition-colors appearance-none"
                    >
                      <option value="">-- Choose College --</option>
                      {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}

                {isAddModalOpen && (
                  <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/20">
                    <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider mb-2">Temporary Password</label>
                    <input
                      type="text"
                      placeholder="Leave blank to auto-generate"
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm font-medium outline-none focus:border-indigo-500 mb-4 text-slate-900 dark:text-white transition-colors"
                    />
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <div className="mt-0.5">
                        <input
                          type="checkbox"
                          checked={formData.sendEmail}
                          onChange={e => setFormData({ ...formData, sendEmail: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                      </div>
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors leading-snug">
                        Send credentials via email and force password change on first login.
                      </span>
                    </label>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    disabled={formLoading}
                    onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
                    className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-80 shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30"
                  >
                    {formLoading ? <Loader2 size={18} className="animate-spin" /> : null}
                    {isAddModalOpen ? "Create User" : "Save Changes"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Subcomponents

const StatCardPrimary = ({ title, value, icon, color, bg }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg rounded-2xl p-5 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group relative overflow-hidden">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300 transform group-hover:scale-110">
      {icon}
    </div>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bg} ${color} mb-4 shadow-sm`}>
      {icon}
    </div>
    <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">{value}</p>
    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
  </div>
);

const StatCardSecondary = ({ title, value }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-4 flex items-center justify-between transition-all duration-300 hover:shadow-md">
    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
    <p className="text-xl font-black text-slate-900 dark:text-white">{value}</p>
  </div>
);

const RolePill = ({ role }) => {
  const map = {
    STUDENT: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    COMPANY_ADMIN: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    COLLEGE_ADMIN: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  const color = map[role] || "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${color}`}>
      {role.replace("_", " ")}
    </span>
  );
};

const StatusPill = ({ isVerified }) => {
  return isVerified ? (
    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
      <ShieldCheck size={14} /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
      <ShieldAlert size={14} /> Suspended
    </span>
  );
};

const SkeletonLoader = () => (
  <>
    {[1, 2, 3, 4, 5].map((i) => (
      <tr key={i} className="animate-pulse border-b border-slate-100 dark:border-slate-800 last:border-0">
        <td className="px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-32"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-40"></div>
            </div>
          </div>
        </td>
        <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div></td>
        <td className="px-6 py-5"><div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-24"></div></td>
        <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-24"></div></td>
        <td className="px-6 py-5 text-right"><div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-8 ml-auto"></div></td>
      </tr>
    ))}
  </>
);
