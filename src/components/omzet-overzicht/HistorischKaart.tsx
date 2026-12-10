import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  datumLabel, historischOverzicht, korteDatum, leesDatum, periodeNummers, periodeVanDatum, ytdPerType, type OverzichtConsultant,
} from "@/data/omzetOverzichtData";
import { formatEuro, formatEuroK } from "./formatEuro";
import { OmzetTypenInfo } from "./OmzetTypenInfo";

const KLEUR_WERKELIJK = "hsl(var(--teal))";
const KLEUR_PROJECTIE = "hsl(var(--primary))";
const KLEUR_BEST = "hsl(330 78% 58%)";
const STAP = 150_000;

interface HistorischKaartProps {
  consultant: OverzichtConsultant;
  vandaag?: Date;
}

interface TooltipRij {
  dataKey?: string | number;
  name?: string;
  value?: number | null;
  color?: string;
}

function GrafiekTooltip({ active, label, payload }: { active?: boolean; label?: string; payload?: TooltipRij[] }) {
  if (!active || !payload?.length) return null;
  // Op de gekozen periode raken werkelijk en projectie elkaar; toon dan alleen het werkelijke bedrag.
  const gezien = new Set<string>();
  const rijen = payload.filter((r) => {
    if (r.value === null || r.value === undefined) return false;
    const groep = String(r.dataKey).startsWith("best") ? "best" : "eigen";
    if (gezien.has(groep)) return false;
    gezien.add(groep);
    return true;
  });
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <div className="mb-1 font-medium text-foreground">{label}</div>
      {rijen.map((r) => (
        <div key={String(r.dataKey)} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />
            {r.name}
          </span>
          <span className="font-semibold text-foreground">{formatEuro(r.value ?? 0)}</span>
        </div>
      ))}
    </div>
  );
}

function LegendaLijn({ kleur, gestippeld }: { kleur: string; gestippeld?: boolean }) {
  return (
    <svg width="18" height="6" aria-hidden="true" className="shrink-0">
      <line x1="0" y1="3" x2="18" y2="3" stroke={kleur} strokeWidth="2.5" strokeDasharray={gestippeld ? "4 3" : undefined} />
    </svg>
  );
}

/** Omzet Overzicht · Historisch vs. Geprojecteerd: cumulatieve omzet per periode tegen de best performer */
export function HistorischKaart({ consultant, vandaag = new Date() }: HistorischKaartProps) {
  const dagKey = datumLabel(vandaag);
  const huidigePeriode = periodeVanDatum(leesDatum(dagKey));
  const [gekozen, setGekozen] = useState(String(huidigePeriode));
  const gekozenPeriode = Math.min(Number(gekozen), huidigePeriode);

  const overzicht = useMemo(
    () => historischOverzicht(consultant, gekozenPeriode, leesDatum(dagKey)),
    [consultant, gekozenPeriode, dagKey]
  );

  const perType = useMemo(
    () => ytdPerType(consultant, gekozenPeriode, leesDatum(dagKey)),
    [consultant, gekozenPeriode, dagKey]
  );

  const maxWaarde = Math.max(
    0,
    ...overzicht.punten.flatMap((p) => [p.werkelijk, p.geprojecteerd, p.best, p.bestGeprojecteerd].map((v) => v ?? 0))
  );
  const yMax = Math.max(STAP, Math.ceil(maxWaarde / STAP) * STAP);
  const yTicks = Array.from({ length: yMax / STAP + 1 }, (_, i) => i * STAP);

  const verschil = overzicht.ytd - overzicht.bestYtd;
  const bestNaam = overzicht.bestPerformer?.naam ?? "—";

  return (
    <Card className="rounded-xl">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium text-foreground">Omzet Overzicht</h2>
            <p className="text-xs text-muted-foreground">Historisch vs. Geprojecteerd</p>
          </div>
          <Select value={String(gekozenPeriode)} onValueChange={setGekozen}>
            <SelectTrigger className="h-8 w-36 text-xs" aria-label="Periode"><SelectValue /></SelectTrigger>
            <SelectContent>
              {periodeNummers.filter((p) => p <= huidigePeriode).map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {`P${p}`}{p === huidigePeriode && <span> (huidig)</span>}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-3">
          <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">YTD omzet</div>
          <div className="text-2xl font-bold text-foreground">{formatEuro(overzicht.ytd)}</div>
          <div className="text-xs text-muted-foreground">
            <span>Startdatum:</span> {korteDatum(consultant.startdatum)}
          </div>
          <OmzetTypenInfo className="mt-2" bedragen={perType} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><LegendaLijn kleur={KLEUR_WERKELIJK} />Werkelijk</span>
          <span className="flex items-center gap-1.5"><LegendaLijn kleur={KLEUR_PROJECTIE} gestippeld />Geprojecteerd</span>
          <span className="flex items-center gap-1.5">
            <LegendaLijn kleur={KLEUR_BEST} />
            <span>Best Performer:</span> <span data-no-translate="true">{bestNaam}</span>
          </span>
        </div>

        <div className="mt-2 h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overzicht.punten} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="periode" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} />
              <YAxis
                domain={[0, yMax]}
                ticks={yTicks}
                tickFormatter={formatEuroK}
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                width={48}
              />
              <Tooltip content={<GrafiekTooltip />} />
              <Line type="monotone" dataKey="best" name={`Best Performer: ${bestNaam}`} stroke={KLEUR_BEST} strokeWidth={2} dot={{ r: 2.5, fill: KLEUR_BEST, strokeWidth: 0 }} activeDot={{ r: 4 }} connectNulls={false} />
              <Line type="monotone" dataKey="bestGeprojecteerd" name={`Best Performer: ${bestNaam}`} stroke={KLEUR_BEST} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 2.5, fill: KLEUR_BEST, strokeWidth: 0 }} activeDot={{ r: 4 }} connectNulls={false} />
              <Line type="monotone" dataKey="werkelijk" name="Werkelijk" stroke={KLEUR_WERKELIJK} strokeWidth={2} dot={{ r: 2.5, fill: KLEUR_WERKELIJK, strokeWidth: 0 }} activeDot={{ r: 4 }} connectNulls={false} />
              <Line type="monotone" dataKey="geprojecteerd" name="Geprojecteerd" stroke={KLEUR_PROJECTIE} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 2.5, fill: KLEUR_PROJECTIE, strokeWidth: 0 }} activeDot={{ r: 4 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 rounded-lg border border-border p-3">
          <div className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Jouw positie</div>
          <div className="flex items-center gap-3 text-xs">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: KLEUR_BEST }} />
            <span className="min-w-0 flex-1 text-muted-foreground">
              <span>Best Performer:</span> <span data-no-translate="true">{bestNaam}</span>
            </span>
            <span className="font-semibold text-foreground">{formatEuro(overzicht.bestYtd)}</span>
            <span className={cn("w-24 text-right font-medium", verschil < 0 ? "text-destructive" : "text-success")}>
              {verschil > 0 ? "+" : ""}{formatEuro(verschil)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
