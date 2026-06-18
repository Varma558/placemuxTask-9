import { GraduationCap } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <main className="min-h-screen bg-slate-900 dark:bg-slate-950 flex flex-col lg:flex-row transition-colors duration-300">
      
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 border-r border-slate-800/40">
        
        {/* Animated backdrop circles */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.15, 0.25, 0.15]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-20 w-80 h-80 bg-emerald-500 rounded-full blur-[100px]"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute bottom-20 right-20 w-[400px] h-[400px] bg-teal-500 rounded-full blur-[120px]"
          />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <GraduationCap size={22} className="text-white" />
          </div>
          <span className="text-2xl font-extrabold text-white tracking-tight">PlaceMux</span>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-black text-white leading-tight tracking-tight">
              Verify your skills,<br />
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">accelerate your career.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-400 max-w-md leading-relaxed">
              Adaptive skill assessments, real-time proctoring verified passports, and direct recruitment pathways — all inside a single, verified environment.
            </p>
          </motion.div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2.5">
            {["Adaptive Testing", "AI Proctoring", "Skill Passport", "Job Matchmaker"].map((feat, i) => (
              <motion.span 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                key={feat} 
                className="px-3.5 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-sm text-slate-300 font-semibold shadow-inner"
              >
                {feat}
              </motion.span>
            ))}
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-8 pt-4 border-t border-slate-800/60 max-w-lg">
            <div>
              <div className="text-3xl font-extrabold text-white">50K+</div>
              <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Students</div>
            </div>
            <div className="w-px h-10 bg-slate-800"></div>
            <div>
              <div className="text-3xl font-extrabold text-white">200+</div>
              <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Partners</div>
            </div>
            <div className="w-px h-10 bg-slate-800"></div>
            <div>
              <div className="text-3xl font-extrabold text-white">95%</div>
              <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Placement</div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-slate-500 font-medium">
          © {new Date().getFullYear()} PlaceMux Inc. Secure Assessment Environment.
        </div>
      </div>

      {/* Right Panel - Form container */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white dark:bg-slate-950 transition-colors duration-300">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* Mobile Header branding */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">PlaceMux</span>
          </div>

          {/* Titles */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>

          {/* Form wrapper */}
          <div className="bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-900 rounded-2xl p-6 sm:p-8 shadow-sm dark:shadow-none backdrop-blur-sm">
            {children}
          </div>
        </motion.div>
      </div>

    </main>
  );
}
