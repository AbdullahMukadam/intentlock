"use client";

import { API_ENDPOINTS } from "@intentlock/core";
import { buttonVariants } from "@intentlock/ui/components/button";
import { Panel, PanelBody } from "@intentlock/ui/components/panel";
import { Skeleton } from "@intentlock/ui/components/skeleton";
import { ArrowRight, Bot, Rocket, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { activeAgents, AgentFilter, useAgentList } from "@/components/agent-filter";
import { useMe } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { HoldOutcomes } from "@/components/overview/hold-outcomes";
import { LatestActivity } from "@/components/overview/latest-activity";
import { MetricPanel } from "@/components/overview/metric-panel";
import { SnapshotPanel } from "@/components/overview/snapshot-panel";
import { StatTiles } from "@/components/overview/stat-tiles";
import { TodayPanel } from "@/components/overview/today-panel";
import { TopBlocked } from "@/components/overview/top-blocked";
import { VerdictChart } from "@/components/overview/verdict-chart";
import { PageHeader } from "@/components/page-header";
import { SegmentedControl } from "@/components/segmented-control";
import { apiUrl } from "@/lib/api";
import { bucketLabel } from "@/lib/bucket-label";
import { AuditVerdict } from "@/lib/enums/audit-verdict.enum";
import { TimeRange } from "@/lib/enums/time-range.enum";
import { UiAction } from "@/lib/enums/ui-action.enum";
import { fillSeries } from "@/lib/fill-series";
import { firstName } from "@/lib/format";
import { can } from "@/lib/permissions";
import { Overview } from "@/lib/schemas";
import { statsWindow } from "@/lib/stats-window";
import { startOfDay, startOfPreviousDay } from "@/lib/today-series";
import { useApi } from "@/lib/use-api";

const HOUR_MS = 60 * 60 * 1000;
const TODAY_POLL_MS = 60_000;
const RANGES: Record<TimeRange, { ms: number; tab: string; compare: string }> = {
  [TimeRange.DAY]: { ms: 24 * HOUR_MS, tab: "24 hours", compare: "vs previous 24 hours" },
  [TimeRange.WEEK]: { ms: 7 * 24 * HOUR_MS, tab: "7 days", compare: "vs previous 7 days" },
  [TimeRange.MONTH]: { ms: 30 * 24 * HOUR_MS, tab: "30 days", compare: "vs previous 30 days" },
};
const RANGE_OPTIONS = Object.values(TimeRange).map((r) => ({ value: r, label: RANGES[r].tab }));

function window(range: TimeRange) {
  return statsWindow(RANGES[range].ms);
}

const KPIS = [
  {
    verdict: AuditVerdict.ALLOW,
    title: "Allowed",
    info: "Tool calls that matched the signed plan and every policy rule.",
    color: "var(--success)",
    upIsBad: false,
  },
  {
    verdict: AuditVerdict.BLOCK,
    title: "Blocked",
    info: "Tool calls stopped by the plan or a policy rule before they ran.",
    color: "var(--destructive)",
    upIsBad: true,
  },
  {
    verdict: AuditVerdict.HOLD,
    title: "Held for approval",
    info: "Tool calls paused until a teammate approved or rejected them.",
    color: "var(--warning)",
    upIsBad: true,
  },
] as const;

function LoadingPanel({ className }: { className?: string }) {
  return (
    <Panel className={className}>
      <div className="h-11" />
      <PanelBody className="grid content-start gap-4">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-36" />
      </PanelBody>
    </Panel>
  );
}

export default function OverviewPage() {
  const me = useMe();
  const { agents: agentList, failed: agentsFailed } = useAgentList();
  const agents = agentList ?? [];
  const [agentId, setAgentId] = useState("");
  const [range, setRange] = useState(TimeRange.WEEK);
  const [span, setSpan] = useState(() => window(TimeRange.WEEK));
  const [now, setNow] = useState(() => Date.now());
  const dayStart = startOfDay(now);
  const yesterdayStart = startOfPreviousDay(now);

  const today = useApi(
    apiUrl(API_ENDPOINTS.STATS_OVERVIEW, {
      query: { from: new Date(dayStart).toISOString(), agentId },
    }),
    Overview,
    { refetchInterval: TODAY_POLL_MS },
  );
  const yesterday = useApi(
    apiUrl(API_ENDPOINTS.STATS_OVERVIEW, {
      query: {
        from: new Date(yesterdayStart).toISOString(),
        to: new Date(dayStart).toISOString(),
        agentId,
      },
    }),
    Overview,
  );
  const { data, error } = useApi(
    apiUrl(API_ENDPOINTS.STATS_OVERVIEW, { query: { from: span.from, agentId } }),
    Overview,
  );
  const previous = useApi(
    apiUrl(API_ENDPOINTS.STATS_OVERVIEW, {
      query: { from: span.prevFrom, to: span.from, agentId },
    }),
    Overview,
  ).data;
  const compare = RANGES[range].compare;

  const refreshToday = () => {
    setNow(Date.now());
    today.reload();
    yesterday.reload();
  };

  const series = data ? fillSeries(data) : [];
  const previousSeries = previous ? fillSeries(previous) : undefined;
  const labels = data ? series.map((s) => bucketLabel(s.bucket, data.bucket)) : [];
  const t = today.data;
  const topTool = t?.topBlockedTools[0];

  return (
    <div className="grid gap-10">
      <PageHeader
        title={`Hello, ${firstName(me.email)}`}
        description="Here's what your agents tried to do, and what Intentlock let through."
        actions={
          <AgentFilter
            icon={Bot}
            agents={agents}
            failed={agentsFailed}
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
          />
        }
      />
      {agentList && activeAgents(agentList).length === 0 && can(me.role, UiAction.CREATE_AGENT) && (
        <Panel>
          <PanelBody className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Rocket className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">Connect your first agent</p>
              <p className="text-[13px] text-muted-foreground">
                Register an agent, create its API key and watch its first checked call arrive. About
                two minutes.
              </p>
            </div>
            <Link href="/welcome" className={buttonVariants()}>
              Get started <ArrowRight />
            </Link>
          </PanelBody>
        </Panel>
      )}
      {error ? (
        <Panel>
          <PanelBody className="p-0">
            <EmptyState
              icon={TriangleAlert}
              title="Could not load the overview"
              description="The server did not answer. Reload the page to try again."
            />
          </PanelBody>
        </Panel>
      ) : (
        <>
          <section aria-label="Today" className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <TodayPanel
                today={t}
                yesterday={yesterday.data}
                dayStart={dayStart}
                yesterdayStart={yesterdayStart}
                now={now}
                updatedAt={today.updatedAt}
                fetching={today.fetching}
                onRefresh={refreshToday}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:flex xl:flex-col">
              <SnapshotPanel
                title="Pending holds"
                info="Held tool calls still waiting for a teammate to approve or reject them."
                value={t?.pendingHolds.toLocaleString()}
                hint={t?.pendingHolds ? "Waiting for an approver" : "Nothing waiting"}
                href="/holds"
                alert={(t?.pendingHolds ?? 0) > 0}
                updatedAt={today.updatedAt}
                fetching={today.fetching}
                onRefresh={refreshToday}
              />
              <SnapshotPanel
                title="Blocked today"
                info="Tool calls blocked since midnight, with the tool blocked most often."
                value={t?.totals.block.toLocaleString()}
                hint={
                  topTool ? (
                    <>
                      Most often <span className="font-mono text-xs">{topTool.tool}</span>
                    </>
                  ) : (
                    "Nothing blocked yet"
                  )
                }
                updatedAt={today.updatedAt}
                fetching={today.fetching}
                onRefresh={refreshToday}
              />
            </div>
          </section>

          <section aria-labelledby="overview-heading" className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="overview-heading" className="text-xl font-medium tracking-tight">
                Overview
              </h2>
              <SegmentedControl
                label="Time range"
                value={range}
                options={RANGE_OPTIONS}
                onChange={(next) => {
                  setRange(next);
                  setSpan(window(next));
                }}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {KPIS.map((k) =>
                data ? (
                  <MetricPanel
                    key={k.verdict}
                    title={k.title}
                    info={k.info}
                    value={data.totals[k.verdict]}
                    previous={previous?.totals[k.verdict]}
                    labels={labels}
                    series={series.map((s) => s[k.verdict])}
                    previousSeries={previousSeries?.map((s) => s[k.verdict])}
                    color={k.color}
                    periodLabel={compare}
                    upIsBad={k.upIsBad}
                  />
                ) : (
                  <LoadingPanel key={k.verdict} />
                ),
              )}
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
              <div className="xl:col-span-2">
                {data ? (
                  <VerdictChart
                    overview={data}
                    previousTotal={
                      previous
                        ? previous.totals.allow + previous.totals.block + previous.totals.hold
                        : undefined
                    }
                    periodLabel={compare}
                  />
                ) : (
                  <LoadingPanel className="h-full" />
                )}
              </div>
              <div className="relative">
                <LatestActivity agentId={agentId} agents={agents} />
              </div>
            </div>
            {data && <StatTiles overview={data} />}
            {data && (
              <div className="grid gap-4 lg:grid-cols-3">
                <HoldOutcomes overview={data} />
                <TopBlocked overview={data} />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
