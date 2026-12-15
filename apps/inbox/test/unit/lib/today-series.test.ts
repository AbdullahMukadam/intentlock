import { describe, expect, test } from "vitest";

import { StatsBucket } from "../../../src/lib/enums/stats-bucket.enum";
import { TodayMetric } from "../../../src/lib/enums/today-metric.enum";
import type { Overview } from "../../../src/lib/schemas";
import {
  hourlyCumulative,
  hourOfDay,
  HOURS_PER_DAY,
  metricValue,
  startOfDay,
  startOfPreviousDay,
} from "../../../src/lib/today-series";

const HOUR_MS = 60 * 60 * 1000;
const dayStart = startOfDay(new Date(2026, 11, 15, 14, 20).getTime());
const at = (hours: number) => new Date(dayStart + hours * HOUR_MS).toISOString();

const overview = (series: Overview["series"]): Overview => ({
  from: at(0),
  to: at(14),
  bucket: StatsBucket.HOUR,
  series,
  totals: { allow: 0, block: 0, hold: 0 },
  pendingHolds: 0,
  holdOutcomes: { approved: 0, rejected: 0, expired: 0 },
  medianApprovalSeconds: null,
  topBlockedTools: [],
  topBlockedRules: [],
  flagged: 0,
  auditLag: null,
});

describe("today series", () => {
  test("day bounds are local midnights", () => {
    expect(new Date(dayStart).getHours()).toBe(0);
    expect(new Date(dayStart).getDate()).toBe(15);
    expect(new Date(startOfPreviousDay(dayStart + 5 * HOUR_MS)).getDate()).toBe(14);
  });

  test("metricValue sums every verdict for ALL and picks one otherwise", () => {
    const c = { allow: 3, block: 2, hold: 1 };
    expect(metricValue(c, TodayMetric.ALL)).toBe(6);
    expect(metricValue(c, TodayMetric.BLOCK)).toBe(2);
  });

  test("hourlyCumulative returns a running total for all 24 hours", () => {
    const series = hourlyCumulative(
      overview([
        { bucket: at(1), allow: 2, block: 0, hold: 0 },
        { bucket: at(3), allow: 1, block: 4, hold: 1 },
      ]),
      dayStart,
      TodayMetric.ALL,
    );
    expect(series).toHaveLength(HOURS_PER_DAY);
    expect(series.slice(0, 5)).toEqual([0, 2, 2, 8, 8]);
    expect(series[HOURS_PER_DAY - 1]).toBe(8);
  });

  test("buckets that start before midnight count in the first hour", () => {
    const series = hourlyCumulative(
      overview([{ bucket: at(-0.5), allow: 0, block: 5, hold: 0 }]),
      dayStart,
      TodayMetric.BLOCK,
    );
    expect(series[0]).toBe(5);
  });

  test("hourOfDay is clamped to the day", () => {
    expect(hourOfDay(dayStart + 14.3 * HOUR_MS, dayStart)).toBe(14);
    expect(hourOfDay(dayStart - HOUR_MS, dayStart)).toBe(0);
    expect(hourOfDay(dayStart + 30 * HOUR_MS, dayStart)).toBe(HOURS_PER_DAY - 1);
  });
});
