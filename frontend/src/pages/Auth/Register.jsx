import { Eye, EyeOff, UserPlus, Building, GraduationCap, Building2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authApi } from "../../api/authApi";
import AuthShell from "./AuthShell";

function checkPasswordStrength(password) {
  if (!password) return { score: 0, label: "Empty", color: "bg-slate-200" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const map = {
    0: { score: 0, label: "Very Weak", color: "bg-red-500", text: "text-red-500" },
    1: { score: 1, label: "Weak", color: "bg-red-400", text: "text-red-400" },
    2: { score: 2, label: "Fair", color: "bg-amber-400", text: "text-amber-500" },
    3: { score: 3, label: "Good", color: "bg-blue-500", text: "text-blue-500" },
    4: { score: 4, label: "Strong", color: "bg-emerald-500", text: "text-emerald-500" },
  };
  return map[score];
}

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("STUDENT"); // STUDENT | COMPANY | COLLEGE
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const passwordVal = watch("password", "");
  const pwdStrength = checkPasswordStrength(passwordVal);

  const submitStudent = async (payload) => {
    if (pwdStrength.score < 2) {
      toast.warning("Please choose a stronger password.");
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.register(payload);
      toast.success("Account created successfully! OTP sent to email.");
      navigate("/verify-otp", { state: { email: data.email } });
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to register");
    } finally {
      setLoading(false);
    }
  };

  const submitOrganization = async (payload) => {
    setLoading(true);
    try {
      await authApi.requestAccess(activeTab, payload);
      setRequestSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to submit request");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (payload) => {
    if (activeTab === "STUDENT") {
      submitStudent(payload);
    } else {
      submitOrganization(payload);
    }
  };

  if (requestSubmitted) {
    return (
      <AuthShell title="Request Submitted" subtitle="Your organization application is under review.">
        <div className="flex flex-col items-center justify-center py-6 space-y-4 text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Awaiting Admin Review</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Thank you for your interest in PlaceMux! Your request to join as a {activeTab === "COMPANY" ? "Company" : "College"} Representative has been securely logged.
          </p>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 w-full mt-4">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Approval typically takes 24–48 hours.</p>
            <p className="text-xs text-slate-400 mt-2">You will receive an email with your credentials once approved.</p>
          </div>
          <Link to="/" className="mt-6 text-sm font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300">
            Return to Home
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" subtitle="Join PlaceMux and start your verified skill journey.">
      
      {/* Registration Type Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("STUDENT")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === "STUDENT" ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <UserPlus size={14} /> Student
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("COMPANY")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === "COMPANY" ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <Building2 size={14} /> Company
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("COLLEGE")}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === "COLLEGE" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          }`}
        >
          <GraduationCap size={14} /> College
        </button>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        {activeTab === "STUDENT" && (
          <>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Full name</label>
              <input
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder="Jane Doe"
                {...register("name", { required: "Name is required", minLength: { value: 2, message: "Name must be at least 2 characters" } })}
              />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Email address</label>
              <input
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                type="email"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <input
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 8, message: "Must be at least 8 characters" }
                  })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  onClick={() => setShowPass((p) => !p)}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}

              {passwordVal && (
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Password strength:</span>
                    <span className={`font-bold ${pwdStrength.text}`}>{pwdStrength.label}</span>
                  </div>
                  <div className="flex gap-1 h-1.5 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`flex-1 transition-colors duration-300 ${
                          step <= pwdStrength.score ? pwdStrength.color : "bg-transparent"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {(activeTab === "COMPANY" || activeTab === "COLLEGE") && (
          <>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                {activeTab === "COMPANY" ? "Company Name" : "Institution Name"}
              </label>
              <input
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                placeholder={activeTab === "COMPANY" ? "Acme Corp" : "State University"}
                {...register("organizationName", { required: "Organization name is required" })}
              />
              {errors.organizationName && <p className="mt-1 text-xs text-red-500">{errors.organizationName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Representative Name</label>
                <input
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="John Smith"
                  {...register("representativeName", { required: "Representative name is required" })}
                />
                {errors.representativeName && <p className="mt-1 text-xs text-red-500">{errors.representativeName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Official Email</label>
                <input
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  type="email"
                  placeholder="john@company.com"
                  {...register("email", { required: "Email is required" })}
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Phone (Optional)</label>
                <input
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="+1 (555) 000-0000"
                  {...register("phone")}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Website (Optional)</label>
                <input
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder="https://..."
                  {...register("website")}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Brief Description (Optional)</label>
              <textarea
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none"
                rows="2"
                placeholder={`Tell us about your ${activeTab === "COMPANY" ? "company" : "college"}...`}
                {...register("description")}
              />
            </div>
          </>
        )}

        <button
          className={`w-full flex items-center justify-center gap-2 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md ${
            activeTab === "STUDENT"
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10"
              : activeTab === "COMPANY"
              ? "bg-blue-600 hover:bg-blue-700 shadow-blue-500/10"
              : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/10"
          } active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed`}
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : activeTab === "STUDENT" ? <UserPlus size={16} /> : <Building size={16} />}
          {loading ? "Processing…" : activeTab === "STUDENT" ? "Create Student Account" : "Submit Access Request"}
        </button>

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link className="font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
