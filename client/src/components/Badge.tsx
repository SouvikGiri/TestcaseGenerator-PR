import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "secondary" | "outline" | "functional" | "edge" | "regression" | "success" | "warning" | "error";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80": variant === "default",
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80": variant === "secondary",
          "text-foreground": variant === "outline",
          
          // Custom Variants for Test Categories
          "border-transparent bg-[hsl(var(--tag-functional-bg))] text-[hsl(var(--tag-functional))]": variant === "functional",
          "border-transparent bg-[hsl(var(--tag-edge-bg))] text-[hsl(var(--tag-edge))]": variant === "edge",
          "border-transparent bg-[hsl(var(--tag-regression-bg))] text-[hsl(var(--tag-regression))]": variant === "regression",
          
          // Status variants
          "border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400": variant === "success",
          "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400": variant === "warning",
          "border-transparent bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400": variant === "error",
        },
        className
      )}
      {...props}
    />
  );
}
