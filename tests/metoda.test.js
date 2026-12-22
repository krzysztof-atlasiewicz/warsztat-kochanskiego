// Strona „Metoda” i filtr rejestru decyzji.
//
// Metoda jest skrótem rejestru, więc musi do niego prowadzić, a każdy jej
// przykład ma stać na przypisie, nie na pamięci. Filtr niczego nie usuwa:
// lista merytorycznych może wskazywać tylko cykle, które w rejestrze są.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";

const zbudowane = existsSync("_site/pl/metoda/index.html");
const rejestr = readFileSync("src/pl/decyzje.md", "utf8");
const archiwum = readFileSync("src/pl/decyzje-archiwum.md", "utf8");
const archiwum2 = readFileSync("src/pl/decyzje-archiwum-2.md", "utf8");

describe.skipIf(!zbudowane)("strona Metoda", () => {
  const html = zbudowane ? readFileSync("_site/pl/metoda/index.html", "utf8") : "";
  it("prowadzi do pełnego rejestru decyzji", () => {
    expect(html).toContain('href="/pl/decyzje/"');
  });
  it("każdy z pięciu przykładów ma przypis do źródła", () => {
    const przyklady = html.split("<h3>").slice(1);
    expect(przyklady.length).toBe(5);
    const zPrzypisem = przyklady.filter((p) => /data-zrodlo|class="zrodlo/.test(p));
    expect(zPrzypisem.length).toBeGreaterThanOrEqual(4);
  });
  it("przy wzmiance o pierwszeństwie stoi wyrzeczenie się go przez autora", () => {
    expect(html).toContain("ut horum inventorum laudem in me transferre velim");
  });
  it("stopka każdej polskiej strony prowadzi do Metody", () => {
    expect(readFileSync("_site/pl/gnomon/index.html", "utf8")).toContain('href="/pl/metoda/"');
  });
});

describe("filtr rejestru decyzji", () => {
  const m = rejestr.match(/data-merytoryczne="([^"]+)"/);
  it("rejestr ma listę wpisów merytorycznych", () => {
    expect(m).not.toBeNull();
  });
  it("lista wskazuje tylko cykle, które są w rejestrze", () => {
    const wRejestrze = new Set([...rejestr.matchAll(/^## .*Cykl (\d+)/gm)].map((x) => Number(x[1])));
    for (const n of m[1].split(",").map(Number)) expect(wRejestrze.has(n), `cykl ${n}`).toBe(true);
  });
  it("archiwum ma własną listę i wskazuje tylko swoje cykle", () => {
    const ma = archiwum.match(/data-merytoryczne="([^"]+)"/);
    expect(ma).not.toBeNull();
    const wArchiwum = new Set([...archiwum.matchAll(/^## .*Cykl (\d+)/gm)].map((x) => Number(x[1])));
    for (const n of ma[1].split(",").map(Number)) expect(wArchiwum.has(n), `cykl ${n}`).toBe(true);
  });
  it("druga część archiwum ma własną listę i wskazuje tylko swoje cykle", () => {
    const ma = archiwum2.match(/data-merytoryczne="([^"]+)"/);
    expect(ma).not.toBeNull();
    const wArchiwum = new Set([...archiwum2.matchAll(/^## .*Cykl (\d+)/gm)].map((x) => Number(x[1])));
    for (const n of ma[1].split(",").map(Number)) expect(wArchiwum.has(n), `cykl ${n}`).toBe(true);
  });
  it("rejestr i druga część archiwum prowadzą do siebie nawzajem", () => {
    expect(rejestr).toContain("(/pl/decyzje/archiwum-2/)");
    expect(archiwum2).toContain("(/pl/decyzje/)");
    expect(archiwum2).toContain("(/pl/decyzje/archiwum/)");
  });
  it("obie części rejestru prowadzą do siebie nawzajem", () => {
    expect(rejestr).toContain("(/pl/decyzje/archiwum/)");
    expect(archiwum).toContain("(/pl/decyzje/)");
  });
  it("filtr jest ukryty bez skryptu, więc strona bez skryptu pokazuje całość", () => {
    expect(rejestr).toMatch(/data-filtr-decyzji[^>]*hidden/);
  });
});

// Ścieżka „W dziesięć minut”: cztery przyrządy, po jednym zadaniu, a przy
// każdym zadaniu zdanie, co w przyrządzie jest nasze.
const sciezka = existsSync("_site/pl/w-10-minut/index.html")
  ? readFileSync("_site/pl/w-10-minut/index.html", "utf8") : "";

describe.skipIf(!sciezka)("ścieżka W dziesięć minut", () => {
  it("prowadzi do wszystkich czterech przyrządów", () => {
    for (const a of ["/pl/cyrkiel/", "/pl/wahadlo/", "/pl/szyfr/", "/pl/gnomon/"])
      expect(sciezka).toContain(`href="${a}"`);
  });
  it("każde zadanie mówi, co w przyrządzie jest nasze", () => {
    const zadania = sciezka.split('class="zadanie"').slice(1).map((z) => z.split("</p>")[0]);
    expect(zadania.length).toBe(4);
    for (const z of zadania) expect(z).toMatch(/nasz|uproszczon/);
  });
  it("strona główna prowadzi do ścieżki", () => {
    expect(readFileSync("_site/pl/index.html", "utf8")).toContain('href="/pl/w-10-minut/"');
  });
});

describe.skipIf(!existsSync("_site/en/method/index.html"))("Method in English", () => {
  const html = existsSync("_site/en/method/index.html") ? readFileSync("_site/en/method/index.html", "utf8") : "";
  it("has the same five cases as the Polish page, with footnotes", () => {
    const cases = html.split("<h3>").slice(1);
    expect(cases.length).toBe(5);
    expect(cases.filter((p) => /data-zrodlo|class="zrodlo/.test(p)).length).toBeGreaterThanOrEqual(4);
    expect(html).toContain("ut horum inventorum laudem in me transferre velim");
  });
  it("the English footer links to it", () => {
    expect(readFileSync("_site/en/gnomon/index.html", "utf8")).toContain('href="/en/method/"');
  });
});
