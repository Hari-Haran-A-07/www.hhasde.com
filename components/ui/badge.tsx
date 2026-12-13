import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm font-mono text-[11px] tracking-[0.08em] transition-colors duration-150",
  {
    variants: {
      variant: {
        default:
          "border border-border bg-background px-2.5 py-0.5 text-ns-muted hover:border-foreground/30 hover:text-foreground",
        solid:
          "border border-foreground bg-foreground px-2.5 py-0.5 text-background",
        accent:
          "border border-ns-accent/35 bg-ns-accent/10 px-2.5 py-0.5 text-ns-accent",
        muted:
          "border border-border bg-card px-2.5 py-0.5 text-ns-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
