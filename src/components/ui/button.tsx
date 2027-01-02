import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 active:scale-[0.97] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#2563eb] to-[#3b82f6] text-white shadow-md shadow-blue-950/60 hover:from-[#1d4ed8] hover:to-[#2563eb] hover:shadow-lg hover:shadow-blue-500/25",
        accent:
          "bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] text-[#071124] font-bold shadow-md shadow-amber-950/50 hover:from-[#fbbf24] hover:to-[#fcd34d] hover:shadow-lg hover:shadow-amber-400/25",
        outline:
          "border border-sky-400/25 bg-white/[0.04] text-slate-100 backdrop-blur-xs hover:border-sky-400/55 hover:bg-sky-400/10 hover:text-white",
        secondary:
          "border border-white/[0.08] bg-[#152544] text-slate-100 hover:bg-[#1c3259] hover:border-sky-400/30",
        ghost: "text-slate-200 hover:bg-white/[0.07] hover:text-white",
        destructive:
          "bg-rose-600/90 text-white shadow-sm hover:bg-rose-500 hover:shadow-md hover:shadow-rose-500/25",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        default: "h-11 px-5",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonStyles> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonStyles({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
