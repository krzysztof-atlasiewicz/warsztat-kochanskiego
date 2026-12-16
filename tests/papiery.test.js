import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import zrodla from "../src/_data/zrodla.json" with { type: "json" };

// Znaki wodne w części „Papier”: pliki są lekkie, każdy podpis ma źródło
// z licencją, a obraz wczytuje się dopiero na żądanie (data-obraz, nie src).
describe("znaki wodne papierów z tablicy 1687", () => {
  const szablon = readFileSync("src/_includes/przyrzady/miary.njk", "utf8");
  const pliki = [...szablon.matchAll(/data-obraz="([^"]+)"/g)].map((m) => m[1]);

  it("jedenaście obrazów (ryba z Wolfenbüttel i znak z Madrytu w obu wersjach językowych), każdy istnieje i waży mniej niż 200 kB", () => {
    expect(pliki).toHaveLength(11);
    for (const p of pliki) {
      expect(existsSync("src" + p), p).toBe(true);
      expect(statSync("src" + p).size, p).toBeLessThan(200e3);
    }
  });

  it("żaden obraz nie ma src w szablonie, więc nie obciąża strony", () => {
    expect(szablon).not.toMatch(/<img[^>]*\ssrc=/);
  });

  it("każde źródło podpisu istnieje i ma licencję", () => {
    const ids = new Set([...szablon.matchAll(/zrodlo "([^"]+)"/g)].map((m) => m[1]));
    expect(ids.size).toBeGreaterThanOrEqual(5);
    for (const id of ids) {
      expect(zrodla[id], id).toBeTruthy();
      expect(zrodla[id].licencja, id).toMatch(/domena publiczna|za zgodą|tylko odsyła; obrazu nie pokazujemy/);
    }
  });

  it("papier 8 tylko odsyła do rekordu Gravella, bez obrazu", () => {
    const f = szablon.split('data-papier="8"')[1].split("</figure>")[0];
    expect(f).not.toMatch(/<img/);
    expect(f).toMatch(/gravell-sld-090-1/);
  });

  it("podpisy mówią, że to przykład, a nie arkusz Kochańskiego", () => {
    for (const nr of ["2", "7", "8", "9", "10", "11", "13"]) expect(szablon).toContain(`data-papier="${nr}"`);
    expect(szablon).toMatch(/nie jest jego arkuszem/);
    expect(szablon).toMatch(/not his sheet/);
  });
});
