import { Panel, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import { cn } from "@intentlock/ui/lib/utils";
import type { Route } from "next";
import Link from "next/link";

import { formatDuration } from "@/lib/format";
import type { Overview } from "@/lib/schemas";

import { CardTitle } from "./card-title";

function Stat({
  label,
  value,
  hint,
  href,
  alert,
}: {
  label: string;
  value: React.ReactNode;
  hint: string;
  href?: Route;
  alert?: boolean;
}) {
  const content = (
    <>
      <div className="text-[13px] text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-2 text-2xl leading-none font-semibold tracking-tight tabular-nums",
          alert && "text-destructive",
        )}
      >
        {value}
      </div>
      <div className="mt-2 truncate text-xs text-muted-foreground">{hint}</div>
    </>
  );
  return href ? (
    <Link href={href} className="block p-5 hover:bg-muted/40">
      {content}
    </Link>
  ) : (
    <div className="p-5">{content}</div>
  );
}

export function StatTiles({ overview: o }: { overview: Overview }) {
  return (
    <Panel>
      <PanelHeader>
        <CardTitle
          title="Operations"
          info="Health of the approval and audit pipeline for the selected range."
        />
      </PanelHeader>
      <PanelBody className="grid grid-cols-2 divide-x divide-y overflow-hidden p-0 md:grid-cols-4 md:divide-y-0">
        <Stat
          label="Pending holds"
          value={o.pendingHolds}
          hint={o.pendingHolds ? "Waiting for an approver" : "Nothing waiting"}
          href="/holds"
          alert={o.pendingHolds > 0}
        />
        <Stat
          label="Median time to approve"
          value={formatDuration(o.medianApprovalSeconds)}
          hint="From hold to decision"
        />
        <Stat
          label="Flagged entries"
          value={o.flagged}
          hint="Client decisions looser than policy"
          alert={o.flagged > 0}
        />
        <Stat
          label="Audit upload lag"
          value={formatDuration(o.auditLag?.avgSeconds)}
          hint={o.auditLag ? `max ${formatDuration(o.auditLag.maxSeconds)}` : "No hybrid entries"}
        />
      </PanelBody>
    </Panel>
  );
}
