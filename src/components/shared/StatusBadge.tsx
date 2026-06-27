import React from "react";
import { CheckCircle, Clock, Lock, AlertTriangle, XCircle, Activity, Loader } from "lucide-react";

type StatusVariant =
  | "draft" | "active" | "completed" | "locked" | "failed"
  | "warning" | "success" | "idle" | "resting"
  | "old-bagasse-prep" | "new-bagasse-selection" | "mixing" | "heap-formation"
  | "conditioning" | "heating" | "pasteurization" | "cooling" | "finished"
  | "entered" | "weighed" | "unloading" | "departed"
  | "available" | "partially-consumed" | "fully-consumed"
  | "ready" | "occupied";

const variantConfig: Record<StatusVariant, { bg: string; text: string; border: string; icon: React.ReactNode }> = {
  draft:                { bg: "bg-slate-100",   text: "text-slate-600",   border: "border-slate-200", icon: <Clock className="h-3 w-3" /> },
  active:               { bg: "bg-blue-100",    text: "text-blue-800",    border: "border-blue-200",  icon: <Activity className="h-3 w-3" /> },
  completed:            { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle className="h-3 w-3" /> },
  locked:               { bg: "bg-slate-100",   text: "text-slate-500",   border: "border-slate-200", icon: <Lock className="h-3 w-3" /> },
  failed:               { bg: "bg-red-100",     text: "text-red-800",     border: "border-red-200",   icon: <XCircle className="h-3 w-3" /> },
  warning:              { bg: "bg-amber-100",   text: "text-amber-800",   border: "border-amber-200", icon: <AlertTriangle className="h-3 w-3" /> },
  success:              { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle className="h-3 w-3" /> },
  idle:                 { bg: "bg-slate-100",   text: "text-slate-500",   border: "border-slate-200", icon: <Clock className="h-3 w-3" /> },
  resting:              { bg: "bg-violet-100",  text: "text-violet-800",  border: "border-violet-200", icon: <Clock className="h-3 w-3" /> },
  "old-bagasse-prep":   { bg: "bg-orange-100",  text: "text-orange-800",  border: "border-orange-200", icon: <Loader className="h-3 w-3" /> },
  "new-bagasse-selection": { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-200", icon: <Activity className="h-3 w-3" /> },
  mixing:               { bg: "bg-blue-100",    text: "text-blue-800",    border: "border-blue-200",  icon: <Activity className="h-3 w-3" /> },
  "heap-formation":     { bg: "bg-purple-100",  text: "text-purple-800",  border: "border-purple-200", icon: <Activity className="h-3 w-3" /> },
  conditioning:         { bg: "bg-cyan-100",    text: "text-cyan-800",    border: "border-cyan-200",  icon: <Activity className="h-3 w-3" /> },
  heating:              { bg: "bg-orange-100",  text: "text-orange-800",  border: "border-orange-200", icon: <Activity className="h-3 w-3" /> },
  pasteurization:       { bg: "bg-red-100",     text: "text-red-800",     border: "border-red-200",   icon: <Activity className="h-3 w-3" /> },
  cooling:              { bg: "bg-sky-100",      text: "text-sky-800",     border: "border-sky-200",   icon: <Activity className="h-3 w-3" /> },
  finished:             { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle className="h-3 w-3" /> },
  entered:              { bg: "bg-blue-100",    text: "text-blue-800",    border: "border-blue-200",  icon: <Activity className="h-3 w-3" /> },
  weighed:              { bg: "bg-violet-100",  text: "text-violet-800",  border: "border-violet-200", icon: <Activity className="h-3 w-3" /> },
  unloading:            { bg: "bg-amber-100",   text: "text-amber-800",   border: "border-amber-200", icon: <Loader className="h-3 w-3" /> },
  departed:             { bg: "bg-slate-100",   text: "text-slate-600",   border: "border-slate-200", icon: <CheckCircle className="h-3 w-3" /> },
  available:            { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle className="h-3 w-3" /> },
  "partially-consumed": { bg: "bg-amber-100",   text: "text-amber-800",   border: "border-amber-200", icon: <Activity className="h-3 w-3" /> },
  "fully-consumed":     { bg: "bg-slate-100",   text: "text-slate-500",   border: "border-slate-200", icon: <XCircle className="h-3 w-3" /> },
  ready:                { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle className="h-3 w-3" /> },
  occupied:             { bg: "bg-blue-100",    text: "text-blue-800",    border: "border-blue-200",  icon: <Activity className="h-3 w-3" /> },
};

function mapStatusToVariant(status: string): StatusVariant {
  const normalized = status.toLowerCase().replace(/\s+/g, "-").replace(/&/g, "and") as StatusVariant;
  return variantConfig[normalized] ? normalized : "active";
}

interface StatusBadgeProps {
  status: string;
  variant?: StatusVariant;
  size?: "xs" | "sm" | "md";
  showIcon?: boolean;
  pulse?: boolean;
}

export default function StatusBadge({
  status,
  variant,
  size = "sm",
  showIcon = true,
  pulse = false,
}: StatusBadgeProps) {
  const resolvedVariant = variant ?? mapStatusToVariant(status);
  const cfg = variantConfig[resolvedVariant] ?? variantConfig.active;

  const sizeClass = size === "xs"
    ? "text-[9px] px-1.5 py-0.5"
    : size === "md"
    ? "text-xs px-3 py-1"
    : "text-[10px] px-2 py-0.5";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold border ${cfg.bg} ${cfg.text} ${cfg.border} ${sizeClass} ${pulse ? "animate-pulse" : ""}`}
    >
      {showIcon && cfg.icon}
      {status}
    </span>
  );
}
