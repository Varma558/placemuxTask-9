import { ArrowLeft, MailCheck, RefreshCcw, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { authApi } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "./AuthShell";

const OTP_EXPIRY_SECONDS = 5 * 60; // 5 minutes

function fmt(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(OTP_EXPIRY_SECONDS);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(60); // 60s resend lockout
  const [success, setSuccess] = useState(false);
  
  const timerRef = useRef(null);
  const resendTimerRef = useRef(null);

  // OTP Expiry Countdown
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(timerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Resend Lockout Countdown
  useEffect(() => {
    resendTimerRef.current = setInterval(() => {
      setResendSecondsLeft((s) => {
        if (s <= 1) { clearInterval(resendTimerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(resendTimerRef.current);
  }, []);

  const resetTimer = () => {
    clearInterval(timerRef.current);
    setSecondsLeft(OTP_EXPIRY_SECONDS);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) { clearInterval(timerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  const triggerResendLockout = () => {
    clearInterval(resendTimerRef.current);
    setResendSecondsLeft(60);
    resendTimerRef.current = setInterval(() => {
      setResendSecondsLeft((s) => {
        if (s <= 1) { clearInterval(resendTimerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.warning("Please enter the complete 6-digit verification code");
      return;
    }
    setLoading(true);
    try {
      const verifiedUser = await verifyOtp({ email, otp });
      setSuccess(true);
      toast.success("Email verified successfully! Redirecting...");
      setTimeout(() => {
        if (verifiedUser.role === "ADMIN") navigate("/admin/dashboard");
        else if (verifiedUser.role === "COLLEGE_ADMIN") navigate("/college/dashboard");
        else if (["COMPANY_ADMIN", "RECRUITER"].includes(verifiedUser.role)) navigate("/company/dashboard");
        else navigate("/dashboard");
      }, 1800);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    if (!email) {
      toast.warning("Please enter your email address first");
      return;
    }
    setResending(true);
    try {
      await authApi.resendOtp({ email });
      toast.success("A new verification code has been sent to your inbox.");
      setOtp("");
      resetTimer();
      triggerResendLockout();
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to resend OTP at this time.");
    } finally {
      setResending(false);
    }
  };

  const expired = secondsLeft === 0;
  const progress = (secondsLeft / OTP_EXPIRY_SECONDS) * 100;

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit code we sent to your inbox to activate your account."
    >
      {success ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="text-center py-8"
        >
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-200 dark:border-emerald-800">
            <MailCheck size={30} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Account Verified!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">Hang tight, redirecting to dashboard...</p>
        </motion.div>
      ) : (
        <form className="space-y-5" onSubmit={submit}>
          {/* Email field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Email address</label>
            <input
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* OTP input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">Verification code</label>
            <input
              className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-2xl font-mono font-bold tracking-[0.4em] text-slate-900 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="——————"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </div>

          {/* Timer */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className={`font-semibold ${expired ? "text-red-500" : "text-slate-500 dark:text-slate-400"}`}>
                {expired ? "Code expired" : `Expires in ${fmt(secondsLeft)}`}
              </span>
              <span className="text-slate-400 dark:text-slate-500">{otp.length}/6 digits</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${expired ? "bg-red-400" : secondsLeft < 60 ? "bg-amber-400" : "bg-emerald-500"}`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Submit */}
          <button
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-emerald-500/10"
            type="submit"
            disabled={loading || expired}
          >
            {loading ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : <ShieldCheck size={16} />}
            {loading ? "Verifying code…" : "Verify email"}
          </button>

          {/* Resend */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-800/80 disabled:opacity-60 disabled:cursor-not-allowed text-slate-700 dark:text-slate-300 font-bold py-2.5 px-4 rounded-xl text-sm transition-all"
            onClick={resendCode}
            disabled={resending || loading || resendSecondsLeft > 0}
          >
            <RefreshCcw size={14} className={resending ? "animate-spin" : ""} />
            {resending
              ? "Requesting new code…"
              : resendSecondsLeft > 0
              ? `Resend available in ${resendSecondsLeft}s`
              : "Resend verification code"}
          </button>

          <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 pt-1">
            <Link className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-white font-medium transition-colors" to="/register">
              <ArrowLeft size={14} /> Back to register
            </Link>
            <Link className="font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300" to="/login">
              Already verified?
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
