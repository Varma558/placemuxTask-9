import { useEffect, useState } from "react";
import { Save, Settings2, Activity, Shield, Cpu } from "lucide-react";
import { toast } from "react-toastify";
import { adminApi } from "../../../api/adminApi";

export default function SystemSettings() {
  const [settings, setSettings] = useState({
    MAINTENANCE_MODE: false,
    ALLOW_REGISTRATION: true,
    MAX_OTP_ATTEMPTS: 3,
    AI_DIFFICULTY_ENABLED: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getSettings()
      .then((res) => {
        setSettings(prev => ({ ...prev, ...res }));
      })
      .catch((err) => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateSettings(settings);
      toast.success("System configurations updated successfully.");
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center p-10 text-slate-500">Loading configurations...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Settings2 className="text-indigo-500" /> Platform Configuration
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Manage global system settings and feature flags.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all"
        >
          <Save size={16} /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="space-y-6">
        
        {/* General Settings */}
        <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Activity size={16} className="text-emerald-500" /> General Operations
            </h2>
          </div>
          <div className="p-6 space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Maintenance Mode</p>
                <p className="text-xs text-slate-500 mt-1">Disables all non-admin access and shows a maintenance screen.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.MAINTENANCE_MODE}
                  onChange={(e) => handleChange("MAINTENANCE_MODE", e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/60">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Allow Registrations</p>
                <p className="text-xs text-slate-500 mt-1">Permit new users to create accounts on the platform.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.ALLOW_REGISTRATION}
                  onChange={(e) => handleChange("ALLOW_REGISTRATION", e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-600"></div>
              </label>
            </div>

          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Shield size={16} className="text-rose-500" /> Security & Auth
            </h2>
          </div>
          <div className="p-6">
            <div className="max-w-xs">
              <label className="block text-sm font-bold text-slate-900 dark:text-white mb-2">Max OTP Attempts</label>
              <input 
                type="number" 
                value={settings.MAX_OTP_ATTEMPTS}
                onChange={(e) => handleChange("MAX_OTP_ATTEMPTS", Number(e.target.value))}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-indigo-500"
              />
              <p className="text-xs text-slate-500 mt-2">Maximum incorrect OTP attempts before lockout.</p>
            </div>
          </div>
        </div>

        {/* AI Settings */}
        <div className="bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Cpu size={16} className="text-amber-500" /> AI Features
            </h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Adaptive AI Difficulty</p>
                <p className="text-xs text-slate-500 mt-1">Dynamically adjust assessment difficulty based on performance.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings.AI_DIFFICULTY_ENABLED}
                  onChange={(e) => handleChange("AI_DIFFICULTY_ENABLED", e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-amber-500"></div>
              </label>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
