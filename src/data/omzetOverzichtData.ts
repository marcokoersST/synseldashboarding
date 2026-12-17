// Omzet Overzicht (Concepts): mockdata voor de nabouw van de omzettegels op analytics.synsel.nl/comparison.
// Facturatie per kandidaat (week / periode / aangepast) en historisch vs. geprojecteerd per periode.
// Periodes volgen het origineel: blokken van 4 ISO-weken (P1 = W1–W4 … P13 = W49 t/m de laatste week, soms W53).
// Alles is deterministisch (geen Math.random) en "vandaag" is overal in te geven voor de tests.
import {
  addDays, addWeeks, differenceInCalendarDays, format, getISOWeek, getISOWeeksInYear, getISOWeekYear,
  startOfDay, startOfISOWeek, startOfISOWeekYear,
} from "date-fns";
import { alleOmzetTypes, type OmzetType, type PeriodeOmzetPerType } from "@/data/omzetDashboardVernieuwdData";

export type PlaatsingStatus =
  | "5 | Momenteel gedetacheerd"
  | "4.2 | Contract getekend"
  | "Won"
  | "Afgevallen tijdens detacheringsperiode"
  | "Overgenomen na detacheringsperiode";

type StartStatus = "4.2 | Contract getekend" | "Won";
type EindStatus = "Afgevallen tijdens detacheringsperiode" | "Overgenomen na detacheringsperiode";

/** Type van de lopende facturatie; W&S is een eenmalige fee, overname fee komt bij een overname na detachering */
export type PlaatsingOmzetType = Extract<OmzetType, "jigler" | "please" | "margefacturatie" | "ws">;

export interface Plaatsing {
  id: string;
  omzetType: PlaatsingOmzetType;
  kandidaat: string;
  klant: string;
  startdatum: string; // yyyy-MM-dd
  einddatum: string | null; // null = loopt door
  startStatus: StartStatus; // status zolang de startdatum nog niet bereikt is
  eindStatus: EindStatus; // status zodra de einddatum voorbij is
  weekbedrag: number; // gefactureerd bedrag per volledige week
  potMarge: number; // potentiële marge, zoals de kolom "Pot. marge" in het origineel; bij W&S de fee
  fee: number; // W&S: de fee; detachering: overname fee als de kandidaat na de detachering wordt overgenomen
}

export interface OverzichtConsultant {
  id: number;
  naam: string;
  startdatum: string; // yyyy-MM-dd
  plaatsingen: Plaatsing[];
}

export interface Factuur {
  plaatsingId: string;
  type: OmzetType;
  factuurdatum: Date; // zondag van de gefactureerde week
  bedrag: number;
}

export interface KandidaatRij {
  id: string;
  kandidaat: string;
  klant: string;
  status: PlaatsingStatus;
  potMarge: number;
  gefactureerd: number; // gefactureerd op deze deal binnen het gekozen bereik
}

export interface Bereik {
  van: Date;
  tot: Date;
}

// ─── Deterministische random ────────────────────────────────────────────────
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

function hash(tekst: string) {
  let h = 2166136261;
  for (let i = 0; i < tekst.length; i++) {
    h ^= tekst.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Lokale datum uit yyyy-MM-dd (geen new Date("yyyy-MM-dd"): dat is UTC en verschuift in NL een dag) */
export function leesDatum(iso: string): Date {
  const [j, m, d] = iso.split("-").map(Number);
  return new Date(j, m - 1, d);
}

export function datumLabel(d: Date) {
  return format(d, "yyyy-MM-dd");
}

const maandAfkortingen = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

/** "2 jan 2024", zoals in het originele dashboard */
export function korteDatum(iso: string) {
  const d = leesDatum(iso);
  return `${d.getDate()} ${maandAfkortingen[d.getMonth()]} ${d.getFullYear()}`;
}

// ─── Weken en periodes (ISO-weken; periode = 4 weken, P13 neemt de rest van het jaar) ─
export const periodeNummers = Array.from({ length: 13 }, (_, i) => i + 1);

function eersteMaandag(jaar: number) {
  return startOfISOWeekYear(new Date(jaar, 0, 4));
}

export function wekenInJaar(jaar: number) {
  return getISOWeeksInYear(new Date(jaar, 0, 4));
}

/** ISO-jaar waar "vandaag" in valt (29 dec 2025 hoort bijvoorbeeld al bij 2026) */
export function boekjaar(d: Date) {
  return getISOWeekYear(d);
}

export function weekNummer(d: Date) {
  return getISOWeek(d);
}

export function periodeVanDatum(d: Date): number {
  return Math.min(13, Math.ceil(getISOWeek(d) / 4));
}

export function weekBereik(jaar: number, week: number): Bereik {
  const van = addWeeks(eersteMaandag(jaar), week - 1);
  return { van, tot: addDays(van, 6) };
}

export function weekVanDatum(d: Date): Bereik {
  const van = startOfDay(startOfISOWeek(d));
  return { van, tot: addDays(van, 6) };
}

export function periodeBereik(jaar: number, periode: number): Bereik {
  const van = addWeeks(eersteMaandag(jaar), (periode - 1) * 4);
  const wekenInPeriode = periode === 13 ? wekenInJaar(jaar) - 48 : 4;
  return { van, tot: addDays(van, wekenInPeriode * 7 - 1) };
}

export function wekenInPeriode(jaar: number, periode: number) {
  return periode === 13 ? wekenInJaar(jaar) - 48 : 4;
}

// ─── Mock consultants en plaatsingen ───────────────────────────────────────
const voornamen = [
  "Bram", "Daan", "Jesse", "Kevin", "Luuk", "Mohamed", "Niek", "Ruben", "Sven", "Tim", "Yusuf", "Wouter",
  "Joris", "Mark", "Dennis", "Rick", "Bas", "Thijs", "Emre", "Pieter", "Koen", "Gijs", "Ilias", "Marco",
];
const achternamen = [
  "Bosman", "van der Veen", "Kuipers", "Mulder", "de Graaf", "Aydin", "Verhoeven", "Smits", "Peeters", "Janssen",
  "Hoekstra", "van Leeuwen", "Brouwer", "Willems", "Dekker", "El Amrani", "Postma", "Kramer", "Visser", "Bakker",
  "van Dam", "Schouten", "Yilmaz", "Hermans",
];
const klanten = [
  "Noordkade Metaal B.V.", "Delta Aluminium Vlissingen", "Brabant Staalbouw B.V.", "Maasvlakte Chemie Nederland B.V.",
  "Kempen Automation - Eindhoven", "Twentse Kunststoffen B.V.", "Peelland Machinebouw", "Zeeland Raffinage B.V.",
  "Limburg Buizen Maastricht", "Rivierland Installatietechniek", "Hollandse Voedingsmiddelen B.V.", "Veluwe Verpakkingen B.V.",
  "Service Centre Zuid (Limburg Buizen)", "Drechtsteden Scheepsbouw", "Achterhoek Procestechniek B.V.",
];

interface ConsultantProfiel {
  id: number;
  naam: string;
  startdatum: string;
  lopend: number; // detacheringen die nu lopen
  afgerond: number; // detacheringen die al zijn gestopt
  nieuw: number; // getekend of gewonnen, start binnenkort
  weekMin: number;
  weekMax: number;
}

// Namen komen uit de mock van het Omzetdashboard; ids zijn verzonnen.
const profielen: ConsultantProfiel[] = [
  { id: 1001, naam: "Delano Nikkels", startdatum: "2024-01-02", lopend: 14, afgerond: 6, nieuw: 3, weekMin: 345, weekMax: 545 },
  { id: 1002, naam: "Lars Hendriks", startdatum: "2022-09-01", lopend: 19, afgerond: 7, nieuw: 2, weekMin: 400, weekMax: 600 },
  { id: 1003, naam: "Miguel Kraaijeveld", startdatum: "2023-03-01", lopend: 17, afgerond: 5, nieuw: 2, weekMin: 380, weekMax: 560 },
  { id: 1004, naam: "Sijmen de Boer", startdatum: "2023-06-01", lopend: 14, afgerond: 5, nieuw: 1, weekMin: 330, weekMax: 520 },
  { id: 1005, naam: "Falco Zegveld", startdatum: "2024-04-02", lopend: 12, afgerond: 4, nieuw: 2, weekMin: 330, weekMax: 520 },
  { id: 1006, naam: "Eric Hutchison", startdatum: "2024-09-02", lopend: 10, afgerond: 3, nieuw: 1, weekMin: 320, weekMax: 500 },
  { id: 1007, naam: "Jonah Waterborg", startdatum: "2025-02-03", lopend: 8, afgerond: 3, nieuw: 2, weekMin: 300, weekMax: 480 },
  { id: 1008, naam: "Niels Eggens", startdatum: "2025-08-04", lopend: 5, afgerond: 2, nieuw: 1, weekMin: 280, weekMax: 460 },
];

export const standaardConsultantId = 1001;

// De mock is opgebouwd rond december 2026: lopende detacheringen starten uiterlijk eind oktober,
// afgeronde stoppen uiterlijk half november en nieuwe starten tussen eind november en half januari.
const VROEGSTE_START = new Date(2025, 0, 6);
const LAATSTE_START = new Date(2026, 9, 26);
const LAATSTE_EINDE = new Date(2026, 10, 15);
const NIEUW_VAN = new Date(2026, 10, 30);
const NIEUW_DAGEN = 45;
// W&S-fees vallen tussen deze data
const WS_VAN = new Date(2025, 5, 2);
const WS_TOT = new Date(2026, 11, 20);

function kies<T>(lijst: T[], r: () => number): T {
  return lijst[Math.floor(r() * lijst.length)];
}

function maakPlaatsingen(p: ConsultantProfiel): Plaatsing[] {
  const r = mulberry32(p.id * 7919);
  const eersteStart = new Date(Math.max(leesDatum(p.startdatum).getTime(), VROEGSTE_START.getTime()));
  const startDagen = Math.max(1, differenceInCalendarDays(LAATSTE_START, eersteStart));
  const gebruikteNamen = new Set<string>();
  const totaal = p.lopend + p.afgerond + p.nieuw;
  const plaatsingen: Plaatsing[] = [];

  for (let i = 0; i < totaal; i++) {
    let kandidaat = "";
    do kandidaat = `${kies(voornamen, r)} ${kies(achternamen, r)}`;
    while (gebruikteNamen.has(kandidaat));
    gebruikteNamen.add(kandidaat);

    const soort = i < p.lopend ? "lopend" : i < p.lopend + p.afgerond ? "afgerond" : "nieuw";
    let start: Date;
    let einde: Date | null = null;
    if (soort === "nieuw") {
      start = addDays(NIEUW_VAN, Math.floor(r() * NIEUW_DAGEN));
    } else if (soort === "afgerond") {
      // gestopt in de laatste ~5 maanden, na minimaal 8 weken
      einde = addDays(LAATSTE_EINDE, -Math.floor(r() * 160));
      const terug = addDays(einde, -(56 + Math.floor(r() * r() * 300)));
      start = terug < eersteStart ? eersteStart : terug;
    } else {
      // r² trekt de start naar voren, zodat de lijn het hele jaar groeit
      start = addDays(eersteStart, Math.floor(r() * r() * startDagen));
      if (r() < 0.25) {
        // een deel van de lopende detacheringen heeft al een einddatum in 2027
        einde = addDays(new Date(2027, 0, 15), Math.floor(r() * 200));
      }
    }

    const weekbedrag = Math.round(p.weekMin + r() * (p.weekMax - p.weekMin));
    const eindStatus: EindStatus = r() < 0.6 ? "Afgevallen tijdens detacheringsperiode" : "Overgenomen na detacheringsperiode";
    const startStatus: StartStatus = r() < 0.7 ? "4.2 | Contract getekend" : "Won";
    const potMarge = soort === "afgerond"
      ? eindStatus === "Afgevallen tijdens detacheringsperiode" ? Math.round(r() * 1500) : 0
      : Math.round(9000 + r() * r() * 37000);

    const id = `${p.id}-${i + 1}`;
    const t = mulberry32(hash(`${id}|type`));
    const x = t();
    const omzetType: PlaatsingOmzetType = x < 0.12 ? "margefacturatie" : x < 0.27 ? "please" : "jigler";
    plaatsingen.push({
      id,
      omzetType,
      kandidaat,
      klant: kies(klanten, r),
      startdatum: datumLabel(start),
      einddatum: einde ? datumLabel(einde) : null,
      startStatus,
      eindStatus,
      weekbedrag,
      potMarge,
      fee: Math.round((2500 + t() * 2500) / 10) * 10,
    });
  }

  // W&S: eenmalige fees (2–4 per consultant), ook uit een eigen random-reeks
  const w = mulberry32(p.id * 104729);
  const aantalWs = 2 + Math.floor(w() * 3);
  const wsVan = new Date(Math.max(leesDatum(p.startdatum).getTime(), WS_VAN.getTime()));
  const wsDagen = Math.max(1, differenceInCalendarDays(WS_TOT, wsVan));
  for (let i = 0; i < aantalWs; i++) {
    let kandidaat = "";
    do kandidaat = `${kies(voornamen, w)} ${kies(achternamen, w)}`;
    while (gebruikteNamen.has(kandidaat));
    gebruikteNamen.add(kandidaat);
    const datum = datumLabel(addDays(wsVan, Math.floor(w() * wsDagen)));
    const fee = Math.round((5000 + w() * 8000) / 5) * 5;
    plaatsingen.push({
      id: `${p.id}-ws${i + 1}`,
      omzetType: "ws",
      kandidaat,
      klant: kies(klanten, w),
      startdatum: datum,
      einddatum: datum,
      startStatus: "Won",
      eindStatus: "Overgenomen na detacheringsperiode",
      weekbedrag: 0,
      potMarge: fee,
      fee,
    });
  }
  return plaatsingen;
}

export const overzichtConsultants: OverzichtConsultant[] = profielen.map((p) => ({
  id: p.id,
  naam: p.naam,
  startdatum: p.startdatum,
  plaatsingen: maakPlaatsingen(p),
}));

export function getOverzichtConsultant(id: number | null | undefined): OverzichtConsultant {
  return overzichtConsultants.find((c) => c.id === id)
    ?? overzichtConsultants.find((c) => c.id === standaardConsultantId)
    ?? overzichtConsultants[0];
}

export function plaatsingStatus(p: Plaatsing, vandaag = new Date()): PlaatsingStatus {
  if (p.omzetType === "ws") return "Won";
  const dag = startOfDay(vandaag);
  if (p.einddatum && leesDatum(p.einddatum) < dag) return p.eindStatus;
  if (leesDatum(p.startdatum) > dag) return p.startStatus;
  return "5 | Momenteel gedetacheerd";
}

// ─── Facturen ───────────────────────────────────────────────────────────────
function isVakantieweek(maandag: Date) {
  const week = getISOWeek(maandag);
  return (week >= 30 && week <= 32) || week >= 52 || week === 1; // bouwvak en kerst
}

/**
 * Eén factuur per plaatsing per afgesloten ISO-week (ma–zo), gedateerd op de zondag.
 * De lopende week is nog niet afgesloten en heeft dus nog geen facturen (totaal € 0, zoals in het origineel).
 * Een week waarin de detachering start of stopt telt naar rato van de gewerkte dagen (ma–vr).
 */
/** Snelle, tijdzone-onafhankelijke sleutel voor een lokale datum (date-fns format is hier te traag) */
function dagSleutel(d: Date) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// Facturen per consultant per "vandaag": de grafiek rekent alle consultants door bij elke periodewissel.
const factuurCache = new Map<string, Factuur[]>();
const perTypeCache = new Map<string, Map<string, Record<OmzetType, number>>>();

export function facturen(c: OverzichtConsultant, vandaag = new Date()): Factuur[] {
  const sleutel = `${c.id}|${dagSleutel(vandaag)}`;
  const bewaard = factuurCache.get(sleutel);
  if (bewaard) return bewaard;

  const laatsteAfgeslotenZondag = addDays(weekVanDatum(vandaag).van, -1);
  const lijst: Factuur[] = [];

  // eenmalige fee: gefactureerd op de zondag van de week waarin hij valt, zodra die week is afgesloten
  const eenmalig = (p: Plaatsing, datum: Date, type: OmzetType, bedrag: number) => {
    const zondag = addDays(startOfISOWeek(datum), 6);
    if (zondag <= laatsteAfgeslotenZondag) lijst.push({ plaatsingId: p.id, type, factuurdatum: zondag, bedrag });
  };

  c.plaatsingen.forEach((p) => {
    const start = leesDatum(p.startdatum);
    const einde = p.einddatum ? leesDatum(p.einddatum) : null;
    if (p.omzetType === "ws") {
      eenmalig(p, start, "ws", p.fee);
      return;
    }
    if (einde && p.eindStatus === "Overgenomen na detacheringsperiode") eenmalig(p, einde, "overnamefee", p.fee);
    for (let maandag = startOfISOWeek(start); ; maandag = addDays(maandag, 7)) {
      const zondag = addDays(maandag, 6);
      if (zondag > laatsteAfgeslotenZondag || (einde && maandag > einde)) break;
      let werkdagen = 5;
      if (maandag < start || (einde && addDays(maandag, 4) > einde)) {
        werkdagen = 0;
        for (let i = 0; i < 5; i++) {
          const dag = addDays(maandag, i);
          if (dag >= start && (!einde || dag <= einde)) werkdagen++;
        }
      }
      if (werkdagen === 0) continue;
      // kleine variatie per week (uren, overwerk); in de bouwvak en rond de kerst minder uren.
      // Margefacturatie is een vast bedrag per week.
      const r = mulberry32(hash(`${p.id}|${dagSleutel(maandag)}`))();
      const factor = p.omzetType === "margefacturatie"
        ? werkdagen / 5
        : (0.9 + r * 0.2) * (isVakantieweek(maandag) ? 0.55 : 1) * (werkdagen / 5);
      lijst.push({ plaatsingId: p.id, type: p.omzetType, factuurdatum: zondag, bedrag: Math.round(p.weekbedrag * factor) });
    }
  });
  factuurCache.set(sleutel, lijst);
  return lijst;
}

function binnen(d: Date, { van, tot }: Bereik) {
  return d >= startOfDay(van) && d <= startOfDay(tot);
}

export function totaalGefactureerd(c: OverzichtConsultant, bereik: Bereik, vandaag = new Date()): number {
  return facturen(c, vandaag).reduce((som, f) => (binnen(f.factuurdatum, bereik) ? som + f.bedrag : som), 0);
}

/** Totaal gefactureerd in het bereik, uitgesplitst per type omzet; de som is gelijk aan totaalGefactureerd */
export function gefactureerdPerType(c: OverzichtConsultant, bereik: Bereik, vandaag = new Date()): Record<OmzetType, number> {
  const rij = legeTypes();
  facturen(c, vandaag).forEach((f) => {
    if (binnen(f.factuurdatum, bereik)) rij[f.type] += f.bedrag;
  });
  return rij;
}

/**
 * Kandidaten met een plaatsing die (deels) in het bereik valt, of waarop in het bereik nog is gefactureerd
 * (bijv. de laatste week of een overname fee na de einddatum); hoogste potentiële marge eerst.
 * Per deal het gefactureerde bedrag in het bereik; samen gelijk aan totaalGefactureerd.
 */
export function kandidatenInBereik(c: OverzichtConsultant, bereik: Bereik, vandaag = new Date()): KandidaatRij[] {
  const van = startOfDay(bereik.van);
  const tot = startOfDay(bereik.tot);
  const perDeal = new Map<string, number>();
  facturen(c, vandaag).forEach((f) => {
    if (binnen(f.factuurdatum, bereik)) perDeal.set(f.plaatsingId, (perDeal.get(f.plaatsingId) ?? 0) + f.bedrag);
  });
  return c.plaatsingen
    .filter((p) => perDeal.has(p.id) || (leesDatum(p.startdatum) <= tot && (!p.einddatum || leesDatum(p.einddatum) >= van)))
    .map((p) => ({
      id: p.id,
      kandidaat: p.kandidaat,
      klant: p.klant,
      status: plaatsingStatus(p, vandaag),
      potMarge: p.potMarge,
      gefactureerd: perDeal.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.potMarge - a.potMarge || a.kandidaat.localeCompare(b.kandidaat));
}

// ─── Historisch vs. geprojecteerd ──────────────────────────────────────────
function legeTypes(): Record<OmzetType, number> {
  return Object.fromEntries(alleOmzetTypes.map((t) => [t, 0])) as Record<OmzetType, number>;
}

/** Gefactureerd per (ISO-jaar, periode) en omzettype; sleutel "2026-13" */
function omzetPerPeriodeEnType(c: OverzichtConsultant, vandaag: Date): Map<string, Record<OmzetType, number>> {
  const sleutel = `${c.id}|${dagSleutel(vandaag)}`;
  const bewaard = perTypeCache.get(sleutel);
  if (bewaard) return bewaard;
  const perPeriode = new Map<string, Record<OmzetType, number>>();
  facturen(c, vandaag).forEach((f) => {
    const key = `${boekjaar(f.factuurdatum)}-${periodeVanDatum(f.factuurdatum)}`;
    const rij = perPeriode.get(key) ?? legeTypes();
    rij[f.type] += f.bedrag;
    perPeriode.set(key, rij);
  });
  perTypeCache.set(sleutel, perPeriode);
  return perPeriode;
}

/** YTD omzet t/m de gekozen periode (P1 t/m Pn van het lopende ISO-jaar), uitgesplitst per type omzet */
export function ytdPerType(c: OverzichtConsultant, totEnMetPeriode: number, vandaag = new Date()): Record<OmzetType, number> {
  const jaar = boekjaar(vandaag);
  const perPeriode = omzetPerPeriodeEnType(c, vandaag);
  const rij = legeTypes();
  for (let p = 1; p <= totEnMetPeriode; p++) {
    const periode = perPeriode.get(`${jaar}-${p}`);
    if (periode) alleOmzetTypes.forEach((t) => { rij[t] += periode[t]; });
  }
  return rij;
}

function somVanTypes(rij: Record<OmzetType, number> | undefined) {
  return rij ? alleOmzetTypes.reduce((som, t) => som + rij[t], 0) : 0;
}

/** Gefactureerd per periode (P1–P13) in het ISO-jaar van "vandaag", alle omzettypes samen; periodes na vandaag zijn 0 */
export function omzetPerPeriode(c: OverzichtConsultant, vandaag = new Date()): number[] {
  const jaar = boekjaar(vandaag);
  const perPeriode = omzetPerPeriodeEnType(c, vandaag);
  return periodeNummers.map((p) => somVanTypes(perPeriode.get(`${jaar}-${p}`)));
}

/** De laatste 13 periodes t/m de huidige, over de jaargrens heen; oudste eerst */
export function laatste13IsoPeriodes(vandaag = new Date()): { jaar: number; periode: number }[] {
  const jaar = boekjaar(vandaag);
  const huidig = periodeVanDatum(vandaag);
  return Array.from({ length: 13 }, (_, i) => {
    const n = huidig - 12 + i; // 0 of lager valt in het vorige ISO-jaar
    return n > 0 ? { jaar, periode: n } : { jaar: jaar - 1, periode: n + 13 };
  });
}

/** Omzet per type voor de laatste 13 periodes (oudste eerst), in de vorm van de consultantdetail van het Omzet dashboard */
export function omzetVerloop(c: OverzichtConsultant, vandaag = new Date()): PeriodeOmzetPerType[] {
  const perPeriode = omzetPerPeriodeEnType(c, vandaag);
  return laatste13IsoPeriodes(vandaag).map(({ jaar, periode }) => ({
    jaar: String(jaar),
    periode: `P${periode}`,
    ...(perPeriode.get(`${jaar}-${periode}`) ?? legeTypes()),
  }));
}

export function cumulatief(reeks: number[]): number[] {
  let som = 0;
  return reeks.map((v) => (som += v));
}

/**
 * Projectie vanaf de gekozen periode t/m P13: het gemiddelde weektempo van de laatste drie periodes
 * t/m de gekozen periode, maal het aantal weken van elke volgende periode (P13 heeft soms 5 weken).
 * Index 0 = P1; periodes vóór de gekozen periode zijn null.
 */
export function projectie(perPeriode: number[], gekozenPeriode: number, jaar: number): (number | null)[] {
  const basis = Math.max(1, gekozenPeriode - 2);
  let omzet = 0;
  let weken = 0;
  for (let p = basis; p <= gekozenPeriode; p++) {
    omzet += perPeriode[p - 1];
    weken += wekenInPeriode(jaar, p);
  }
  const perWeek = weken > 0 ? omzet / weken : 0;
  const cum = cumulatief(perPeriode);
  let stand = cum[gekozenPeriode - 1];
  return periodeNummers.map((p) => {
    if (p < gekozenPeriode) return null;
    if (p > gekozenPeriode) stand += perWeek * wekenInPeriode(jaar, p);
    return Math.round(stand);
  });
}

export interface GrafiekPunt {
  periode: string;
  werkelijk: number | null;
  geprojecteerd: number | null;
  best: number | null;
  bestGeprojecteerd: number | null;
}

export interface HistorischOverzicht {
  ytd: number;
  bestPerformer: OverzichtConsultant | null;
  bestYtd: number;
  punten: GrafiekPunt[];
}

/**
 * Grafiek met de stand per gekozen periode:
 * - Werkelijk: cumulatief gefactureerd van P1 t/m de gekozen periode (doorgetrokken lijn).
 * - Geprojecteerd: vanaf de gekozen periode t/m P13 (stippellijn); bij P13 alleen het eindpunt.
 * - Best performer: de andere consultant met de hoogste YTD t/m de gekozen periode, met dezelfde opbouw.
 */
export function historischOverzicht(c: OverzichtConsultant, gekozenPeriode: number, vandaag = new Date()): HistorischOverzicht {
  const jaar = boekjaar(vandaag);
  const eigenPerPeriode = omzetPerPeriode(c, vandaag);
  const eigen = cumulatief(eigenPerPeriode);
  const eigenProjectie = projectie(eigenPerPeriode, gekozenPeriode, jaar);

  const anderen = overzichtConsultants
    .filter((o) => o.id !== c.id)
    .map((o) => {
      const perPeriode = omzetPerPeriode(o, vandaag);
      return { consultant: o, perPeriode, cum: cumulatief(perPeriode) };
    })
    .sort((a, b) => b.cum[gekozenPeriode - 1] - a.cum[gekozenPeriode - 1]);
  const best = anderen[0] ?? null;
  const bestProjectie = best ? projectie(best.perPeriode, gekozenPeriode, jaar) : [];

  const punten = periodeNummers.map((p) => ({
    periode: `P${p}`,
    werkelijk: p <= gekozenPeriode ? eigen[p - 1] : null,
    geprojecteerd: eigenProjectie[p - 1],
    best: best && p <= gekozenPeriode ? best.cum[p - 1] : null,
    bestGeprojecteerd: best && p >= gekozenPeriode ? bestProjectie[p - 1] : null,
  }));

  return {
    ytd: eigen[gekozenPeriode - 1],
    bestPerformer: best?.consultant ?? null,
    bestYtd: best ? best.cum[gekozenPeriode - 1] : 0,
    punten,
  };
}
