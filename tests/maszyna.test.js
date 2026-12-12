import { describe, it, expect } from "vitest";
import { tablica, napier, walec, wierszNapiera, dodajPisemnie, paleczka, ZASLONY } from "../src/assets/js/modules/maszyna.js";

describe("maszyna rachunkowa", () => {
  it("trzy sposoby dają ten sam iloczyn", () => {
    for (const [a, b] of [[347, 6], [347, 26], [12345678, 9876], [905, 1001], [1, 1]]) {
      expect(tablica(a, b).wynik).toBe(a * b);
      expect(napier(a, b).wynik).toBe(a * b);
      expect(walec(a, b).wynik).toBe(a * b);
    }
  });

  it("tablica dziewięciu wielokrotności 347 i jej budowa w ośmiu dodawaniach", () => {
    const t = tablica(347, 0);
    expect(t.wiersze).toEqual([347, 694, 1041, 1388, 1735, 2082, 2429, 2776, 3123]);
    expect(t.praca.dodawania).toBe(8);
  });

  it("liczniki z karty Na lekcję: 30 i 9 przy jednym mnożeniu, 66 i 90 przy dziesięciu", () => {
    const b = tablica(347, 0).praca.kolumny, t = tablica(347, 26).praca.kolumny, n = napier(347, 26).praca.kolumny;
    expect([t, n]).toEqual([30, 9]);
    expect([b + 10 * (t - b), 10 * n]).toEqual([66, 90]);
    expect(walec(347, 26).praca.obroty).toBe(2);
  });

  it("pałeczki Napiera: 347 · 6 z ukosów 2 | 0 | 8 | 2", () => {
    expect(paleczka(7)[5]).toEqual([4, 2]);
    expect(wierszNapiera(347, 6).wynik).toBe(2082);
    expect(dodajPisemnie(999, 1)).toEqual({ suma: 1000, kolumny: 3, przeniesienia: 3 });
  });

  it("słownik zasłon ma sześć pozycji z listu z 18 IV 1696", () => {
    expect(ZASLONY).toHaveLength(6);
  });
});
