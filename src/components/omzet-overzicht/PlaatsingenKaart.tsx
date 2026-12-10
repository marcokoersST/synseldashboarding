import { useMemo, useState } from "react";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import { BarChart3, Info, List, Lock, TrendingDown, TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip as UiTooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  LANES, actieveGedetacheerden, afvallersKomendeWeken, detacheringInPeriode, gedetacheerdenGrafiek, gedetacheerdenPerPeriode, plaatsingenYtd,
} from "@/data/consultantDashboardData";
import { boekjaar, datumLabel, leesDatum, periodeVanDatum, type OverzichtConsultant, type Plaatsing } from "@/data/omzetOverzichtData";

const KLANT_KLEUR = "text-[hsl(215_35%_45%)] dark:text-[hsl(215_45%_70%)]";

// Kleuren zoals de live grafiek
const KLEUR = {
  werkelijk: "hsl(var(--teal))",
  core: "hsl(var(--muted-foreground))",
  fast: "#eda100",
  best: "hsl(330 78% 58%)",
};

function LegendaLijn({ kleur, stippel }: { kleur: string; stippel?: string }) {
  return (
    <svg width="16" height="6" aria-hidden="true" className="shrink-0">
      <line x1="0" y1="3" x2="16" y2="3" stroke={kleur} strokeWidth="2" strokeDasharray={stippel} />
    </svg>
  );
}

function PositieRij({ kleur, label, waarde, eigen }: { kleur: string; label: string; waarde: number; eigen: number }) {
  const verschil = eigen - waarde;
  const Icoon = verschil >= 0 ? TrendingUp : TrendingDown;
  return (
    <div className="flex items-center gap-2 rounded-md bg-muted/40 px-3 py-1.5 text-xs">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: kleur }} />
      <span className="min-w-0 flex-1 truncate text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{waarde}</span>
      <span className={cn("inline-flex w-12 items-center justify-end gap-0.5", verschil >= 0 ? "text-success" : "text-destructive")}>
        <Icoon className="h-3 w-3" />{verschil > 0 ? "+" : ""}{verschil}
      </span>
    </div>
  );
}

/** "21 okt. 2026", zoals live */
const datum = (iso: string) => format(leesDatum(iso), "d MMM yyyy", { locale: nl });

function PlaatsingRij({ p, rood }: { p: Plaatsing; rood?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-md bg-muted/40 px-3 py-2">
      <div className="min-w-0" data-no-translate="true">
        <div className="truncate text-xs font-medium text-foreground">{p.kandidaat}</div>
        <div className={`truncate text-[11px] ${KLANT_KLEUR}`}>{p.klant}</div>
      </div>
      <div className="shrink-0 text-right text-[11px]">
        <div className="text-muted-foreground">{datum(p.startdatum)}</div>
        {p.einddatum && <div className={rood ? "text-destructive" : KLANT_KLEUR}>t/m {datum(p.einddatum)}</div>}
      </div>
    </div>
  );
}

interface PlaatsingenKaartProps {
  consultant: OverzichtConsultant;
  vandaag?: Date;
}

/** Plaatsingen & Gedetacheerden: plaatsingen YTD per type en detachering per periode, met de actieve gedetacheerden */
export function PlaatsingenKaart({ consultant, vandaag = new Date() }: PlaatsingenKaartProps) {
  const dagKey = datumLabel(vandaag);
  const dag = leesDatum(dagKey);
  const jaar = boekjaar(dag);
  const huidigePeriode = periodeVanDatum(dag);
  const [periode, setPeriode] = useState(String(huidigePeriode));
  const [weergave, setWeergave] = useState<"lijst" | "grafiek">("lijst");
  const gekozen = Math.min(Number(periode), huidigePeriode);

  const ytd = useMemo(() => plaatsingenYtd(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const perPeriode = useMemo(() => detacheringInPeriode(consultant, jaar, gekozen, leesDatum(dagKey)), [consultant, jaar, gekozen, dagKey]);
  const reeks = useMemo(() => gedetacheerdenPerPeriode(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const actief = useMemo(() => actieveGedetacheerden(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const afvallers = useMemo(() => afvallersKomendeWeken(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const grafiek = useMemo(() => gedetacheerdenGrafiek(consultant, gekozen, leesDatum(dagKey)), [consultant, gekozen, dagKey]);
  const yMax = Math.max(LANES.fast, ...grafiek.punten.flatMap((p) => [p.werkelijk ?? 0, p.prognose ?? 0, p.best ?? 0, p.bestPrognose ?? 0]));
  const yTop = Math.ceil(yMax / 9) * 9;

  return (
    <Card className="h-full rounded-xl">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-foreground">Plaatsingen & Gedetacheerden</h2>
          <div className="flex items-center rounded-lg bg-muted/50 p-0.5">
            {([["lijst", List, "Lijstweergave"], ["grafiek", BarChart3, "Grafiekweergave"]] as const).map(([key, Icoon, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setWeergave(key)}
                aria-label={label}
                title={label}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  weergave === key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icoon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <span>Lopend jaar</span> {jaar} · <span>alle plaatsingstypen</span>
            </p>
            <UiTooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex cursor-help items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  <Lock className="h-2.5 w-2.5" />YTD
                </span>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-[260px] text-xs">
                Telt alle plaatsingen met een startdatum vanaf het begin van het jaar t/m vandaag: Detavast, W&S en Marge Fac. Niet beïnvloed door de periodekeuze hieronder.
              </TooltipContent>
            </UiTooltip>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{ytd.totaal}</span>
            <span className="text-xs text-muted-foreground">Plaatsingen YTD</span>
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">{ytd.detavast}</span> Detavast · <span className="font-semibold text-foreground">{ytd.ws}</span> W&S ·{" "}
            <span className="font-semibold text-foreground">{ytd.margeFac}</span> Marge Fac
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Detachering · per periode</span>
            <UiTooltip>
              <TooltipTrigger asChild>
                <Info className="h-3 w-3 cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="max-w-[260px] text-xs normal-case">
                Starters en afvallers in de gekozen periode (t/m vandaag); gedetacheerden die op het eind van de periode actief zijn. W&S telt hier niet mee.
              </TooltipContent>
            </UiTooltip>
          </p>
          <Select value={String(gekozen)} onValueChange={setPeriode}>
            <SelectTrigger className="h-7 w-32 text-xs" aria-label="Periode"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Array.from({ length: huidigePeriode }, (_, i) => huidigePeriode - i).map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {`P${p}`}{p === huidigePeriode && <span> (huidig)</span>}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-6">
          <div>
            <div className="text-xl font-bold text-primary">{perPeriode.starters}</div>
            <div className="text-[11px] text-muted-foreground">Starters</div>
          </div>
          <div>
            <div className="text-xl font-bold text-teal">{perPeriode.gedetacheerden}</div>
            <div className="text-[11px] text-muted-foreground">Gedetacheerden</div>
          </div>
          <div>
            <div className="text-xl font-bold text-destructive">{perPeriode.afvallers}</div>
            <div className="text-[11px] text-muted-foreground">{weergave === "lijst" ? "Afvallers" : "Afvallers deze periode"}</div>
          </div>
        </div>
        {weergave === "lijst" ? (
          <p className="mt-1 text-[11px] text-muted-foreground">
            <span className="font-semibold text-destructive">{afvallers.length}</span> <span>afvallers komende 4 weken</span>
          </p>
        ) : (
          <p className="mt-1 text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">{perPeriode.gestopt}</span> <span>gestopt in</span> {`P${gekozen}`}
          </p>
        )}

        {weergave === "grafiek" ? (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><LegendaLijn kleur={KLEUR.werkelijk} />Werkelijk</span>
              <span className="flex items-center gap-1"><LegendaLijn kleur={KLEUR.werkelijk} stippel="2 2" />Prognose</span>
              <span className="flex items-center gap-1"><LegendaLijn kleur={KLEUR.core} stippel="3 2" />Core Lane</span>
              <span className="flex items-center gap-1"><LegendaLijn kleur={KLEUR.fast} stippel="3 2" />Fast Lane</span>
              <span className="flex items-center gap-1"><LegendaLijn kleur={KLEUR.best} />Best Perf.</span>
            </div>
            <div className="mt-1 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={grafiek.punten} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="periode" tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={{ stroke: "hsl(var(--border))" }} interval={0} />
                  <YAxis domain={[0, yTop]} ticks={Array.from({ length: yTop / 9 + 1 }, (_, i) => i * 9)} tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
                  <ReferenceLine y={LANES.core} stroke={KLEUR.core} strokeDasharray="3 2" />
                  <ReferenceLine y={LANES.fast} stroke={KLEUR.fast} strokeDasharray="3 2" />
                  <Line type="monotone" dataKey="best" name="Best Perf." stroke={KLEUR.best} strokeWidth={2} dot={{ r: 2, fill: KLEUR.best, strokeWidth: 0 }} />
                  <Line type="monotone" dataKey="bestPrognose" name="Best Perf." stroke={KLEUR.best} strokeWidth={2} strokeDasharray="4 3" dot={{ r: 2, fill: KLEUR.best, strokeWidth: 0 }} />
                  <Line type="monotone" dataKey="werkelijk" name="Werkelijk" stroke={KLEUR.werkelijk} strokeWidth={2} dot={{ r: 2, fill: KLEUR.werkelijk, strokeWidth: 0 }} />
                  <Line type="monotone" dataKey="prognose" name="Prognose" stroke={KLEUR.werkelijk} strokeWidth={2} strokeDasharray="2 2" dot={{ r: 2, fill: KLEUR.werkelijk, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <p className="mb-2 text-xs text-muted-foreground"><span>Jouw positie</span> ({`P${gekozen}`})</p>
              <div className="space-y-1.5">
                <PositieRij kleur={KLEUR.core} label="Core Lane" waarde={LANES.core} eigen={grafiek.eigen} />
                <PositieRij kleur={KLEUR.fast} label="Fast Lane" waarde={LANES.fast} eigen={grafiek.eigen} />
                <PositieRij kleur={KLEUR.best} label="Best Performer" waarde={grafiek.best} eigen={grafiek.eigen} />
              </div>
              {grafiek.bestPerformer && (
                <p className="mt-1.5 text-[10px] text-muted-foreground">
                  <span>Best Performer:</span> <span data-no-translate="true">{grafiek.bestPerformer.naam}</span>
                </p>
              )}
            </div>
          </>
        ) : (
        <>
        <div className="mt-2 h-20">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={reeks} margin={{ top: 6, right: 16, bottom: 0, left: 12 }}>
              <XAxis
                dataKey="periode"
                ticks={[reeks[0]?.periode, reeks[reeks.length - 1]?.periode].filter(Boolean) as string[]}
                tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                interval={0}
              />
              <Tooltip
                cursor={false}
                contentStyle={{ fontSize: 11, borderRadius: 6 }}
                formatter={(v: number) => [v, "Gedetacheerden"]}
              />
              <Line type="monotone" dataKey="aantal" stroke="hsl(var(--teal))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 border-t border-border pt-3">
          <p className="mb-2 text-xs text-muted-foreground">Actieve gedetacheerden</p>
          <div className="max-h-[188px] space-y-1.5 overflow-y-auto pr-1">
            {actief.length === 0 ? (
              <p className="py-3 text-center text-xs text-muted-foreground">Geen actieve gedetacheerden</p>
            ) : (
              actief.map((p) => <PlaatsingRij key={p.id} p={p} />)
            )}
          </div>
        </div>

        {afvallers.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-xs text-muted-foreground">Afvallers komende 4 weken</p>
            <div className="space-y-1.5">
              {afvallers.map((p) => <PlaatsingRij key={p.id} p={p} rood />)}
            </div>
          </div>
        )}
        </>
        )}
      </CardContent>
    </Card>
  );
}
