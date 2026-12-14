import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Pasek przyrządów na szerokim ekranie: przy szesnastu kolumnach w jednym
// rzędzie długie nazwy („Mirabilia chronometrica”, „Maszyna rachunkowa”)
// rozpychały siatkę i ostatnia pozycja wychodziła poza ramkę. Teraz pasek ma
// osiem kolumn, a pozycje wypełniają pełne rzędy.
describe("pasek przyrządów", () => {
  const arkusz = readFileSync("src/assets/css/site.css", "utf8");
  const kolumny = +arkusz.match(/@media\(min-width:64em\)\{\.bench \.siatka\{grid-template-columns:repeat\((\d+),1fr\)\}/)[1];

  it("na szerokim ekranie ma najwyżej osiem kolumn, a pozycje się zawijają", () => {
    expect(kolumny).toBeLessThanOrEqual(8);
    expect(arkusz).toMatch(/\.bench a\{[^}]*min-width:0/);
  });

  for (const strona of ["_site/pl/index.html", "_site/en/index.html"]) {
    it(`${strona}: pozycje wypełniają pełne rzędy`, () => {
      const h = readFileSync(strona, "utf8");
      const nav = h.slice(h.indexOf('<nav class="bench"'), h.indexOf("</nav>", h.indexOf('<nav class="bench"')));
      const ile = (nav.match(/<a /g) || []).length;
      expect(ile).toBeGreaterThan(8);
      expect(ile % kolumny, `${ile} pozycji nie wypełnia rzędów po ${kolumny}`).toBe(0);
    });
  }
});
