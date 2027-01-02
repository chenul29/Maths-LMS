import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-24 w-full rounded-xl border border-input bg-[#0a1326] px-4 py-3 text-base text-foreground shadow-xs transition-all duration-200 placeholder:text-slate-500 focus-visible:border-sky-400/70 focus-visible:bg-[#0c1830] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/20 disabled:cursor-not-allowed disabled:opacity-55",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
