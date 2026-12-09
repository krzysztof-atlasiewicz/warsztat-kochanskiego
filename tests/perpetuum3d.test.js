import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import i18n from "../src/_data/i18n.js";

// Modele 3D na stronie Perpetuum: pliki GLB z dwoma klipami, przystanki
// zgodne z wycieczką w obu językach i oznaczenie, że modele są nasze.
const kod = readFileSync("src/assets/js/modules/perpetuum3d.js", "utf8");
const pliki = [...kod.matchAll(/plik: "\/assets\/modele\/([^"]+)", teksty: "(\w+)"/g)].map((m) => ({ plik: m[1], teksty: m[2] }));

function glbJson(sciezka) {
  const b = readFileSync(sciezka);
  const dl = b.readUInt32LE(12);
  return JSON.parse(b.subarray(20, 20 + dl).toString("utf8"));
}

describe("modele 3D perpetuum", () => {
  it("jest co najmniej jeden model", () => expect(pliki.length).toBeGreaterThan(0));
  for (const { plik, teksty } of pliki) {
    const sc = `src/assets/modele/${plik}`;
    it(`${plik}: plik istnieje i waży mniej niż 3 MB`, () => {
      expect(existsSync(sc)).toBe(true);
      expect(statSync(sc).size).toBeLessThan(3e6);
    });
    it(`${plik}: ma klipy zamysl i rzeczywistosc, bez zewnętrznych zasobów`, () => {
      const j = glbJson(sc);
      expect(j.animations.map((a) => a.name).sort()).toEqual(["rzeczywistosc", "zamysl"]);
      for (const x of [...(j.images || []), ...(j.buffers || [])]) expect(x.uri).toBeUndefined();
    });
    it(`${plik}: wycieczka ma tyle samo przystanków w PL, EN i w kodzie`, () => {
      const blok = kod.slice(kod.indexOf(plik));
      const trasa = blok.slice(blok.indexOf("trasa: ["), blok.indexOf("]\n  }"));
      const n = (trasa.match(/\{ cel:/g) || []).length;
      expect(i18n.pl.p3d[teksty]).toHaveLength(n);
      expect(i18n.en.p3d[teksty]).toHaveLength(n);
    });
    it(`${plik}: węzły do ukrycia istnieją w pliku`, () => {
      const nazwy = new Set(glbJson(sc).nodes.map((x) => x.name));
      const blok = kod.slice(kod.indexOf(plik));
      for (const m of blok.slice(0, blok.indexOf("]\n  }")).matchAll(/ukryj: \[([^\]]*)\]/g))
        for (const n of m[1].split(",").map((s) => s.trim().replace(/"/g, "")).filter(Boolean)) expect(nazwy.has(n), n).toBe(true);
    });
  }
  for (const strona of ["_site/pl/perpetuum/index.html", "_site/en/perpetual/index.html"]) {
    it.skipIf(!existsSync(strona))(`${strona}: zakładka, przystanki i oznaczenie`, () => {
      const t = readFileSync(strona, "utf8");
      expect(t).toContain('data-modul="perpetuum3d"');
      expect(t).toContain('id="z-modele"');
      expect(t).toMatch(/nasze: modele 3D|ours: 3D models/);
      for (const { teksty } of pliki) {
        const id = teksty.replace("wycieczka", "").toLowerCase();
        const ol = t.match(new RegExp(`data-wycieczka-p3d="${id}"[^>]*>([\\s\\S]*?)</ol>`))?.[1] || "";
        expect((ol.match(/data-przystanek=/g) || []).length).toBe(i18n.pl.p3d[teksty].length);
      }
    });
  }
});
