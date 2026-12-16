import { describe, it, expect } from "vitest";
import { rachunki, katZBokow, CIEZAR } from "../src/assets/js/modules/rownie.js";

describe("Dwie równie: pięć rachunków kuli między prostopadłymi równiami", () => {
  const r = rachunki(katZBokow(3, 5));

  it("Kochański dla 3–4–5 i 12 uncji: 8 2/5 złamanej i 3 3/5 odłożonej (s. 265)", () => {
    expect(r.kochanski.fracta).toBeCloseTo(8 + 2 / 5, 10);
    expect(r.kochanski.deposita).toBeCloseTo(3 + 3 / 5, 10);
    expect(r.kochanski.razem).toBeCloseTo(CIEZAR, 10);
  });

  it("autor z Lukki dostaje 3/5 i 4/5 ciężaru, razem 7/5 (1684, s. 513)", () => {
    expect(r.autor.naXC).toBeCloseTo(12 * 3 / 5, 10);
    expect(r.autor.naZC).toBeCloseTo(12 * 4 / 5, 10);
    expect(r.autor.razem).toBeCloseTo(12 * 7 / 5, 10);
  });

  it("G. G. L. (XI 1685, s. 504): 3/5 i 2/5 przy 3–4–5, 10/13 i 3/13 przy 5–12–13", () => {
    expect(r.leibniz.naXC).toBeCloseTo(12 * 3 / 5, 10);
    expect(r.leibniz.naZC).toBeCloseTo(12 * 2 / 5, 10);
    const q = rachunki(katZBokow(5, 13));
    expect(q.leibniz.naXC).toBeCloseTo(12 * 10 / 13, 10);
    expect(q.leibniz.naZC).toBeCloseTo(12 * 3 / 13, 10);
    // przypadki graniczne z s. 504: XC poziome bierze cały ciężar, przy 45° po połowie
    const z = rachunki(0);
    expect(z.leibniz.naXC).toBeCloseTo(12, 10);
    expect(z.leibniz.naZC).toBeCloseTo(0, 10);
    const p = rachunki(Math.PI / 4);
    expect(p.leibniz.naXC).toBeCloseTo(6, 10);
  });

  it("Vanni 1693 (prop. XLVIII, s. 93): momenty jak kąty nachylenia, razem zawsze cały ciężar", () => {
    expect(r.vanni.naXC).toBeCloseTo(12 * Math.atan2(3, 4) / (Math.PI / 2), 10);
    expect(r.vanni.naXC).toBeCloseTo(4.92, 2);
    expect(r.vanni.naZC).toBeCloseTo(7.08, 2);
    for (let st = 1; st < 90; st += 1) expect(rachunki(st * Math.PI / 180).vanni.razem).toBeCloseTo(CIEZAR, 10);
    expect(rachunki(Math.PI / 4).vanni.naXC).toBeCloseTo(6, 10);
  });

  it("dziś: naciski 9,6 i 7,2 uncji, jako wektory dokładnie ciężar kuli", () => {
    expect(r.dzis.naXC).toBeCloseTo(9.6, 10);
    expect(r.dzis.naZC).toBeCloseTo(7.2, 10);
    expect(r.dzis.wektory).toBeCloseTo(CIEZAR, 10);
  });

  it("przy każdym kącie suma Kochańskiego to ciężar, a suma nacisków co najmniej ciężar", () => {
    for (let st = 1; st < 90; st += 1) {
      const q = rachunki(st * Math.PI / 180);
      expect(q.kochanski.razem).toBeCloseTo(CIEZAR, 10);
      expect(q.leibniz.razem).toBeCloseTo(CIEZAR, 10);
      expect(q.dzis.liczby).toBeGreaterThanOrEqual(CIEZAR);
      expect(q.dzis.wektory).toBeCloseTo(CIEZAR, 10);
      // Ładunki autora z Lukki to dzisiejsze naciski przypisane równiom na krzyż.
      expect(q.autor.naXC).toBeCloseTo(q.dzis.naZC, 10);
    }
  });
});

describe("karta Na lekcję do Dwóch równi", () => {
  it("odpowiedzi zgadzają się z modelem", async () => {
    const { readFileSync } = await import("node:fs");
    const karta = readFileSync("src/pl/na-lekcje.njk", "utf8").split('id="rownie"')[1].split("</article>")[0];
    const r = rachunki(katZBokow(3, 5)), s = rachunki(Math.PI / 4);
    const pl = (x, n) => x.toFixed(n).replace(".", ",");
    expect(karta).toContain(`${pl(r.dzis.naXC, 1)} uncji`);
    expect(karta).toContain(`${pl(r.dzis.liczby, 1)} uncji`);
    expect(karta).toContain(pl(s.dzis.naXC, 2));
    expect(karta).toContain(pl(s.dzis.liczby, 2));
  });
});
