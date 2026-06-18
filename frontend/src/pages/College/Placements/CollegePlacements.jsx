import { useEffect, useState } from "react";
import { collegeApi } from "../../../api/collegeApi";
import { toast } from "react-toastify";
import { Briefcase, Building, MapPin, Search, Plus, Trash2, Calendar, Target, DollarSign, X } from "lucide-react";

export default function CollegePlacements() {
  const [placements, setPlacements] = null;
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    userId: "",
    companyName: "",
    jobRole: "",
    salaryPackage: "",
    placementSource: "",
    joiningDate: ""
  });

  const loadPlacements = () => {
    setLoading(true);
    collegeApi.getPlacements()
      .then(res => setPlacements(res))
      .catch(err => toast.error("Failed to load placements"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlacements();
  }, []);

  const filteredPlacements = placements?.filter(p => 
    p.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.jobRole.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this off-platform placement?")) return;
    try {
      const realId = id.replace("off_", "");
      await collegeApi.deleteOffPlatformPlacement(realId);
      toast.success("Placement deleted successfully");
      loadPlacements();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete placement");
    }
  };

  const handleAddPlacement = async (e) => {
    e.preventDefault();
    if (!formData.userId || !formData.companyName || !formData.jobRole) {
      return toast.error("Please fill required fields (Student ID, Company, Role)");
    }

    try {
      await collegeApi.createOffPlatformPlacement({
        userId: parseInt(formData.userId),
        companyName: formData.companyName,
        jobRole: formData.jobRole,
        salaryPackage: formData.salaryPackage || null,
        placementSource: formData.placementSource,
        joiningDate: formData.joiningDate || null
      });
      toast.success("Placement added successfully");
      setIsModalOpen(false);
      setFormData({ userId: "", companyName: "", jobRole: "", salaryPackage: "", placementSource: "", joiningDate: "" });
      loadPlacements();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add placement");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="text-indigo-500" />
            Placement Tracking
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage on-platform hires and record off-platform placements.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add Off-Platform
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by student, company, or role..." 
          className="bg-transparent border-none outline-none flex-1 text-slate-900 dark:text-white"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-4">Student</th>
                <th className="p-4">Company & Role</th>
                <th className="p-4">Department</th>
                <th className="p-4">Package</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan="7" className="p-8 text-center text-slate-500 animate-pulse">Loading placements...</td></tr>
              ) : filteredPlacements.length === 0 ? (
                <tr><td colSpan="7" className="p-8 text-center text-slate-500">No placements found.</td></tr>
              ) : (
                filteredPlacements.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white">{p.studentName}</div>
                      <div className="text-xs text-slate-500">ID: {p.studentId}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Building size={14}/> {p.companyName}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{p.jobRole}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-700 dark:text-slate-300">{p.department}</div>
                      <div className="text-xs text-slate-500">Class of {p.graduationYear || 'N/A'}</div>
                    </td>
                    <td className="p-4">
                      {p.salaryPackage ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-bold text-xs border border-green-200 dark:border-green-800">
                          <DollarSign size={12}/> {p.salaryPackage.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Undisclosed</span>
                      )}
                    </td>
                    <td className="p-4">
                      {p.type === 'ON_PLATFORM' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded border border-indigo-200 dark:border-indigo-800">
                          <Target size={12}/> On-Platform
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded border border-amber-200 dark:border-amber-800">
                          <MapPin size={12}/> Off-Platform
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(p.date).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      {p.type === 'OFF_PLATFORM' && (
                        <button onClick={() => handleDelete(p.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors tooltip-trigger" title="Delete Off-Platform Placement">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Off-Platform Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="text-indigo-500"/> Record Off-Platform Hire
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddPlacement} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Student ID *</label>
                  <input type="number" required value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" placeholder="e.g. 42" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Company Name *</label>
                  <input type="text" required value={formData.companyName} onChange={e => setFormData({...formData, companyName: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" placeholder="Google" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Job Role *</label>
                  <input type="text" required value={formData.jobRole} onChange={e => setFormData({...formData, jobRole: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" placeholder="Software Engineer" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Salary Package</label>
                  <input type="number" value={formData.salaryPackage} onChange={e => setFormData({...formData, salaryPackage: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" placeholder="150000" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Placement Source</label>
                  <input type="text" value={formData.placementSource} onChange={e => setFormData({...formData, placementSource: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" placeholder="Campus Drive, Referral..." />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Joining Date</label>
                  <input type="date" value={formData.joiningDate} onChange={e => setFormData({...formData, joiningDate: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 text-sm font-medium" />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm">Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
