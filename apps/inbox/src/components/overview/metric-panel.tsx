"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@intentlock/ui/components/chart";
import { Panel, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { CardTitle } from "./card-title";
import { EdgeTick } from "./edge-tick";
import { ChangeBadge } from "./change-badge";

type Point = { i: number; current: number; previous?: number };

export function MetricPanel({
  title,
  info,
  value,
  previous,
  labels,
  series,
  previousSeries,
  color,
  periodLabel,
  upIsBad = false,
}: {
  title: string;
  info: string;
  value: number;
  previous: number | undefined;
  labels: string[];
  series: number[];
  previousSeries: number[] | undefined;
  color: string;
  periodLabel: string;
  upIsBad?: boolean;
}) {
  const config = {
    current: { label: "This period", color },
    previous: { label: "Previous period", color: "var(--muted-foreground)" },
  } satisfies ChartConfig;
  const data: Point[] = labels.map((_, i) => ({
    i,
    current: series[i] ?? 0,
    previous: previousSeries?.[i],
  }));
  const last = Math.max(0, labels.length - 1);
  const labelAt = (i: unknown) => labels[Number(i)] ?? "";

  return (
    <Panel>
      <PanelHeader>
        <CardTitle title={title} info={info} />
        <ChangeBadge current={value} previous={previous} upIsBad={upIsBad} />
      </PanelHeader>
      <PanelBody className="grid gap-4">
        <div className="grid gap-1.5">
          <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
            {value.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">
            {previous === undefined
              ? periodLabel
              : `${previous.toLocaleString()} ${periodLabel.replace(/^vs /, "in ")}`}
          </span>
        </div>
        <ChartContainer config={config} className="h-36 w-full">
          <LineChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="i"
              type="number"
              domain={[0, last]}
              ticks={last > 0 ? [0, last] : [0]}
              interval={0}
              tick={(props: object) => <EdgeTick {...props} format={labelAt} />}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
            />
            <YAxis hide allowDecimals={false} domain={[0, (max: number) => Math.max(4, max)]} />
            <ChartTooltip
              cursor={{ stroke: "var(--border)" }}
              content={({ active, payload, label }) => (
                <ChartTooltipContent active={active} payload={payload} label={labelAt(label)} />
              )}
            />
            {previousSeries && (
              <Line
                dataKey="previous"
                stroke="var(--color-previous)"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
                strokeWidth={1.5}
                dot={false}
                activeDot={false}
                isAnimationActive={false}
              />
            )}
            <Line
              dataKey="current"
              stroke="var(--color-current)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3.5, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>
      </PanelBody>
    </Panel>
  );
}
