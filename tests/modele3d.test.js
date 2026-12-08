import { describe, it, expect } from "vitest";
import { readFileSync, statSync } from "node:fs";

// Zakładka z modelami 3D: strona nie może ładować biblioteki ani modeli sama z siebie.
describe("modele 3D na stronie Wahadła", () => {
  for (const plik of ["_site/pl/wahadlo/index.html", "_site/en/pendulum/index.html"]) {
    const t = readFileSync(plik, "utf8");
    it(`${plik}: zakładka i karta są na miejscu`, () => {
      expect(t).toContain('id="z-modele"');
      expect(t).toContain('id="k-modele"');
      expect(t).toContain('data-modul="modele3d"');
    });
    it(`${plik}: model ani biblioteka nie są w znacznikach strony`, () => {
      expect(t).not.toMatch(/\.glb"/);
      expect(t).not.toMatch(/three\.module\.js/);
    });
  }
  it("pliki modeli są w serwisie", () => {
    for (const f of ["dwa_zegary_thureta.glb", "zaglowiec_zegary.glb"]) expect(statSync(`_site/assets/modele/${f}`).size).toBeGreaterThan(1e6);
  });
});

// Żaglowiec 3D w przyrządzie rejsu: tylko na prośbę widza, z tym samym progiem
// zatrzymania wahadła co rachunek.
describe("żaglowiec 3D w przyrządzie rejsu", () => {
  const rejs = readFileSync("src/assets/js/modules/rejs.js", "utf8");
  const okret = readFileSync("src/assets/js/modules/okret3d.js", "utf8");
  it("moduł 3D wczytuje się dynamicznie, nie statycznie", () => {
    expect(rejs).toMatch(/import\("\.\/okret3d\.js"\)/);
    expect(rejs).not.toMatch(/^import .*okret3d/m);
  });
  it("wahadło w modelu staje przy tym samym progu co w rachunku", () => {
    expect(rejs).toMatch(/kolysanieStop: KOLYSANIE_STOP/);
    expect(okret).toMatch(/kolysanie >= kolysanieStop \? 0/);
  });
  for (const plik of ["_site/pl/wahadlo/index.html", "_site/en/pendulum/index.html"]) {
    it(`${plik}: przełącznik żaglowca 3D jest na pulpicie`, () => {
      const t = readFileSync(plik, "utf8");
      expect(t).toContain('id="okret3dPrzelacz"');
      expect(t).toContain('id="okret3d"');
      const guzik = t.match(/id="okret3dPrzelacz"[^>]*>([^<]*)<\/button>/)?.[1].trim();
      expect(guzik, "przycisk żaglowca 3D bez napisu").toBeTruthy();
    });
  }
});
