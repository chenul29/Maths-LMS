import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "orange" | "red" | "neutral" | "success";
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  orange: "bg-secondary text-[#9a3412] border-[#fdba74]/60",
  red: "bg-primary/10 text-primary border-primary/20",
  neutral: "bg-muted text-muted-foreground border-border",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export function Badge({ className, tone = "orange", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
