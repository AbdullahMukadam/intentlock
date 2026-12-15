import { Panel, PanelBody, PanelHeader } from "@intentlock/ui/components/panel";
import { Skeleton } from "@intentlock/ui/components/skeleton";
import { cn } from "@intentlock/ui/lib/utils";
import { ArrowUpRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import { CardTitle } from "./card-title";
import { RefreshButton } from "./refresh-button";
import { UpdatedAgo } from "./updated-ago";

export function SnapshotPanel({
  title,
  info,
  value,
  hint,
  href,
  alert = false,
  updatedAt,
  fetching,
  onRefresh,
}: {
  title: string;
  info: string;
  value: React.ReactNode | undefined;
  hint: React.ReactNode;
  href?: Route;
  alert?: boolean;
  updatedAt: number;
  fetching: boolean;
  onRefresh: () => void;
}) {
  return (
    <Panel className="flex-1">
      <PanelHeader>
        <CardTitle title={title} info={info} />
        <RefreshButton onClick={onRefresh} spinning={fetching} />
      </PanelHeader>
      <PanelBody className="flex flex-col">
        {value === undefined ? (
          <>
            <Skeleton className="h-7 w-16" />
            <Skeleton className="mt-2 h-4 w-32" />
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "text-2xl leading-none font-semibold tracking-tight tabular-nums",
                  alert && "text-destructive",
                )}
              >
                {value}
              </span>
              {href && (
                <Link
                  href={href}
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Open <ArrowUpRight className="size-3.5" />
                </Link>
              )}
            </div>
            <p className="mt-2 truncate text-[13px] text-muted-foreground">{hint}</p>
          </>
        )}
        <div className="mt-auto pt-6">
          <UpdatedAgo at={updatedAt} />
        </div>
      </PanelBody>
    </Panel>
  );
}
