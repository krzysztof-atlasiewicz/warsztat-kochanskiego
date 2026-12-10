import { describe, it, expect } from "vitest";
import { dlugoscWahadla, PAPIERY, przyrost } from "../src/assets/js/modules/miary.js";

describe("Miary uniwersalne (Acta Eruditorum 1687)", () => {
  it("wahadło sekundowe ma około 99,4 cm", () => {
    expect(dlugoscWahadla(1) * 100).toBeCloseTo(99.36, 1);
  });

  it("cztery drgnięcia po 0,125 s dają wahnięcie pół sekundy i wahadło ćwierć sekundowego", () => {
    expect(dlugoscWahadla(4 * 0.125) / dlugoscWahadla(1)).toBeCloseTo(0.25, 10);
    expect(dlugoscWahadla(0.5) * 100).toBeCloseTo(24.84, 1);
  });

  it("tablica ze s. 263 ma piętnaście papierów, liczby odczytane z obrazu strony", () => {
    expect(PAPIERY).toHaveLength(15);
    expect(PAPIERY.map(([, a]) => a)).toEqual([10, 10, 10, 13, 16, 17, 10, 11, 20, 14, 13, 14, 9, 10, 13]);
    expect(PAPIERY.map(([, , b]) => b)).toEqual([7, 5, 7, 8, 9, 10, 9, 8, 13, 10, 10, 9, 7, 9, 9.5]);
  });

  it("każdy papier wydłużył się bardziej wzdłuż arkusza niż w poprzek", () => {
    for (const [nazwa, wzdluz, wpoprzek] of PAPIERY) expect(wzdluz, nazwa).toBeGreaterThan(wpoprzek);
  });

  it("20 setnych cala na pasku pół stopy to 3,3 % i 5,23 mm", () => {
    const p = przyrost(20);
    expect(p.procent).toBeCloseTo(3.333, 3);
    expect(p.mm).toBeCloseTo(5.23, 2);
  });
});
