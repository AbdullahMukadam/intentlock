import { PanelTitle } from "@intentlock/ui/components/panel";

import { InfoHint } from "./info-hint";

export function CardTitle({ title, info }: { title: string; info?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <PanelTitle className="truncate">{title}</PanelTitle>
      {info && <InfoHint>{info}</InfoHint>}
    </div>
  );
}
