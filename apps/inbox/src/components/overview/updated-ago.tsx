"use client";

import { useEffect, useState } from "react";

import { formatRelative } from "@/lib/format";

const TICK_MS = 10_000;

export function UpdatedAgo({ at }: { at: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  if (!at) return null;
  return (
    <p className="text-xs text-muted-foreground tabular-nums">
      Updated {formatRelative(new Date(at).toISOString(), Math.max(now, at))}
    </p>
  );
}
