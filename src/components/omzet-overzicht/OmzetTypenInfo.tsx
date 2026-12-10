import { Info } from "lucide-react";
import { ChartStyle } from "@/components/ui/chart";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { alleOmzetTypes, omzetTypes, type OmzetType } from "@/data/omzetDashboardVernieuwdData";
import { omzetTypeChartConfig } from "@/components/omzet/omzetTypeKleuren";
import { formatEuro } from "./formatEuro";

// Typekleuren voor de bolletjes, ook in de tooltip (die staat in een portal, buiten de kaart)
const KLEUR_ID = "omzet-typen-info";

const uitleg: Record<OmzetType, string> = {
  jigler: "Detachering gefactureerd via Jigler",
  please: "Detachering gefactureerd via Please",
  ws: "Eenmalige fee voor werving & selectie",
  margefacturatie: "Vaste marge per week bij margefacturatie",
  overnamefee: "Eenmalige fee als de klant de kandidaat na de detachering overneemt",
};

function Kleur({ type }: { type: OmzetType }) {
  return <span className="inline-block h-2 w-2 shrink-0 rounded-[2px]" style={{ background: `var(--color-${type})` }} />;
}

function procentTekst(deel: number, totaal: number) {
  const pct = (deel / totaal) * 100;
  return deel > 0 && pct < 1 ? "<1%" : `${Math.round(pct)}%`;
}

function UitlegTooltip() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label="Welke omzet telt mee?" className="rounded-full text-muted-foreground transition-colors hover:text-foreground">
          <Info className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent data-chart={KLEUR_ID} align="start" className="max-w-xs p-3 text-xs">
        <p className="mb-2 font-medium">Welke omzet telt mee?</p>
        <ul className="space-y-1.5">
          {omzetTypes.map((t) => (
            <li key={t.key} className="flex items-start gap-2">
              <span className="mt-1"><Kleur type={t.key} /></span>
              <span>
                <span className="font-medium">{t.label}</span>
                <span className="text-muted-foreground"> — </span>
                <span className="text-muted-foreground">{uitleg[t.key]}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 border-t border-border pt-2 text-muted-foreground">
          Bedragen zijn inclusief alle vijf de types. De verdeling per type staat in de tegel Omzet afgelopen 13 periodes.
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

interface OmzetTypenInfoProps {
  className?: string;
  /** Bedrag per type omzet; zonder bedragen alleen de typen die meetellen */
  bedragen?: Record<OmzetType, number> | null;
}

/**
 * Verdeling van een totaal over de vijf omzettypes: per type het bedrag en het aandeel, met een gestapelde balk.
 * Uitleg per type in een tooltip.
 */
export function OmzetTypenInfo({ className, bedragen }: OmzetTypenInfoProps) {
  const totaal = bedragen ? alleOmzetTypes.reduce((som, t) => som + bedragen[t], 0) : 0;

  return (
    <div data-chart={KLEUR_ID} className={cn("space-y-1.5", className)}>
      <ChartStyle id={KLEUR_ID} config={omzetTypeChartConfig} />

      {bedragen && totaal > 0 && (
        <div className="flex h-1.5 w-full max-w-xl overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {omzetTypes.filter((t) => bedragen[t.key] > 0).map((t) => (
            <span
              key={t.key}
              className="h-full"
              style={{ width: `${(bedragen[t.key] / totaal) * 100}%`, background: `var(--color-${t.key})` }}
              title={`${t.label}: ${formatEuro(bedragen[t.key])} (${procentTekst(bedragen[t.key], totaal)})`}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span>{bedragen ? "Waarvan:" : "Telt mee:"}</span>
        {omzetTypes.map((t) => (
          <span key={t.key} className={cn("inline-flex items-center gap-1.5", bedragen && bedragen[t.key] === 0 && "opacity-60")}>
            <Kleur type={t.key} />
            <span>{t.label}</span>
            {bedragen && (
              <>
                <span className="font-semibold text-foreground">{formatEuro(bedragen[t.key])}</span>
                {totaal > 0 && <span>({procentTekst(bedragen[t.key], totaal)})</span>}
              </>
            )}
          </span>
        ))}
        <UitlegTooltip />
      </div>
    </div>
  );
}
