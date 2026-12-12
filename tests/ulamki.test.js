import { describe, it, expect } from "vitest";
import { POZIOMY, nowyStosunek, genitor, zaDuzy, zgodneCyfry } from "../src/assets/js/modules/cyrkiel.js";

// Tablica „Diametri ad Peripheriam Circuli Rationes Arithmeticae”,
// „Acta Eruditorum” 1685, s. 395 — liczby odczytane z obrazu strony.
const DRUK = [
  [[106n, 333n], [113n, 355n]],
  [[530762n, 1667438n], [530875n, 1667793n]],
  [[2945294501n, 9252915567n], [2945825376n, 9254583360n]],
  [[43521624105025n, 136727214560643n], [43524569930401n, 136736469144003n]]
];

describe("Ułamki π (Acta Eruditorum 1685, s. 395)", () => {
  it("najmniejszy mnożnik z nadmiarem odtwarza każdą parę z tablicy", () => {
    POZIOMY.forEach((P, i) => {
      const g = genitor(P);
      expect(nowyStosunek(P, g)).toEqual(DRUK[i][0]);
      expect(nowyStosunek(P, g + 1)).toEqual(DRUK[i][1]);
      expect(zaDuzy(nowyStosunek(P, g))).toBe(false);
      expect(zaDuzy(nowyStosunek(P, g + 1))).toBe(true);
    });
  });
  it("genitory: 15, 4697, 5548 (w druku błędnie 5448), 14774", () => {
    expect(POZIOMY.map(genitor)).toEqual([15, 4697, 5548, 14774]);
    expect(POZIOMY[2].druk).toEqual([5448, 5449]);
    expect(POZIOMY[2].poprawka).toEqual([5548, 5549]);
  });
  it("każdy następny poziom zaczyna od stosunku za dużego z poprzedniego", () => {
    for (let i = 1; i < POZIOMY.length; i++) expect([POZIOMY[i].d, POZIOMY[i].p]).toEqual(DRUK[i - 1][1]);
  });
  it("113 ad 355 zgadza się z π na sześciu cyfrach po przecinku", () => {
    expect(zgodneCyfry([113n, 355n])).toBe(6);
    expect(zgodneCyfry([106n, 333n])).toBe(4);
  });
});
