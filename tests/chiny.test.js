import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as A from "astronomy-engine";
import { rokEry, rozbij, LATA_DO_NARODZIN, przesuniecieEry, godzinaChiny, DZIS } from "../src/assets/js/modules/chiny.js";
import chiny from "../src/_data/chiny.json";

describe("Pytania o Chiny: rachunek Kochańskiego z 11 czerwca 1698 (I,15 s. 637–638)", () => {
  it("73 cykle minus 1683 to 2697 lat, czyli 44 cykle i 57 lat", () => {
    expect(LATA_DO_NARODZIN).toBe(2697);
    expect(rozbij(LATA_DO_NARODZIN)).toEqual({ cykle: 44, lata: 57 });
  });
  it("28. rok 46. cyklu to 31. rok, era Dionizego o dwa lata", () => {
    expect(rokEry(46, 28)).toBe(31);
    expect(przesuniecieEry(33)).toBe(2);
  });
  it("75° długości to 5 godzin: południe w Jerozolimie to 17 w Chinach", () => {
    expect(godzinaChiny(12, 75)).toBe(17);
  });
  it("rok 1684 zaczyna 74. cykl", () => {
    expect(rokEry(74, 1)).toBe(1684);
  });
});

describe("dzisiejsze sprawdzenie zaćmienia z 31 roku", () => {
  it("obrączkowe zaćmienie Słońca w maju 31 roku, w Luoyang rano, około połowy tarczy", () => {
    const d = new Date(0); d.setUTCFullYear(31, 3, 1);
    const g = A.SearchGlobalSolarEclipse(A.MakeTime(d));
    expect(g.kind).toBe("annular");
    // Kalendarz gregoriański proleptyczny: 8 maja = 10 maja juliańskiego.
    expect(g.peak.date.getUTCFullYear()).toBe(31);
    expect(g.peak.date.getUTCMonth()).toBe(4);
    expect(g.peak.date.getUTCDate()).toBe(8);
    const l = A.SearchLocalSolarEclipse(A.MakeTime(d), new A.Observer(34.62, 112.45, 150));
    const lokalnie = (l.peak.time.date.getUTCHours() + l.peak.time.date.getUTCMinutes() / 60 + 112.45 / 15) % 24;
    expect(Math.abs(lokalnie - 8.17)).toBeLessThan(0.25);
    expect(l.obscuration).toBeCloseTo(DZIS.zakrycie, 1);
    // Zaćmienie Słońca wypada w nowiu.
    const faza = A.MoonPhase(g.peak);
    expect(Math.min(faza, 360 - faza)).toBeLessThan(2);
  });
});

describe("katalog pytań", () => {
  it("26 pytań, 9 bez odpowiedzi z Paryża, numery odpowiedzi od 1 do 10", () => {
    expect(chiny.pytania.map((p) => p.nr)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1));
    expect(chiny.pytania.filter((p) => !p.odp).map((p) => p.nr)).toEqual([7, 9, 10, 11, 20, 22, 23, 24, 25]);
    expect(new Set(chiny.pytania.filter((p) => p.odp).map((p) => p.odp.lg))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));
    for (const z of chiny.zgadnij) expect(chiny.pytania.find((p) => p.nr === z.nr).odp, `pytanie ${z.nr}`).toBeTruthy();
  });
  it("karta Na lekcję podaje te same liczby", () => {
    const karta = readFileSync("src/pl/na-lekcje.njk", "utf8").split('id="chiny"')[1].split("</article>")[0];
    expect(karta).toContain(`daje ${LATA_DO_NARODZIN} lat`);
    expect(karta).toContain(`${rokEry(46, 28)}. rok`);
    expect(karta).toContain("o 2 lata");
  });
});
