import { Rectangle } from "recharts";
import type { OmzetType, PeriodeOmzetPerType } from "@/data/omzetDashboardVernieuwdData";
import { omzetMoney, omzetTypeChartConfig } from "./omzetTypeKleuren";

export type StapelProps = { x?: number; y?: number; width?: number; height?: number; fill?: string; payload?: PeriodeOmzetPerType };

/** Gestapeld segment: 2px tussenruimte naar het segment erboven; alleen het bovenste gevulde segment krijgt ronde hoeken */
export function StapelSegment({ x = 0, y = 0, width = 0, height = 0, fill, payload, type, types }: StapelProps & { type: OmzetType; types: OmzetType[] }) {
  const bovenste = payload ? [...types].reverse().find((t) => payload[t] > 0) : undefined;
  const isBovenste = bovenste === type;
  const gap = isBovenste ? 0 : Math.min(2, height);
  return (
    <Rectangle
      x={x}
      y={y + gap}
      width={width}
      height={Math.max(0, height - gap)}
      fill={fill}
      radius={isBovenste ? [4, 4, 0, 0] : 0}
    />
  );
}

type TooltipItem = { dataKey?: string | number; value?: number };

/** Tooltip per periode: types in dezelfde volgorde als de stapel (bovenste eerst) plus het totaal */
export function PeriodeTooltip({ active, payload, label, types }: { active?: boolean; payload?: TooltipItem[]; label?: string; types: OmzetType[] }) {
  if (!active || !payload?.length) return null;
  const waarde = (t: OmzetType) => Number(payload.find((p) => p.dataKey === t)?.value ?? 0);
  const totaal = types.reduce((s, t) => s + waarde(t), 0);
  return (
    <div className="grid min-w-[11rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <div className="font-medium">{label}</div>
      {[...types].reverse().map((t) => (
        <div key={t} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: `var(--color-${t})` }} />
          <span className="flex-1 text-muted-foreground">{omzetTypeChartConfig[t].label}</span>
          <span className="font-medium tabular-nums text-foreground">{omzetMoney.format(waarde(t))}</span>
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-border/50 pt-1.5 font-medium">
        <span>Totaal</span>
        <span className="tabular-nums">{omzetMoney.format(totaal)}</span>
      </div>
    </div>
  );
}
