import { Eye, EyeOff, KeyRound, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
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

function Countdown({ seconds, onExpired }) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (remaining <= 0) { onExpired?.(); return; }
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onExpired]);

  const m = String(Math.floor(remaining / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  return (
    <span className={`font-mono text-xs font-bold ${remaining < 60 ? "text-red-500" : "text-slate-500 dark:text-slate-400"}`}>
      {m}:{s}
    </span>
  );
}

export default function ResetPassword() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const email = state?.email || "";
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [expired, setExpired] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    if (!email) navigate("/forgot-password");
  }, [email, navigate]);

  const passwordVal = watch("password", "");
  const pwdStrength = checkPasswordStrength(passwordVal);

  const resend = async () => {
    setResending(true);
    try {
      await authApi.forgotPassword({ email });
      toast.success("New verification code sent!");
      setExpired(false);
      setTimerKey((k) => k + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend.");
    } finally {
      setResending(false);
    }
  };

  const submit = async (data) => {
    if (pwdStrength.score < 2) {
      toast.warning("Please choose a stronger password.");
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ email, otp: data.otp, password: data.password });
      toast.success("Password reset successfully! Please sign in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle={`Enter the 6-digit code sent to ${email}`}>
      <form className="space-y-5" onSubmit={handleSubmit(submit)}>
        
        {/* OTP */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">Reset code</label>
            <div className="flex items-center gap-2">
              {!expired ? (
                <Countdown key={timerKey} seconds={300} onExpired={() => setExpired(true)} />
              ) : (
                <span className="text-xs text-red-500 font-bold">Expired</span>
              )}
            </div>
          </div>
          <input
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-mono tracking-widest"
            type="text"
            maxLength={6}
            placeholder="123456"
            {...register("otp", { required: "OTP is required", pattern: { value: /^\d{6}$/, message: "Must be a 6-digit code" } })}
          />
          {errors.otp && <p className="mt-1 text-xs text-red-500">{errors.otp.message}</p>}
          <button
            type="button"
            onClick={resend}
            disabled={resending}
            className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-bold disabled:opacity-60 transition-colors"
          >
            <RefreshCw size={12} className={resending ? "animate-spin" : ""} />
            {resending ? "Resending…" : "Resend code"}
          </button>
        </div>

        {/* New Password */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">New password</label>
          <div className="relative">
            <input
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type={showPass ? "text" : "password"}
              placeholder="Min. 8 characters"
              {...register("password", { required: "Password is required", minLength: { value: 8, message: "Minimum 8 characters" } })}
            />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onClick={() => setShowPass((p) => !p)}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}

          {/* Password strength visualizer */}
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

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Confirm password</label>
          <div className="relative">
            <input
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type={showConfirm ? "text" : "password"}
              placeholder="Repeat password"
              {...register("confirm", { required: "Please confirm password", validate: (v) => v === watch("password") || "Passwords do not match" })}
            />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" onClick={() => setShowConfirm((p) => !p)}>
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirm && <p className="mt-1 text-xs text-red-500">{errors.confirm.message}</p>}
        </div>

        <button
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-emerald-500/10"
          type="submit"
          disabled={loading || expired}
        >
          {loading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : <KeyRound size={16} />}
          {loading ? "Resetting password…" : "Reset password"}
        </button>
      </form>
    </AuthShell>
  );
}
