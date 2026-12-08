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

// Wycieczka po żaglowcu: tyle opisów, ile przystanków, w obu językach.
describe("wycieczka po żaglowcu", () => {
  const kod = readFileSync("src/assets/js/modules/modele3d.js", "utf8");
  const ile = (kod.match(/\{ cel: \[/g) || []).length;
  it("ma dziewięć przystanków z położeniem kamery", () => expect(ile).toBe(9));
  for (const plik of ["_site/pl/wahadlo/index.html", "_site/en/pendulum/index.html"]) {
    it(`${plik}: każdy przystanek ma przycisk z nazwą`, () => {
      const t = readFileSync(plik, "utf8");
      const nazwy = [...t.matchAll(/data-przystanek="\d+"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
      expect(nazwy).toHaveLength(ile);
      for (const n of nazwy) expect(n.length).toBeGreaterThan(2);
    });
  }
});
