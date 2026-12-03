// Przyrząd „Listy”: każdy list z wydania akademickiego ma tom, numer, stronę
// i odnośnik do spisu treści, a listy znane tylko z literatury są tak oznaczone.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
const LISTY = JSON.parse(readFileSync("src/_data/listy.json", "utf8"));

describe("dane przyrządu Listy", () => {
  it("listy idą w kolejności dat i mają jednoznaczne identyfikatory", () => {
    for (let i = 1; i < LISTY.length; i++) expect(LISTY[i].rok).toBeGreaterThan(LISTY[i - 1].rok);
    expect(new Set(LISTY.map((l) => l.id)).size).toBe(LISTY.length);
  });
  it("list z wydania ma tom, numer, stronę, datę z druku i odnośnik", () => {
    for (const l of LISTY.filter((x) => x.status === "aa")) {
      for (const pole of ["tom", "nr", "s", "druk", "url"]) expect(l[pole], `${l.id}: ${pole}`).toBeTruthy();
    }
  });
  it("list spoza wydania nie udaje numeru w wydaniu", () => {
    for (const l of LISTY.filter((x) => x.status !== "aa")) expect(l.nr).toBeNull();
  });
  it("ostatni list w wydaniu to list Kochańskiego z 11 czerwca 1698 (I,15 nr 410)", () => {
    const ostatni = LISTY.filter((x) => x.status === "aa").at(-1);
    expect([ostatni.kier, ostatni.tom, ostatni.nr, ostatni.druk]).toEqual(["KL", "I,15", "410", "11. Juni 1698"]);
  });
  it("przerwa: żadnego listu między 1672 a 1691", () => {
    expect(LISTY.filter((l) => l.rok > 1672 && l.rok < 1691)).toEqual([]);
  });
});

describe.skipIf(!existsSync("_site/pl/listy/index.html"))("strona przyrządu Listy", () => {
  const html = existsSync("_site/pl/listy/index.html") ? readFileSync("_site/pl/listy/index.html", "utf8") : "";
  it("każdy list jest punktem na osi i wierszem tabeli", () => {
    expect((html.match(/<g class="list /g) || []).length).toBe(LISTY.length);
    const tabela = html.split('class="listy-tabela"')[1];
    expect((tabela.match(/<tr><td>/g) || []).length).toBe(LISTY.length);
  });
  it("biografia podaje koniec korespondencji zgodny z danymi", () => {
    expect(readFileSync("_site/pl/biografia/index.html", "utf8")).toContain("1691–1698");
  });
});
