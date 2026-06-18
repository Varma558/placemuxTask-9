import { useEffect, useState } from "react";
import { companyApi } from "../../../api/companyApi";
import { toast } from "react-toastify";
import { Search, Plus, MapPin, Users, Calendar, MoreVertical, Edit2, Copy, Trash2, ArrowLeft, Briefcase, Clock } from "lucide-react";

export default function JobManager() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Form State
  const [view, setView] = useState("LIST"); // LIST | CREATE | EDIT
  const [editingJob, setEditingJob] = useState(null);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [status, setStatus] = useState("DRAFT");
  
  // JSON Requirements
  const [department, setDepartment] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-Time");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [benefits, setBenefits] = useState("");

  const fetchJobs = () => {
    setLoading(true);
    companyApi.getJobs({ page, limit: 10, search, status: statusFilter })
      .then(res => {
        setJobs(res.jobs);
        setTotalPages(res.totalPages);
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (view === "LIST") {
      const timer = setTimeout(fetchJobs, 300);
      return () => clearTimeout(timer);
    }
  }, [page, search, statusFilter, view]);

  const handleOpenForm = (job = null, duplicate = false) => {
    if (job) {
      setTitle(duplicate ? `${job.title} (Copy)` : job.title);
      setDescription(job.description);
      setLocation(job.location || "");
      setSalary(job.salary || "");
      setStatus(duplicate ? "DRAFT" : job.status);
      
      const req = job.requirements || {};
      setDepartment(req.department || "");
      setEmploymentType(req.employmentType || "Full-Time");
      setExperience(req.experience || "");
      setSkills((req.skills || []).join(", "));
      setBenefits((req.benefits || []).join(", "));
      
      setEditingJob(duplicate ? null : job);
    } else {
      setTitle(""); setDescription(""); setLocation(""); setSalary(""); setStatus("DRAFT");
      setDepartment(""); setEmploymentType("Full-Time"); setExperience(""); setSkills(""); setBenefits("");
      setEditingJob(null);
    }
    setView(job && !duplicate ? "EDIT" : "CREATE");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = {
      title, description, location, salary, status,
      requirements: {
        department,
        employmentType,
        experience,
        skills: skills.split(",").map(s => s.trim()).filter(Boolean),
        benefits: benefits.split(",").map(s => s.trim()).filter(Boolean),
      }
    };

    try {
      if (editingJob) {
        await companyApi.updateJob(editingJob.id, data);
        toast.success("Job updated successfully");
      } else {
        await companyApi.createJob(data);
        toast.success("Job created successfully");
      }
      setView("LIST");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save job");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job? This action cannot be undone.")) return;
    try {
      await companyApi.deleteJob(id);
      toast.success("Job deleted");
      fetchJobs();
    } catch (err) {
      toast.error("Failed to delete job");
    }
  };

  if (view !== "LIST") {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setView("LIST")} className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <ArrowLeft size={18} className="text-slate-500" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {view === "CREATE" ? "Post a New Job" : "Edit Job Posting"}
            </h1>
            <p className="text-sm font-medium text-slate-500">Fill in the details to attract the best candidates.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-8 shadow-sm">
          
          <div className="space-y-4">
            <h3 className="font-bold border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2"><Briefcase size={16} className="text-indigo-500"/> Basic Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Job Title *</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. Senior Frontend Engineer" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <input type="text" value={department} onChange={e => setDepartment(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. Engineering" />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                <input type="text" value={location} onChange={e => setLocation(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. Remote, Bangalore" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Employment Type</label>
                <select value={employmentType} onChange={e => setEmploymentType(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500">
                  <option>Full-Time</option>
                  <option>Part-Time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold border-b border-slate-100 dark:border-slate-800 pb-2">Requirements</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Experience Required</label>
                <input type="text" value={experience} onChange={e => setExperience(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. 3-5 Years" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Salary Range</label>
                <input type="text" value={salary} onChange={e => setSalary(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. $100k - $120k" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Required Skills (Comma separated)</label>
              <input type="text" value={skills} onChange={e => setSkills(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500" placeholder="e.g. React, Node.js, TypeScript" />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold border-b border-slate-100 dark:border-slate-800 pb-2">Description</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Job Description *</label>
              <textarea required rows={5} value={description} onChange={e => setDescription(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 resize-none" placeholder="Describe the role, responsibilities, and impact..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Benefits (Comma separated)</label>
              <textarea rows={2} value={benefits} onChange={e => setBenefits(e.target.value)} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500 resize-none" placeholder="e.g. Remote work, Health Insurance, 401k match" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800 gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Status:</label>
              <select value={status} onChange={e => setStatus(e.target.value)} className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold outline-none focus:border-indigo-500">
                <option value="DRAFT">Draft</option>
                <option value="OPEN">Open (Published)</option>
                <option value="PAUSED">Paused</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button type="button" onClick={() => setView("LIST")} className="flex-1 sm:flex-none px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
              <button type="submit" className="flex-1 sm:flex-none px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md shadow-indigo-500/20 transition-all">Save Job</button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // LIST VIEW
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Job Postings</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage your company's open roles and hiring pipelines.</p>
        </div>
        <button 
          onClick={() => handleOpenForm()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={18} /> Post a Job
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search jobs by title..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium outline-none focus:border-indigo-500 shadow-sm"
          />
        </div>
        <select 
          value={statusFilter} 
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-4 py-3 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-bold outline-none focus:border-indigo-500 shadow-sm min-w-[150px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="DRAFT">Drafts</option>
          <option value="OPEN">Open</option>
          <option value="PAUSED">Paused</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <div className="grid gap-4">
        {loading && jobs.length === 0 ? (
          <div className="p-10 text-center text-slate-500">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="p-16 text-center bg-white dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 rounded-3xl">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400"><Briefcase size={24}/></div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No jobs found</h3>
            <p className="text-slate-500 max-w-sm mx-auto">You haven't posted any jobs matching your current filters. Post a new job to start hiring.</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job.id} className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex flex-col md:flex-row gap-5 hover:border-indigo-500/50 transition-colors group">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{job.title}</h3>
                  <span className={`px-2 py-1 rounded text-[10px] font-black tracking-wider uppercase
                    ${job.status === 'OPEN' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                    : job.status === 'DRAFT' ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    : job.status === 'PAUSED' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}
                  >
                    {job.status}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                  {job.requirements?.department && (
                    <span className="flex items-center gap-1.5"><Briefcase size={14}/> {job.requirements.department}</span>
                  )}
                  {job.location && (
                    <span className="flex items-center gap-1.5"><MapPin size={14}/> {job.location}</span>
                  )}
                  {job.requirements?.employmentType && (
                    <span className="flex items-center gap-1.5"><Clock size={14}/> {job.requirements.employmentType}</span>
                  )}
                  <span className="flex items-center gap-1.5"><Calendar size={14}/> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {(job.requirements?.skills || []).slice(0, 4).map((skill, i) => (
                    <span key={i} className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-bold">
                      {skill}
                    </span>
                  ))}
                  {(job.requirements?.skills?.length > 4) && <span className="px-2.5 py-1 text-slate-400 text-xs font-bold">+{job.requirements.skills.length - 4} more</span>}
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-5 min-w-[140px]">
                <div className="text-center md:text-right">
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{job._count?.applications || 0}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Applications</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleOpenForm(job)} className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-colors tooltip-trigger"><Edit2 size={16}/></button>
                  <button onClick={() => handleOpenForm(job, true)} className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-xl transition-colors tooltip-trigger"><Copy size={16}/></button>
                  <button onClick={() => handleDelete(job.id)} className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition-colors tooltip-trigger"><Trash2 size={16}/></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
