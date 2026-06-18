import { ShieldCheck } from "lucide-react";

export default function ProctoringStatus() {
  return (
    <div className="rounded-md border border-amber/30 bg-amber-50 p-3 text-sm text-stone-700">
      <div className="flex items-center gap-2 font-semibold text-ink"><ShieldCheck size={17} /> Proctoring active</div>
      <p className="mt-1">Tab switch, focus loss, fullscreen exit, and AI face checks can affect score verification.</p>
    </div>
  );
}
