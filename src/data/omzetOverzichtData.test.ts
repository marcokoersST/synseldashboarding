import { describe, it, expect } from "vitest";
import {
  overzichtConsultants, getOverzichtConsultant, standaardConsultantId, weekVanDatum, weekBereik, periodeBereik,
  periodeVanDatum, datumLabel, totaalGefactureerd, kandidatenInBereik, omzetPerPeriode, cumulatief,
  historischOverzicht, plaatsingStatus, korteDatum, facturen, omzetVerloop, laatste13IsoPeriodes, leesDatum,
  gefactureerdPerType, ytdPerType,
} from "./omzetOverzichtData";
import { alleOmzetTypes } from "./omzetDashboardVernieuwdData";
import { formatEuro } from "@/components/omzet-overzicht/formatEuro";

const vandaag = new Date(2026, 11, 4); // vrijdag 4 december 2026, W49 = P13
const label = (b: { van: Date; tot: Date }) => `${datumLabel(b.van)} t/m ${datumLabel(b.tot)}`;

describe("Weken en periodes (zoals het origineel: 4 ISO-weken per periode)", () => {
  it("geeft de huidige week ma–zo", () => {
    expect(label(weekVanDatum(vandaag))).toBe("2026-11-30 t/m 2026-12-06");
    expect(label(weekBereik(2026, 47))).toBe("2026-11-16 t/m 2026-11-22");
  });

  it("rekent periodes in blokken van 4 ISO-weken, P13 met W53", () => {
    expect(periodeVanDatum(vandaag)).toBe(13);
    expect(label(periodeBereik(2026, 12))).toBe("2026-11-02 t/m 2026-11-29");
    expect(label(periodeBereik(2026, 13))).toBe("2026-11-30 t/m 2027-01-03");
    expect(label(periodeBereik(2026, 1))).toBe("2025-12-29 t/m 2026-01-25");
  });

  it("schrijft de startdatum zoals het origineel", () => {
    expect(korteDatum("2024-01-02")).toBe("2 jan 2024");
    expect(formatEuro(327698)).toBe("€ 327.698");
    expect(formatEuro(-176794)).toBe("−€ 176.794");
  });
});

describe("Facturatie per kandidaat", () => {
  const c = getOverzichtConsultant(standaardConsultantId);

  it("valt terug op de standaardconsultant bij een onbekend id", () => {
    expect(getOverzichtConsultant(999999).id).toBe(standaardConsultantId);
    expect(getOverzichtConsultant(NaN).id).toBe(standaardConsultantId);
  });

  it("heeft in de lopende week en periode nog niets gefactureerd", () => {
    expect(totaalGefactureerd(c, weekVanDatum(vandaag), vandaag)).toBe(0);
    expect(totaalGefactureerd(c, periodeBereik(2026, 13), vandaag)).toBe(0);
    expect(totaalGefactureerd(c, weekBereik(2026, 47), vandaag)).toBeGreaterThan(0);
  });

  it("telt de weken van een periode op tot het periodetotaal", () => {
    const weken = [45, 46, 47, 48].reduce((som, w) => som + totaalGefactureerd(c, weekBereik(2026, w), vandaag), 0);
    expect(totaalGefactureerd(c, periodeBereik(2026, 12), vandaag)).toBe(weken);
  });

  it("sorteert kandidaten op potentiële marge, hoogste eerst", () => {
    const rijen = kandidatenInBereik(c, periodeBereik(2026, 12), vandaag);
    expect(rijen.length).toBeGreaterThan(5);
    rijen.slice(1).forEach((r, i) => expect(r.potMarge).toBeLessThanOrEqual(rijen[i].potMarge));
  });

  it("toont alleen plaatsingen die in het bereik vallen, met de status van vandaag", () => {
    const week = kandidatenInBereik(c, weekVanDatum(vandaag), vandaag);
    expect(week.every((r) => r.status !== "Afgevallen tijdens detacheringsperiode" && r.status !== "Overgenomen na detacheringsperiode")).toBe(true);
    const nieuw = c.plaatsingen.find((p) => p.startdatum > "2026-12-06");
    expect(nieuw).toBeDefined();
    expect(week.some((r) => r.id === nieuw?.id)).toBe(false);
    expect(plaatsingStatus(nieuw!, vandaag)).toMatch(/Contract getekend|Won/);
  });
});

describe("Historisch vs. geprojecteerd", () => {
  const c = getOverzichtConsultant(standaardConsultantId);

  it("YTD is het laatste werkelijke punt en P13 voegt nog niets toe", () => {
    const h = historischOverzicht(c, 13, vandaag);
    const cum = cumulatief(omzetPerPeriode(c, vandaag));
    expect(h.ytd).toBe(cum[12]);
    expect(h.punten[12].werkelijk).toBe(h.ytd);
    expect(cum[12]).toBe(cum[11]);
    expect(h.punten.filter((p) => p.geprojecteerd !== null)).toHaveLength(1);
  });

  it("de stijging per periode is gelijk aan het periodetotaal van de facturatietegel", () => {
    const h = historischOverzicht(c, 13, vandaag);
    const stijgingP12 = (h.punten[11].werkelijk ?? 0) - (h.punten[10].werkelijk ?? 0);
    expect(stijgingP12).toBe(totaalGefactureerd(c, periodeBereik(2026, 12), vandaag));
  });

  it("knipt bij een eerdere periode de lijn af en projecteert door tot P13", () => {
    const h = historischOverzicht(c, 8, vandaag);
    expect(h.punten[7].werkelijk).toBe(h.ytd);
    expect(h.punten[8].werkelijk).toBeNull();
    expect(h.punten[7].geprojecteerd).toBe(h.ytd);
    expect(h.punten[12].geprojecteerd).toBeGreaterThan(h.ytd);
    expect(h.punten[12].bestGeprojecteerd).toBeGreaterThan(h.bestYtd);
  });

  it("de best performer is nooit de gekozen consultant en heeft de hoogste YTD van de rest", () => {
    overzichtConsultants.forEach((o) => {
      const h = historischOverzicht(o, 13, vandaag);
      expect(h.bestPerformer?.id).not.toBe(o.id);
      overzichtConsultants
        .filter((x) => x.id !== o.id)
        .forEach((x) => expect(cumulatief(omzetPerPeriode(x, vandaag))[12]).toBeLessThanOrEqual(h.bestYtd));
    });
  });
});

describe("Omzet afgelopen 13 periodes per type", () => {
  const c = getOverzichtConsultant(standaardConsultantId);
  const somTypes = (r: Record<string, unknown>) => alleOmzetTypes.reduce((som, t) => som + Number(r[t]), 0);

  it("telt per periode op tot dezelfde omzet als de andere tegels", () => {
    const verloop = omzetVerloop(c, vandaag);
    expect(verloop.map((r) => `${r.periode} '${r.jaar.slice(2)}`)).toEqual(Array.from({ length: 13 }, (_, i) => `P${i + 1} '26`));
    const perPeriode = omzetPerPeriode(c, vandaag);
    verloop.forEach((r, i) => expect(somTypes(r)).toBe(perPeriode[i]));
    expect(somTypes(verloop[11])).toBe(totaalGefactureerd(c, periodeBereik(2026, 12), vandaag));
  });

  it("loopt over de jaargrens als de huidige periode niet P13 is", () => {
    const inP3 = new Date(2026, 2, 4); // W10 = P3 '26
    expect(periodeVanDatum(inP3)).toBe(3);
    const vensters = laatste13IsoPeriodes(inP3);
    expect(vensters[0]).toEqual({ jaar: 2025, periode: 4 });
    expect(vensters[12]).toEqual({ jaar: 2026, periode: 3 });
    const verloop = omzetVerloop(c, inP3);
    expect(verloop).toHaveLength(13);
    const p10 = verloop.find((r) => r.jaar === "2025" && r.periode === "P10");
    expect(somTypes(p10!)).toBe(totaalGefactureerd(c, periodeBereik(2025, 10), inP3));
    expect(label(periodeBereik(2025, 13))).toBe("2025-12-01 t/m 2025-12-28");
  });

  it("rekent een overname fee alleen bij overgenomen plaatsingen", () => {
    overzichtConsultants.forEach((o) => {
      facturen(o, vandaag).filter((f) => f.type === "overnamefee").forEach((f) => {
        const p = o.plaatsingen.find((x) => x.id === f.plaatsingId);
        expect(p?.eindStatus).toBe("Overgenomen na detacheringsperiode");
        expect(p?.einddatum).not.toBeNull();
      });
    });
    expect(overzichtConsultants.some((o) => facturen(o, vandaag).some((f) => f.type === "overnamefee"))).toBe(true);
  });

  it("factureert een W&S-fee pas als de week is afgesloten, met status Won", () => {
    const laatsteAfgeslotenZondag = leesDatum("2026-11-29");
    overzichtConsultants.forEach((o) => {
      const ws = facturen(o, vandaag).filter((f) => f.type === "ws");
      ws.forEach((f) => expect(f.factuurdatum <= laatsteAfgeslotenZondag).toBe(true));
      o.plaatsingen.filter((p) => p.omzetType === "ws").forEach((p) => {
        expect(plaatsingStatus(p, vandaag)).toBe("Won");
        const gefactureerd = ws.filter((f) => f.plaatsingId === p.id).length;
        expect(gefactureerd).toBe(weekVanDatum(leesDatum(p.startdatum)).tot <= laatsteAfgeslotenZondag ? 1 : 0);
      });
    });
  });
});

describe("Verdeling per type onder de totalen", () => {
  const c = getOverzichtConsultant(standaardConsultantId);
  const som = (r: Record<string, number>) => alleOmzetTypes.reduce((t, k) => t + r[k], 0);

  it("de bedragen per type tellen op tot Totaal gefactureerd", () => {
    [periodeBereik(2026, 12), periodeBereik(2026, 7), weekBereik(2026, 47), weekVanDatum(vandaag)].forEach((b) => {
      expect(som(gefactureerdPerType(c, b, vandaag))).toBe(totaalGefactureerd(c, b, vandaag));
    });
    const p7 = gefactureerdPerType(c, periodeBereik(2026, 7), vandaag);
    expect(alleOmzetTypes.filter((t) => p7[t] > 0).length).toBeGreaterThan(1);
  });

  it("de bedragen per type tellen op tot de YTD omzet t/m de gekozen periode", () => {
    [13, 8, 1].forEach((p) => expect(som(ytdPerType(c, p, vandaag))).toBe(historischOverzicht(c, p, vandaag).ytd));
  });
});

describe("Kolom Gefactureerd per deal", () => {
  const somRijen = (c: ReturnType<typeof getOverzichtConsultant>, b: { van: Date; tot: Date }) =>
    kandidatenInBereik(c, b, vandaag).reduce((t, r) => t + r.gefactureerd, 0);

  it("telt per deal op tot Totaal gefactureerd, ook bij een bereik dat midden in een week begint", () => {
    overzichtConsultants.forEach((c) => {
      [
        periodeBereik(2026, 12),
        periodeBereik(2026, 7),
        weekBereik(2026, 47),
        { van: leesDatum("2026-09-09"), tot: leesDatum("2026-10-21") }, // woensdag t/m woensdag
      ].forEach((b) => expect(somRijen(c, b)).toBe(totaalGefactureerd(c, b, vandaag)));
    });
  });

  it("in de lopende week is er per deal nog niets gefactureerd", () => {
    const c = getOverzichtConsultant(standaardConsultantId);
    expect(kandidatenInBereik(c, weekVanDatum(vandaag), vandaag).every((r) => r.gefactureerd === 0)).toBe(true);
    expect(kandidatenInBereik(c, periodeBereik(2026, 12), vandaag).some((r) => r.gefactureerd > 0)).toBe(true);
  });
});
