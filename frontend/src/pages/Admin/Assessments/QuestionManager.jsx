import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";
import { motion, AnimatePresence } from "framer-motion";

export default function QuestionManager() {
  const { assessmentId } = useParams();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  // Form State
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("A");
  const [skillTag, setSkillTag] = useState("");
  const [difficulty, setDifficulty] = useState("MEDIUM");

  const fetchQuestions = () => {
    setLoading(true);
    adminApi.getQuestions(assessmentId)
      .then(setQuestions)
      .catch(() => toast.error("Failed to load questions"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuestions();
  }, [assessmentId]);

  const handleOpenModal = (q = null) => {
    if (q) {
      setEditingQuestion(q);
      setQuestionText(q.questionText);
      setOptionA(q.optionA);
      setOptionB(q.optionB);
      setOptionC(q.optionC);
      setOptionD(q.optionD);
      setCorrectAnswer(q.correctAnswer);
      setSkillTag(q.skillTag);
      setDifficulty(q.difficulty);
    } else {
      setEditingQuestion(null);
      setQuestionText("");
      setOptionA("");
      setOptionB("");
      setOptionC("");
      setOptionD("");
      setCorrectAnswer("A");
      setSkillTag("");
      setDifficulty("MEDIUM");
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { questionText, optionA, optionB, optionC, optionD, correctAnswer, skillTag, difficulty };
    try {
      if (editingQuestion) {
        await adminApi.updateQuestion(editingQuestion.id, data);
        toast.success("Question updated");
      } else {
        await adminApi.createQuestion(assessmentId, data);
        toast.success("Question created");
      }
      setModalOpen(false);
      fetchQuestions();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save question");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;
    try {
      await adminApi.deleteQuestion(id);
      toast.success("Question deleted");
      fetchQuestions();
    } catch (err) {
      toast.error("Failed to delete question");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <Link to="/admin/assessments" className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
          <ArrowLeft size={18} className="text-slate-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Question Bank</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage questions for assessment #{assessmentId}</p>
        </div>
      </div>

      <div className="flex justify-between items-center bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
        <div className="text-sm font-bold text-indigo-700 dark:text-indigo-400">
          Total Questions: {questions.length}
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm transition-colors text-sm"
        >
          <Plus size={16} /> Add Question
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="p-10 text-center bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500">
            No questions in this assessment. Click "Add Question" to begin.
          </div>
        ) : (
          questions.map((q, idx) => (
            <div key={q.id} className="bg-white dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative group">
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(q)} className="p-1.5 text-slate-400 hover:text-indigo-500 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-900/30 rounded-lg"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(q.id)} className="p-1.5 text-slate-400 hover:text-red-500 bg-slate-50 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-900/30 rounded-lg"><Trash2 size={14} /></button>
              </div>
              
              <div className="flex items-center gap-3 mb-3">
                <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">Q{idx + 1}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${q.difficulty === 'EASY' ? 'bg-emerald-100 text-emerald-700' : q.difficulty === 'MEDIUM' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{q.difficulty}</span>
                <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-wider">{q.skillTag}</span>
              </div>
              
              <h4 className="font-bold text-slate-900 dark:text-white mb-4 pr-16">{q.questionText}</h4>
              
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                {['A', 'B', 'C', 'D'].map(opt => (
                  <div key={opt} className={`p-2.5 rounded-xl border flex items-start gap-3 ${q.correctAnswer === opt ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50'}`}>
                    <span className={`font-bold ${q.correctAnswer === opt ? 'text-emerald-600' : 'text-slate-400'}`}>{opt}</span>
                    <span className="text-slate-700 dark:text-slate-300">{q[`option${opt}`]}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur z-10">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingQuestion ? "Edit Question" : "Add Question"}
                </h3>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Question Text</label>
                  <textarea required rows={3} value={questionText} onChange={e => setQuestionText(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500 resize-none" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <div key={opt}>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Option {opt}</label>
                      <input required type="text" value={eval(`option${opt}`)} onChange={e => eval(`setOption${opt}`)(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500" />
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Correct Answer</label>
                    <select value={correctAnswer} onChange={e => setCorrectAnswer(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500">
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Skill Tag</label>
                    <input required type="text" placeholder="e.g. React" value={skillTag} onChange={e => setSkillTag(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Difficulty</label>
                    <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm outline-none focus:border-indigo-500">
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="pt-6 flex gap-3 sticky bottom-0 bg-white/90 dark:bg-slate-900/90 py-4">
                  <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold">Save Question</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
