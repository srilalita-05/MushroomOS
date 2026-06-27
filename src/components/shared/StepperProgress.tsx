import React from "react";
import { Check, Lock, Circle } from "lucide-react";

export interface StepItem {
  id: string | number;
  label: string;
  sublabel?: string;
  status: "completed" | "active" | "locked" | "failed";
}

interface StepperProgressProps {
  steps: StepItem[];
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
}

const statusConfig = {
  completed: {
    icon: <Check className="h-3.5 w-3.5" />,
    circleCls: "bg-emerald-600 border-emerald-600 text-white",
    labelCls: "text-emerald-700 font-bold",
    lineCls: "bg-emerald-500",
  },
  active: {
    icon: <Circle className="h-3 w-3 fill-current" />,
    circleCls: "bg-brand-600 border-brand-600 text-white animate-pulse",
    labelCls: "text-slate-900 font-black",
    lineCls: "bg-slate-200",
  },
  locked: {
    icon: <Lock className="h-3 w-3" />,
    circleCls: "bg-slate-100 border-slate-300 text-slate-400",
    labelCls: "text-slate-400 font-medium",
    lineCls: "bg-slate-200",
  },
  failed: {
    icon: <span className="text-xs font-black">!</span>,
    circleCls: "bg-red-600 border-red-600 text-white",
    labelCls: "text-red-700 font-bold",
    lineCls: "bg-red-300",
  },
};

export default function StepperProgress({
  steps,
  orientation = "horizontal",
  size = "md",
}: StepperProgressProps) {
  const circleSize = size === "sm" ? "h-6 w-6" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize = size === "sm" ? "text-[10px]" : size === "lg" ? "text-sm" : "text-xs";

  if (orientation === "vertical") {
    return (
      <div className="flex flex-col">
        {steps.map((step, idx) => {
          const cfg = statusConfig[step.status];
          const isLast = idx === steps.length - 1;
          return (
            <div key={step.id} className="flex gap-3">
              {/* Circle + Line */}
              <div className="flex flex-col items-center">
                <div
                  className={`${circleSize} rounded-full border-2 flex items-center justify-center shrink-0 ${cfg.circleCls}`}
                >
                  {cfg.icon}
                </div>
                {!isLast && (
                  <div className={`w-0.5 flex-1 my-1 min-h-[24px] ${cfg.lineCls}`} />
                )}
              </div>

              {/* Label */}
              <div className={`pb-4 ${isLast ? "" : ""}`}>
                <div className={`${textSize} ${cfg.labelCls}`}>{step.label}</div>
                {step.sublabel && (
                  <div className="text-[10px] text-slate-400 mt-0.5">{step.sublabel}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal
  return (
    <div className="flex items-start w-full overflow-x-auto">
      {steps.map((step, idx) => {
        const cfg = statusConfig[step.status];
        const isLast = idx === steps.length - 1;
        return (
          <div key={step.id} className="flex items-start flex-1 min-w-[80px]">
            <div className="flex flex-col items-center flex-1">
              <div className="flex items-center w-full">
                <div
                  className={`${circleSize} rounded-full border-2 flex items-center justify-center shrink-0 ${cfg.circleCls}`}
                >
                  {cfg.icon}
                </div>
                {!isLast && (
                  <div className={`h-0.5 flex-1 ${cfg.lineCls}`} />
                )}
              </div>
              <div className="mt-2 text-center px-1">
                <div className={`${textSize} ${cfg.labelCls} leading-tight`}>{step.label}</div>
                {step.sublabel && (
                  <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">{step.sublabel}</div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
