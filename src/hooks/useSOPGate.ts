import { useMemo } from "react";
import { SOPGate } from "../types/index";

interface SOPGateOptions {
  condition: boolean;       // true = gate is OPEN (can proceed), false = gate is LOCKED
  reason: string;           // Message shown when locked
  unlocksAt?: string;       // ISO timestamp for timer-based gates
  requiresApproval?: boolean;
}

/**
 * useSOPGate — Enforces SOP process gates.
 * Returns isLocked=true when the condition is NOT met.
 * Usage: const gate = useSOPGate({ condition: temp >= 73, reason: "Temperature must be ≥ 73°C" })
 */
export function useSOPGate(options: SOPGateOptions): SOPGate {
  return useMemo<SOPGate>(() => ({
    isLocked: !options.condition,
    reason: options.reason,
    unlocksAt: options.unlocksAt,
    requiresApproval: options.requiresApproval ?? false,
  }), [options.condition, options.reason, options.unlocksAt, options.requiresApproval]);
}

/**
 * useMultiGate — Checks multiple SOP gate conditions.
 * All conditions must pass for the gate to be open.
 */
export function useMultiGate(gates: SOPGateOptions[]): {
  isLocked: boolean;
  failedGates: SOPGate[];
  allGates: SOPGate[];
} {
  return useMemo(() => {
    const allGates: SOPGate[] = gates.map(g => ({
      isLocked: !g.condition,
      reason: g.reason,
      unlocksAt: g.unlocksAt,
      requiresApproval: g.requiresApproval ?? false,
    }));

    const failedGates = allGates.filter(g => g.isLocked);

    return {
      isLocked: failedGates.length > 0,
      failedGates,
      allGates,
    };
  }, [gates]);
}
