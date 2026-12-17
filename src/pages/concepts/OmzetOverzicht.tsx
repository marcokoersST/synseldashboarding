import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageSquare, Target } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { RankingDevInfo } from "@/components/dashboard/RankingDevInfo";
import { DashboardFilterBalk, type DashboardFilters } from "@/components/omzet-overzicht/DashboardFilterBalk";
import { TeamRankingKaart } from "@/components/omzet-overzicht/TeamRankingKaart";
import { OntwikkeldoelenKaart } from "@/components/omzet-overzicht/OntwikkeldoelenKaart";
import { PlaatsingenKaart } from "@/components/omzet-overzicht/PlaatsingenKaart";
import { VoortgangKaart } from "@/components/omzet-overzicht/VoortgangKaart";
import { FacturatieKaart } from "@/components/omzet-overzicht/FacturatieKaart";
import { HistorischKaart } from "@/components/omzet-overzicht/HistorischKaart";
import { VerloopKaart } from "@/components/omzet-overzicht/VerloopKaart";
import { boekjaar, getOverzichtConsultant, overzichtConsultants, periodeVanDatum, weekNummer } from "@/data/omzetOverzichtData";
import { forecastDoelen, ranglijsten, salesTeam, selectieLabel, type LaatsteKolom, type Selectie } from "@/data/consultantDashboardData";
import { useLanguage } from "@/contexts/LanguageContext";
import { localeFor, type AppLanguage } from "@/lib/translations";

const weekdagen = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"];
const maanden = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/** "Donderdag 10 December 2026", zoals live; in andere talen de datumnotatie van die taal */
function langeDatum(d: Date, taal: AppLanguage) {
  if (taal !== "nl") {
    const tekst = d.toLocaleDateString(localeFor(taal), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return tekst.charAt(0).toUpperCase() + tekst.slice(1);
  }
  const maand = maanden[d.getMonth()];
  return `${weekdagen[d.getDay()]} ${d.getDate()} ${maand.charAt(0).toUpperCase()}${maand.slice(1)} ${d.getFullYear()}`;
}

/** Nabouw van het persoonlijke consultantdashboard op analytics.synsel.nl/comparison (Vergelijking), met mockdata */
const OmzetOverzicht = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const consultant = getOverzichtConsultant(Number(searchParams.get("consultantId")));
  const { language } = useLanguage();

  const vandaag = useMemo(() => new Date(), []);
  const huidigJaar = boekjaar(vandaag);
  const huidigeWeek = weekNummer(vandaag);
  const huidigePeriode = periodeVanDatum(vandaag);
  const [filters, setFilters] = useState<DashboardFilters>({
    jaar: huidigJaar, modus: "periode", week: huidigeWeek, periode: huidigePeriode, van: "", tot: "",
  });

  const selectie: Selectie | null = filters.modus === "week"
    ? { modus: "week", jaar: filters.jaar, week: filters.week }
    : filters.modus === "periode"
    ? { modus: "periode", jaar: filters.jaar, periode: filters.periode }
    : filters.van && filters.tot ? { modus: "aangepast", van: filters.van, tot: filters.tot } : null;
  const selectieSleutel = selectie ? JSON.stringify(selectie) : "";
  // Zoals live: ?callStatistics=false toont "Niet begonnen" in plaats van de belstatistieken
  const laatsteKolom: LaatsteKolom = searchParams.get("callStatistics") === "false" ? "nietBegonnen" : "bellen";
  const kolommen = useMemo(
    () => (selectieSleutel ? ranglijsten(consultant.naam, JSON.parse(selectieSleutel) as Selectie, vandaag, laatsteKolom) : null),
    [consultant.naam, selectieSleutel, vandaag, laatsteKolom]
  );
  const wisselLaatsteKolom = () => {
    const volgende = new URLSearchParams(searchParams);
    if (laatsteKolom === "bellen") volgende.set("callStatistics", "false");
    else volgende.delete("callStatistics");
    setSearchParams(volgende, { replace: true });
  };
  const forecast = forecastDoelen(consultant);

  const kiesConsultant = (id: string) => {
    const volgende = new URLSearchParams(searchParams);
    volgende.set("consultantId", id);
    setSearchParams(volgende, { replace: true });
  };

  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            <span>Welkom terug,</span> <span className="text-primary" data-no-translate="true">{consultant.naam.split(" ")[0]}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground" data-no-translate="true">{langeDatum(vandaag, language)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex cursor-default items-center gap-2 rounded-lg border border-border bg-card px-3 py-2" aria-label="Forecast Doelen (alleen-lezen)">
                <Target className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-medium text-foreground">€ {forecast.omzet.toLocaleString("nl-NL")}</span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">{forecast.plaatsingen} pl.</span>
              </div>
            </TooltipTrigger>
            <TooltipContent align="end" className="max-w-[240px] text-xs">
              Forecast doelen voor de lopende periode: omzet en aantal plaatsingen (alleen-lezen).
            </TooltipContent>
          </Tooltip>
          <RankingDevInfo
            source="Static, deterministic mock data (omzetOverzichtData.ts + consultantDashboardData.ts), modelled on the consultant page analytics.synsel.nl/comparison (Vergelijking): team ranking, the three Omzet Overzicht tiles, development goals, placements & contractors, salary and bonus progress. 8 consultants (names reused from the Omzetdashboard mock, ids 1001–1008) with invented candidates and clients. Each placement has a revenue type, a start date, optional end date, a weekly invoice amount, a potential margin and a status. Invoices are generated per placement per closed ISO week, plus one-off W&S and takeover fees. The 13-period tile reuses the colours, stacked bars and tooltip of the consultant detail in 'Omzet dashboard - vernieuwde versie'."
            filters="Page filter bar (as live): year (current ISO year and the two before), Week / Periode / Aangepast with the week, period or two dates, and the consultant ('Bekijken als', kept in the URL as ?consultantId=, unknown ids fall back to 1001). Year/week/period/dates only drive the team ranking; the other tiles have their own controls, as in the original. Default: Periode, current period. Placements tile: period picker P1 up to the current period (counts only). Invoicing tile: Periode (default: current period, or P1–P13), Week (current week or W1–W53) or Aangepast (two dates, inclusive; the table and total stay empty until both are filled, swapped dates are corrected). Historical tile: period picker P1 up to the current period, default the current period. 13-period tile: revenue type multi-select (default all five; only affects this tile) and a Grafiek/Tabel toggle. Weeks and periods refer to the current ISO year. Filters are not persisted."
            ranking="Candidate table: potential margin descending, then candidate name A–Z. No other sorting, as in the original."
            calculations={[
              "Team ranking: 36 team members = the 8 consultants with revenue data + active names from the ranglijsten mock. Activity is generated per ISO week per member (fixed per name, year and week; x0.4 in holiday weeks); a period is the sum of its weeks, Aangepast counts the weeks whose Thursday falls in the range. Like the rest of the page it runs up to today: weeks after today are empty, the running week counts pro rata of the elapsed working days and placements only with a start date up to today (so the ranking's detachering in the current period = Starters in the placements tile). Plaatsingen/detachering of the 8 consultants = their real placement starts (W&S counts as plaatsing, not as detachering).",
              "Ranking columns: TEAM = sum of all 36 rows, delta vs the previous week / period (also across the year boundary) / an equally long range before. JIJ % = own value / TEAM. Rows sorted descending, ties A-Z; top 3 with full name, others shortened (Bas d. R.). Ratios as live: Inschrijvingen gedaan/op naam %, Acquisities x voorstellen per afgeronde acquisitie (orange above x25, red above x40), Gesprekken gesprekken/uitnodigingen %, Intakes vs previous period % (red below 100%), Plaatsingen detachering/plaatsingen %. Belstatistieken (gemengd) = calls and call time, in and out together (assumption; the live switch on that column is not rebuilt).",
              "Plaatsingen & Gedetacheerden: YTD = placements with a start date from the start of the ISO year up to today (future starts not yet counted): Detavast = Jigler/Please, Marge Fac = Margefacturatie, W&S (Margefacturatie always before W&S). Detachering per periode (W&S excluded): starters and afvallers with a start/end date in the period up to today, gedetacheerden = active at the end of the period or today. The line shows gedetacheerden P1 up to now. Actieve gedetacheerden = running placements today (same people as in the invoicing table), soonest end date first; afvallers komende 4 weken = end date within 28 days after today.",
              "Doelen & Projecties: Huidige omzet (13 per.) = sum of the 13-period tile (= YTD in P13). Salary steps (mock): EUR 3.000/month, 3.500 from 500.000 (stap 1), 4.000 from 650.000, 4.500 from 800.000, 5.000 from 1.000.000; progress = omzet / next step from 0 (as live). Period bonus on the margin of the last completed period (revenue = margin in this mock): 10k = 200, 20k = 300, 30k = 400 (live), 40k = 500, 50k = 700, 60k = 1.000; target bonus on YTD margin: 250k = 1.000, 500k = 3.000, 750k = 7.500, 1M = 15.000.",
              "Persoonlijke Ontwikkeldoelen: read-only mock; the default consultant has none (Nog geen doelen., as live), the others 3-5 goals.",
              "Header chip 'Forecast Doelen (alleen-lezen)', as live: the consultant's forecast goals for the running period, revenue and number of placements. Mock: 2-6 placements per consultant at about EUR 9.000-11.000 each, fixed per consultant.",
              "Last ranking column: the switch button (as live) toggles between Belstatistieken and Niet begonnen (candidates who signed but did not start; mock: rare, about 1 per team per period). The choice is kept in the URL as ?callStatistics=false, like the original.",
              "Plaatsingen & Gedetacheerden has a list/chart switch (as live). Afvallers = placements that ended with status 'Afgevallen tijdens detacheringsperiode'; gestopt = all placements that ended in the period (also taken over). Chart view: gedetacheerden per period up to the selected period (Werkelijk), then a dotted Prognose (average growth over the last three periods, not below 0), Core Lane 24 and Fast Lane 36 (fixed, as live) and the other consultant with the most gedetacheerden in the selected period (Best Perf., dashed after the selected period). Jouw positie shows each line's value and your difference to it.",
              "Revenue types (same keys and colours as the Omzet dashboard): every placement invoices its weekly amount as Jigler (~73%), Please (~15%) or Margefacturatie (~12%, a fixed amount per week without variation or holiday dip). W&S = 2–4 one-off fees per consultant (€ 5.000–€ 13.000) between 2025-06-02 and 2026-12-20; these show up in the candidate table with status 'Won' and the fee as Pot. marge. Overname fee = one-off € 2.500–€ 5.000 in the end week of a placement whose status is 'Overgenomen na detacheringsperiode'. One-off fees follow the same closed-week rule as weekly invoices.",
              "Under Totaal gefactureerd and YTD omzet a 'Waarvan' line splits the amount over the five revenue types: amount and share per type plus a thin stacked bar (same colours as the charts); the five amounts always add up to the total. Without a range (Aangepast, no dates yet) it only lists the types. An info tooltip explains each type.",
              "Totaal gefactureerd, YTD omzet and the 13-period tile all include the five revenue types, so P(n) in the invoicing tile = the P(n) step in the historical chart = the P(n) bar with all types selected.",
              "Omzet afgelopen 13 periodes: the last 13 ISO periods up to and including the current one, crossing the year boundary (e.g. P4 '25–P3 '26). Each bar stacks the selected types; the table shows the same numbers with a total per period. The current period is still running, so its bar is partial.",
              "Periods follow the original: 4 ISO weeks each (P1 = W1–W4 … P12 = W45–W48); P13 runs from W49 to the last ISO week, so it has 5 weeks in years with W53 (2026: 2026-11-30 t/m 2027-01-03).",
              "Invoice per placement per closed ISO week (Mon–Sun), dated on the Sunday: weekly amount × 0.9–1.1 random variation × 0.55 in holiday weeks (W30–W32, W52–W53, W1) × worked weekdays / 5 in the start and end weeks. The running week is not closed yet, so the current week (and the current period until its first week closes) shows € 0, exactly like the original.",
              "Totaal gefactureerd = sum of invoices whose Sunday falls inside the selected range.",
              "Candidate table = placements that overlap the selected range (start ≤ range end and no end date or end ≥ range start), plus placements that still have an invoice in the range (e.g. the last week or a takeover fee after the end date). Gefactureerd in geselecteerde periode = invoices of that deal whose Sunday falls in the range; the column always adds up to Totaal gefactureerd. Status is today's status: before the start date '4.2 | Contract getekend' or 'Won', after the end date 'Afgevallen tijdens detacheringsperiode' or 'Overgenomen na detacheringsperiode', otherwise '5 | Momenteel gedetacheerd'. Pot. marge is a fixed mock value per placement (0 for taken-over placements, small for drop-outs).",
              "YTD omzet = cumulative invoices from P1 up to and including the selected period. Werkelijk is drawn up to that period.",
              "Geprojecteerd (dashed) starts at the selected period: average weekly invoicing over the last three periods up to the selected one × the number of weeks of every following period. At the current period only the end point is shown, as in the original.",
              "Best Performer = the other consultant with the highest YTD at the selected period, drawn the same way (solid up to the selected period, dashed projection after it). Jouw positie shows their YTD and your YTD minus theirs.",
              "Known limitation: the mock is built around December 2026; new starts are planned between 2026-11-30 and mid-January 2027, so in other years the tiles show less movement.",
            ]}
            rowCount={salesTeam.length}
          />
        </div>
      </div>

      <DashboardFilterBalk
        filters={filters}
        onChange={setFilters}
        jaren={[huidigJaar, huidigJaar - 1, huidigJaar - 2]}
        huidigJaar={huidigJaar}
        huidigeWeek={huidigeWeek}
        huidigePeriode={huidigePeriode}
        consultants={overzichtConsultants}
        consultant={consultant}
        onConsultant={kiesConsultant}
      />

      <div className="space-y-6">
        <TeamRankingKaart
          kolommen={kolommen}
          selectie={selectie}
          selectieLabel={selectie ? selectieLabel(selectie) : "—"}
          laatsteKolom={laatsteKolom}
          onWisselLaatste={wisselLaatsteKolom}
        />
        <FacturatieKaart consultant={consultant} />
        <HistorischKaart consultant={consultant} />
        <VerloopKaart consultant={consultant} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <OntwikkeldoelenKaart consultant={consultant} />
          <PlaatsingenKaart consultant={consultant} />
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Doelen & Projecties (3 maanden)</h2>
          <VoortgangKaart consultant={consultant} />
        </div>

        <Card className="rounded-xl">
          <CardContent className="flex items-start gap-3 p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </span>
            <p className="text-sm text-muted-foreground">
              Dit zijn de eerste inzichten die ons Data Development Team voor jou als consultant heeft ontwikkeld. In de toekomst voegen we meer tegels met nieuwe inzichten toe. Mis je iets specifieks of heb je bepaalde datawensen die jou helpen in je werk als consultant? Geef je feedback door aan het Data Development Team.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default OmzetOverzicht;
