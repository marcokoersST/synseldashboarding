import { useLayoutEffect, useRef } from "react";
import { ArrowLeftRight, Check, Clock, Phone, Target, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { WatZieIkHier } from "@/components/dashboard/WatZieIkHier";
import { cn } from "@/lib/utils";
import { formatBeltijd, korteNaam, type LaatsteKolom, type RankingKolom, type Selectie } from "@/data/consultantDashboardData";

const getal = (v: number) => v.toLocaleString("nl-NL");

function vergelijkLabel(s: Selectie) {
  return s.modus === "week" ? "t.o.v. vorige week" : s.modus === "periode" ? "t.o.v. vorige periode" : "t.o.v. even lange periode ervoor";
}

function Delta({ delta, label }: { delta: number | null; label: string }) {
  if (delta === null) return <div className="h-4" />;
  const omhoog = delta >= 0;
  const Icoon = omhoog ? TrendingUp : TrendingDown;
  return (
    <div className={cn("flex items-center gap-1 text-[10px]", omhoog ? "text-success" : "text-destructive")}>
      <Icoon className="h-3 w-3" />
      <span>{omhoog ? "+" : ""}{delta}%</span>
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

function Kolom({ kolom, selectie, onWissel }: { kolom: RankingKolom; selectie: Selectie; onWissel?: () => void }) {
  const lijst = useRef<HTMLDivElement>(null);
  const jijRegel = useRef<HTMLDivElement>(null);
  const isBellen = kolom.key === "bellen";

  // Eigen regel in beeld scrollen, zoals live
  useLayoutEffect(() => {
    const box = lijst.current;
    const rij = jijRegel.current;
    if (box && rij) box.scrollTop = Math.max(0, rij.offsetTop - box.clientHeight / 2 + rij.clientHeight / 2);
  }, [kolom]);

  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-border p-3">
      <div className="flex min-h-[30px] items-start justify-between gap-1">
        <div className="text-[10px] font-semibold uppercase leading-tight tracking-wide text-muted-foreground">{kolom.titel}</div>
        {onWissel && (
          <button
            type="button"
            onClick={onWissel}
            aria-label={isBellen ? 'Toon "Niet begonnen"' : "Toon belstatistieken"}
            title={isBellen ? 'Toon "Niet begonnen"' : "Toon belstatistieken"}
            className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeftRight className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="mt-2 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Team</div>
      <div className="flex items-baseline gap-1.5">
        {isBellen && <Phone className="h-3.5 w-3.5 self-center text-success" />}
        <span className={cn("text-2xl font-bold", isBellen ? "text-success" : "text-foreground")}>{getal(kolom.team.waarde)}</span>
        <span className="text-[10px] text-muted-foreground">{kolom.hoofdLabel}</span>
      </div>
      {kolom.team.extra !== undefined && (
        <div className={cn("flex items-center gap-1 text-[10px]", isBellen ? "text-[hsl(215_50%_40%)] dark:text-[hsl(215_60%_70%)]" : "text-success")}>
          {isBellen ? <Clock className="h-3 w-3" /> : <Check className="h-3 w-3" />}
          <span className="font-medium">{isBellen ? formatBeltijd(kolom.team.extra) : getal(kolom.team.extra)}</span>
          <span className="text-muted-foreground">{kolom.extraLabel}</span>
        </div>
      )}
      <Delta delta={kolom.team.delta} label={vergelijkLabel(selectie)} />

      <div className="my-2 border-t border-border" />

      <div className="flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
        <Target className="h-3 w-3" />Jij
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-lg font-bold text-primary">{getal(kolom.jij.waarde)}</span>
        <span className="text-[10px] text-muted-foreground">{kolom.hoofdLabel}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-1 text-[10px] text-muted-foreground">
        {kolom.jij.extra !== undefined && (
          <>
            <span className={cn("inline-flex items-center gap-0.5 font-medium", isBellen ? "text-[hsl(215_50%_40%)] dark:text-[hsl(215_60%_70%)]" : "text-success")}>
              {isBellen ? <Clock className="h-3 w-3" /> : <Check className="h-3 w-3" />}
              {isBellen ? formatBeltijd(kolom.jij.extra) : getal(kolom.jij.extra)}
            </span>
            <span>{kolom.extraLabel}</span>
            <span>·</span>
          </>
        )}
        <span>{kolom.jij.aandeel}% van team</span>
      </div>

      <div ref={lijst} className="relative mt-2 h-[208px] overflow-y-auto [scrollbar-width:thin]">
        {kolom.regels.map((r) => {
          const nul = r.waarde === 0 && !r.isJij;
          return (
            <div
              key={r.naam}
              ref={r.isJij ? jijRegel : undefined}
              className={cn(
                "flex items-center gap-1 rounded px-1 py-1 text-[11px]",
                r.isJij && "border border-primary/40 bg-primary/10 font-semibold",
                nul && "text-muted-foreground/70"
              )}
            >
              <span className="w-5 shrink-0 text-right text-[10px] text-muted-foreground">{r.rang}.</span>
              {r.rang === 1 && r.waarde > 0 && <Trophy className="h-3 w-3 shrink-0 text-yellow-500" />}
              <span className="min-w-0 flex-1 truncate" data-no-translate="true" title={r.naam}>
                {r.rang <= 3 ? r.naam : korteNaam(r.naam)}
              </span>
              {isBellen ? (
                <>
                  <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-success"><Phone className="h-3 w-3" />{getal(r.waarde)}</span>
                  <span className="inline-flex shrink-0 items-center justify-end gap-0.5 text-[10px] text-[hsl(215_50%_40%)] dark:text-[hsl(215_60%_70%)]">
                    <Clock className="h-3 w-3" />{formatBeltijd(r.extra ?? 0)}
                  </span>
                </>
              ) : (
                <>
                  <span className="shrink-0 font-semibold">{getal(r.waarde)}</span>
                  {r.extra !== undefined && (
                    <span className={cn("inline-flex shrink-0 items-center text-[10px]", nul ? "" : "text-success")}>
                      <Check className="h-2.5 w-2.5" />{getal(r.extra)}
                    </span>
                  )}
                  <span
                    className={cn(
                      "shrink-0 text-right text-[10px]",
                      r.ratio?.toon === "rood" ? "text-destructive" : r.ratio?.toon === "oranje" ? "text-orange-500" : "text-muted-foreground"
                    )}
                  >
                    {r.ratio?.tekst ?? ""}
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface TeamRankingKaartProps {
  kolommen: RankingKolom[] | null;
  selectie: Selectie | null;
  selectieLabel: string;
  laatsteKolom: LaatsteKolom;
  onWisselLaatste: () => void;
}

/** Mijn positie binnen het Synsel sales team: zes ranglijsten met het team, jouw cijfers en jouw plek in de lijst */
export function TeamRankingKaart({ kolommen, selectie, selectieLabel, laatsteKolom, onWisselLaatste }: TeamRankingKaartProps) {
  return (
    <Card className="relative rounded-xl">
      <WatZieIkHier
        what="Hoe jij het doet ten opzichte van het hele sales team van Synsel, per activiteit: inschrijvingen, acquisities en voorstellen, gesprekken, intakes, plaatsingen en bellen. Bovenaan het teamtotaal, daaronder jouw cijfers en je plek in de ranglijst."
        insight="Je ziet op welke activiteit je voorloopt en waar je nog terrein kunt winnen. De periode kies je bovenaan de pagina."
      />
      <CardContent className="p-5">
        <div className="mb-4 pr-28">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Trophy className="h-4 w-4 text-primary" />
            Mijn positie binnen het Synsel sales team
          </h2>
          <p className="text-xs text-muted-foreground">
            <span>Jouw ranking binnen het sales team van Synsel</span> · {selectieLabel}
          </p>
        </div>
        {kolommen && selectie ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 min-[1500px]:grid-cols-6">
            {kolommen.map((k) => (
              <Kolom key={k.key} kolom={k} selectie={selectie} onWissel={k.key === laatsteKolom ? onWisselLaatste : undefined} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-border px-3 py-6 text-center text-sm text-muted-foreground">Kies een begin- en einddatum</p>
        )}
      </CardContent>
    </Card>
  );
}
