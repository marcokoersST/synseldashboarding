import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { periodeNummers, wekenInJaar, type OverzichtConsultant } from "@/data/omzetOverzichtData";

export type FilterModus = "week" | "periode" | "aangepast";

export interface DashboardFilters {
  jaar: number;
  modus: FilterModus;
  week: number;
  periode: number;
  van: string;
  tot: string;
}

interface DashboardFilterBalkProps {
  filters: DashboardFilters;
  onChange: (f: DashboardFilters) => void;
  jaren: number[];
  huidigJaar: number;
  huidigeWeek: number;
  huidigePeriode: number;
  consultants: OverzichtConsultant[];
  consultant: OverzichtConsultant;
  onConsultant: (id: string) => void;
}

const modi: { key: FilterModus; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "periode", label: "Periode" },
  { key: "aangepast", label: "Aangepast" },
];

/** Filterbalk bovenaan de pagina, zoals live: jaar, week/periode/aangepast, de week of periode en "Bekijken als" */
export function DashboardFilterBalk({
  filters, onChange, jaren, huidigJaar, huidigeWeek, huidigePeriode, consultants, consultant, onConsultant,
}: DashboardFilterBalkProps) {
  const zet = (deel: Partial<DashboardFilters>) => onChange({ ...filters, ...deel });
  const isHuidigJaar = filters.jaar === huidigJaar;
  const maxWeek = isHuidigJaar ? huidigeWeek : wekenInJaar(filters.jaar);
  const maxPeriode = isHuidigJaar ? huidigePeriode : 13;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <Select
        value={String(filters.jaar)}
        onValueChange={(v) => {
          const jaar = Number(v);
          const huidig = jaar === huidigJaar;
          zet({ jaar, week: huidig ? huidigeWeek : Math.min(filters.week, wekenInJaar(jaar)), periode: huidig ? huidigePeriode : filters.periode });
        }}
      >
        <SelectTrigger className="h-9 w-32 bg-card text-sm" aria-label="Jaar">
          <span className="text-muted-foreground">Jaar:</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {jaren.map((j) => <SelectItem key={j} value={String(j)}>{j}</SelectItem>)}
        </SelectContent>
      </Select>

      <div className="inline-flex rounded-md border border-border bg-card p-0.5">
        {modi.map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => zet({ modus: m.key })}
            className={cn(
              "rounded px-3 py-1.5 text-xs font-medium transition-colors",
              filters.modus === m.key ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {filters.modus === "week" && (
        <Select value={String(Math.min(filters.week, maxWeek))} onValueChange={(v) => zet({ week: Number(v) })}>
          <SelectTrigger className="h-9 w-24 bg-card text-sm" aria-label="Week"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Array.from({ length: maxWeek }, (_, i) => maxWeek - i).map((w) => (
              <SelectItem key={w} value={String(w)}>{`W${w}`}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {filters.modus === "periode" && (
        <Select value={String(Math.min(filters.periode, maxPeriode))} onValueChange={(v) => zet({ periode: Number(v) })}>
          <SelectTrigger className="h-9 w-24 bg-card text-sm" aria-label="Periode"><SelectValue /></SelectTrigger>
          <SelectContent>
            {periodeNummers.filter((p) => p <= maxPeriode).reverse().map((p) => (
              <SelectItem key={p} value={String(p)}>{`P${p}`}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {filters.modus === "aangepast" && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Input type="date" value={filters.van} onChange={(e) => zet({ van: e.target.value })} className="h-9 w-40 bg-card text-xs" aria-label="Begindatum" />
          <span>t/m</span>
          <Input type="date" value={filters.tot} onChange={(e) => zet({ tot: e.target.value })} className="h-9 w-40 bg-card text-xs" aria-label="Einddatum" />
        </div>
      )}

      <Select value={String(consultant.id)} onValueChange={onConsultant}>
        <SelectTrigger className="h-9 w-52 bg-card text-sm" data-no-translate="true" aria-label="Consultant">
          <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="flex-1 truncate text-left"><SelectValue /></span>
        </SelectTrigger>
        <SelectContent data-no-translate="true">
          {consultants.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.naam}</SelectItem>)}
        </SelectContent>
      </Select>

      <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
        <span>Bekijken als:</span> <span className="font-medium text-foreground" data-no-translate="true">{consultant.naam}</span>
      </span>
    </div>
  );
}
