"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@intentlock/ui/components/chart";
import { Panel, PanelActions, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import { Skeleton } from "@intentlock/ui/components/skeleton";
import { useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { NativeSelect } from "@/components/native-select";
import { TodayMetric } from "@/lib/enums/today-metric.enum";
import type { Overview } from "@/lib/schemas";
import { HOURS_PER_DAY, hourlyCumulative, hourOfDay } from "@/lib/today-series";

import { CardTitle } from "./card-title";
import { EdgeTick } from "./edge-tick";
import { ChangeBadge } from "./change-badge";
import { RefreshButton } from "./refresh-button";
import { UpdatedAgo } from "./updated-ago";

const METRICS: Record<TodayMetric, { label: string; color: string; upIsBad: boolean }> = {
  [TodayMetric.ALL]: { label: "All decisions", color: "var(--lime)", upIsBad: false },
  [TodayMetric.ALLOW]: { label: "Allowed", color: "var(--success)", upIsBad: false },
  [TodayMetric.BLOCK]: { label: "Blocked", color: "var(--destructive)", upIsBad: true },
  [TodayMetric.HOLD]: { label: "Held", color: "var(--warning)", upIsBad: true },
};

const LAST_HOUR = HOURS_PER_DAY - 1;

type Point = { hour: number; today?: number; rest?: number; yesterday: number };

function hourLabel(hour: number) {
  return `${hour}:00`;
}

export function TodayPanel({
  today,
  yesterday,
  dayStart,
  yesterdayStart,
  now,
  updatedAt,
  fetching,
  onRefresh,
}: {
  today: Overview | undefined;
  yesterday: Overview | undefined;
  dayStart: number;
  yesterdayStart: number;
  now: number;
  updatedAt: number;
  fetching: boolean;
  onRefresh: () => void;
}) {
  const [metric, setMetric] = useState(TodayMetric.ALL);
  const m = METRICS[metric];
  const config = {
    today: { label: "Today", color: m.color },
    yesterday: { label: "Yesterday", color: "var(--muted-foreground)" },
  } satisfies ChartConfig;

  const current = hourOfDay(now, dayStart);
  const todaySeries = today ? hourlyCumulative(today, dayStart, metric) : [];
  const yesterdaySeries = yesterday ? hourlyCumulative(yesterday, yesterdayStart, metric) : [];
  const value = todaySeries[current] ?? 0;
  const sameTimeYesterday = yesterday ? (yesterdaySeries[current] ?? 0) : undefined;
  const data: Point[] = Array.from({ length: HOURS_PER_DAY }, (_, hour) => ({
    hour,
    today: hour <= current ? (todaySeries[hour] ?? 0) : undefined,
    rest: hour >= current ? value : undefined,
    yesterday: yesterdaySeries[hour] ?? 0,
  }));

  return (
    <Panel className="h-full">
      <PanelHeader>
        <CardTitle
          title="Decisions today"
          info="Running total of checked tool calls since midnight, compared with the same hour yesterday."
        />
        <PanelActions className="gap-1">
          <RefreshButton onClick={onRefresh} spinning={fetching} />
          <NativeSelect
            bare
            aria-label="Metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as TodayMetric)}
          >
            {Object.values(TodayMetric).map((k) => (
              <option key={k} value={k}>
                {METRICS[k].label}
              </option>
            ))}
          </NativeSelect>
        </PanelActions>
      </PanelHeader>
      <PanelBody className="flex flex-col gap-5">
        {!today ? (
          <>
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-64 flex-1" />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
                {value.toLocaleString()}
              </span>
              <ChangeBadge current={value} previous={sameTimeYesterday} upIsBad={m.upIsBad} />
              <span className="text-xs text-muted-foreground">vs this time yesterday</span>
            </div>
            <ChartContainer config={config} className="min-h-64 w-full flex-1">
              <LineChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="hour"
                  type="number"
                  domain={[0, LAST_HOUR]}
                  ticks={[0, LAST_HOUR]}
                  interval={0}
                  tick={(props: object) => (
                    <EdgeTick {...props} format={(v) => hourLabel(Number(v))} />
                  )}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                />
                <YAxis hide allowDecimals={false} domain={[0, (max: number) => Math.max(4, max)]} />
                <ChartTooltip
                  cursor={{ stroke: "var(--border)" }}
                  content={({ active, payload, label }) => (
                    <ChartTooltipContent
                      active={active}
                      payload={payload?.filter((p) => p.dataKey !== "rest")}
                      label={hourLabel(Number(label))}
                    />
                  )}
                />
                {yesterday && (
                  <Line
                    dataKey="yesterday"
                    stroke="var(--color-yesterday)"
                    strokeOpacity={0.35}
                    strokeWidth={1.5}
                    dot={false}
                    activeDot={false}
                    isAnimationActive={false}
                  />
                )}
                <Line
                  dataKey="rest"
                  stroke="var(--muted-foreground)"
                  strokeOpacity={0.5}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="today"
                  stroke="var(--color-today)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3.5, strokeWidth: 0 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ChartContainer>
            <UpdatedAgo at={updatedAt} />
          </>
        )}
      </PanelBody>
    </Panel>
  );
}
