import { useSearchParams } from "react-router-dom";
import { ConsultantLayout } from "@/components/consultant/ConsultantLayout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RankingDevInfo } from "@/components/dashboard/RankingDevInfo";
import { FacturatieKaart } from "@/components/omzet-overzicht/FacturatieKaart";
import { HistorischKaart } from "@/components/omzet-overzicht/HistorischKaart";
import { VerloopKaart } from "@/components/omzet-overzicht/VerloopKaart";
import { getOverzichtConsultant, overzichtConsultants } from "@/data/omzetOverzichtData";

/** Nabouw van de omzettegels op analytics.synsel.nl/comparison (Vergelijking), met mockdata */
const OmzetOverzicht = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const consultant = getOverzichtConsultant(Number(searchParams.get("consultantId")));

  const kiesConsultant = (id: string) => {
    const volgende = new URLSearchParams(searchParams);
    volgende.set("consultantId", id);
    setSearchParams(volgende, { replace: true });
  };

  return (
    <ConsultantLayout
      title="Omzet Overzicht"
      subtitle="Facturatie per kandidaat en historische vs. geprojecteerde omzet per consultant"
    >
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Bekijken als</label>
          <Select value={String(consultant.id)} onValueChange={kiesConsultant}>
            <SelectTrigger className="w-52" data-no-translate="true"><SelectValue /></SelectTrigger>
            <SelectContent data-no-translate="true">
              {overzichtConsultants.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.naam}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto">
          <RankingDevInfo
            source="Static, deterministic mock data (omzetOverzichtData.ts), modelled on the two 'Omzet Overzicht' tiles of analytics.synsel.nl/comparison. 8 consultants (names reused from the Omzetdashboard mock, ids 1001–1008) with invented candidates and clients. Each placement has a revenue type, a start date, optional end date, a weekly invoice amount, a potential margin and a status. Invoices are generated per placement per closed ISO week, plus one-off W&S and takeover fees. The 13-period tile reuses the colours, stacked bars and tooltip of the consultant detail in 'Omzet dashboard - vernieuwde versie'."
            filters="Page: 'Bekijken als' picks the consultant and is kept in the URL as ?consultantId= (unknown ids fall back to 1001). Invoicing tile: Periode (default: current period, or P1–P13), Week (current week or W1–W53) or Aangepast (two dates, inclusive; the table and total stay empty until both are filled, swapped dates are corrected). Historical tile: period picker P1 up to the current period, default the current period. 13-period tile: revenue type multi-select (default all five; only affects this tile) and a Grafiek/Tabel toggle. Weeks and periods refer to the current ISO year. Filters are not persisted."
            ranking="Candidate table: potential margin descending, then candidate name A–Z. No other sorting, as in the original."
            calculations={[
              "Revenue types (same keys and colours as the Omzet dashboard): every placement invoices its weekly amount as Jigler (~73%), Please (~15%) or Margefacturatie (~12%, a fixed amount per week without variation or holiday dip). W&S = 2–4 one-off fees per consultant (€ 5.000–€ 13.000) between 2025-06-02 and 2026-12-20; these show up in the candidate table with status 'Won' and the fee as Pot. marge. Overname fee = one-off € 2.500–€ 5.000 in the end week of a placement whose status is 'Overgenomen na detacheringsperiode'. One-off fees follow the same closed-week rule as weekly invoices.",
              "Both original tiles show a 'Telt mee' line under the total / YTD listing the five revenue types (same colours as the charts), with an info tooltip explaining each type.",
              "Totaal gefactureerd, YTD omzet and the 13-period tile all include the five revenue types, so P(n) in the invoicing tile = the P(n) step in the historical chart = the P(n) bar with all types selected.",
              "Omzet afgelopen 13 periodes: the last 13 ISO periods up to and including the current one, crossing the year boundary (e.g. P4 '25–P3 '26). Each bar stacks the selected types; the table shows the same numbers with a total per period. The current period is still running, so its bar is partial.",
              "Periods follow the original: 4 ISO weeks each (P1 = W1–W4 … P12 = W45–W48); P13 runs from W49 to the last ISO week, so it has 5 weeks in years with W53 (2026: 2026-11-30 t/m 2027-01-03).",
              "Invoice per placement per closed ISO week (Mon–Sun), dated on the Sunday: weekly amount × 0.9–1.1 random variation × 0.55 in holiday weeks (W30–W32, W52–W53, W1) × worked weekdays / 5 in the start and end weeks. The running week is not closed yet, so the current week (and the current period until its first week closes) shows € 0, exactly like the original.",
              "Totaal gefactureerd = sum of invoices whose Sunday falls inside the selected range.",
              "Candidate table = placements that overlap the selected range (start ≤ range end and no end date or end ≥ range start). Status is today's status: before the start date '4.2 | Contract getekend' or 'Won', after the end date 'Afgevallen tijdens detacheringsperiode' or 'Overgenomen na detacheringsperiode', otherwise '5 | Momenteel gedetacheerd'. Pot. marge is a fixed mock value per placement (0 for taken-over placements, small for drop-outs).",
              "YTD omzet = cumulative invoices from P1 up to and including the selected period. Werkelijk is drawn up to that period.",
              "Geprojecteerd (dashed) starts at the selected period: average weekly invoicing over the last three periods up to the selected one × the number of weeks of every following period. At the current period only the end point is shown, as in the original.",
              "Best Performer = the other consultant with the highest YTD at the selected period, drawn the same way (solid up to the selected period, dashed projection after it). Jouw positie shows their YTD and your YTD minus theirs.",
              "Known limitation: the mock is built around December 2026; new starts are planned between 2026-11-30 and mid-January 2027, so in other years the tiles show less movement.",
            ]}
            rowCount={consultant.plaatsingen.length}
          />
        </div>
      </div>

      <div className="space-y-6">
        <FacturatieKaart consultant={consultant} />
        <HistorischKaart consultant={consultant} />
        <VerloopKaart consultant={consultant} />
      </div>
    </ConsultantLayout>
  );
};

export default OmzetOverzicht;
