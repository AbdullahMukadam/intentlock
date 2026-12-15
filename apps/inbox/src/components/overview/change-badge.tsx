import { cn } from "@intentlock/ui/lib/utils";

import { changeLabel } from "@/lib/change-label";

export function ChangeBadge({
  current,
  previous,
  upIsBad = false,
}: {
  current: number;
  previous: number | undefined;
  upIsBad?: boolean;
}) {
  const change = changeLabel(current, previous);
  if (!change) return null;
  const good = upIsBad ? change.sign < 0 : change.sign > 0;
  const bad = upIsBad ? change.sign > 0 : change.sign < 0;
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-md px-1.5 text-xs font-medium tabular-nums",
        good && "bg-success/10 text-success",
        bad && "bg-destructive/10 text-destructive",
        !good && !bad && "bg-muted text-muted-foreground",
      )}
    >
      {change.text}
    </span>
  );
}
