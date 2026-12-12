import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KONTAKTY } from "../src/assets/js/modules/merkury-dane.js";

const dane = JSON.parse(readFileSync("src/assets/dane/merkury-3d.json", "utf8"));
// Minuty od północy UT1 10 XI 1690.
const POLNOC = Date.UTC(1690, 10, 10);
const minuty = (ms) => (ms - POLNOC) / 60000;

describe("model 3D przejścia Merkurego", () => {
  it("ma wiersz na każdą minutę od 3:40 do 7:50 UT1 i pełną maskę lądów", () => {
    expect(dane.rows.length).toBe(251);
    expect(dane.rows[0][0]).toBeCloseTo(220, 3);
    expect(dane.rows.at(-1)[0]).toBeCloseTo(470, 3);
    expect(atob(dane.land).length).toBe(720 * 360 / 8);
  });

  it("kontakty modelu zgadzają się z przyrządem co do półtorej minuty", () => {
    for (const k of ["I", "II", "III", "IV"])
      expect(Math.abs(dane.local[k] - minuty(KONTAKTY[k]))).toBeLessThan(1.5);
  });

  it("kontakty dla środka Ziemi zgadzają się z katalogiem Espenaka co do minuty", () => {
    const katalog = { I: 3 * 60 + 57, II: 3 * 60 + 59, III: 7 * 60 + 27, IV: 7 * 60 + 29 };
    for (const [k, m] of Object.entries(katalog)) expect(Math.abs(dane.geo[k] - m)).toBeLessThanOrEqual(1);
  });

  it("odczyty 8:45 i 8:48 to czas prawdziwy w Warszawie", () => {
    const wiersz = (t) => dane.rows[Math.round(t) - 220];
    expect(wiersz(dane.history.A)[1]).toBeCloseTo(8 * 60 + 45, 0);
    expect(wiersz(dane.history.B)[1]).toBeCloseTo(8 * 60 + 48, 0);
  });
});
