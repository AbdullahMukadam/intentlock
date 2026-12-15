export function changeLabel(current: number, previous: number | undefined) {
  if (previous === undefined) return null;
  if (previous === 0) return current === 0 ? { text: "0%", sign: 0 } : { text: "new", sign: 1 };
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.abs(pct) < 10 ? pct.toFixed(1) : Math.round(pct).toString();
  return { text: `${pct > 0 ? "+" : ""}${rounded}%`, sign: Math.sign(pct) };
}
