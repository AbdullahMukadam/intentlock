import { TodayMetric } from "./enums/today-metric.enum";
import type { Overview } from "./schemas";

export const HOURS_PER_DAY = 24;
const HOUR_MS = 60 * 60 * 1000;

type Counts = { allow: number; block: number; hold: number };

export function startOfDay(at: number) {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function startOfPreviousDay(at: number) {
  const d = new Date(startOfDay(at));
  d.setDate(d.getDate() - 1);
  return d.getTime();
}

export function metricValue(c: Counts, metric: TodayMetric) {
  return metric === TodayMetric.ALL ? c.allow + c.block + c.hold : c[metric];
}

export function hourlyCumulative(o: Overview, dayStart: number, metric: TodayMetric) {
  const hours = Array.from({ length: HOURS_PER_DAY }, () => 0);
  for (const s of o.series) {
    const i = Math.floor((new Date(s.bucket).getTime() - dayStart) / HOUR_MS);
    hours[Math.min(HOURS_PER_DAY - 1, Math.max(0, i))] += metricValue(s, metric);
  }
  let sum = 0;
  return hours.map((h) => (sum += h));
}

export function hourOfDay(at: number, dayStart: number) {
  return Math.min(HOURS_PER_DAY - 1, Math.max(0, Math.floor((at - dayStart) / HOUR_MS)));
}
