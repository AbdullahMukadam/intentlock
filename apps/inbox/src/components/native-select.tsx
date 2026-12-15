import { cn } from "@intentlock/ui/lib/utils";
import { ChevronDown } from "lucide-react";

export function NativeSelect({
  className,
  icon: Icon,
  bare = false,
  ...props
}: React.ComponentProps<"select"> & {
  icon?: React.ComponentType<{ className?: string }>;
  bare?: boolean;
}) {
  return (
    <span className={cn("relative inline-flex", className)}>
      {Icon && (
        <Icon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-foreground/80"
        />
      )}
      <select
        className={cn(
          "w-full cursor-pointer appearance-none font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          bare
            ? "h-7 rounded-md bg-transparent pr-6 pl-1.5 text-[13px] hover:bg-muted"
            : "h-9 rounded-lg border border-input bg-card pr-8 pl-3 text-[13px] shadow-xs hover:bg-muted/40 focus-visible:border-ring",
          Icon && !bare && "pl-9",
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
          bare ? "right-1 size-3.5" : "right-2.5 size-4",
        )}
      />
    </span>
  );
}
