import { describe, it, expect } from "vitest";
import { polozenie, katGodziny, zestawienie, lukiGodzin, rzymska } from "../src/assets/js/modules/elipsa.js";

describe("wskazówka eliptyczna z „Technica curiosa” (s. 655–657)", () => {
  it("kołki chodzą w wycięciach, środek krążka po obwodzie otworu, wskazówka na linii kołków", () => {
    for (let st = 0; st < 360; st += 7) {
      const m = polozenie(st * Math.PI / 180, 1, 4);
      expect(m.kolekPion.x).toBeCloseTo(0, 12);
      expect(m.kolekPoz.y).toBeCloseTo(0, 12);
      expect(Math.hypot(m.srodek.x, m.srodek.y)).toBeCloseTo(1, 12);
      expect(Math.hypot(m.kolekPion.x - m.kolekPoz.x, m.kolekPion.y - m.kolekPoz.y)).toBeCloseTo(2, 12); // średnica otworu
      const w = m.wskazowka;
      expect((w.x / 3) ** 2 + (w.y / 5) ** 2).toBeCloseTo(1, 12); // półosie d − r i d + r
    }
  });

  it("XII na górze, wskazówka idzie zgodnie z zegarem, przeciwnie niż ukryty krążek", () => {
    const g0 = polozenie(katGodziny(0, 4, 1), 1, 4).wskazowka;
    const g3 = polozenie(katGodziny(3, 4, 1), 1, 4).wskazowka;
    expect(g0.x).toBeCloseTo(0, 12); expect(g0.y).toBeCloseTo(5, 12);
    expect(g3.x).toBeCloseTo(3, 12); expect(g3.y).toBeCloseTo(0, 12);
    // ukryty krążek: kąt φ rośnie, czyli obraca się przeciwnie do ruchu wskazówek
    expect(katGodziny(1, 4, 1)).toBeGreaterThan(katGodziny(0, 4, 1));
  });

  it("godziny równe w czasie, nierówne na tarczy: najdłuższe przy III i IX, najkrótsze przy XII i VI", () => {
    const l = lukiGodzin(1, 4);
    const z = zestawienie(1, 4);
    expect(l.reduce((a, b) => a + b, 0)).toBeCloseTo(z.obwod, 12);
    expect(l[2]).toBeCloseTo(l[3], 9); // II–III i III–IV
    expect(l[0]).toBeCloseTo(l[11], 9); // XII–I i XI–XII
    expect(Math.max(...l)).toBeCloseTo(l[2], 9);
    expect(Math.min(...l)).toBeCloseTo(l[0], 9);
    expect(z.stosunek).toBeCloseTo(1.51, 2); // liczba z opisu przyrządu
    // obwód elipsy 3 × 5 według wzoru Ramanujana
    const a = 3, b = 5, h = ((a - b) / (a + b)) ** 2;
    expect(z.obwod).toBeCloseTo(Math.PI * (a + b) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h))), 4);
  });

  it("cyfry rzymskie", () => {
    expect([0, 3, 6, 9, 11, 12].map(rzymska)).toEqual(["XII", "III", "VI", "IX", "XI", "XII"]);
  });
});
