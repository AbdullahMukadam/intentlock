"use client";

import { Button } from "@intentlock/ui/components/button";
import { cn } from "@intentlock/ui/lib/utils";
import { RotateCw } from "lucide-react";

export function RefreshButton({ onClick, spinning }: { onClick: () => void; spinning: boolean }) {
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label="Refresh"
      className="text-muted-foreground hover:text-foreground"
      onClick={onClick}
    >
      <RotateCw className={cn("size-3.5", spinning && "animate-spin")} />
    </Button>
  );
}
