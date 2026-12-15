"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@intentlock/ui/components/chart";
import { Panel, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import { ChartColumn } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { EmptyState } from "@/components/empty-state";
import { bucketLabel } from "@/lib/bucket-label";
import { fillSeries } from "@/lib/fill-series";
import type { Overview } from "@/lib/schemas";

import { CardTitle } from "./card-title";
import { ChangeBadge } from "./change-badge";
import { EdgeTick } from "./edge-tick";

type Row = { i: number; total: number; allow: number; block: number; hold: number };

const CONFIG = {
  allow: { label: "Allowed", color: "var(--success)" },
  block: { label: "Blocked", color: "var(--destructive)" },
  hold: { label: "Held", color: "var(--warning)" },
} satisfies ChartConfig;

const STACK = ["allow", "hold", "block"] as const;

export function VerdictChart({
  overview,
  previousTotal,
  periodLabel,
}: {
  overview: Overview;
  previousTotal: number | undefined;
  periodLabel: string;
}) {
  const t = overview.totals;
  const total = t.allow + t.block + t.hold;
  const filled = fillSeries(overview);
  const labels = filled.map((s) => bucketLabel(s.bucket, overview.bucket));
  const labelAt = (i: unknown) => labels[Number(i)] ?? "";
  const last = Math.max(0, labels.length - 1);
  const data: Row[] = filled.map((s, i) => ({
    i,
    total: s.allow + s.block + s.hold,
    allow: s.allow,
    block: s.block,
    hold: s.hold,
  }));

  return (
    <Panel className="h-full">
      <PanelHeader>
        <CardTitle
          title="Decision volume"
          info="Every checked tool call in the range, stacked by verdict."
        />
        <ChangeBadge current={total} previous={previousTotal} />
      </PanelHeader>
      <PanelBody className="flex flex-col gap-5">
        <div className="grid gap-1.5">
          <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
            {total.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">
            {previousTotal === undefined
              ? periodLabel
              : `${previousTotal.toLocaleString()} ${periodLabel.replace(/^vs /, "in ")}`}
          </span>
        </div>
        {total === 0 ? (
          <EmptyState
            icon={ChartColumn}
            title="No decisions in this range"
            description="Once an agent signs a plan and calls a tool, its decisions are charted here."
            className="min-h-64 flex-1"
          />
        ) : (
          <ChartContainer config={CONFIG} className="min-h-72 w-full flex-1">
            <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="i"
                ticks={last > 0 ? [0, last] : [0]}
                interval={0}
                tick={(props: object) => <EdgeTick {...props} format={labelAt} />}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide allowDecimals={false} />
              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                content={({ active, payload, label }) => (
                  <ChartTooltipContent
                    active={active}
                    payload={payload}
                    label={`${labelAt(label)} · ${(payload?.[0]?.payload as Row | undefined)?.total.toLocaleString() ?? 0}`}
                  />
                )}
              />
              <ChartLegend
                content={({ payload }) => (
                  <ChartLegendContent payload={payload} className="justify-start pt-4" />
                )}
              />
              {STACK.map((key, i) => (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="verdicts"
                  fill={`var(--color-${key})`}
                  maxBarSize={36}
                  radius={i === STACK.length - 1 ? [3, 3, 0, 0] : 0}
                  isAnimationActive={false}
                />
              ))}
            </BarChart>
          </ChartContainer>
        )}
      </PanelBody>
    </Panel>
  );
}
