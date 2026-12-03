// Karty „Na lekcję”: odpowiedzi muszą się zgadzać z modelem przyrządów,
// a każda karta ma prowadzić do przyrządu i jego wersji osadzalnej.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import * as M from "../src/assets/js/modules/matematyka.js";

const plik = "_site/pl/na-lekcje/index.html";
const zbudowane = existsSync(plik);
const html = zbudowane ? readFileSync(plik, "utf8") : "";

describe.skipIf(!zbudowane)("karty Na lekcję", () => {
  const karty = html.split('<article class="karta-lekcji"').slice(1);
  it("są cztery karty, każda z trzema zadaniami, odpowiedziami i osadzeniem", () => {
    expect(karty.length).toBe(4);
    for (const k of karty) {
      const zadania = k.split('<ol class="zadania">')[1].split("</ol>")[0];
      expect((zadania.match(/<li>/g) || []).length).toBe(3);
      expect(k).toContain('class="odpowiedzi"');
      expect(k).toMatch(/\/osadzenie\//);
    }
  });
  it("odpowiedzi do szyfru zgadzają się z modelem przyrządu", () => {
    expect(html).toContain(M.szyfruj("WILANOW", 3));
    const szyfrogram = M.szyfruj("MAGNES PRZYCIAGA ZELAZO", 7);
    expect(html).toContain(szyfrogram);
    expect(M.najlepszePrzesuniecie(szyfrogram).przesuniecie).toBe(7);
    expect(M.najlepszePrzesuniecie(M.szyfruj("KOT", 7)).przesuniecie).toBe(13);
    expect(M.najlepszePrzesuniecie(M.szyfruj("WAHADLO", 7)).przesuniecie).toBe(7);
  });
  it("liczby w odpowiedziach do cyrkla, wahadła i gnomonu zgadzają się z modelem", () => {
    expect(M.KOCHANSKI.toFixed(6)).toBe("3.141533");
    expect(Math.round((Math.PI - M.KOCHANSKI) * 6371000)).toBe(378);
    const lP = M.grawitacja(48.83) / Math.PI ** 2, lK = M.grawitacja(4.94) / Math.PI ** 2;
    expect(((lP - lK) * 1000).toFixed(1)).toBe("2.9");
    expect(Math.round((1 - Math.sqrt(M.grawitacja(4.94) / M.grawitacja(48.83))) * 86400)).toBe(128);
    const z = M.zachodSloneczny(M.WILANOW.fi, M.NACHYLENIE_OSI), w = M.wschodSloneczny(M.WILANOW.fi, M.NACHYLENIE_OSI);
    expect((36 - z).toFixed(1)).toBe("15.6");
    expect((12 - w).toFixed(1)).toBe("8.4");
    expect(html).toContain("około 15,6");
  });
  it("ścieżka i strona główna prowadzą do kart", () => {
    expect(readFileSync("_site/pl/w-10-minut/index.html", "utf8")).toContain('href="/pl/na-lekcje/"');
    expect(readFileSync("_site/pl/index.html", "utf8")).toContain('href="/pl/na-lekcje/"');
  });
});
