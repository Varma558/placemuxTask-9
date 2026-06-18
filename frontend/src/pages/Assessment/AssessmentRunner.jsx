import { AlertTriangle, Camera, CameraOff, CheckCircle, Maximize, Send, Shield, ShieldAlert, ShieldX, Mic, MicOff, AlertCircle, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { assessmentApi } from "../../api/assessmentApi";

const OPTION_KEYS = ["A", "B", "C", "D"];
const FRAME_INTERVAL_MS = 5000; 
const WARNING_1 = 1;
const WARNING_2 = 2;
const WARNING_3 = 3;
const WARNING_4_PAUSE = 4;
const AUTO_SUBMIT_VIOLATIONS = 5;
const TIMER_DURATION = 30 * 60; 

const difficultyConfig = {
  EASY:   { label: "Easy",   cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400" },
  MEDIUM: { label: "Medium", cls: "bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400" },
  HARD:   { label: "Hard",   cls: "bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400" },
};

const eventLabels = {
  TAB_SWITCH:      { label: "Tab switch",       icon: "👁️", cls: "text-orange-600 dark:text-orange-400" },
  WINDOW_BLUR:     { label: "Window focus lost", icon: "🔲", cls: "text-yellow-600 dark:text-yellow-400" },
  FULLSCREEN_EXIT: { label: "Fullscreen exit",   icon: "⛶", cls: "text-purple-600 dark:text-purple-400" },
  NO_FACE:         { label: "No face detected",  icon: "🚫", cls: "text-red-600 dark:text-red-450" },
  MULTIPLE_FACES:  { label: "Multiple faces",    icon: "👥", cls: "text-red-600 dark:text-red-450" },
  ASSESSMENT_PAUSED: { label: "Assessment paused", icon: "⏸️", cls: "text-indigo-600 dark:text-indigo-400" },
  CAMERA_DISCONNECTED: { label: "Camera disconnected", icon: "🔌", cls: "text-red-600 dark:text-red-450" },
  MIC_DISCONNECTED: { label: "Mic disconnected", icon: "🔇", cls: "text-red-600 dark:text-red-450" },
  CAMERA_OBSTRUCTED: { label: "Camera obstructed", icon: "⬛", cls: "text-red-600 dark:text-red-450" },
  HIGH_RISK_DEVICE: { label: "Unauthorized device", icon: "📱", cls: "text-red-600 dark:text-red-450" }
};

function CircleTimer({ elapsed, total }) {
  const remaining = Math.max(0, total - elapsed);
  const pct = remaining / total;
  const r = 26, circumference = 2 * Math.PI * r;
  const stroke = circumference * (1 - pct);
  const color = pct > 0.5 ? "#10b981" : pct > 0.2 ? "#f59e0b" : "#ef4444";
  const m = String(Math.floor(remaining / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  
  return (
    <div className="flex items-center gap-3">
      <svg width="60" height="60" viewBox="0 0 64 64" className="-rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="4" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={circumference} strokeDashoffset={stroke} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s" }} />
      </svg>
      <div>
        <p className="text-2xl font-mono font-black text-slate-900 dark:text-white leading-none">{m}:{s}</p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-1">remaining</p>
      </div>
    </div>
  );
}

export default function AssessmentRunner() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  // Setup Flow & Permissions
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("requesting");
  const [micStatus, setMicStatus] = useState("requesting");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Question state
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState("");
  const [count, setCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [answering, setAnswering] = useState(false);

  // Timer
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  // Webcam & Audio refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const frameIntervalRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Proctoring / violations state refs
  const [violations, setViolations] = useState(0);
  const [violationLog, setViolationLog] = useState([]);
  const [latestViolationEvent, setLatestViolationEvent] = useState(null);
  const violationRef = useRef(0);
  const lastViolationTimeRef = useRef(0);

  // Debouncing timeout refs
  const focusLossTimeoutRef = useRef(null);
  const fullscreenTimeoutRef = useRef(null);
  
  // Sequential failure refs
  const consecutiveNoFaceRef = useRef(0);
  const consecutiveMultipleFacesRef = useRef(0);
  const consecutiveHighRiskRef = useRef(0);
  const consecutiveObstructedRef = useRef(0);
  const fullscreenExitCountRef = useRef(0);

  const logEvent = useCallback((eventType, confidenceScore = 1) => {
    assessmentApi.proctor(sessionId, { eventType, confidenceScore, metadata: { at: new Date().toISOString() } }).catch(() => {});
  }, [sessionId]);

  const doSubmit = useCallback(async (auto = false) => {
    setSubmitting(true);
    try {
      await assessmentApi.submit(sessionId);
      if (auto) {
        toast.info("Assessment submitted automatically.");
      } else {
        toast.success("Assessment submitted successfully!");
      }
      navigate(`/assessments/${sessionId}/result`);
    } catch {
      toast.error("Submission failed. Please try again.");
      setSubmitting(false);
    }
  }, [sessionId, navigate]);

  const addViolation = useCallback((type) => {
    const now = Date.now();
    // Ignore duplicates occurring within 4 seconds of each other
    if (now - lastViolationTimeRef.current < 4000) {
      console.log(`[Proctor Log] Suppressed duplicate flag: ${type} within lockout window.`);
      return;
    }
    lastViolationTimeRef.current = now;

    const newCount = violationRef.current + 1;
    violationRef.current = newCount;
    setViolations(newCount);
    setLatestViolationEvent(type);
    setViolationLog((prev) => [...prev.slice(-19), { type, time: new Date() }]);

    console.log(`[Proctor Violation] Confirmed Event: ${type}. Violations: ${newCount}`);

    if (newCount === WARNING_1) {
      toast.warning("Notice: Proctoring alert recorded. Please ensure you are visible and focused.", { autoClose: 4000 });
    } else if (newCount === WARNING_2) {
      toast.error("⚠️ Caution: Second proctoring violation recorded.", { autoClose: 5000 });
    } else if (newCount === WARNING_3) {
      toast.error("🚨 Final Warning: The next proctoring violation will pause your assessment.", { autoClose: 6000 });
    } else if (newCount === WARNING_4_PAUSE) {
      toast.error("⚠️ Assessment Paused: Multiple violations detected. Final warning before submission.", { autoClose: 6000 });
      setIsPaused(true);
      logEvent("ASSESSMENT_PAUSED");
    } else if (newCount >= AUTO_SUBMIT_VIOLATIONS) {
      toast.error("Assessment auto-submitting due to repeated proctoring violations.");
      doSubmit(true);
    }
  }, [logEvent, doSubmit]);

  const loadNext = useCallback(async () => {
    try {
      const next = await assessmentApi.next(sessionId);
      setQuestion(next);
      setSelected("");
    } catch {
      setQuestion(null);
    }
  }, [sessionId]);

  const answer = async () => {
    if (!selected || !question || answering) return;
    setAnswering(true);
    try {
      await assessmentApi.answer(sessionId, { questionId: question.id, selectedAnswer: selected });
      setCount((v) => v + 1);
      await loadNext();
    } catch {
      toast.error("Failed to save answer. Try again.");
    } finally {
      setAnswering(false);
    }
  };

  // Fullscreen change handler with 2.5s debounce
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement;
      setIsFullscreen(isCurrentlyFullscreen);
      
      if (assessmentStarted && !isPaused) {
        if (!isCurrentlyFullscreen) {
          console.log("[Proctor Log] Fullscreen exited. Initializing 2.5s validation delay.");
          if (fullscreenTimeoutRef.current) clearTimeout(fullscreenTimeoutRef.current);
          fullscreenTimeoutRef.current = setTimeout(() => {
            fullscreenExitCountRef.current += 1;
            if (fullscreenExitCountRef.current === 1) {
                toast.warning("Warning: You exited fullscreen. Further exits will result in violations.", { autoClose: 5000 });
                logEvent("FULLSCREEN_EXIT_WARNING");
            } else {
                addViolation("FULLSCREEN_EXIT");
                logEvent("FULLSCREEN_EXIT");
            }
          }, 2500);
        } else {
          // Fullscreen re-established within delay
          if (fullscreenTimeoutRef.current) {
            console.log("[Proctor Log] Fullscreen re-entered before violation confirmed. Cleared delay.");
            clearTimeout(fullscreenTimeoutRef.current);
            fullscreenTimeoutRef.current = null;
          }
        }
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [assessmentStarted, addViolation, logEvent]);

  // Tab and Window focus checks with debouncing
  useEffect(() => {
    if (!assessmentStarted || isPaused) return;

    const onVisibility = () => {
      if (document.hidden) {
        console.log("[Proctor Log] Tab visibility hidden. Initializing 2.5s validation delay.");
        if (focusLossTimeoutRef.current) clearTimeout(focusLossTimeoutRef.current);
        focusLossTimeoutRef.current = setTimeout(() => {
          addViolation("TAB_SWITCH");
          logEvent("TAB_SWITCH");
        }, 2500);
      } else {
        // Refocused within validation period
        if (focusLossTimeoutRef.current) {
          console.log("[Proctor Log] Tab visibility restored. Ignoring brief switch.");
          clearTimeout(focusLossTimeoutRef.current);
          focusLossTimeoutRef.current = null;
        }
      }
    };

    const onBlur = () => {
      console.log("[Proctor Log] Window focus lost. Initializing 10s validation delay.");
      if (focusLossTimeoutRef.current) clearTimeout(focusLossTimeoutRef.current);
      focusLossTimeoutRef.current = setTimeout(() => {
        addViolation("WINDOW_BLUR");
        logEvent("WINDOW_BLUR");
      }, 10000); // 10 seconds to account for permission popups and file dialogs
    };

    const onFocus = () => {
      if (focusLossTimeoutRef.current) {
        console.log("[Proctor Log] Focus restored before violation confirmed. Cleared delay.");
        clearTimeout(focusLossTimeoutRef.current);
        focusLossTimeoutRef.current = null;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      if (focusLossTimeoutRef.current) clearTimeout(focusLossTimeoutRef.current);
    };
  }, [assessmentStarted, addViolation, logEvent]);

  // Audio stream evaluation
  useEffect(() => {
    let mounted = true;
    navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: true })
      .then((stream) => {
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setCameraStatus("granted");
        setMicStatus("granted");

        // Listen for track end (e.g. user revokes permission or unplugs camera)
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          videoTrack.onended = () => {
            console.log("[Proctor Log] Camera stream ended unexpectedly.");
            setCameraStatus("denied");
            addViolation("CAMERA_DISCONNECTED");
            logEvent("CAMERA_DISCONNECTED");
          };
        }
        
        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack) {
          audioTrack.onended = () => {
            console.log("[Proctor Log] Mic stream ended unexpectedly.");
            setMicStatus("denied");
            addViolation("MIC_DISCONNECTED");
            logEvent("MIC_DISCONNECTED");
          };
        }

        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          const audioContext = new AudioContext();
          const source = audioContext.createMediaStreamSource(stream);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);

          audioContextRef.current = audioContext;
          analyserRef.current = analyser;

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const updateVolume = () => {
            if (!analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            setAudioLevel(Math.min(Math.round(average * 2.5), 100)); 
            animationFrameRef.current = requestAnimationFrame(updateVolume);
          };
          updateVolume();
        } catch (e) {
          console.warn("Unable to start audio monitor", e);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setCameraStatus("denied");
        setMicStatus("denied");
        logEvent("CAMERA_DENIED", 1);
      });

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
    };
  }, [logEvent]);

  // Hook camera preview
  useEffect(() => {
    if (cameraStatus === "granted" && assessmentStarted && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraStatus, assessmentStarted]);

  // evaluative capture loop
  useEffect(() => {
    if (cameraStatus !== "granted" || !assessmentStarted || isPaused) return;
    frameIntervalRef.current = setInterval(() => {
      if (!videoRef.current || !canvasRef.current) return;
      const ctx = canvasRef.current.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, 320, 240);
      const imageBase64 = canvasRef.current.toDataURL("image/jpeg", 0.5);
      assessmentApi.sendFrame(sessionId, { imageBase64 })
        .then((result) => {
          if (result?.eventType) {
            // Check for high-risk objects
            const objects = result.objects || [];
            const highRiskItems = ["cell phone", "laptop", "tv"];
            const detectedHighRisk = objects.some(obj => highRiskItems.includes(obj.toLowerCase()));
            
            if (detectedHighRisk) {
              consecutiveHighRiskRef.current += 1;
              if (consecutiveHighRiskRef.current >= 2) {
                addViolation("HIGH_RISK_DEVICE");
                consecutiveHighRiskRef.current = 0;
              } else {
                console.log("[Proctor Log] High-risk device detected. Warning deferred for persistence check.");
              }
            } else {
              consecutiveHighRiskRef.current = 0;
            }

            if (result.eventType === "FACE_PRESENT") {
              consecutiveNoFaceRef.current = 0;
              consecutiveMultipleFacesRef.current = 0;
              consecutiveObstructedRef.current = 0;
            } else if (result.confidenceScore >= 0.70) { // Require high confidence
              if (result.eventType === "NO_FACE") {
                consecutiveNoFaceRef.current += 1;
                consecutiveObstructedRef.current = 0;
                if (consecutiveNoFaceRef.current >= 3) {
                  addViolation(result.eventType);
                  consecutiveNoFaceRef.current = 0;
                }
              } else if (result.eventType === "CAMERA_OBSTRUCTED") {
                consecutiveObstructedRef.current += 1;
                if (consecutiveObstructedRef.current >= 2) {
                  addViolation("CAMERA_OBSTRUCTED");
                  consecutiveObstructedRef.current = 0;
                }
              } else if (result.eventType === "MULTIPLE_FACES") {
                consecutiveMultipleFacesRef.current += 1;
                consecutiveObstructedRef.current = 0;
                if (consecutiveMultipleFacesRef.current >= 3) {
                  addViolation(result.eventType);
                  consecutiveMultipleFacesRef.current = 0;
                }
              } else {
                addViolation(result.eventType);
              }
            }
          }
        })
        .catch(() => {}); 
    }, FRAME_INTERVAL_MS);
    return () => clearInterval(frameIntervalRef.current);
  }, [cameraStatus, assessmentStarted, sessionId, addViolation]);

  // Timer loop
  useEffect(() => {
    if (!assessmentStarted || isPaused) return;
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [assessmentStarted, isPaused]);

  const beginAssessment = () => {
    if (cameraStatus !== "granted" || micStatus !== "granted") {
      toast.warning("Hardware permission diagnostics must pass before starting.");
      return;
    }
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => {
          setAssessmentStarted(true);
          loadNext();
        })
        .catch(() => {
          toast.error("Fullscreen lock is required to start assessment.");
        });
    } else {
      setAssessmentStarted(true);
      loadNext();
    }
  };

  const resumeAssessment = () => {
    document.documentElement.requestFullscreen()
      .then(() => {
        setIsPaused(false);
        toast.success("Assessment resumed.");
      })
      .catch(() => {
        toast.error("Please enter fullscreen mode to resume.");
      });
  };

  const integrityScore = Math.max(100 - violations * 20, 0);
  const diff = difficultyConfig[question?.difficulty] || {};
  const integrityColor = violations === 0 ? "text-emerald-500" : violations < WARNING_4_PAUSE ? "text-amber-500" : "text-red-500";
  const IntegrityIcon = violations === 0 ? Shield : violations < AUTO_SUBMIT_VIOLATIONS ? ShieldAlert : ShieldX;

  // Diagnostic setup view
  if (!assessmentStarted) {
    const hasAccess = cameraStatus === "granted" && micStatus === "granted";
    return (
      <div className="max-w-xl mx-auto py-10 px-4">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Proctoring Diagnostics</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Complete verification to unlock adaptive testing runner.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950/30 flex flex-col justify-between aspect-video p-4 relative">
              <div className="flex items-center justify-between z-10">
                <span className="text-[10px] uppercase font-bold text-slate-455 dark:text-slate-500">Camera Check</span>
                {cameraStatus === "granted" ? (
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Granted</span>
                ) : (
                  <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">Pending</span>
                )}
              </div>
              <div className="flex-1 flex items-center justify-center my-2">
                {cameraStatus === "granted" ? (
                  <Camera size={26} className="text-emerald-500 animate-pulse" />
                ) : (
                  <CameraOff size={26} className="text-slate-400 dark:text-slate-600" />
                )}
              </div>
              <p className="text-[11px] text-slate-400 text-center leading-tight">Live webcam is evaluated dynamically.</p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950/30 flex flex-col justify-between aspect-video p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-slate-455 dark:text-slate-500">Mic Check</span>
                {micStatus === "granted" ? (
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Active</span>
                ) : (
                  <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded-full">Pending</span>
                )}
              </div>
              <div className="flex-1 flex flex-col items-center justify-center gap-2">
                <Mic size={24} className={micStatus === "granted" ? "text-emerald-500" : "text-slate-400 dark:text-slate-600"} />
                {micStatus === "granted" && (
                  <div className="w-24 bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-75" style={{ width: `${audioLevel}%` }}></div>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-400 text-center leading-tight">Speak to evaluate audio levels.</p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/20 rounded-2xl p-4.5 border border-slate-100 dark:border-slate-850 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-550 dark:text-slate-450">Diagnostics Guidelines</h3>
            <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-2 list-disc list-inside">
              <li>Webcam & audio permissions must remain open.</li>
              <li>Sustained focus loss (blur/tab switches &gt; 2.5s) records violations.</li>
              <li>Exiting fullscreen triggers warning countdowns.</li>
              <li>Progressive penalties include warning alerts, pauses, and auto-submits.</li>
            </ul>
          </div>

          {hasAccess ? (
            <button
              onClick={beginAssessment}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl text-sm transition-all shadow-md active:scale-[0.98]"
            >
              Begin Assessment
            </button>
          ) : (
            <div className="bg-red-550/5 border border-red-500/25 rounded-2xl p-4 flex gap-3 text-red-655 dark:text-red-400">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">Access Blocked</p>
                <p className="mt-1">Webcam permission has been denied. Click the security padlock/camera icon in your address bar, select "Always Allow", and reload this screen.</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // Active Runner layout
  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} width={320} height={240} className="hidden" />

      {/* Visibility warning banner */}
      <AnimatePresence>
        {(!isFullscreen || violations >= WARNING_1) && !isPaused && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-red-500 text-white text-xs font-bold py-2.5 px-4 rounded-2xl flex items-center justify-between shadow"
          >
            <span className="flex items-center gap-2">
              <AlertTriangle size={15} className="animate-pulse" />
              {!isFullscreen 
                ? "Warning: Fullscreen deactivated. Restore fullscreen to avoid proctoring flags."
                : `Proctoring alert: ${violations} flags recorded. Limit before submit: ${AUTO_SUBMIT_VIOLATIONS - violations}.`}
            </span>
            {!isFullscreen && (
              <button 
                onClick={() => document.documentElement.requestFullscreen().catch(() => {})}
                className="bg-white/20 hover:bg-white/30 text-white px-2.5 py-1 rounded-md text-[10px] uppercase font-bold"
              >
                Restore Fullscreen
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {/* Paused state overlay */}
        <AnimatePresence>
          {isPaused && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/95 z-50 rounded-3xl flex flex-col items-center justify-center p-6 text-center space-y-6 backdrop-blur-md"
            >
              <div className="w-16 h-16 bg-indigo-950/60 rounded-full flex items-center justify-center border border-indigo-500/20 text-indigo-400">
                <AlertTriangle size={30} className="animate-pulse" />
              </div>
              <div className="space-y-2 max-w-md">
                <h2 className="text-2xl font-black text-white">Assessment Paused</h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Your assessment has been locked because the proctoring monitor detected 4 security violations. You have one final chance before automatic submission.
                </p>
              </div>
              <button
                onClick={resumeAssessment}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold px-6 py-3 rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/20"
              >
                <Play size={15} /> Resume Assessment
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Runner Split columns */}
        <div className="grid gap-5 lg:grid-cols-[1fr_300px] items-start">
          
          {/* Main question cards */}
          <section className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden min-h-[500px] flex flex-col relative">
            {question ? (
              <div className="flex-1 flex flex-col">
                
                {/* Sticky Progress Header */}
                <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-wider">Question {count + 1}</span>
                    <span className="text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-550 dark:text-slate-400 uppercase">{question.skillTag}</span>
                    {question.difficulty && (
                      <span className={`text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full ${diff.cls}`}>{diff.label}</span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-400">Total: {count} answered</span>
                </div>

                <div className="p-6 sm:p-10 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-snug mb-10 tracking-tight">{question.questionText}</h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {OPTION_KEYS.map((key) => {
                        const isSelected = selected === key;
                        return (
                          <label
                            key={key}
                            className={`flex flex-col cursor-pointer justify-between min-h-[100px] rounded-2xl border-2 p-5 transition-all select-none hover:shadow-lg ${
                              isSelected 
                                ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/30 ring-4 ring-emerald-500/20 shadow-emerald-500/10" 
                                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-emerald-300 dark:hover:border-slate-700"
                            }`}
                          >
                            <input type="radio" name="answer" value={key} checked={isSelected} onChange={() => setSelected(key)} className="sr-only" />
                            <div className="flex items-center justify-between mb-4">
                              <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${isSelected ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"}`}>Option {key}</span>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? "border-emerald-500 bg-emerald-500" : "border-slate-300 dark:border-slate-700"}`}>
                                {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                              </div>
                            </div>
                            <span className={`text-sm font-bold ${isSelected ? "text-emerald-950 dark:text-emerald-100" : "text-slate-700 dark:text-slate-300"}`}>{question[`option${key}`]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-805">
                  <button
                    className="ml-auto flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold px-8 py-3.5 rounded-2xl text-sm transition-all shadow-md active:scale-95"
                    onClick={answer}
                    disabled={!selected || answering}
                  >
                    {answering ? (
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : <CheckCircle size={18} />}
                    {answering ? "Recording answer…" : "Save & Continue"}
                  </button>
                </div>
              </div>
            </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center space-y-3">
                <CheckCircle size={44} className="text-emerald-500 animate-bounce" />
                <p className="text-xl font-bold text-slate-900 dark:text-white">All questions evaluated!</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">Please click Submit below to compute results.</p>
              </div>
            )}
          </section>

          {/* Sticky sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-4">
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-4.5 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">Assessment Clock</p>
              <CircleTimer elapsed={elapsed} total={TIMER_DURATION} />
            </div>

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              <div className="flex items-center justify-between px-4.5 py-3 border-b border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  <Camera size={13} className="text-emerald-500" />
                  <span>Webcam Evaluator</span>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live
                </span>
              </div>
              <div className="relative bg-slate-950 aspect-video flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <div className="p-3 border-t border-slate-100 dark:border-slate-850 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-900/20">
                <Mic size={14} className="text-emerald-500 shrink-0" />
                <div className="flex-1 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-75" style={{ width: `${audioLevel}%` }}></div>
                </div>
                <span className="text-[9px] font-bold uppercase text-slate-400 dark:text-slate-500 shrink-0">Mic input</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-4.5 shadow-sm space-y-4">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                  <span>Integrity Score</span>
                  <span className={integrityColor}>{integrityScore}%</span>
                </div>
                <div className="w-full bg-slate-150 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-550 ${
                      integrityScore >= 80 ? "bg-emerald-500" : integrityScore >= 50 ? "bg-amber-500" : "bg-red-500"
                    }`} 
                    style={{ width: `${integrityScore}%` }}
                  ></div>
                </div>
              </div>

              <div className={`rounded-2xl border p-4 transition-all ${violations === 0 ? "bg-emerald-50/30 border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/25" : violations < WARNING_4_PAUSE ? "bg-amber-50/30 border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/25" : "bg-red-50/30 border-red-100 dark:bg-red-950/10 dark:border-red-900/25"}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <IntegrityIcon size={16} className={integrityColor} />
                    <span className={`text-xs font-black uppercase tracking-wide ${integrityColor}`}>
                      {violations === 0 ? "All Systems Clear" : "Proctoring Alert"}
                    </span>
                  </div>
                  <span className={`text-xs font-black ${integrityColor}`}>{violations} / {AUTO_SUBMIT_VIOLATIONS} Flags</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="flex flex-col gap-1 p-2 bg-white/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                    <span className="text-[9px] uppercase font-bold text-slate-400">Camera</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Active
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 p-2 bg-white/50 dark:bg-slate-900/40 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                    <span className="text-[9px] uppercase font-bold text-slate-400">Fullscreen</span>
                    <span className={`text-xs font-bold flex items-center gap-1 ${isFullscreen ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${isFullscreen ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}></div> {isFullscreen ? "Active" : "Exited"}
                    </span>
                  </div>
                </div>

                {violationLog.length > 0 ? (
                  <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                    {[...violationLog].reverse().slice(0, 4).map((v, i) => {
                      const cfg = eventLabels[v.type] || { label: v.type, icon: "⚠️", cls: "text-slate-600" };
                      return (
                        <div key={i} className={`text-[10px] font-semibold flex items-center gap-1.5 ${cfg.cls}`}>
                          <span>{cfg.icon}</span>
                          <span className="truncate flex-1">{cfg.label}</span>
                          <span className="text-slate-400 dark:text-slate-555 shrink-0 font-bold">{v.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 leading-tight">All systems clear. No violations recorded.</p>
                )}
              </div>
            </div>

            <button
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 px-4 rounded-2xl text-sm transition-all shadow-md"
              onClick={() => doSubmit(false)}
              disabled={submitting}
            >
              {submitting ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : <Send size={15} />}
              {submitting ? "Submitting exam…" : "Submit Assessment"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
