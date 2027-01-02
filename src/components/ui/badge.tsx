import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "orange" | "red" | "sky" | "gold" | "neutral" | "success";
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  orange: "bg-amber-400/12 text-amber-300 border-amber-400/30",
  gold: "bg-amber-400/15 text-amber-200 border-amber-300/35",
  sky: "bg-sky-400/12 text-sky-300 border-sky-400/30",
  red: "bg-rose-500/12 text-rose-300 border-rose-400/30",
  neutral: "bg-slate-400/10 text-slate-300 border-slate-400/25",
  success: "bg-emerald-400/12 text-emerald-300 border-emerald-400/30",
};

export function Badge({ className, tone = "sky", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-xs",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
