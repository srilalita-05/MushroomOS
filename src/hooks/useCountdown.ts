import { useState, useEffect, useCallback, useRef } from "react";

export interface CountdownState {
  totalSeconds: number;
  remainingSeconds: number;
  isExpired: boolean;
  isWarning: boolean; // < 15 minutes remaining
  isCritical: boolean; // < 5 minutes remaining
  formatted: string; // "HH:MM:SS"
  formattedLong: string; // "X hrs Y mins"
  percentElapsed: number; // 0–100
}

/**
 * useCountdown — SOP-enforced countdown timer.
 * Based on a backend ISO timestamp (targetTime), NOT a UI-only counter.
 * Resistant to page refreshes because it reads from a fixed target time.
 */
export function useCountdown(targetTime: string | undefined | null): CountdownState {
  const getState = useCallback((): CountdownState => {
    if (!targetTime) {
      return {
        totalSeconds: 0,
        remainingSeconds: 0,
        isExpired: true,
        isWarning: false,
        isCritical: false,
        formatted: "00:00:00",
        formattedLong: "Ready",
        percentElapsed: 100,
      };
    }

    const target = new Date(targetTime).getTime();
    const now = Date.now();
    const remainingMs = target - now;
    const remainingSec = Math.max(0, Math.floor(remainingMs / 1000));

    // Compute total seconds from creation to target
    // We approximate by saving the initial remaining at first render
    const hours = Math.floor(remainingSec / 3600);
    const minutes = Math.floor((remainingSec % 3600) / 60);
    const seconds = remainingSec % 60;

    const formatted = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    let formattedLong = "";
    if (remainingSec === 0) {
      formattedLong = "Ready ✓";
    } else if (hours > 0) {
      formattedLong = `${hours}h ${minutes}m remaining`;
    } else if (minutes > 0) {
      formattedLong = `${minutes}m ${seconds}s remaining`;
    } else {
      formattedLong = `${seconds}s remaining`;
    }

    const isExpired = remainingSec === 0;
    const isWarning = remainingSec > 0 && remainingSec <= 15 * 60; // < 15 min
    const isCritical = remainingSec > 0 && remainingSec <= 5 * 60; // < 5 min

    return {
      totalSeconds: 0, // filled below
      remainingSeconds: remainingSec,
      isExpired,
      isWarning,
      isCritical,
      formatted,
      formattedLong,
      percentElapsed: isExpired ? 100 : 0, // filled below
    };
  }, [targetTime]);

  const [state, setState] = useState<CountdownState>(getState);
  const totalRef = useRef<number>(0);

  useEffect(() => {
    if (!targetTime) return;
    // Compute total duration on mount
    const target = new Date(targetTime).getTime();
    // We don't know start time, so use 1s tick to approximate total
    const initial = getState();
    totalRef.current = initial.remainingSeconds;
    setState(prev => ({
      ...prev,
      totalSeconds: totalRef.current,
    }));
  }, [targetTime]);

  useEffect(() => {
    if (!targetTime) return;

    const interval = setInterval(() => {
      const newState = getState();
      const pct = totalRef.current > 0
        ? Math.min(100, Math.round(((totalRef.current - newState.remainingSeconds) / totalRef.current) * 100))
        : 100;

      setState({
        ...newState,
        totalSeconds: totalRef.current,
        percentElapsed: pct,
      });

      if (newState.isExpired) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetTime, getState]);

  return state;
}

/**
 * useElapsedHours — Compute hours elapsed since a given start ISO timestamp.
 * Used for bunker conditioning time checks.
 */
export function useElapsedHours(startTime: string | undefined | null): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startTime) {
      setElapsed(0);
      return;
    }

    const compute = () => {
      const start = new Date(startTime).getTime();
      const now = Date.now();
      setElapsed((now - start) / (1000 * 3600));
    };

    compute();
    const interval = setInterval(compute, 60000); // update every minute
    return () => clearInterval(interval);
  }, [startTime]);

  return elapsed;
}
