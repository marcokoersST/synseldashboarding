import { describe, it, expect } from "vitest";
import {
  salesTeam, korteNaam, ranglijsten, activiteitInSelectie, activiteitInWeek, vorigeSelectie, wekenVanSelectie,
  plaatsingenYtd, detacheringInPeriode, actieveGedetacheerden, afvallersKomendeWeken, salarisVoortgang, bonusVoortgang,
  ontwikkeldoelen, gedetacheerdenPerPeriode, gedetacheerdenGrafiek, forecastDoelen, LANES, type Selectie,
} from "./consultantDashboardData";
import {
  getOverzichtConsultant, overzichtConsultants, standaardConsultantId, omzetVerloop, kandidatenInBereik, weekVanDatum,
  historischOverzicht, periodeVanDatum,
} from "./omzetOverzichtData";
import { alleOmzetTypes } from "./omzetDashboardVernieuwdData";

const vandaag = new Date(2026, 11, 10); // donderdag 10 december 2026, W50 = P13
const c = getOverzichtConsultant(standaardConsultantId);
const periode: Selectie = { modus: "periode", jaar: 2026, periode: 13 };

describe("Sales team en namen", () => {
  it("heeft 36 unieke leden, met alle consultants die omzetdata hebben", () => {
    expect(salesTeam).toHaveLength(36);
    expect(new Set(salesTeam.map((l) => l.naam)).size).toBe(36);
    overzichtConsultants.forEach((o) => expect(salesTeam.some((l) => l.consultant?.id === o.id)).toBe(true));
  });

  it("kort namen in zoals de live ranglijsten", () => {
    expect(korteNaam("Bas de Ruiter")).toBe("Bas d. R.");
    expect(korteNaam("Kaylee van den Berg")).toBe("Kaylee v.d. B.");
    expect(korteNaam("Delano Nikkels")).toBe("Delano N.");
  });
});

describe("Selecties", () => {
  it("een periode is de som van zijn weken, P13 2026 heeft 5 weken", () => {
    expect(wekenVanSelectie(periode).map((w) => w.week)).toEqual([49, 50, 51, 52, 53]);
    const lid = salesTeam[0];
    const weken = [49, 50, 51, 52, 53].map((w) => activiteitInWeek(lid, 2026, w, vandaag));
    expect(activiteitInSelectie(lid, periode, vandaag).telefoontjes).toBe(weken.reduce((s, a) => s + a.telefoontjes, 0));
  });

  it("de vorige selectie gaat over de jaargrens", () => {
    expect(vorigeSelectie({ modus: "periode", jaar: 2026, periode: 1 })).toEqual({ modus: "periode", jaar: 2025, periode: 13 });
    expect(vorigeSelectie({ modus: "week", jaar: 2026, week: 1 })).toEqual({ modus: "week", jaar: 2025, week: 52 });
    expect(vorigeSelectie({ modus: "aangepast", van: "2026-11-01", tot: "2026-11-30" })).toEqual({ modus: "aangepast", van: "2026-10-02", tot: "2026-10-31" });
  });

  it("een eigen bereik telt de weken waarvan de donderdag erin valt", () => {
    // 2026-11-02 (ma, W45) t/m 2026-11-29 (zo, W48) = P12
    expect(wekenVanSelectie({ modus: "aangepast", van: "2026-11-02", tot: "2026-11-29" }).map((w) => w.week)).toEqual([45, 46, 47, 48]);
  });
});

describe("Ranglijsten", () => {
  const kolommen = ranglijsten(c.naam, periode, vandaag);

  it("heeft zes kolommen; TEAM is de som van alle regels en de regels lopen van hoog naar laag", () => {
    expect(kolommen.map((k) => k.key)).toEqual(["inschrijvingen", "acquisities", "gesprekken", "intakes", "plaatsingen", "bellen"]);
    kolommen.forEach((k) => {
      expect(k.regels).toHaveLength(36);
      expect(k.team.waarde).toBe(k.regels.reduce((s, r) => s + r.waarde, 0));
      k.regels.slice(1).forEach((r, i) => expect(r.waarde).toBeLessThanOrEqual(k.regels[i].waarde));
      expect(k.regels.filter((r) => r.isJij)).toHaveLength(1);
    });
  });

  it("JIJ en het aandeel van het team kloppen met de eigen regel", () => {
    const k = kolommen[0];
    const jij = k.regels.find((r) => r.isJij)!;
    expect(k.jij.waarde).toBe(jij.waarde);
    expect(k.jij.aandeel).toBe(Math.round((jij.waarde / k.team.waarde) * 100));
  });

  it("plaatsingen van een consultant met omzetdata zijn zijn echte starts", () => {
    const k = ranglijsten(c.naam, { modus: "periode", jaar: 2026, periode: 12 }, vandaag).find((x) => x.key === "plaatsingen")!;
    const starts = c.plaatsingen.filter((p) => p.startdatum >= "2026-11-02" && p.startdatum <= "2026-11-29").length;
    expect(k.jij.waarde).toBe(starts);
  });

  it("toont de ratio zoals live: ×voorstellen per acquisitie en gedaan/op naam in procent", () => {
    const acq = kolommen.find((k) => k.key === "acquisities")!;
    acq.regels.filter((r) => r.waarde > 0).forEach((r) => expect(r.ratio?.tekst).toMatch(/^\(×\d+(\.\d)?\)$/));
    acq.regels.filter((r) => r.waarde === 0).forEach((r) => expect(r.ratio).toBeUndefined());
    const ins = kolommen[0];
    ins.regels.filter((r) => r.waarde > 0).forEach((r) => expect(r.ratio?.tekst).toBe(`(${Math.round(((r.extra ?? 0) / r.waarde) * 100)}%)`));
  });
});

describe("Alles t/m vandaag", () => {
  it("weken na vandaag zijn leeg en de lopende week telt naar rato", () => {
    const lid = salesTeam[0];
    expect(activiteitInWeek(lid, 2026, 51, vandaag).telefoontjes).toBe(0);
    expect(activiteitInWeek(lid, 2026, 50, vandaag).telefoontjes).toBeLessThanOrEqual(activiteitInWeek(lid, 2026, 50, new Date(2026, 11, 13)).telefoontjes);
  });

  it("detachering in de ranking = starters in de plaatsingentegel; plaatsingen = starters + W&S t/m vandaag", () => {
    const kolom = ranglijsten(c.naam, periode, vandaag).find((k) => k.key === "plaatsingen")!;
    const starters = detacheringInPeriode(c, 2026, 13, vandaag).starters;
    const ws = c.plaatsingen.filter((p) => p.omzetType === "ws" && p.startdatum >= "2026-11-30" && p.startdatum <= "2026-12-10").length;
    expect(kolom.jij.extra).toBe(starters);
    expect(kolom.jij.waarde).toBe(starters + ws);
    const toekomst = c.plaatsingen.filter((p) => p.startdatum > "2026-12-10" && p.startdatum <= "2027-01-03").length;
    expect(toekomst).toBeGreaterThan(0); // die tellen dus niet mee
  });
});

describe("Plaatsingen & gedetacheerden", () => {
  it("YTD telt de typen op tot het totaal en telt geen toekomstige starts", () => {
    const ytd = plaatsingenYtd(c, vandaag);
    expect(ytd.totaal).toBe(ytd.detavast + ytd.ws + ytd.margeFac);
    expect(ytd.totaal).toBeGreaterThan(0);
    const toekomst = c.plaatsingen.filter((p) => p.startdatum > "2026-12-10").length;
    expect(toekomst).toBeGreaterThan(0);
    expect(ytd.totaal).toBeLessThanOrEqual(c.plaatsingen.length - toekomst);
  });

  it("actieve gedetacheerden staan ook in de facturatietabel van deze week", () => {
    const tabel = new Set(kandidatenInBereik(c, weekVanDatum(vandaag), vandaag).map((r) => r.kandidaat));
    const actief = actieveGedetacheerden(c, vandaag);
    expect(actief.length).toBeGreaterThan(0);
    actief.forEach((p) => expect(tabel.has(p.kandidaat)).toBe(true));
    expect(detacheringInPeriode(c, 2026, 13, vandaag).gedetacheerden).toBe(actief.length);
  });

  it("afvallers komende 4 weken stoppen na vandaag en binnen 28 dagen", () => {
    afvallersKomendeWeken(c, vandaag).forEach((p) => {
      expect(p.einddatum! > "2026-12-10").toBe(true);
      expect(p.einddatum! <= "2027-01-07").toBe(true);
    });
  });

  it("het lijntje loopt van P1 t/m de huidige periode", () => {
    expect(gedetacheerdenPerPeriode(c, vandaag)).toHaveLength(periodeVanDatum(vandaag));
  });
});

describe("Doelen & projecties", () => {
  it("salarisstap: omzet van 13 periodes vanaf € 0 tegen de volgende stap", () => {
    const s = salarisVoortgang(c, vandaag);
    const som = omzetVerloop(c, vandaag).reduce((t, r) => t + alleOmzetTypes.reduce((x, k) => x + r[k], 0), 0);
    expect(s.omzet13).toBe(som);
    expect(s.omzet13).toBe(historischOverzicht(c, 13, vandaag).ytd); // in P13 = YTD
    expect(s.volgende?.omzet).toBe(500_000);
    expect(s.voortgang).toBeCloseTo((s.omzet13 / 500_000) * 100, 5);
    expect(s.nogNodig).toBe(500_000 - s.omzet13);
  });

  it("bonusstap: de tiers van live (€ 20.000 = € 300, € 30.000 = € 400) en voortgang vanaf € 0", () => {
    const b = bonusVoortgang(c, vandaag);
    expect(b.periodeLabel).toBe("P12 '26");
    if (b.periodemarge >= 20_000 && b.periodemarge < 30_000) {
      expect(b.huidigeBonus).toBe(300);
      expect(b.volgende).toEqual({ marge: 30_000, bonus: 400 });
    }
    expect(b.voortgang).toBeCloseTo((b.periodemarge / b.volgende!.marge) * 100, 5);
    expect(b.huidigeTarget).toBe(b.jaarmarge >= 250_000 ? 1000 : 0);
  });
});

describe("Ontwikkeldoelen", () => {
  it("de standaardconsultant heeft nog geen doelen, de anderen wel", () => {
    expect(ontwikkeldoelen(c)).toEqual([]);
    overzichtConsultants.filter((o) => o.id !== standaardConsultantId).forEach((o) => expect(ontwikkeldoelen(o).length).toBeGreaterThanOrEqual(3));
  });
});

describe("Wisselknoppen en forecast", () => {
  it("de laatste kolom wisselt tussen belstatistieken en niet begonnen", () => {
    const keys = ranglijsten(c.naam, periode, vandaag, "nietBegonnen").map((k) => k.key);
    expect(keys).toHaveLength(6);
    expect(keys[5]).toBe("nietBegonnen");
    expect(keys).not.toContain("bellen");
  });

  it("afvallers zijn de afgevallen detacheringen, gestopt telt ook de overgenomen", () => {
    overzichtConsultants.forEach((o) => {
      for (let p = 1; p <= 13; p++) {
        const d = detacheringInPeriode(o, 2026, p, vandaag);
        expect(d.afvallers).toBeLessThanOrEqual(d.gestopt);
      }
    });
    const totaal = (veld: "afvallers" | "gestopt") => overzichtConsultants.reduce((s, o) => s + Array.from({ length: 13 }, (_, i) => detacheringInPeriode(o, 2026, i + 1, vandaag)[veld]).reduce((a, b) => a + b, 0), 0);
    expect(totaal("gestopt")).toBeGreaterThan(totaal("afvallers"));
  });

  it("grafiekweergave: werkelijk t/m de gekozen periode, daarna prognose; best performer is een ander", () => {
    const nu = gedetacheerdenGrafiek(c, 13, vandaag);
    expect(nu.eigen).toBe(detacheringInPeriode(c, 2026, 13, vandaag).gedetacheerden);
    expect(nu.punten.filter((p) => p.prognose !== null)).toHaveLength(1);

    const p8 = gedetacheerdenGrafiek(c, 8, vandaag);
    expect(p8.punten[7].werkelijk).toBe(p8.eigen);
    expect(p8.punten[8].werkelijk).toBeNull();
    expect(p8.punten[7].prognose).toBe(p8.eigen);
    expect(p8.punten[12].prognose).not.toBeNull();
    expect(p8.bestPerformer?.id).not.toBe(c.id);
    overzichtConsultants.filter((o) => o.id !== c.id).forEach((o) => expect(detacheringInPeriode(o, 2026, 8, vandaag).gedetacheerden).toBeLessThanOrEqual(p8.best));
    expect(LANES).toEqual({ core: 24, fast: 36 });
  });

  it("forecast doelen: 2–6 plaatsingen à ca. € 10.000", () => {
    overzichtConsultants.forEach((o) => {
      const f = forecastDoelen(o);
      expect(f.plaatsingen).toBeGreaterThanOrEqual(2);
      expect(f.plaatsingen).toBeLessThanOrEqual(6);
      expect(f.omzet).toBeGreaterThanOrEqual(f.plaatsingen * 9000);
      expect(f.omzet).toBeLessThanOrEqual(f.plaatsingen * 11000);
    });
  });
});
