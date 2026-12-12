import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kontakty, geocentrycznie, tabela } from "../scripts/merkury-tor.mjs";
import { TOR, KONTAKTY, PROMIEN_SLONCA, START_UT } from "../src/assets/js/modules/merkury-dane.js";
import { RYCINA, ODCZYTY, indeksPrawdziwy, naTarczy, katOdPionu, wiersz, hhmm } from "../src/assets/js/modules/merkury.js";

const utMin = (ms) => (((ms % 86400000) + 86400000) % 86400000) / 60000;

describe("Merkury 1690: tor zgodny z katalogiem Espenaka", () => {
  const g = kontakty(geocentrycznie);
  // Katalog NASA (Espenak), 1690 Nov 10, UT: 03:57, 03:59, 05:43, 07:27, 07:29; 742,1″.
  it.each([["I", 3 * 60 + 57], ["II", 3 * 60 + 59], ["najblizej", 5 * 60 + 43], ["III", 7 * 60 + 27], ["IV", 7 * 60 + 29]])(
    "kontakt %s geocentrycznie w granicach minuty", (k, m) => {
      expect(Math.abs(utMin(g[k]) - (m + 0.5))).toBeLessThanOrEqual(1);
    });
  it("najmniejsza odległość od środka tarczy 742,1″", () => {
    expect(g.odleglosc).toBeCloseTo(742.1, 0);
  });
});

describe("Merkury 1690: dane przyrządu", () => {
  it("plik danych odpowiada obecnemu rachunkowi", () => {
    const t = tabela();
    expect(TOR.length).toBe(t.wiersze.length);
    for (const i of [0, 100, 200, TOR.length - 1]) expect(TOR[i]).toEqual(t.wiersze[i]);
    expect(PROMIEN_SLONCA).toBe(t.rs);
  });
  it("z Warszawy zejście z tarczy około 9:08–9:11 czasu prawdziwego, przy Słońcu nad horyzontem", () => {
    const iii = wiersz(Math.round((KONTAKTY.III - START_UT) / 60000));
    const iv = wiersz(Math.round((KONTAKTY.IV - START_UT) / 60000));
    expect(hhmm(iii[4])).toBe("9:08");
    expect(hhmm(iv[4])).toBe("9:11");
    expect(iii[2]).toBeGreaterThan(10);
  });
  it("wejście nocą: Słońce kilkanaście stopni pod horyzontem", () => {
    const i = wiersz(Math.round((KONTAKTY.I - START_UT) / 60000));
    expect(i[2]).toBeLessThan(-15);
  });
  it("o 8:45 i 8:48 czasu prawdziwego Merkury jest na tarczy, Słońce około 9° wysoko", () => {
    for (const m of [ODCZYTY.pierwszy, ODCZYTY.drugi]) {
      const w = wiersz(indeksPrawdziwy(m));
      expect(Math.hypot(w[0], w[1])).toBeLessThan(PROMIEN_SLONCA);
      expect(w[2]).toBeGreaterThan(8);
      expect(w[2]).toBeLessThan(10);
    }
  });
  it("kąt paralaktyczny o 8:45 około −28°, stroma linia figury odchyla się od pionu o około 26°", () => {
    const w = wiersz(indeksPrawdziwy(ODCZYTY.pierwszy));
    expect(w[3]).toBeGreaterThan(-29);
    expect(w[3]).toBeLessThan(-27);
    const [a, b] = RYCINA.linie[1];
    expect(Math.abs(katOdPionu(a, b))).toBeGreaterThan(25);
    expect(Math.abs(katOdPionu(a, b))).toBeLessThan(27);
  });
  it("z zenitem u góry Merkurego o 8:45 widać na lewo od pionu, w górnej części tarczy", () => {
    const [u, v] = naTarczy(wiersz(indeksPrawdziwy(ODCZYTY.pierwszy)), "zenit");
    expect(u).toBeLessThan(0);
    expect(v).toBeGreaterThan(0.8);
  });
});

describe("Merkury 1690: strona", () => {
  it("strony podają liczby zgodne z rachunkiem", () => {
    for (const p of ["src/pl/merkury.njk", "src/en/mercury.njk"]) {
      const t = readFileSync(p, "utf8");
      for (const s of ["3:57", "5:43", "7:27", "7:29", "9:08–9:11", "7:29", "52°15′", "8:45"]) expect(t, `${p}: ${s}`).toContain(s);
    }
  });
});

describe("Merkury 1690: karta „Na lekcję”", () => {
  it("o 8:45 czasu prawdziwego: czas średni 8:29, UT 7:05", async () => {
    const { DLUGOSC_WARSZAWY_MIN } = await import("../src/assets/js/modules/merkury.js");
    const i = indeksPrawdziwy(ODCZYTY.pierwszy);
    const ut = utMin(START_UT + i * 60000);
    expect(hhmm(ut)).toBe("7:05");
    expect(hhmm(ut + DLUGOSC_WARSZAWY_MIN)).toBe("8:29");
    expect(hhmm(wiersz(i)[4])).toBe("8:45");
    const karta = readFileSync("src/pl/na-lekcje.njk", "utf8").split('id="merkury"')[1];
    for (const s of ["8:29", "7:05", "16 minut", "9:08–9:11"]) expect(karta).toContain(s);
  });
});
