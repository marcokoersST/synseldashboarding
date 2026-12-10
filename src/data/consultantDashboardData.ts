// Persoonlijk consultantdashboard (Concepts, pagina Omzet Overzicht): mockdata voor de tegels naast de omzettegels,
// nagebouwd van analytics.synsel.nl/comparison. Bouwt voort op omzetOverzichtData, zodat plaatsingen, omzet en
// voortgang per consultant met elkaar kloppen. Alles is deterministisch en "vandaag" is overal in te geven.
import { addDays, differenceInCalendarDays, getISODay, startOfDay } from "date-fns";
import { allConsultantsList, formatBeltijd } from "@/data/ranglijstenData";
import { alleOmzetTypes } from "@/data/omzetDashboardVernieuwdData";
import {
  boekjaar, datumLabel, leesDatum, omzetVerloop, weekBereik, overzichtConsultants, periodeBereik, periodeVanDatum, plaatsingStatus,
  wekenInJaar, weekNummer, type OverzichtConsultant, type Plaatsing,
} from "@/data/omzetOverzichtData";

export { formatBeltijd };

// ─── Deterministische random (zelfde opzet als omzetOverzichtData) ────────────
function hash(tekst: string) {
  let h = 2166136261;
  for (let i = 0; i < tekst.length; i++) {
    h ^= tekst.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Het sales team ───────────────────────────────────────────────────────────
export interface TeamLid {
  naam: string;
  consultant: OverzichtConsultant | null; // de 8 consultants met omzetdata; de rest alleen activiteit
}

const TEAM_GROOTTE = 36;

/** De 8 consultants met omzetdata plus actieve namen uit de ranglijsten-mock, samen 36 (zoals het live team) */
export const salesTeam: TeamLid[] = (() => {
  const leden: TeamLid[] = overzichtConsultants.map((c) => ({ naam: c.naam, consultant: c }));
  const bekend = new Set(leden.map((l) => l.naam));
  for (const c of allConsultantsList) {
    if (leden.length >= TEAM_GROOTTE) break;
    if (!c.isActive || bekend.has(c.fullName)) continue;
    bekend.add(c.fullName);
    leden.push({ naam: c.fullName, consultant: null });
  }
  return leden.sort((a, b) => a.naam.localeCompare(b.naam));
})();

/** "Bas d. R.", "Kaylee v.d. B." — zoals in de live ranglijsten */
export function korteNaam(naam: string): string {
  const delen = naam.split(" ");
  if (delen.length < 2) return naam;
  const tussen = delen.slice(1, -1).map((d) => `${d.charAt(0)}.`).join("");
  return `${delen[0]} ${tussen ? `${tussen} ` : ""}${delen[delen.length - 1].charAt(0)}.`;
}

// ─── Activiteit per ISO-week ──────────────────────────────────────────────────
export interface Activiteit {
  opNaam: number; // inschrijvingen op naam
  gedaan: number; // inschrijvingen gedaan
  acquisities: number; // afgeronde acquisities
  voorstellen: number;
  gesprekken: number;
  uitnodigingen: number;
  intakes: number;
  plaatsingen: number;
  detachering: number;
  telefoontjes: number;
  beltijd: number; // minuten
  nietBegonnen: number; // getekend maar niet aan de detachering begonnen
}

const LEEG: Activiteit = {
  opNaam: 0, gedaan: 0, acquisities: 0, voorstellen: 0, gesprekken: 0, uitnodigingen: 0,
  intakes: 0, plaatsingen: 0, detachering: 0, telefoontjes: 0, beltijd: 0, nietBegonnen: 0,
};

function isVakantieweek(week: number) {
  return (week >= 30 && week <= 32) || week >= 52 || week === 1;
}

function weekVanMaandag(maandag: Date) {
  return `${boekjaar(maandag)}-${weekNummer(maandag)}`;
}

/** Plaatsingen per week voor de 8 consultants met omzetdata: het aantal starts (W&S telt als plaatsing, niet als detachering) */
const startsCache = new Map<string, Map<string, { plaatsingen: number; detachering: number }>>();
function startsPerWeek(c: OverzichtConsultant) {
  const bewaard = startsCache.get(String(c.id));
  if (bewaard) return bewaard;
  const perWeek = new Map<string, { plaatsingen: number; detachering: number }>();
  c.plaatsingen.forEach((p) => {
    const start = leesDatum(p.startdatum);
    const key = weekVanMaandag(addDays(start, 1 - getISODay(start)));
    const rij = perWeek.get(key) ?? { plaatsingen: 0, detachering: 0 };
    rij.plaatsingen += 1;
    if (p.omzetType !== "ws") rij.detachering += 1;
    perWeek.set(key, rij);
  });
  startsCache.set(String(c.id), perWeek);
  return perWeek;
}

/** Starts (en W&S-fees) van een consultant tussen twee data, beide inclusief */
function startsTussen(c: OverzichtConsultant, van: Date, tot: Date) {
  const binnen = c.plaatsingen.filter((p) => {
    const start = leesDatum(p.startdatum);
    return start >= van && start <= tot;
  });
  return { plaatsingen: binnen.length, detachering: binnen.filter((p) => p.omzetType !== "ws").length };
}

const activiteitCache = new Map<string, Activiteit>();

/**
 * Activiteit van één teamlid in één ISO-week; vast per naam, jaar en week.
 * Net als de rest van de pagina loopt het t/m vandaag: weken na vandaag zijn leeg, de lopende week telt naar rato
 * van de verstreken werkdagen en plaatsingen alleen met een startdatum t/m vandaag.
 */
export function activiteitInWeek(lid: TeamLid, jaar: number, week: number, vandaag = new Date()): Activiteit {
  const basis = `${lid.naam}|${jaar}|${week}`;
  const maandag = weekBereik(jaar, week).van;
  const dag = startOfDay(vandaag);
  if (maandag > dag) return LEEG;
  const lopend = dag <= addDays(maandag, 6);
  const sleutel = lopend ? `${basis}|${datumLabel(dag)}` : basis;
  const bewaard = activiteitCache.get(sleutel);
  if (bewaard) return bewaard;

  const niveau = 0.45 + mulberry32(hash(`${lid.naam}|niveau`))() * 1.1;
  const r = mulberry32(hash(basis));
  const deelVanWeek = lopend ? Math.min(5, getISODay(dag)) / 5 : 1;
  const f = niveau * (isVakantieweek(week) ? 0.4 : 1) * deelVanWeek;
  const opNaam = Math.round((2 + r() * 8) * f);
  const uitnodigingen = Math.round((0.2 + r() * 1.3) * f);
  const telefoontjes = Math.round((15 + r() * 45) * f);

  // Consultants met omzetdata: plaatsingen = hun echte starts; de rest een kleine kans per week
  const kansPlaatsing = r();
  const kansDetachering = r();
  const starts = !lid.consultant
    ? undefined
    : lopend
    ? startsTussen(lid.consultant, maandag, dag)
    : startsPerWeek(lid.consultant).get(`${jaar}-${week}`);
  const plaatsingen = lid.consultant ? starts?.plaatsingen ?? 0 : kansPlaatsing < 0.07 * niveau * deelVanWeek ? 1 : 0;
  const detachering = lid.consultant ? starts?.detachering ?? 0 : plaatsingen && kansDetachering < 0.8 ? 1 : 0;

  const activiteit: Activiteit = {
    opNaam,
    gedaan: Math.round(opNaam * (0.2 + r() * 0.5)),
    acquisities: r() < 0.22 * niveau ? 1 : 0,
    voorstellen: Math.round((4 + r() * 30) * f),
    uitnodigingen,
    gesprekken: Math.round(uitnodigingen * (0.5 + r() * 0.9)),
    intakes: Math.round((0.2 + r() * 1.8) * f),
    plaatsingen,
    detachering,
    telefoontjes,
    beltijd: Math.round(telefoontjes * (1.5 + r() * 3.5)),
    nietBegonnen: r() < 0.012 * niveau * deelVanWeek ? 1 : 0,
  };
  activiteitCache.set(sleutel, activiteit);
  return activiteit;
}

function optellen(a: Activiteit, b: Activiteit): Activiteit {
  return Object.fromEntries(Object.keys(a).map((k) => [k, a[k as keyof Activiteit] + b[k as keyof Activiteit]])) as unknown as Activiteit;
}

// ─── Selectie: week, periode of eigen bereik ─────────────────────────────────
export type Selectie =
  | { modus: "week"; jaar: number; week: number }
  | { modus: "periode"; jaar: number; periode: number }
  | { modus: "aangepast"; van: string; tot: string }; // yyyy-MM-dd

interface WeekSleutel { jaar: number; week: number }

/** De ISO-weken van een selectie; bij een eigen bereik telt een week als zijn donderdag erin valt */
export function wekenVanSelectie(s: Selectie): WeekSleutel[] {
  if (s.modus === "week") return [{ jaar: s.jaar, week: s.week }];
  if (s.modus === "periode") {
    const laatste = s.periode === 13 ? wekenInJaar(s.jaar) : s.periode * 4;
    return Array.from({ length: laatste - (s.periode - 1) * 4 }, (_, i) => ({ jaar: s.jaar, week: (s.periode - 1) * 4 + 1 + i }));
  }
  const [van, tot] = s.van <= s.tot ? [leesDatum(s.van), leesDatum(s.tot)] : [leesDatum(s.tot), leesDatum(s.van)];
  const weken: WeekSleutel[] = [];
  for (let d = addDays(van, 4 - getISODay(van)); d <= tot; d = addDays(d, 7)) {
    if (d >= van) weken.push({ jaar: boekjaar(d), week: weekNummer(d) });
  }
  return weken;
}

/** De vergelijkbare selectie ervoor: vorige week, vorige periode (ook over de jaargrens) of een even lang bereik ervoor */
export function vorigeSelectie(s: Selectie): Selectie {
  if (s.modus === "week") {
    return s.week > 1 ? { ...s, week: s.week - 1 } : { modus: "week", jaar: s.jaar - 1, week: wekenInJaar(s.jaar - 1) };
  }
  if (s.modus === "periode") {
    return s.periode > 1 ? { ...s, periode: s.periode - 1 } : { modus: "periode", jaar: s.jaar - 1, periode: 13 };
  }
  const [van, tot] = s.van <= s.tot ? [s.van, s.tot] : [s.tot, s.van];
  const dagen = differenceInCalendarDays(leesDatum(tot), leesDatum(van)) + 1;
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { modus: "aangepast", van: fmt(addDays(leesDatum(van), -dagen)), tot: fmt(addDays(leesDatum(van), -1)) };
}

export function activiteitInSelectie(lid: TeamLid, s: Selectie, vandaag = new Date()): Activiteit {
  return wekenVanSelectie(s).reduce((som, w) => optellen(som, activiteitInWeek(lid, w.jaar, w.week, vandaag)), LEEG);
}

export function selectieLabel(s: Selectie): string {
  if (s.modus === "week") return `Week ${s.week} ${s.jaar}`;
  if (s.modus === "periode") return `Periode P${s.periode} ${s.jaar}`;
  const [van, tot] = s.van <= s.tot ? [s.van, s.tot] : [s.tot, s.van];
  return `${van} t/m ${tot}`;
}

// ─── Ranglijsten ──────────────────────────────────────────────────────────────
export type RankingKey = "inschrijvingen" | "acquisities" | "gesprekken" | "intakes" | "plaatsingen" | "bellen" | "nietBegonnen";
/** De laatste kolom wisselt live met de ⇆-knop tussen belstatistieken en niet begonnen */
export type LaatsteKolom = "bellen" | "nietBegonnen";
export type Toon = "muted" | "rood" | "oranje";

export interface RankingRegel {
  rang: number;
  naam: string;
  waarde: number;
  extra?: number;
  ratio?: { tekst: string; toon: Toon };
  isJij: boolean;
}

export interface RankingKolom {
  key: RankingKey;
  titel: string;
  hoofdLabel: string;
  extraLabel?: string;
  team: { waarde: number; extra?: number; delta: number | null };
  jij: { waarde: number; extra?: number; aandeel: number };
  regels: RankingRegel[];
}

interface KolomDefinitie {
  key: RankingKey;
  titel: string;
  hoofdLabel: string;
  extraLabel?: string;
  hoofd: keyof Activiteit;
  extra?: keyof Activiteit;
  ratio: (a: Activiteit, vorig: Activiteit) => RankingRegel["ratio"];
}

const procent = (teller: number, noemer: number) => Math.round((teller / noemer) * 100);
const keerTekst = (v: number) => `×${Number.isInteger(v) ? v : v.toFixed(1)}`;

export const rankingKolommen: KolomDefinitie[] = [
  {
    key: "inschrijvingen", titel: "Inschrijvingen", hoofdLabel: "op\u00a0naam", // harde spatie: anders vertaalt "op naam" ook binnen "Zoek op naam…"
    extraLabel: "gedaan", hoofd: "opNaam", extra: "gedaan",
    ratio: (a) => (a.opNaam > 0 ? { tekst: `(${procent(a.gedaan, a.opNaam)}%)`, toon: "muted" } : undefined),
  },
  {
    key: "acquisities", titel: "Afgeronde acquisities / voorstellen", hoofdLabel: "afgeronde acquisities", extraLabel: "voorstellen",
    hoofd: "acquisities", extra: "voorstellen",
    ratio: (a) => {
      if (a.acquisities === 0) return undefined;
      const keer = Math.round((a.voorstellen / a.acquisities) * 10) / 10;
      return { tekst: `(${keerTekst(keer)})`, toon: keer > 40 ? "rood" : keer > 25 ? "oranje" : "muted" };
    },
  },
  {
    key: "gesprekken", titel: "Gesprekken / uitnodigingen", hoofdLabel: "gesprekken", extraLabel: "uitnodigingen", hoofd: "gesprekken", extra: "uitnodigingen",
    ratio: (a) => (a.uitnodigingen > 0 ? { tekst: `(${procent(a.gesprekken, a.uitnodigingen)}%)`, toon: "muted" } : undefined),
  },
  {
    key: "intakes", titel: "Intakes", hoofdLabel: "intakes", hoofd: "intakes",
    ratio: (a, vorig) => {
      if (vorig.intakes === 0) return undefined;
      const pct = procent(a.intakes, vorig.intakes);
      return { tekst: `(${pct}%)`, toon: pct < 100 ? "rood" : "muted" };
    },
  },
  {
    key: "plaatsingen", titel: "Plaatsingen / detachering", hoofdLabel: "plaatsingen", extraLabel: "detachering", hoofd: "plaatsingen", extra: "detachering",
    ratio: (a) => (a.plaatsingen > 0 ? { tekst: `(${procent(a.detachering, a.plaatsingen)}%)`, toon: "muted" } : undefined),
  },
  {
    key: "nietBegonnen", titel: "Niet begonnen", hoofdLabel: "niet begonnen", hoofd: "nietBegonnen",
    ratio: () => undefined,
  },
  {
    key: "bellen", titel: "Belstatistieken (gemengd)", hoofdLabel: "telefoontjes", extraLabel: "beltijd", hoofd: "telefoontjes", extra: "beltijd",
    ratio: () => undefined,
  },
];

/** Zes ranglijsten voor het hele sales team t/m vandaag; gelijke waarden op naam (A–Z), zoals live */
export function ranglijsten(jijNaam: string, s: Selectie, vandaag = new Date(), laatste: LaatsteKolom = "bellen"): RankingKolom[] {
  const vorige = vorigeSelectie(s);
  const nu = salesTeam.map((lid) => ({ lid, a: activiteitInSelectie(lid, s, vandaag), v: activiteitInSelectie(lid, vorige, vandaag) }));
  const verborgen: RankingKey = laatste === "bellen" ? "nietBegonnen" : "bellen";

  return rankingKolommen.filter((k) => k.key !== verborgen).map((k) => {
    const som = (sleutel: keyof Activiteit, rijen: Activiteit[]) => rijen.reduce((t, a) => t + a[sleutel], 0);
    const teamWaarde = som(k.hoofd, nu.map((x) => x.a));
    const teamVorig = som(k.hoofd, nu.map((x) => x.v));
    const regels = nu
      .map(({ lid, a, v }) => ({
        rang: 0,
        naam: lid.naam,
        waarde: a[k.hoofd],
        extra: k.extra ? a[k.extra] : undefined,
        ratio: k.ratio(a, v),
        isJij: lid.naam === jijNaam,
      }))
      .sort((x, y) => y.waarde - x.waarde || x.naam.localeCompare(y.naam));
    regels.forEach((r, i) => { r.rang = i + 1; });
    const jij = regels.find((r) => r.isJij);
    return {
      key: k.key,
      titel: k.titel,
      hoofdLabel: k.hoofdLabel,
      extraLabel: k.extraLabel,
      team: {
        waarde: teamWaarde,
        extra: k.extra ? som(k.extra, nu.map((x) => x.a)) : undefined,
        delta: teamVorig > 0 ? procent(teamWaarde - teamVorig, teamVorig) : null,
      },
      jij: { waarde: jij?.waarde ?? 0, extra: jij?.extra, aandeel: teamWaarde > 0 ? procent(jij?.waarde ?? 0, teamWaarde) : 0 },
      regels,
    };
  });
}

// ─── Plaatsingen & gedetacheerden ─────────────────────────────────────────────
const isDetachering = (p: Plaatsing) => p.omzetType !== "ws";

export interface PlaatsingenYtd { totaal: number; detavast: number; ws: number; margeFac: number }

/** Plaatsingen met een startdatum in het lopende ISO-jaar t/m vandaag (toekomstige starts tellen nog niet mee) */
export function plaatsingenYtd(c: OverzichtConsultant, vandaag = new Date()): PlaatsingenYtd {
  const jaarStart = periodeBereik(boekjaar(vandaag), 1).van;
  const dag = startOfDay(vandaag);
  const ytd = c.plaatsingen.filter((p) => {
    const start = leesDatum(p.startdatum);
    return start >= jaarStart && start <= dag;
  });
  const detavast = ytd.filter((p) => p.omzetType === "jigler" || p.omzetType === "please").length;
  const ws = ytd.filter((p) => p.omzetType === "ws").length;
  const margeFac = ytd.filter((p) => p.omzetType === "margefacturatie").length;
  return { totaal: detavast + ws + margeFac, detavast, ws, margeFac };
}

function actiefOp(p: Plaatsing, d: Date) {
  return leesDatum(p.startdatum) <= d && (!p.einddatum || leesDatum(p.einddatum) >= d);
}

export interface DetacheringPeriode {
  starters: number;
  gedetacheerden: number;
  afvallers: number; // gestopt met status "Afgevallen tijdens detacheringsperiode"
  gestopt: number; // alle detacheringen met een einddatum in de periode (ook overgenomen)
}

/** Detachering (alles behalve W&S) in een periode, t/m vandaag; gedetacheerden = actief op het eind van de periode of vandaag */
export function detacheringInPeriode(c: OverzichtConsultant, jaar: number, periode: number, vandaag = new Date()): DetacheringPeriode {
  const { van, tot } = periodeBereik(jaar, periode);
  const dag = startOfDay(vandaag);
  const eind = tot < dag ? tot : dag;
  const binnen = (iso: string | null) => !!iso && leesDatum(iso) >= van && leesDatum(iso) <= eind;
  const det = c.plaatsingen.filter(isDetachering);
  return {
    starters: det.filter((p) => binnen(p.startdatum)).length,
    gedetacheerden: det.filter((p) => actiefOp(p, eind)).length,
    afvallers: det.filter((p) => binnen(p.einddatum) && p.eindStatus === "Afgevallen tijdens detacheringsperiode").length,
    gestopt: det.filter((p) => binnen(p.einddatum)).length,
  };
}

/** Aantal gedetacheerden per periode P1 t/m de huidige periode (voor het lijntje) */
export function gedetacheerdenPerPeriode(c: OverzichtConsultant, vandaag = new Date()): { periode: string; aantal: number }[] {
  const jaar = boekjaar(vandaag);
  return Array.from({ length: periodeVanDatum(vandaag) }, (_, i) => ({
    periode: `P${i + 1}`,
    aantal: detacheringInPeriode(c, jaar, i + 1, vandaag).gedetacheerden,
  }));
}

// Live: vaste lijnen voor het aantal gedetacheerden (loopbaanpaden), voor iedereen gelijk
export const LANES = { core: 24, fast: 36 };

export interface GedetacheerdenPunt {
  periode: string;
  werkelijk: number | null;
  prognose: number | null;
  best: number | null;
  bestPrognose: number | null;
}

function reeksTotEnMet(c: OverzichtConsultant, vandaag: Date) {
  return gedetacheerdenPerPeriode(c, vandaag).map((x) => x.aantal);
}

/** Prognose vanaf de gekozen periode: de gemiddelde groei van de laatste drie periodes, niet onder nul */
function prognoseReeks(reeks: number[], gekozen: number): (number | null)[] {
  const basis = Math.max(0, gekozen - 4);
  const stappen = gekozen - 1 - basis;
  const groei = stappen > 0 ? (reeks[gekozen - 1] - reeks[basis]) / stappen : 0;
  return Array.from({ length: 13 }, (_, i) => {
    const p = i + 1;
    if (p < gekozen) return null;
    return Math.max(0, Math.round(reeks[gekozen - 1] + groei * (p - gekozen)));
  });
}

export interface GedetacheerdenGrafiek {
  punten: GedetacheerdenPunt[];
  eigen: number;
  bestPerformer: OverzichtConsultant | null;
  best: number;
}

/**
 * Grafiekweergave: gedetacheerden per periode t/m de gekozen periode, daarna een prognose (stippellijn),
 * tegen de Core Lane, Fast Lane en de andere consultant met de meeste gedetacheerden in de gekozen periode.
 */
export function gedetacheerdenGrafiek(c: OverzichtConsultant, gekozen: number, vandaag = new Date()): GedetacheerdenGrafiek {
  const eigen = reeksTotEnMet(c, vandaag);
  const anderen = overzichtConsultants
    .filter((o) => o.id !== c.id)
    .map((o) => ({ consultant: o, reeks: reeksTotEnMet(o, vandaag) }))
    .sort((a, b) => b.reeks[gekozen - 1] - a.reeks[gekozen - 1] || a.consultant.naam.localeCompare(b.consultant.naam));
  const best = anderen[0] ?? null;
  const eigenPrognose = prognoseReeks(eigen, gekozen);
  const bestPrognose = best ? prognoseReeks(best.reeks, gekozen) : [];
  return {
    punten: Array.from({ length: 13 }, (_, i) => ({
      periode: `P${i + 1}`,
      werkelijk: i < gekozen ? eigen[i] : null,
      prognose: eigenPrognose[i],
      best: best && i < gekozen ? best.reeks[i] : null,
      bestPrognose: best ? bestPrognose[i] : null,
    })),
    eigen: eigen[gekozen - 1],
    bestPerformer: best?.consultant ?? null,
    best: best ? best.reeks[gekozen - 1] : 0,
  };
}

/**
 * Forecast doelen (alleen-lezen chip rechtsboven, zoals live): plaatsingen en omzet die de consultant
 * zich voor de lopende periode als doel heeft gesteld. Mock: vast per consultant, ca. € 10.000 per plaatsing.
 */
export function forecastDoelen(c: OverzichtConsultant): { omzet: number; plaatsingen: number } {
  const r = mulberry32(hash(`${c.id}|forecast`));
  const plaatsingen = 2 + Math.floor(r() * 5);
  const omzet = Math.round((plaatsingen * (9000 + r() * 2000)) / 100) * 100;
  return { omzet, plaatsingen };
}

/** Lopende detacheringen vandaag, eerst die het snelst stoppen; zonder einddatum achteraan */
export function actieveGedetacheerden(c: OverzichtConsultant, vandaag = new Date()): Plaatsing[] {
  const dag = startOfDay(vandaag);
  return c.plaatsingen
    .filter((p) => isDetachering(p) && plaatsingStatus(p, vandaag) === "5 | Momenteel gedetacheerd" && actiefOp(p, dag))
    .sort((a, b) => (a.einddatum ?? "9999").localeCompare(b.einddatum ?? "9999") || a.kandidaat.localeCompare(b.kandidaat));
}

/** Detacheringen die in de komende 4 weken (na vandaag) stoppen */
export function afvallersKomendeWeken(c: OverzichtConsultant, vandaag = new Date(), dagen = 28): Plaatsing[] {
  const dag = startOfDay(vandaag);
  const grens = addDays(dag, dagen);
  return actieveGedetacheerden(c, vandaag).filter((p) => p.einddatum && leesDatum(p.einddatum) > dag && leesDatum(p.einddatum) <= grens);
}

// ─── Doelen & projecties: salaris- en bonusstap ───────────────────────────────
export const salarisStappen = [
  { stap: 0, omzet: 0, maandsalaris: 3000 },
  { stap: 1, omzet: 500_000, maandsalaris: 3500 },
  { stap: 2, omzet: 650_000, maandsalaris: 4000 },
  { stap: 3, omzet: 800_000, maandsalaris: 4500 },
  { stap: 4, omzet: 1_000_000, maandsalaris: 5000 },
];

// Live: € 20.000 periodemarge = € 300, € 30.000 = € 400 (de oudere tegel op Dashboard consultant gaat uit van € 500)
export const periodeBonusTiers = [
  { marge: 10_000, bonus: 200 },
  { marge: 20_000, bonus: 300 },
  { marge: 30_000, bonus: 400 },
  { marge: 40_000, bonus: 500 },
  { marge: 50_000, bonus: 700 },
  { marge: 60_000, bonus: 1000 },
];

export const targetBonusTiers = [
  { marge: 250_000, bonus: 1000 },
  { marge: 500_000, bonus: 3000 },
  { marge: 750_000, bonus: 7500 },
  { marge: 1_000_000, bonus: 15000 },
];

export interface SalarisVoortgang {
  omzet13: number;
  huidig: (typeof salarisStappen)[number];
  volgende: (typeof salarisStappen)[number] | null;
  voortgang: number; // 0–100, vanaf € 0
  nogNodig: number;
}

/** Omzet over de laatste 13 periodes (= de tegel Omzet afgelopen 13 periodes), tegen de volgende salarisstap */
export function salarisVoortgang(c: OverzichtConsultant, vandaag = new Date()): SalarisVoortgang {
  const omzet13 = omzetVerloop(c, vandaag).reduce((som, r) => som + alleOmzetTypes.reduce((t, k) => t + r[k], 0), 0);
  const huidig = [...salarisStappen].reverse().find((s) => omzet13 >= s.omzet) ?? salarisStappen[0];
  const volgende = salarisStappen.find((s) => s.omzet > omzet13) ?? null;
  return {
    omzet13,
    huidig,
    volgende,
    voortgang: volgende ? Math.min(100, (omzet13 / volgende.omzet) * 100) : 100,
    nogNodig: volgende ? volgende.omzet - omzet13 : 0,
  };
}

export interface BonusVoortgang {
  periodeLabel: string; // de periode waarvan de marge telt
  periodemarge: number;
  huidigeBonus: number;
  volgende: (typeof periodeBonusTiers)[number] | null;
  voortgang: number; // 0–100, vanaf € 0
  nogNodig: number;
  jaarmarge: number;
  huidigeTarget: number;
  volgendeTarget: (typeof targetBonusTiers)[number] | null;
}

/**
 * Periodebonus op de marge van de laatst afgesloten periode; targetbonus op de jaarmarge (YTD).
 * In deze mock geldt omzet als marge.
 */
export function bonusVoortgang(c: OverzichtConsultant, vandaag = new Date()): BonusVoortgang {
  const verloop = omzetVerloop(c, vandaag);
  const vorige = verloop[verloop.length - 2];
  const periodemarge = alleOmzetTypes.reduce((t, k) => t + vorige[k], 0);
  const huidigTier = [...periodeBonusTiers].reverse().find((t) => periodemarge >= t.marge);
  const volgende = periodeBonusTiers.find((t) => t.marge > periodemarge) ?? null;

  const jaar = String(boekjaar(vandaag));
  const jaarmarge = verloop.filter((r) => r.jaar === jaar).reduce((som, r) => som + alleOmzetTypes.reduce((t, k) => t + r[k], 0), 0);
  const huidigTarget = [...targetBonusTiers].reverse().find((t) => jaarmarge >= t.marge);

  return {
    periodeLabel: `${vorige.periode} '${vorige.jaar.slice(2)}`,
    periodemarge,
    huidigeBonus: huidigTier?.bonus ?? 0,
    volgende,
    voortgang: volgende ? Math.min(100, (periodemarge / volgende.marge) * 100) : 100,
    nogNodig: volgende ? volgende.marge - periodemarge : 0,
    jaarmarge,
    huidigeTarget: huidigTarget?.bonus ?? 0,
    volgendeTarget: targetBonusTiers.find((t) => t.marge > jaarmarge) ?? null,
  };
}

// ─── Persoonlijke ontwikkeldoelen ─────────────────────────────────────────────
const doelenPool = [
  "Elke week twee klantbezoeken inplannen bij bestaande opdrachtgevers",
  "Intakegesprekken voorbereiden met een vaste vragenlijst",
  "Binnen 24 uur terugkoppelen aan kandidaten na een gesprek",
  "Twee nieuwe acquisitiegesprekken per week voeren in de eigen regio",
  "Voorstellen persoonlijker maken met een korte motivatie per kandidaat",
  "Belblokken van een uur vastzetten op dinsdag- en donderdagochtend",
  "CRM-statussen dagelijks bijwerken voor 17:00 uur",
  "Netwerk uitbreiden met één branche-event per maand",
];

export interface Ontwikkeldoel { tekst: string; behaald: boolean }

/** Mock: de standaardconsultant heeft nog geen doelen (zoals live); de rest 3–5 doelen, een deel behaald */
export function ontwikkeldoelen(c: OverzichtConsultant): Ontwikkeldoel[] {
  if (c.id === 1001) return [];
  const r = mulberry32(hash(`${c.id}|doelen`));
  const aantal = 3 + Math.floor(r() * 3);
  const start = Math.floor(r() * doelenPool.length);
  return Array.from({ length: aantal }, (_, i) => ({ tekst: doelenPool[(start + i) % doelenPool.length], behaald: r() < 0.4 }));
}

