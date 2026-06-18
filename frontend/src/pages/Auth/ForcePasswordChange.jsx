import { Lock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "./AuthShell";

export default function ForcePasswordChange() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { fetchUser } = useAuth();

  const newPassword = watch("newPassword");

  const submit = async (data) => {
    setLoading(true);
    try {
      await api.post("/auth/force-change-password", {
        newPassword: data.newPassword,
      });
      toast.success("Password updated successfully!");
      
      const updatedUser = await fetchUser();
      
      if (updatedUser.role === "ADMIN") navigate("/admin/dashboard");
      else if (updatedUser.role === "COLLEGE_ADMIN") navigate("/college/dashboard");
      else if (["COMPANY_ADMIN", "RECRUITER"].includes(updatedUser.role)) navigate("/company/dashboard");
      else navigate("/dashboard");

    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell 
      title="Update Password" 
      subtitle="For security reasons, you must change your temporary password before accessing the platform."
    >
      <form className="space-y-5" onSubmit={handleSubmit(submit)}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
            New Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-slate-400" />
            </div>
            <input
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type="password"
              placeholder="Enter new password"
              {...register("newPassword", { 
                required: "Password is required",
                minLength: { value: 8, message: "Must be at least 8 characters" }
              })}
            />
          </div>
          {errors.newPassword && <p className="mt-1 text-xs text-red-500">{errors.newPassword.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-slate-400" />
            </div>
            <input
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              type="password"
              placeholder="Confirm new password"
              {...register("confirmPassword", { 
                required: "Please confirm your password",
                validate: value => value === newPassword || "Passwords do not match"
              })}
            />
          </div>
          {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword.message}</p>}
        </div>

        <button
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 mt-6"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Update Password & Continue"
          )}
        </button>
      </form>
    </AuthShell>
  );
}
