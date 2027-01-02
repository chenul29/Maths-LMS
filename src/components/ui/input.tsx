import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border border-input bg-[#0a1326] px-4 text-base text-foreground shadow-xs transition-all duration-200 placeholder:text-slate-500 focus-visible:border-sky-400/70 focus-visible:bg-[#0c1830] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/20 disabled:cursor-not-allowed disabled:opacity-55",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";
