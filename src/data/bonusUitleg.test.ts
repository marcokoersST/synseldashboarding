import { describe, expect, it } from "vitest";
import { BOKALEN, BONUS_SECTIES, HPC_CLUBS, OMZETBONUS_KALENDER, OMZETBONUS_STAFFEL, OMZET_TELT_MEE, RF_STAPPEN, SALARISHUIS, TARGETBONUS_STAFFEL } from "./bonusUitleg";

const oplopend = (rijen: [number, number][]) => rijen.every(([o, b], i) => i === 0 || (o > rijen[i - 1][0] && b > rijen[i - 1][1]));

describe("bonusUitleg", () => {
  it("begint met het overzicht en heeft unieke secties", () => {
    expect(BONUS_SECTIES[0].id).toBe("overzicht");
    expect(new Set(BONUS_SECTIES.map((s) => s.id)).size).toBe(BONUS_SECTIES.length);
  });

  it("heeft oplopende staffels", () => {
    expect(oplopend(TARGETBONUS_STAFFEL)).toBe(true);
    expect(oplopend(OMZETBONUS_STAFFEL)).toBe(true);
    expect(oplopend(RF_STAPPEN)).toBe(true);
    expect(OMZETBONUS_STAFFEL).toHaveLength(16);
  });

  it("rekent de benodigde RF-periodeomzet als jaarniveau gedeeld door dertien", () => {
    RF_STAPPEN.forEach(([jaar, periode]) => expect(periode).toBe(Math.round(jaar / 13)));
  });

  it("legt de HPC-drempels gelijk aan de RF-stappen van 750.000 en 1.000.000", () => {
    HPC_CLUBS.filter((c) => c.jaarniveau).forEach((c) => {
      expect(RF_STAPPEN.find(([jaar]) => jaar === c.jaarniveau)?.[1]).toBe(c.periodeomzet);
    });
  });

  it("keert de omzetbonus uit over P1 t/m P12, niet over P13", () => {
    expect(OMZETBONUS_KALENDER.map(([, p]) => p).sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
  });

  it("laat de salarisstappen gelijk lopen met de RF-jaarniveaus", () => {
    RF_STAPPEN.forEach(([jaar]) => expect(SALARISHUIS.some((s) => s.omzetVanaf === jaar)).toBe(true));
  });

  it("geeft elke bokaal drie tie-breakers", () => {
    BOKALEN.forEach((b) => expect(b.tieBreakers).toHaveLength(3));
  });

  it("vraagt voor behoud van HPC Million negen en voor 7,5 Ton zes geplaatste kandidaten", () => {
    expect(HPC_CLUBS.find((c) => c.club === "HPC Million")?.behoud).toContain("negen");
    expect(HPC_CLUBS.find((c) => c.club === "HPC 7,5 Ton")?.behoud).toContain("zes");
  });

  it("verwijst in de omzetmatrix alleen naar bestaande secties", () => {
    const ids = BONUS_SECTIES.map((s) => s.id);
    OMZET_TELT_MEE.forEach((r) => expect(ids).toContain(r.sectie));
  });
});
