import { Info } from "lucide-react";
import { ChartStyle } from "@/components/ui/chart";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { omzetTypes, type OmzetType } from "@/data/omzetDashboardVernieuwdData";
import { omzetTypeChartConfig } from "@/components/omzet/omzetTypeKleuren";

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

/** "Telt mee: Jigler · Please · W&S · Margefacturatie · Overname fee", met uitleg per type in een tooltip */
export function OmzetTypenInfo({ className }: { className?: string }) {
  return (
    <div data-chart={KLEUR_ID} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground", className)}>
      <ChartStyle id={KLEUR_ID} config={omzetTypeChartConfig} />
      <span>Telt mee:</span>
      {omzetTypes.map((t) => (
        <span key={t.key} className="inline-flex items-center gap-1.5">
          <Kleur type={t.key} />
          {t.label}
        </span>
      ))}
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
    </div>
  );
}
