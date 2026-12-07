import type { ChartConfig } from "@/components/ui/chart";
import { omzetTypes, type OmzetType } from "@/data/omzetDashboardVernieuwdData";

// Vaste kleur per omzettype (gevalideerd op kleurenblind-veiligheid, licht en donker); de kleur hoort bij het type, niet bij de volgorde
export const TYPE_KLEUR: Record<OmzetType, { light: string; dark: string }> = {
  jigler: { light: "#2a78d6", dark: "#3987e5" },
  please: { light: "#eb6834", dark: "#d95926" },
  ws: { light: "#1baf7a", dark: "#199e70" },
  margefacturatie: { light: "#eda100", dark: "#c98500" },
  overnamefee: { light: "#e87ba4", dark: "#d55181" },
};

export const omzetTypeChartConfig = Object.fromEntries(
  omzetTypes.map((t) => [t.key, { label: t.label, theme: TYPE_KLEUR[t.key] }])
) satisfies ChartConfig;

export const omzetMoney = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

/** "P4 '26" */
export const periodeLabel = (r: { jaar: string; periode: string }) => `${r.periode} '${r.jaar.slice(2)}`;
