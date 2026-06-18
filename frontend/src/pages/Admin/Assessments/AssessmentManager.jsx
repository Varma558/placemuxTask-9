import { useEffect, useState } from "react";
import { Search, Plus, BookOpen, Trash2, Edit2, ListChecks, CheckCircle, Clock } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function AssessmentManager() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(30);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [status, setStatus] = useState("DRAFT");

  const fetchAssessments = () => {
    setLoading(true);
    adminApi.getAssessments({ page, limit: 10, search })
      .then(res => {
        setAssessments(res.assessments);
        setTotalPages(res.totalPages);
      })
      .catch(() => toast.error("Failed to load assessments"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchAssessments, 300);
    return () => clearTimeout(timer);
  }, [page, search]);

  const handleOpenModal = (assessment = null) => {
    if (assessment) {
      setEditingAssessment(assessment);
      setTitle(assessment.title);
      setDescription(assessment.description || "");
      setDuration(assessment.durationMinutes);
      setTotalQuestions(assessment.totalQuestions);
      setStatus(assessment.status);
    } else {
      setEditingAssessment(null);
      setTitle("");
      setDescription("");
      setDuration(30);
      setTotalQuestions(10);
      setStatus("DRAFT");
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { title, description, durationMinutes: Number(duration), totalQuestions: Number(totalQuestions), status };
    try {
      if (editingAssessment) {
        await adminApi.updateAssessment(editingAssessment.id, data);
        toast.success("Assessment updated");
      } else {
        await adminApi.createAssessment(data);
        toast.success("Assessment created");
      }
      setModalOpen(false);
      fetchAssessments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save assessment");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this assessment? This will delete all questions and history associated with it.")) return;
    try {
      await adminApi.deleteAssessment(id);
      toast.success("Assessment deleted");
      fetchAssessments();
    } catch (err) {
      toast.error("Failed to delete assessment");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Assessment Manager</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage tests, publish content, and view completion stats.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={18} /> New Assessment
        </button>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search assessments by title..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:border-indigo-500 shadow-sm"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading && assessments.length === 0 ? (
          <div className="col-span-full p-10 text-center text-slate-500">Loading assessments...</div>
        ) : assessments.length === 0 ? (
          <div className="col-span-full p-10 text-center text-slate-500">No assessments found. Create one!</div>
        ) : (
          assessments.map(a => (
            <div key={a.id} className="bg-white dark:bg-slate-900/50 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col hover:border-indigo-500/50 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className={`px-2.5 py-1 text-xs font-bold rounded-lg ${a.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"}`}>
                  {a.status}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleOpenModal(a)} className="p-1.5 text-slate-400 hover:text-indigo-500 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(a.id)} className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-900/30 rounded-lg transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1">{a.title}</h3>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2 min-h-[40px]">{a.description}</p>
              
              <div className="grid grid-cols-2 gap-2 mt-5 text-sm">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                  <Clock size={14} /> {a.durationMinutes} mins
                </div>
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                  <ListChecks size={14} /> {a._count?.questions || 0}/{a.totalQuestions} Qs
                </div>
              </div>

              <div className="mt-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 flex justify-between text-center divide-x divide-slate-200 dark:divide-slate-800">
                <div className="flex-1 px-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Attempts</p>
                  <p className="font-black text-slate-900 dark:text-white">{a.insights?.attempts || 0}</p>
                </div>
                <div className="flex-1 px-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Avg Score</p>
                  <p className="font-black text-slate-900 dark:text-white">{a.insights?.averageScore || 0}%</p>
                </div>
                <div className="flex-1 px-1">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Pass Rate</p>
                  <p className="font-black text-slate-900 dark:text-white">{a.insights?.passRate || 0}%</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link to={`/admin/assessments/${a.id}/questions`} className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors">
                  <BookOpen size={16} /> Manage Questions
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingAssessment ? "Edit Assessment" : "Create Assessment"}
                </h3>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Title</label>
                  <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Duration (mins)</label>
                    <input required type="number" min={5} value={duration} onChange={e => setDuration(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Total Questions needed</label>
                    <input required type="number" min={1} value={totalQuestions} onChange={e => setTotalQuestions(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500">
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">Save</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
