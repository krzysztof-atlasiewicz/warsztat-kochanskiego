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

// Wycieczki po żaglowcu i po obu zegarach: tyle opisów, ile przystanków,
// w obu językach, i przycisk z nazwą dla każdego przystanku.
describe("wycieczki po modelach", () => {
  const kod = readFileSync("src/assets/js/modules/modele3d.js", "utf8");
  const blok = (nazwa) => { const i = kod.indexOf(`\n  ${nazwa}: [`); return kod.slice(i, kod.indexOf("\n  ]", i)); };
  const ile = { okret: 9, sekundowy: 8, polsekundowy: 7 };
  for (const [nazwa, n] of Object.entries(ile)) {
    it(`${nazwa}: ${n} przystanków z położeniem kamery`, () => expect((blok(nazwa).match(/\{ cel: \[/g) || []).length).toBe(n));
  }
  for (const plik of ["_site/pl/wahadlo/index.html", "_site/en/pendulum/index.html"]) {
    for (const [nazwa, n] of Object.entries(ile)) {
      it(`${plik}: wycieczka ${nazwa} ma ${n} przycisków z nazwą`, () => {
        const t = readFileSync(plik, "utf8");
        const ol = t.match(new RegExp(`<ol class="m3d-spis" data-wycieczka="${nazwa}"[\\s\\S]*?</ol>`))[0];
        const nazwy = [...ol.matchAll(/data-przystanek="\d+"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
        expect(nazwy).toHaveLength(n);
        for (const x of nazwy) expect(x.length).toBeGreaterThan(2);
      });
    }
  }
});

// Pod modelem widać tylko listę przystanków wybranej wycieczki.
describe("lista przystanków zależy od modelu", () => {
  it("styl nie odkrywa list z atrybutem hidden", () => expect(readFileSync("src/assets/css/site.css", "utf8")).toContain(".m3d-spis[hidden]{display:none}"));
  it("na starcie widoczna jest jedna lista", () => {
    const t = readFileSync("_site/pl/wahadlo/index.html", "utf8");
    const listy = [...t.matchAll(/<ol class="m3d-spis"[^>]*>/g)].map((m) => m[0]);
    expect(listy).toHaveLength(3);
    expect(listy.filter((l) => !/ hidden/.test(l))).toHaveLength(1);
  });
});

// Przyspieszenie czasu działa na każdym widoku zegarów, także w wycieczkach.
describe("tempo czasu w modelach", () => {
  it("wybór tempa stoi poza sterowaniem widoku dwóch zegarów", () => {
    const t = readFileSync("src/_includes/przyrzady/modele3d.njk", "utf8");
    const ster = t.indexOf('id="m3dSterowanie"');
    expect(t.indexOf('id="m3dTempo"')).toBeGreaterThan(-1);
    expect(t.indexOf('id="m3dTempo"')).toBeLessThan(ster);
    for (const k of ["1", "10", "60", "600", "3600"]) expect(t).toContain(`<option value="${k}">`);
  });
  it("tempo zmienia skalę czasu symulacji", () => expect(readFileSync("src/assets/js/modules/modele3d.js", "utf8")).toContain("sim.setTimeScale("));
});

// Żaglowiec i osobny plik zegarów mają te same dwa zegary Thureta.
describe("zegary na statku i osobno są te same", () => {
  const wezly = (f) => {
    const b = readFileSync(f), l = b.readUInt32LE(12);
    return new Set(JSON.parse(b.subarray(20, 20 + l).toString()).nodes.map((n) => n.name).filter((n) => /^(seconds|halfseconds)_/.test(n || "")));
  };
  it("te same nazwane części zegarów w obu plikach", () => {
    const a = wezly("src/assets/modele/dwa_zegary_thureta.glb"), b = wezly("src/assets/modele/zaglowiec_zegary.glb");
    expect(a.size).toBeGreaterThan(100);
    expect([...a].filter((n) => !b.has(n))).toEqual([]);
    expect(a.has("seconds_crutch") && a.has("seconds_cord_pulley_D")).toBe(true);
  });
});
