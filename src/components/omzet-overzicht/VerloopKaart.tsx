import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { BarChart3, ChevronDown, Table2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip } from "@/components/ui/chart";
import { alleOmzetTypes, omzetTypes, type OmzetType } from "@/data/omzetDashboardVernieuwdData";
import { datumLabel, leesDatum, omzetVerloop, type OverzichtConsultant } from "@/data/omzetOverzichtData";
import { omzetMoney, omzetTypeChartConfig, periodeLabel } from "@/components/omzet/omzetTypeKleuren";
import { PeriodeTooltip, StapelSegment, type StapelProps } from "@/components/omzet/OmzetStapelOnderdelen";

// Typekleuren voor de bolletjes in de filter (die staat in een portal, buiten de kaart)
const KLEUR_ID = "omzet-verloop";

function TypeFilter({ selected, onChange }: { selected: OmzetType[]; onChange: (v: OmzetType[]) => void }) {
  const toggle = (type: OmzetType) => {
    onChange(selected.includes(type) ? selected.filter((s) => s !== type) : alleOmzetTypes.filter((t) => t === type || selected.includes(t)));
  };
  const knopLabel = selected.length === alleOmzetTypes.length
    ? "Alle types"
    : selected.length === 0
    ? "—"
    : omzetTypes.filter((t) => selected.includes(t.key)).map((t) => t.label).join(", ");

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 max-w-[260px] gap-1.5 px-2 text-xs font-normal">
          <span className="text-muted-foreground">Type omzet</span>
          <span className="truncate font-medium">{knopLabel}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent data-chart={KLEUR_ID} className="w-56 p-2" align="end">
        <div className="flex flex-col gap-1">
          {omzetTypes.map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-muted">
              <Checkbox checked={selected.includes(t.key)} onCheckedChange={() => toggle(t.key)} />
              <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: `var(--color-${t.key})` }} />
              {t.label}
            </label>
          ))}
          <div className="mt-1 flex gap-1 border-t border-border pt-2">
            <Button variant="ghost" size="sm" className="h-7 flex-1 text-xs" onClick={() => onChange(alleOmzetTypes)}>Alle types</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface VerloopKaartProps {
  consultant: OverzichtConsultant;
  vandaag?: Date;
}

/** Omzet afgelopen 13 periodes per type omzet (grafiek of tabel), met filter op type omzet */
export function VerloopKaart({ consultant, vandaag = new Date() }: VerloopKaartProps) {
  const [weergave, setWeergave] = useState<"grafiek" | "tabel">("grafiek");
  const [typeFilter, setTypeFilter] = useState<OmzetType[]>(alleOmzetTypes);
  const dagKey = datumLabel(vandaag);

  const verloop = useMemo(() => omzetVerloop(consultant, leesDatum(dagKey)), [consultant, dagKey]);
  const zichtbareTypes = omzetTypes.filter((t) => typeFilter.includes(t.key));
  const typeKeys = zichtbareTypes.map((t) => t.key);

  return (
    <Card className="rounded-xl" data-chart={KLEUR_ID}>
      <ChartStyle id={KLEUR_ID} config={omzetTypeChartConfig} />
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-foreground">Omzet afgelopen 13 periodes</h2>
            {verloop.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {periodeLabel(verloop[0])} t/m {periodeLabel(verloop[verloop.length - 1])}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TypeFilter selected={typeFilter} onChange={setTypeFilter} />
            <div className="flex gap-1">
              <Button variant={weergave === "grafiek" ? "secondary" : "ghost"} size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => setWeergave("grafiek")}>
                <BarChart3 className="h-3.5 w-3.5" />Grafiek
              </Button>
              <Button variant={weergave === "tabel" ? "secondary" : "ghost"} size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => setWeergave("tabel")}>
                <Table2 className="h-3.5 w-3.5" />Tabel
              </Button>
            </div>
          </div>
        </div>

        {zichtbareTypes.length === 0 ? (
          <p className="rounded-lg border border-border px-3 py-6 text-center text-sm text-muted-foreground">Geen type omzet geselecteerd</p>
        ) : weergave === "grafiek" ? (
          <ChartContainer config={omzetTypeChartConfig} className="aspect-auto h-72 w-full">
            <BarChart data={verloop.map((r) => ({ ...r, label: periodeLabel(r) }))} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" fontSize={11} />
              <YAxis tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => `€${Math.round(v / 1000)}k`} />
              <ChartTooltip cursor={{ fillOpacity: 0.4 }} content={<PeriodeTooltip types={typeKeys} />} />
              <ChartLegend content={<ChartLegendContent />} />
              {zichtbareTypes.map((t) => (
                <Bar
                  key={t.key}
                  dataKey={t.key}
                  stackId="omzet"
                  fill={`var(--color-${t.key})`}
                  maxBarSize={40}
                  isAnimationActive={false}
                  shape={(props: StapelProps) => <StapelSegment {...props} type={t.key} types={typeKeys} />}
                />
              ))}
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border text-xs">
            <table className="w-full tabular-nums">
              <thead className="bg-muted/40">
                <tr>
                  <th className="px-3 py-1.5 text-left font-semibold">Periode</th>
                  {zichtbareTypes.map((t) => <th key={t.key} className="px-3 py-1.5 text-right font-semibold">{t.label}</th>)}
                  <th className="px-3 py-1.5 text-right font-semibold">Totaal</th>
                </tr>
              </thead>
              <tbody>
                {verloop.map((r) => (
                  <tr key={`${r.jaar}-${r.periode}`} className="border-t border-border">
                    <td className="px-3 py-1">{periodeLabel(r)}</td>
                    {zichtbareTypes.map((t) => <td key={t.key} className="px-3 py-1 text-right">{omzetMoney.format(r[t.key])}</td>)}
                    <td className="px-3 py-1 text-right font-semibold">{omzetMoney.format(typeKeys.reduce((s, t) => s + r[t], 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
