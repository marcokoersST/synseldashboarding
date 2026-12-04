import { useSearchParams } from "react-router-dom";
import { ConsultantLayout } from "@/components/consultant/ConsultantLayout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RankingDevInfo } from "@/components/dashboard/RankingDevInfo";
import { FacturatieKaart } from "@/components/omzet-overzicht/FacturatieKaart";
import { HistorischKaart } from "@/components/omzet-overzicht/HistorischKaart";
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
            source="Static, deterministic mock data (omzetOverzichtData.ts), modelled on the two 'Omzet Overzicht' tiles of analytics.synsel.nl/comparison. 8 consultants (names reused from the Omzetdashboard mock, ids 1001–1008) with invented candidates and clients. Each placement has a start date, optional end date, a weekly invoice amount, a potential margin and a status. Invoices are generated per placement per closed ISO week."
            filters="Page: 'Bekijken als' picks the consultant and is kept in the URL as ?consultantId= (unknown ids fall back to 1001). Invoicing tile: Week (current week or W1–W53), Periode (current period or P1–P13) or Aangepast (two dates, inclusive; the table and total stay empty until both are filled, swapped dates are corrected). Historical tile: period picker P1 up to the current period, default the current period. Weeks and periods refer to the current ISO year. Filters are not persisted."
            ranking="Candidate table: potential margin descending, then candidate name A–Z. No other sorting, as in the original."
            calculations={[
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
      </div>
    </ConsultantLayout>
  );
};

export default OmzetOverzicht;
