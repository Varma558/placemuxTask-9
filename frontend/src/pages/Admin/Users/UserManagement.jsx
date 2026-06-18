import { useEffect, useState } from "react";
import { Search, Filter, ShieldCheck, ShieldAlert, ChevronLeft, ChevronRight, AlertTriangle, Plus, Edit2, Trash2, Key, Users, GraduationCap, Building2, School, Shield, Activity } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";
import { motion, AnimatePresence } from "framer-motion";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("ALL");
  
  const [actionUser, setActionUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const [companies, setCompanies] = useState([]);
  const [colleges, setColleges] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "STUDENT",
    password: "",
    sendEmail: false,
    isVerified: true,
    companyId: "",
    collegeId: ""
  });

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
      setActionUser(null);
    }
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">User Directory</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage accounts, roles, and verification status.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold transition-colors text-sm"
        >
          <Plus size={16} /> Add User
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-4">
          <StatCard title="Total Users" value={stats.totalUsers} icon={<Users size={18} />} color="text-blue-600" bg="bg-blue-100" />
          <StatCard title="Students" value={stats.students} icon={<GraduationCap size={18} />} color="text-indigo-600" bg="bg-indigo-100" />
          <StatCard title="Company Admins" value={stats.companyAdmins} icon={<Building2 size={18} />} color="text-purple-600" bg="bg-purple-100" />
          <StatCard title="College Admins" value={stats.collegeAdmins} icon={<School size={18} />} color="text-pink-600" bg="bg-pink-100" />
          <StatCard title="Superadmins" value={stats.admins} icon={<Shield size={18} />} color="text-slate-600" bg="bg-slate-100" />
          <StatCard title="Verified" value={stats.verified} icon={<ShieldCheck size={18} />} color="text-emerald-600" bg="bg-emerald-100" />
          <StatCard title="Suspended" value={stats.suspended} icon={<ShieldAlert size={18} />} color="text-red-600" bg="bg-red-100" />
          <StatCard title="Active Sessions" value={stats.activeSessions} icon={<Activity size={18} />} color="text-orange-600" bg="bg-orange-100" />
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500"
          />
        </div>
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={role}
            onChange={(e) => { setRole(e.target.value); setPage(1); }}
            className="pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold outline-none focus:border-indigo-500 appearance-none"
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Students</option>
            <option value="COMPANY_ADMIN">Company Admins</option>
            <option value="COLLEGE_ADMIN">College Admins</option>
            <option value="ADMIN">Superadmins</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider font-bold text-slate-500">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">No users found.</td>
                </tr>
              ) : (
                users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300">
                        {u.role}
                      </span>
                      {u.company && <p className="text-[10px] text-slate-400 mt-1">{u.company.name}</p>}
                      {u.college && <p className="text-[10px] text-slate-400 mt-1">{u.college.name}</p>}
                    </td>
                    <td className="px-6 py-4">
                      {u.isVerified ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                          <ShieldCheck size={14} /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-500 text-xs font-bold">
                          <ShieldAlert size={14} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(u)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setActionUser({ user: u, action: "RESET_PASSWORD" })}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg transition-colors"
                          title="Reset Password"
                        >
                          <Key size={16} />
                        </button>
                        {u.role !== "ADMIN" && (
                          <button
                            onClick={() => setActionUser({ user: u, action: u.isVerified ? "SUSPEND" : "VERIFY" })}
                            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                              u.isVerified 
                                ? "text-amber-600 border-amber-200 hover:bg-amber-50 dark:border-amber-900/50 dark:hover:bg-amber-900/20" 
                                : "text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-900/50 dark:hover:bg-emerald-900/20"
                            }`}
                          >
                            {u.isVerified ? "Suspend" : "Verify"}
                          </button>
                        )}
                        <button
                          onClick={() => setActionUser({ user: u, action: "DELETE" })}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">Page {page} of {totalPages || 1}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {actionUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  actionUser.action === "VERIFY" ? "bg-emerald-100 text-emerald-600" :
                  actionUser.action === "DELETE" ? "bg-red-100 text-red-600" :
                  actionUser.action === "RESET_PASSWORD" ? "bg-amber-100 text-amber-600" :
                  "bg-amber-100 text-amber-600"
                }`}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {actionUser.action === "VERIFY" ? "Verify User" : 
                     actionUser.action === "SUSPEND" ? "Suspend User" : 
                     actionUser.action === "DELETE" ? "Delete User" : "Reset Password"}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                Are you sure you want to {
                  actionUser.action === "VERIFY" ? "verify" : 
                  actionUser.action === "SUSPEND" ? "suspend" : 
                  actionUser.action === "DELETE" ? "permanently delete" : "reset the password for"
                } <strong>{actionUser.user.name}</strong> ({actionUser.user.email})?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setActionUser(null)}
                  className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAction}
                  className={`flex-1 px-4 py-2 text-white rounded-xl font-bold transition-colors ${
                    actionUser.action === "VERIFY" ? "bg-emerald-600 hover:bg-emerald-700" : 
                    actionUser.action === "DELETE" ? "bg-red-600 hover:bg-red-700" :
                    "bg-amber-600 hover:bg-amber-700"
                  }`}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {(isAddModalOpen || isEditModalOpen) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl"
            >
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                {isAddModalOpen ? "Add New User" : "Edit User"}
              </h3>
              
              <form onSubmit={handleSaveUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Role</label>
                    <select
                      value={formData.role}
                      onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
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
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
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
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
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
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 text-slate-900 dark:text-white"
                    >
                      <option value="">-- Choose College --</option>
                      {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                )}

                {isAddModalOpen && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                    <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider mb-2">Temporary Password</label>
                    <input
                      type="text"
                      placeholder="Leave blank to auto-generate"
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl text-sm outline-none focus:border-indigo-500 mb-3 text-slate-900 dark:text-white"
                    />
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.sendEmail}
                        onChange={e => setFormData({ ...formData, sendEmail: e.target.checked })}
                        className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Send credentials via email and force password change on first login.
                      </span>
                    </label>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
                    className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                  >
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

function StatCard({ title, value, icon, color, bg }) {
  return (
    <div className="bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${color} mb-3`}>
        {icon}
      </div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <p className="text-xl font-black text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}
