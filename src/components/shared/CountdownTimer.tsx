import React from "react";
import { Clock, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { useCountdown } from "../../hooks/useCountdown";

interface CountdownTimerProps {
  /** ISO timestamp — when the countdown expires */
  targetTime: string | null | undefined;
  /** Label shown above the timer */
  label?: string;
  /** Show compact single-line version */
  compact?: boolean;
  /** Called when timer expires */
  onExpire?: () => void;
  /** Show a circular progress ring */
  showRing?: boolean;
  /** Total duration in hours (for ring calculation) */
  totalHours?: number;
}

export default function CountdownTimer({
  targetTime,
  label,
  compact = false,
  onExpire,
  showRing = false,
  totalHours,
}: CountdownTimerProps) {
  const { formatted, formattedLong, isExpired, isWarning, isCritical, remainingSeconds } =
    useCountdown(targetTime);

  // Notify parent on expiry
  React.useEffect(() => {
    if (isExpired && onExpire) onExpire();
  }, [isExpired, onExpire]);

  // Color scheme based on state
  const colorScheme = isExpired
    ? { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-800", badge: "bg-emerald-600", ring: "#16a34a" }
    : isCritical
    ? { bg: "bg-red-50", border: "border-red-300", text: "text-red-800", badge: "bg-red-600", ring: "#dc2626" }
    : isWarning
    ? { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", badge: "bg-amber-500", ring: "#f59e0b" }
    : { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800", badge: "bg-blue-600", ring: "#2563eb" };

  const Icon = isExpired ? CheckCircle : isCritical ? XCircle : isWarning ? AlertTriangle : Clock;

  // Ring progress calculation
  const ringPercent = React.useMemo(() => {
    if (!totalHours || isExpired) return 100;
    const totalSec = totalHours * 3600;
    const elapsed = totalSec - remainingSeconds;
    return Math.min(100, Math.max(0, (elapsed / totalSec) * 100));
  }, [totalHours, remainingSeconds, isExpired]);

  const RING_R = 28;
  const RING_CIRC = 2 * Math.PI * RING_R;
  const ringDash = ((ringPercent / 100) * RING_CIRC).toFixed(1);

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${colorScheme.bg} ${colorScheme.border} ${colorScheme.text}`}
      >
        <Icon className="h-3.5 w-3.5" />
        {isExpired ? "Unlocked ✓" : formatted}
      </span>
    );
  }

  return (
    <div className={`p-4 rounded-xl border ${colorScheme.bg} ${colorScheme.border}`}>
      {label && (
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">{label}</div>
      )}

      <div className="flex items-center gap-4">
        {showRing && (
          <div className="relative shrink-0">
            <svg width="72" height="72" className="-rotate-90">
              <circle cx="36" cy="36" r={RING_R} fill="none" stroke="#e2e8f0" strokeWidth="6" />
              <circle
                cx="36"
                cy="36"
                r={RING_R}
                fill="none"
                stroke={colorScheme.ring}
                strokeWidth="6"
                strokeDasharray={`${ringDash} ${RING_CIRC}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 1s linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Icon className={`h-5 w-5 ${colorScheme.text}`} />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          {!showRing && (
            <Icon className={`h-4 w-4 mb-1 ${colorScheme.text}`} />
          )}
          <div className={`font-mono text-2xl font-black tracking-widest ${colorScheme.text}`}>
            {isExpired ? "00:00:00" : formatted}
          </div>
          <div className={`text-xs font-semibold mt-0.5 ${colorScheme.text}`}>
            {formattedLong}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      {!showRing && (
        <div className="mt-3 h-1.5 bg-white/60 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${ringPercent}%`, backgroundColor: colorScheme.ring }}
          />
        </div>
      )}
    </div>
  );
}
