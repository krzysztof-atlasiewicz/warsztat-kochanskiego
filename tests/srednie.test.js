import { describe, it, expect } from "vitest";
import { katTrafienia, srednie, uklad } from "../src/assets/js/modules/srednie.js";

// „Acta Eruditorum” 1682, s. 234–236: w półkolu na AC cięciwa AD, pion DE
// i prostopadła EF do AD dają ciągłą proporcję AF : AE = AE : AD = AD : AC.
// Kursor na linijce stoi w AF = AB; trafienie, gdy kursor tnie AC w stopie pionu.
describe("dwie średnie Kochańskiego (1682)", () => {
  it("w trafionym położeniu kursor i pion spotykają się w jednym punkcie", () => {
    for (const r of [1.5, 2, 3, 5, 8]) {
      const u = uklad(r, katTrafienia(r), 1);
      expect(Math.abs(u.roznica)).toBeLessThan(1e-12);
    }
  });

  it("cztery odcinki stoją w ciągłej proporcji dla każdego kąta (Propositio II)", () => {
    for (const t of [0.2, 0.5, 0.9, 1.3]) {
      const ac = 1, c = Math.cos(t), ad = ac * c, ae = ad * c, af = ae * c;
      const u = uklad(1 / af, t, ac);
      expect(u.ad).toBeCloseTo(ad, 12);
      expect(u.ePion).toBeCloseTo(ae, 12);
      expect(af / ae).toBeCloseTo(ae / ad, 12);
      expect(ae / ad).toBeCloseTo(ad / ac, 12);
    }
  });

  it("przy AC = 2 AB odcinek AE jest krawędzią sześcianu o dwukrotnej objętości", () => {
    const s = srednie(2);
    expect(s.AE).toBeCloseTo(1.259921, 6);
    expect(s.AE ** 3).toBeCloseTo(2, 12);
    expect(s.AD).toBeCloseTo(1.587401, 6);
    const u = uklad(2, katTrafienia(2), 1);
    expect(u.ePion / u.af).toBeCloseTo(s.AE, 12);
    expect(u.ad / u.af).toBeCloseTo(s.AD, 12);
  });

  it("kąt trafienia dla podwojenia wynosi około 37,47°", () => {
    expect(katTrafienia(2) * 180 / Math.PI).toBeCloseTo(37.47, 2);
  });
});
