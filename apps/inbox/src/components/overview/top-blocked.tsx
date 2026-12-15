import { Panel, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@intentlock/ui/components/table";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { ActivityParam } from "@/lib/enums/activity-param.enum";
import { AuditVerdict } from "@/lib/enums/audit-verdict.enum";
import type { Overview } from "@/lib/schemas";

import { CardTitle } from "./card-title";

function TopList({
  title,
  info,
  empty,
  column,
  rows,
  filter,
}: {
  title: string;
  info: string;
  empty: { title: string; description: string };
  column: string;
  rows: { key: string; count: number }[];
  filter: ActivityParam;
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Panel>
      <PanelHeader>
        <CardTitle title={title} info={info} />
      </PanelHeader>
      <PanelBody className="overflow-hidden p-0">
        {rows.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={empty.title}
            description={empty.description}
            className="py-8"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{column}</TableHead>
                <TableHead className="w-32">Blocked</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.key}>
                  <TableCell className="max-w-0 truncate">
                    <Link
                      href={`/activity?${new URLSearchParams({ [filter]: r.key, [ActivityParam.VERDICT]: AuditVerdict.BLOCK })}`}
                      className="font-mono text-xs font-medium underline-offset-4 hover:underline"
                    >
                      {r.key}
                    </Link>
                  </TableCell>
                  <TableCell label="Blocked">
                    <span className="flex items-center gap-2">
                      <span className="w-8 text-right tabular-nums">{r.count}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <span
                          className="block h-full rounded-full bg-destructive"
                          style={{ width: `${(r.count / max) * 100}%` }}
                        />
                      </span>
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </PanelBody>
    </Panel>
  );
}

const NOTHING_BLOCKED = {
  title: "Nothing blocked",
  description: "No calls were blocked in this range.",
};

export function TopBlocked({ overview: o }: { overview: Overview }) {
  return (
    <>
      <TopList
        title="Top blocked tools"
        info="Tools with the most blocked calls in the range. Click one to see those calls."
        empty={NOTHING_BLOCKED}
        column="Tool"
        filter={ActivityParam.TOOL}
        rows={o.topBlockedTools.map((t) => ({ key: t.tool, count: t.count }))}
      />
      <TopList
        title="Top blocking rules"
        info="Policy rules that blocked the most calls in the range. Blocks by the default or by the plan check are not counted here."
        empty={
          o.topBlockedTools.length === 0
            ? NOTHING_BLOCKED
            : {
                title: "No rule blocked a call",
                description: "Blocks in this range came from the policy default or the plan check.",
              }
        }
        column="Rule"
        filter={ActivityParam.RULE_ID}
        rows={o.topBlockedRules.map((r) => ({ key: r.ruleId, count: r.count }))}
      />
    </>
  );
}
