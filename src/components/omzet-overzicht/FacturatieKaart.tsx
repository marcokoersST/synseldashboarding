import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  boekjaar, datumLabel, kandidatenInBereik, leesDatum, periodeBereik, periodeNummers, periodeVanDatum,
  gefactureerdPerType, totaalGefactureerd, weekBereik, weekVanDatum, wekenInJaar, type Bereik, type OverzichtConsultant,
} from "@/data/omzetOverzichtData";
import { formatEuro } from "./formatEuro";
import { OmzetTypenInfo } from "./OmzetTypenInfo";

type Modus = "week" | "periode" | "aangepast";

const modi: { key: Modus; label: string }[] = [
  { key: "week", label: "Week" },
  { key: "periode", label: "Periode" },
  { key: "aangepast", label: "Aangepast" },
];

interface FacturatieKaartProps {
  consultant: OverzichtConsultant;
  vandaag?: Date;
}

/** Omzet Overzicht · Facturatie per kandidaat: totaal gefactureerd en kandidaten voor een week, periode of eigen datumbereik */
export function FacturatieKaart({ consultant, vandaag = new Date() }: FacturatieKaartProps) {
  const [modus, setModus] = useState<Modus>("periode");
  const [week, setWeek] = useState("huidig");
  const [periode, setPeriode] = useState("huidig");
  const [van, setVan] = useState("");
  const [tot, setTot] = useState("");

  const jaar = boekjaar(vandaag);
  const dagKey = datumLabel(vandaag);

  const bereik: Bereik | null = useMemo(() => {
    const d = leesDatum(dagKey);
    if (modus === "week") return week === "huidig" ? weekVanDatum(d) : weekBereik(jaar, Number(week));
    if (modus === "periode") return periodeBereik(jaar, periode === "huidig" ? periodeVanDatum(d) : Number(periode));
    if (!van || !tot) return null;
    const [a, b] = van <= tot ? [van, tot] : [tot, van];
    return { van: leesDatum(a), tot: leesDatum(b) };
  }, [modus, week, periode, van, tot, jaar, dagKey]);

  const totaal = useMemo(
    () => (bereik ? totaalGefactureerd(consultant, bereik, leesDatum(dagKey)) : null),
    [consultant, bereik, dagKey]
  );
  const perType = useMemo(
    () => (bereik ? gefactureerdPerType(consultant, bereik, leesDatum(dagKey)) : null),
    [consultant, bereik, dagKey]
  );
  const rijen = useMemo(
    () => (bereik ? kandidatenInBereik(consultant, bereik, leesDatum(dagKey)) : []),
    [consultant, bereik, dagKey]
  );

  return (
    <Card className="rounded-xl">
      <CardContent className="space-y-4 p-5">
        <div>
          <h2 className="text-sm font-medium text-foreground">Omzet Overzicht</h2>
          <p className="text-xs text-muted-foreground">Facturatie per kandidaat</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md bg-muted/60 p-0.5">
            {modi.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setModus(m.key)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  modus === m.key ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          {modus === "week" && (
            <Select value={week} onValueChange={setWeek}>
              <SelectTrigger className="h-8 w-36 text-xs" aria-label="Week"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="huidig">Huidige week</SelectItem>
                {Array.from({ length: wekenInJaar(jaar) }, (_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1)}>{`W${i + 1}`}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {modus === "periode" && (
            <Select value={periode} onValueChange={setPeriode}>
              <SelectTrigger className="h-8 w-40 text-xs" aria-label="Periode"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="huidig">Huidige periode</SelectItem>
                {periodeNummers.map((p) => (
                  <SelectItem key={p} value={String(p)}>{`P${p}`}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {modus === "aangepast" && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Input type="date" value={van} onChange={(e) => setVan(e.target.value)} className="h-8 w-40 text-xs" aria-label="Begindatum" />
              <span>t/m</span>
              <Input type="date" value={tot} onChange={(e) => setTot(e.target.value)} className="h-8 w-40 text-xs" aria-label="Einddatum" />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-1 rounded-lg bg-muted/40 px-4 py-3">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Totaal gefactureerd</div>
            <div className="text-2xl font-bold text-foreground">{totaal === null ? "—" : formatEuro(totaal)}</div>
          </div>
          {bereik ? (
            <div className="text-xs text-muted-foreground">
              {datumLabel(bereik.van)} t/m {datumLabel(bereik.tot)}
            </div>
          ) : (
            <div className="text-xs text-muted-foreground">Kies een begin- en einddatum</div>
          )}
          <OmzetTypenInfo className="basis-full pt-1" bedragen={perType} />
        </div>

        {bereik && (
          <div className="max-h-[340px] overflow-auto rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 z-10 bg-card">
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-3 py-2.5 font-normal">Kandidaat</th>
                  <th className="px-3 py-2.5 font-normal">Klant</th>
                  <th className="px-3 py-2.5 font-normal">Status</th>
                  <th className="px-3 py-2.5 text-right font-normal">Gefactureerd in geselecteerde periode</th>
                  <th className="px-3 py-2.5 text-right font-normal">Pot. marge</th>
                </tr>
              </thead>
              <tbody>
                {rijen.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Geen kandidaten in deze periode</td>
                  </tr>
                ) : (
                  rijen.map((r) => (
                    <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-muted/30">
                      <td className="px-3 py-2.5 text-foreground" data-no-translate="true">{r.kandidaat}</td>
                      <td className="px-3 py-2.5 text-[hsl(215_35%_45%)] dark:text-[hsl(215_45%_70%)]" data-no-translate="true">{r.klant}</td>
                      <td className="px-3 py-2.5 text-[hsl(215_35%_45%)] dark:text-[hsl(215_45%_70%)]">{r.status}</td>
                      <td className={`whitespace-nowrap px-3 py-2.5 text-right ${r.gefactureerd > 0 ? "text-foreground" : "text-muted-foreground"}`}>{formatEuro(r.gefactureerd)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold text-foreground">{formatEuro(r.potMarge)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
