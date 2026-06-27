import React from "react";
import { Lock, Clock, ShieldAlert, CheckCircle } from "lucide-react";
import { SOPGate } from "../../types/index";
import CountdownTimer from "./CountdownTimer";

interface SOPGateBannerProps {
  /** Array of failed gates to display */
  gates: SOPGate[];
  /** Section label */
  section?: string;
  /** If true, shows only the first failed gate */
  showFirst?: boolean;
}

/**
 * SOPGateBanner — Displayed when SOP process gate(s) are locked.
 * Clearly communicates what requirement must be met before proceeding.
 */
export default function SOPGateBanner({ gates, section, showFirst = false }: SOPGateBannerProps) {
  const lockedGates = gates.filter(g => g.isLocked);
  if (lockedGates.length === 0) return null;

  const displayGates = showFirst ? lockedGates.slice(0, 1) : lockedGates;
  const hasTimer = lockedGates.some(g => g.unlocksAt);
  const requiresApproval = lockedGates.some(g => g.requiresApproval);

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-red-600 text-white">
        <Lock className="h-5 w-5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-black tracking-tight">
            {requiresApproval ? "Supervisor Approval Required" : "SOP Gate — Cannot Proceed"}
          </div>
          {section && (
            <div className="text-[10px] text-red-200 font-mono uppercase tracking-widest mt-0.5">
              {section}
            </div>
          )}
        </div>
        <ShieldAlert className="h-5 w-5 shrink-0 text-red-200" />
      </div>

      {/* Gate list */}
      <div className="divide-y divide-red-100">
        {displayGates.map((gate, i) => (
          <div key={i} className="px-4 py-3 space-y-2">
            <div className="flex items-start gap-2">
              <div className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-red-200 flex items-center justify-center">
                <div className="h-1.5 w-1.5 rounded-full bg-red-600" />
              </div>
              <p className="text-sm font-semibold text-red-800">{gate.reason}</p>
            </div>
            {gate.unlocksAt && (
              <div className="pl-6">
                <CountdownTimer
                  targetTime={gate.unlocksAt}
                  compact
                  label="Unlocks in"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Timer banner if applicable */}
      {hasTimer && (
        <div className="px-4 pb-3">
          <div className="flex items-center gap-1.5 text-[11px] text-red-600 font-semibold">
            <Clock className="h-3.5 w-3.5" />
            This section will unlock automatically when the timer expires.
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * SOPGateSuccess — Shown when all gates are passed.
 */
export function SOPGateSuccess({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl">
      <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
      <span className="text-sm font-semibold text-emerald-800">{message}</span>
    </div>
  );
}
