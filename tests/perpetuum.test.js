// Przyrząd „Perpetuum mobile”: modele mają przegrywać z tych samych powodów,
// które podawali autorzy z epoki, a nie dlatego, że tak zapisano wynik.
import { describe, it, expect } from "vitest";
import { KOLO, momentyKola, pracaNaObrot, energiaKola, energiaPochylni, obiegMlyna } from "../src/assets/js/modules/perpetuum.js";

describe("koło z ciężarami (Worcester, wynalazek 56)", () => {
  it("liczby z opisu: 40 ciężarów, 14 stóp średnicy", () => {
    expect(KOLO.n).toBe(40);
    expect(KOLO.R * 2).toBeCloseTo(14 * 0.3048, 6);
  });
  it("praca na pełny obrót jest zerowa", () => {
    expect(Math.abs(pracaNaObrot())).toBeLessThan(1);
  });
  it("energia wraca do tej samej wartości po obrocie", () => {
    expect(energiaKola(0.3 + 2 * Math.PI)).toBeCloseTo(energiaKola(0.3), 3);
  });
  it("momenty obu stron różnią się w każdym położeniu o mniej niż dwa procent", () => {
    for (let i = 0; i < 720; i++) {
      const m = momentyKola((i / 720) * 2 * Math.PI);
      expect(Math.abs(m.prawa - m.lewa) / m.prawa).toBeLessThan(0.02);
    }
  });
});

describe("pochylnia z magnesem (Wilkins)", () => {
  const E = (u, s) => energiaPochylni(u, s);
  it("obieg zamknięty nie daje energii", () => {
    for (const s of [0, 0.01, 0.05]) expect(E(0, s)).toBeCloseTo(E(1, s), 9);
  });
  it("magnes, który wciągnie kulę, trzyma ją przy otworze", () => {
    let sprawdzone = 0;
    for (const s of [0.1, 0.3, 0.5, 0.7, 1]) {
      const szczyt = E(0.5, s);
      if (szczyt >= E(0, s)) continue; // za słaby, by wciągnąć
      sprawdzone++;
      let maks = -Infinity;
      for (let u = 0.5; u <= 1; u += 0.005) maks = Math.max(maks, E(u, s));
      expect(maks, `siła ${s}`).toBeGreaterThan(szczyt);
    }
    expect(sprawdzone, "żadna siła nie wciągnęła kuli").toBeGreaterThan(1);
  });
});

describe("młyn ze śrubą (Wilkins)", () => {
  it("nawet bez strat wraca najwyżej tyle wody, ile spadło", () => {
    expect(obiegMlyna({ kolo: 1, sruba: 1, mielenie: 0 }).wraca).toBe(1);
  });
  it("przy realnych sprawnościach i mieleniu wraca mniej", () => {
    expect(obiegMlyna({ kolo: 0.6, sruba: 0.7, mielenie: 0.1 }).wraca).toBeLessThan(0.5);
  });
});
