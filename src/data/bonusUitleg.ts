// Uitleg van de bonusstructuur voor consultants, overgenomen uit
// "Bonusstructuur kort uitgelegd" (Synsel Techniek, 4 december 2026), aangevuld met feedback van Synsel
// (dec 2026): uitbetalingsvertraging omzetbonus, RF-voorwaarden incl. vakantie, Million negen kandidaten,
// tie-breakers bokalen. Gebruikt door de popup "Uitleg bonussen" (Bonus Tabel en Omzet Overzicht).

export const BRON = "Synsel Techniek · toelichting voor consultants · 4 december 2026";

export type BonusSectieId = "overzicht" | "salarishuis" | "targetbonus" | "omzetbonus" | "rollingforecast" | "hpc" | "bokalen" | "verzuim";

export interface BonusSectie {
  id: BonusSectieId;
  titel: string;
  /** Korte regel onder de titel in het menu en op de overzichtskaart */
  kort: string;
  /** Kolommen in de Bonus Tabel waar deze bonus in terechtkomt */
  kolommen: string[];
  /** Voor onderdelen zonder kolom in de tabel */
  kolomNotitie?: string;
  samenvatting: string;
  feiten: { label: string; waarde: string }[];
}

export const BONUS_SECTIES: BonusSectie[] = [
  {
    id: "overzicht",
    titel: "Overzicht",
    kort: "Alle bonussen op een rij",
    kolommen: [],
    samenvatting:
      "We werken met dertien periodes van vier weken. Bonussen stimuleren toekomstige prestaties. De bonus hoort bij de uitbetalingsmaand; eerdere resultaten bepalen de hoogte. Dit overzicht hoort bij de bestaande bonusstaffels en spelregels.",
    feiten: [],
  },
  {
    id: "salarishuis",
    titel: "Salarishuis",
    kort: "Vast salaris · €2.550 – €6.500 per maand",
    kolommen: [],
    kolomNotitie: "Vast salaris, geen kolom in deze tabel",
    samenvatting: "Je vaste salaris volgt uit je werkelijke omzet over de afgelopen dertien periodes.",
    feiten: [
      { label: "Bruto maandloon", waarde: "€2.550 – €6.500" },
      { label: "Gebaseerd op", waarde: "Werkelijke omzet over de afgelopen dertien periodes" },
    ],
  },
  {
    id: "targetbonus",
    titel: "Targetbonus",
    kort: "Per dienstjaar · €1.000 – €40.000",
    kolommen: ["Targetbonus"],
    samenvatting:
      "De targetbonus kun je ieder dienstjaar opnieuw verdienen op basis van de werkelijk gerealiseerde omzet in dat dienstjaar.",
    feiten: [
      { label: "Bonus", waarde: "€1.000 – €40.000 per dienstjaar" },
      { label: "Meetperiode", waarde: "Dienstjaar, gerekend vanaf je datum van indiensttreding" },
      { label: "Telt mee", waarde: "Alle omzet: detachering, margefacturatie, overnames en W&S" },
      { label: "Uitbetaling", waarde: "Circa vier maanden na afloop van ieder dienstjaar" },
    ],
  },
  {
    id: "omzetbonus",
    titel: "Omzetbonus",
    kort: "Per maand · €200 – €10.000",
    kolommen: ["Omzetbonus"],
    samenvatting:
      "Een maandbonus waarvan de hoogte volgt uit de omzetbonusstaffel en de omzet in de referentieperiode.",
    feiten: [
      { label: "Bonus", waarde: "€200 – €10.000 per maand" },
      { label: "Telt mee", waarde: "Detachering, margefacturatie en vervroegde overnames" },
      { label: "Periodes", waarde: "P1 tot en met P12 worden gebruikt voor de berekening" },
      { label: "Let op", waarde: "W&S telt niet mee. Over P13 wordt geen omzetbonus uitgekeerd." },
    ],
  },
  {
    id: "rollingforecast",
    titel: "Rollingforecastbonus",
    kort: "Per maand · €500 per RF-stap",
    kolommen: ["Forecastbonus", "Periodes forecastbonus"],
    samenvatting: "De rollingforecastbonus beloont je maandelijks voor het omzetniveau van een volgende salarisstap.",
    feiten: [
      { label: "Bonus", waarde: "€500 bruto per maand per RF-stap" },
      { label: "Referentie", waarde: "Gemiddelde omzet laatste drie meetellende periodes × 13" },
      { label: "Telt niet mee (omzet)", waarde: "Vakantieperiodes P1, P8, P9 en P13" },
      { label: "Telt mee", waarde: "Detachering, margefacturatie en (vervroegde) overnames" },
    ],
  },
  {
    id: "hpc",
    titel: "HPC-clubs",
    kort: "Fast Growers, 7,5 Ton en Million",
    kolommen: ["HPC/FG"],
    samenvatting:
      "Fast Growers stimuleert groei en is ook bereikbaar voor consultants met weinig beginomzet. De clubs 7,5 Ton en Million geven een extra beloning aan topconsultants.",
    feiten: [
      { label: "Bonus", waarde: "€500 – €2.000 per maand" },
      { label: "Telt mee", waarde: "Detachering, margefacturatie en vervroegde overnames" },
      { label: "Vakantieperiodes", waarde: "Clubbonussen lopen door in vakantieperiodes" },
      { label: "Uitval", waarde: "Wordt alleen in niet-vakantieperiodes getoetst" },
    ],
  },
  {
    id: "bokalen",
    titel: "Bokalen",
    kort: "Per periode · €500 – €1.000",
    kolommen: ["Prijzen"],
    samenvatting:
      "De winnaar ontvangt het bedrag uit de tabel, mits de ondergrens is gehaald. Anders is er voor die categorie geen winnaar. Geplaatste kandidaten tellen mee zodra zij daadwerkelijk aan hun opdracht zijn begonnen.",
    feiten: [
      { label: "Prijs", waarde: "€500 – €1.000 per bokaal" },
      { label: "Vastgesteld", waarde: "Per periode van vier weken" },
      {
        label: "Uitbetaling",
        waarde:
          "Via twaalf maandelijkse verloningsmomenten. Eén maand bevat daardoor de bokalen van twee periodes; welke maand dit is, hangt af van de verloningsplanning.",
      },
    ],
  },
  {
    id: "verzuim",
    titel: "Verzuimbonus",
    kort: "Per kalenderjaar · €500",
    kolommen: [],
    kolomNotitie: "Geen kolom in deze tabel",
    samenvatting:
      "Met de verzuimbonus wil Synsel laag ziekteverzuim waarderen. De bonus bedraagt €500 per kalenderjaar. Bij indiensttreding gedurende het jaar wordt alleen de grens voor het aantal ziektedagen pro rata aangepast; het bonusbedrag blijft €500.",
    feiten: [
      { label: "Meetperiode", waarde: "Kalenderjaar" },
      { label: "Grens ziekteverzuim", waarde: "Vijf werkdagen of minder, pro rata bij indiensttreding" },
      { label: "Bonusbedrag", waarde: "€500" },
      { label: "Uitbetaling", waarde: "Januari" },
    ],
  },
];

export const VAKANTIEPERIODES = [1, 8, 9, 13];

export const SALARISHUIS: { type: string; omzetVanaf: number | null; loon: number | [number, number] }[] = [
  { type: "Start Up", omzetVanaf: null, loon: [2550, 3000] },
  { type: "Scale Up", omzetVanaf: 500_000, loon: 3500 },
  { type: "Small Business", omzetVanaf: 750_000, loon: 4000 },
  { type: "Medium Business", omzetVanaf: 1_000_000, loon: 4500 },
  { type: "Big Business", omzetVanaf: 1_250_000, loon: 5000 },
  { type: "Corporate", omzetVanaf: 1_500_000, loon: 5500 },
  { type: "Enterprise", omzetVanaf: 1_750_000, loon: 6000 },
  { type: "Multinational", omzetVanaf: 2_000_000, loon: 6500 },
];

/** [omzet per dienstjaar, targetbonus per dienstjaar] */
export const TARGETBONUS_STAFFEL: [number, number][] = [
  [250_000, 1000],
  [500_000, 3000],
  [750_000, 5000],
  [1_000_000, 10_000],
  [1_250_000, 15_000],
  [1_500_000, 22_500],
  [1_750_000, 30_000],
  [2_000_000, 40_000],
];

/** [omzet in de referentieperiode, omzetbonus] */
export const OMZETBONUS_STAFFEL: [number, number][] = [
  [10_000, 200],
  [20_000, 300],
  [30_000, 400],
  [40_000, 500],
  [50_000, 700],
  [60_000, 900],
  [70_000, 1250],
  [80_000, 1750],
  [90_000, 2250],
  [100_000, 2750],
  [110_000, 3250],
  [120_000, 4000],
  [130_000, 5000],
  [140_000, 6000],
  [150_000, 8000],
  [160_000, 10_000],
];

/** Uitbetalingskalender omzetbonus: [maand, referentieperiode] */
export const OMZETBONUS_KALENDER: [string, number][] = [
  ["Januari", 11],
  ["Februari", 12],
  ["Maart", 1],
  ["April", 2],
  ["Mei", 3],
  ["Juni", 4],
  ["Juli", 5],
  ["Augustus", 6],
  ["September", 7],
  ["Oktober", 8],
  ["November", 9],
  ["December", 10],
];

/** Toelichting (aangeleverd door Synsel, niet uit de PDF) op de vertraging tussen periode en uitbetaling */
export const OMZETBONUS_VERTRAGING = {
  titel: "Waarom twee maanden later?",
  tekst:
    "Niet alle facturen van een periode zijn direct verwerkt. Omzetgegevens kunnen ook weken na afloop van de periode nog worden aangepast of aangevuld. Daarom wordt de omzetbonus over een periode steeds ongeveer twee maanden later uitbetaald.",
};

/** [RF-jaarniveau, benodigde gemiddelde periodeomzet] */
export const RF_STAPPEN: [number, number][] = [
  [500_000, 38_462],
  [750_000, 57_692],
  [1_000_000, 76_923],
  [1_250_000, 96_154],
  [1_500_000, 115_385],
];

// 7,5 Ton: zes kandidaten (PDF). Million: negen, op verzoek van Synsel (dec 2026) omdat je de miljoen anders niet vasthoudt.
const behoud = (aantal: string) => `Houd de omzetgrens vast en heb minimaal ${aantal} geplaatste kandidaten in de laatste drie niet-vakantieperiodes.`;

export const HPC_CLUBS: { club: string; bonusPerMaand: number; toegang: string; behoud: string; geleKaarten?: boolean; periodeomzet?: number; jaarniveau?: number }[] = [
  {
    club: "Fast Growers",
    bonusPerMaand: 500,
    toegang: "Minimaal €7.500 groei in periodeomzet ten opzichte van drie meetellende periodes eerder.",
    behoud: "Onder €7.500 groei krijg je een gele kaart. Bij twee gele kaarten stoppen je deelname aan de Fast Growers Club en de bijbehorende bonus. Bij herstel van de norm kun je terugkeren.",
    geleKaarten: true,
  },
  { club: "HPC 7,5 Ton", bonusPerMaand: 1000, toegang: "Minimaal €57.692 periodeomzet (jaarniveau €750.000).", behoud: behoud("zes"), periodeomzet: 57_692, jaarniveau: 750_000 },
  { club: "HPC Million", bonusPerMaand: 2000, toegang: "Minimaal €76.923 periodeomzet (jaarniveau €1.000.000).", behoud: behoud("negen"), periodeomzet: 76_923, jaarniveau: 1_000_000 },
];

/** Voorwaarden om de rollingforecastbonus te houden; toelichting aangevuld door Synsel (dec 2026) */
export const RF_VOORWAARDEN = {
  kpis: ["Gemiddeld twintig gesprekken gepland hebben per periode.", "Minimaal zes geplaatste kandidaten hebben in drie periodes."],
  stop: "Niet gehaald? Dan stopt de bonus direct.",
  toelichting: [
    "Vakantieperiodes tellen bij deze KPI's gewoon mee: we kijken naar het gemiddelde van de afgelopen drie periodes.",
    "Het gaat erom dat je structureel laat zien dat je je omzet behoudt of laat groeien. Daarvoor zijn deze KPI's nodig.",
    "Plan je eigen vakantie dus slim, met oog op de vakanties bij klant en kandidaat.",
  ],
};

export const HOUDING_EN_GEDRAG =
  "Het management beoordeelt ook ondernemerschap, assertiviteit en de inzet om het meeste uit je werk te halen. Bij onvoldoende houding of gedrag kan het management het lidmaatschap en de bijbehorende clubbonus beëindigen. Dit geldt voor alle drie de HPC-clubs.";

/** Tie-breakers: aanvulling van Synsel (dec 2026), staan niet in de PDF */
export const BOKALEN: { naam: string; prijs: number; waarop: string; ondergrens: string; periodes: string; tieBreakers: string[] }[] = [
  {
    naam: "Meeste Omzetgroei",
    prijs: 1000,
    waarop: "Grootste groei van detachering, margefacturatie en vervroegde overnames t.o.v. de vorige niet-vakantieperiode.",
    ondergrens: "€3.500 groei",
    periodes: "P2–P7 en P10–P12",
    tieBreakers: ["Meeste starts", "Meeste gesprekken gepland", "Hoogste periodeomzet"],
  },
  {
    naam: "Margebaas",
    prijs: 500,
    waarop: "Hoogste totale potentiële marge van de geplaatste kandidaten.",
    ondergrens: "2 geplaatste kandidaten",
    periodes: "Alle dertien",
    tieBreakers: ["Hoogste potentiële omzet", "Meeste starts", "Hoogste periodeomzet"],
  },
  {
    naam: "Plaatsingskanon",
    prijs: 500,
    waarop: "Meeste geplaatste kandidaten.",
    ondergrens: "3 geplaatste kandidaten",
    periodes: "Alle dertien",
    tieBreakers: ["Hoogste potentiële omzet", "Hoogste potentiële marge", "Meeste gesprekken gepland"],
  },
  {
    naam: "Gesprekkengoeroe",
    prijs: 500,
    waarop: "Meeste geplande gesprekken.",
    ondergrens: "24 gesprekken",
    periodes: "Alle dertien",
    tieBreakers: ["Meeste unieke kandidaten op gesprek", "Meeste starts", "Hoogste periodegroei"],
  },
];

/** ja = telt mee, nee = telt niet mee, vervroegd = alleen vervroegde overnames, onbekend = niet genoemd in het document */
export type TeltMee = "ja" | "nee" | "vervroegd" | "onbekend";
export const OMZETSOORTEN = ["Detachering", "Margefacturatie", "Overnames", "W&S"] as const;
export const OMZET_TELT_MEE: { sectie: BonusSectieId; bonus: string; telt: [TeltMee, TeltMee, TeltMee, TeltMee] }[] = [
  { sectie: "targetbonus", bonus: "Targetbonus", telt: ["ja", "ja", "ja", "ja"] },
  { sectie: "omzetbonus", bonus: "Omzetbonus", telt: ["ja", "ja", "vervroegd", "nee"] },
  { sectie: "rollingforecast", bonus: "Rollingforecastbonus", telt: ["ja", "ja", "ja", "nee"] },
  { sectie: "hpc", bonus: "HPC-clubs", telt: ["ja", "ja", "vervroegd", "nee"] },
  { sectie: "bokalen", bonus: "Bokaal Meeste Omzetgroei", telt: ["ja", "ja", "vervroegd", "nee"] },
];

export const OPZEGGEN_REGEL = "Volgens het beleid van Synsel stoppen alle bonusuitkeringen zodra een consultant opzegt.";
