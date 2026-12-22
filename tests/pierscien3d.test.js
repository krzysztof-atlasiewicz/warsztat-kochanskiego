import { describe, it, expect } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { promien, USTAWIENIE } from "../src/assets/js/modules/pierscien3d.js";

// Zegar pierścieniowy na stronie Merkurego: model wczytuje się na życzenie,
// a plamka światła pada tam, gdzie Kochański odczytał godzinę.
describe("zegar pierścieniowy", () => {
  const r = promien();
  it("Słońce stoi około 9° nad horyzontem (strona podaje 8,6° dla innego punktu)", () => {
    expect(r.wysokosc).toBeGreaterThan(8.5);
    expect(r.wysokosc).toBeLessThan(9.1);
  });
  it("plamka leży na pierścieniu równika, naprzeciw Słońca", () => {
    expect(Math.hypot(...r.plamka)).toBeCloseTo(USTAWIENIE.rRownika, 6);
    const ab = r.plamka.reduce((s, v, i) => s + v * r.slonce[i], 0) / USTAWIENIE.rRownika;
    expect(ab).toBeLessThan(-0.9);
  });
  it("promień z otworka do plamki biegnie od Słońca", () => {
    const k = r.plamka.map((v, i) => v - r.otworek[i]), n = Math.hypot(...k);
    const cos = k.reduce((s, v, i) => s - v * r.slonce[i], 0) / n;
    expect(cos).toBeGreaterThan(0.9999);
  });
  for (const plik of ["_site/pl/merkury/index.html", "_site/en/mercury/index.html"]) {
    it(`${plik}: model w zakładce, bez pliku w znacznikach`, () => {
      const t = readFileSync(plik, "utf8");
      expect(t).toContain('data-modul="pierscien3d"');
      expect(t).not.toMatch(/\.glb"/);
    });
  }
  it("plik modelu jest w serwisie", () => expect(statSync("_site/assets/modele/merkury_zegar_pierscieniowy.glb").size).toBeGreaterThan(3e5));
});
