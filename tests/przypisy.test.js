// Przypisy: rejestr jest wspólny dla obu języków, więc para stron PL i EN musi
// cytować te same źródła i strony w tej samej kolejności.
// Testy są offline: poprawny href nie dowodzi poprawności historycznej tekstu.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { describe, it, expect } from "vitest";
import konfiguracja from "../eleventy.config.js";

const read = p => readFileSync(p, "utf8");
const json = p => JSON.parse(read(p));
const Z = json("src/_data/zrodla.json");
const L = json("src/_data/listy.json");
const C = json("src/_data/chiny.json");
const A = json("pdca/agenda.json").pozycje;
function* pliki(dir) {
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* pliki(p);
    else if (p.endsWith(".njk")) yield p;
  }
}
const szablony = [...pliki("src")].sort();
const jawne = txt => [...txt.matchAll(/{%\s*zrodlo\s+([^%]*?)\s*%}/g)].map(m => m[1].trim());
const zId = call => call.match(/^"([^"]+)"(?:,|$)/)?.[1];
const cyfry = s => s.match(/\d+[rv]?/g) || [];
const znormalizowane = s => [zId(s), cyfry(s.slice(s.indexOf('"', 1) + 1))];
const jezykowe = szablony.filter(p => /^src\/(pl|en)\//.test(p));
const pole = (s, key) => s.match(new RegExp("^" + key + ":\\s*(.+)$", "m"))?.[1].trim();
const pary = new Map();
for (const p of jezykowe) {
  const para = pole(read(p), "para");
  const lang = p.split("/")[1];
  if (!pary.has(para)) pary.set(para, {});
  pary.get(para)[lang] = p;
}
const funkcje = {};
konfiguracja(new Proxy({ignores: {add() {}},
  addShortcode: (id, fn) => funkcje[id] = fn,
  addFilter: (id, fn) => funkcje[id] = fn
}, {get: (o, k) => o[k] ?? (() => {})}));
const fragment = html => JSDOM.fragment(html);
const opis = (z,jezyk) => [z.autor,z.tytul,z.w,z.tom ? (jezyk==="en"?"vol. ":"t. ")+z.tom : null,z.rok,z.strony ? (jezyk==="en"?"Locator: ":"Lokalizacja: ")+z.strony : null].filter(Boolean).join(", ");
const urlOK = value => {
  const u = new URL(value);
  expect(["https:", "http:"]).toContain(u.protocol);
  expect(u.username || u.password).toBe("");
  expect(u.hostname).toBeTruthy();
};
describe("bibliografia: dane i zgodność językowa", () => {
  it("każde wywołanie shortcode ma ID w centralnym rejestrze", () => {
    for (const p of szablony) for (const c of jawne(read(p))) {
      expect(zId(c), p + ": " + c).toBeTruthy();
      expect(Object.hasOwn(Z,zId(c)), p + ": " + c).toBe(true);
    }
  });
  it("wszystkie pary PL–EN zachowują kolejność ID i lokatory liczbowe", () => {
    for (const [k,p] of pary) if (p.pl && p.en)
      expect(jawne(read(p.en)).map(znormalizowane), k).toEqual(jawne(read(p.pl)).map(znormalizowane));
  });
  it("każdy wpis ma tytuł, poprawne ID i bezpieczny URL lub null; osadzenia tylko z Archive", () => {
    for (const [id,z] of Object.entries(Z)) {
      expect(id).toMatch(/^[a-z0-9-]+$/);
      expect(z.tytul, id).toBeTruthy();
      if (z.url !== null) urlOK(z.url);
      if (z.osadzenie) {
        expect(z.url,id).toBeTruthy(); urlOK(z.osadzenie);
        expect(new URL(z.osadzenie).hostname).toBe("archive.org");
        expect(new URL(z.osadzenie).pathname.split("/")[1]).toBe("embed");
      }
    }
  });
  it("frazy rozpoznające dzieła są jednoznaczne, nie samym tytułem Acta", () => {
    const seen = new Set();
    for (const z of Object.values(Z)) for (const s of z.frazy || []) {
      expect(s).not.toBe("Acta Eruditorum");
      expect(seen.has(s),s).toBe(false); seen.add(s);
    }
  });
  it("I,12 nr 382 zgadza się z osią listów; nr 383 nie jest listem do Kochańskiego", () => {
    const l = L.find(l=>l.tom==="I,12" && l.nr==="382");
    expect(l.s).toBe("589");
    expect(Z["aa-i-12"].strony).toContain("382");
    expect(Z["aa-i-12"].strony).not.toMatch(/\b383\b/);
    for(const p of ["src/pl/maszyna.njk","src/en/calculating-machine.njk"]) {
      const c = jawne(read(p)).filter(s=>zId(s)==="aa-i-12");
      expect(c.filter(s=>/\b382\b.*\b591\b/.test(s))).toHaveLength(2);
      expect(c.join(" ")).not.toMatch(/\b383\b/);
    }
  });
  it("rok tomu I,15 i stabilny odsyłacz do całego Richera są zgodne z katalogami", () => {
    expect(Z["aa-i-15"].rok).toBe(1998);
    expect(Z["richer-1679"].url).toBe("https://www.e-rara.ch/doi/10.3931/e-rara-7548");
    expect(Z["richer-1679"].uwaga).toContain("1951487");
    expect(Z["richer-1679"].uwaga).toContain("1951550");
  });
  it("wyjaśnia oba DOI Fuksia, nie gubi dawniejszego wpisu", () => {
    expect(Z["fuks-2015"].uwaga).toContain("10.14708/am.v9i0.803");
    expect(Z["fuks-2015"].uwaga).toContain("10.14708/am.v9i1.806");
  });
  it("dane pytań chińskich rozróżniają pytania, odpowiedzi Le Gobiena i Kochańskiego", () => {
    const strony = (s,a,b) => {
      expect(s).toMatch(/^\d+(?:–\d+)?$/);
      const n=s.split("–").map(Number);
      expect(n.every(x=>x>=a&&x<=b)).toBe(true);
      expect(n[0]).toBeLessThanOrEqual(n.at(-1));
    };
    expect(new Set(C.pytania.map(p=>p.nr)).size).toBe(26);
    for (const p of C.pytania) {
      strony(p.s,787,793);
      if(p.odp) strony(p.odp.s,570,573);
      if(p.koch) strony(p.koch.s,636,640);
    }
    for (const q of C.zgadnij) expect(C.pytania.find(p=>p.nr===q.nr)?.odp).toBeTruthy();
  });
  it("każde z 38 wskazań listu ma jednoznaczny tom/numer, stronę i URL", () => {
    const klucze = new Set();
    for (const l of L.filter(x=>x.status==="aa")) {
      const k=l.tom+"/"+l.nr;
      expect(klucze.has(k), k).toBe(false); klucze.add(k);
      expect(l.s).toMatch(/^\d+$/); urlOK(l.url);
    }
    expect(klucze.size).toBe(38);
  });
});
describe("bibliografia: mechanizm HTML", () => {
  it("każdy wpis w obu językach renderuje prawidłowy href, dymek, osadzenie lub tekst bez linku", () => {
    for(const [id,z] of Object.entries(Z)) for(const jezyk of ["pl","en"]) {
      const doc=fragment(funkcje.zrodlo.call({ctx:{jezyk}},id,"<em>Test</em>"));
      const n=doc.querySelector("a");
      expect(doc.querySelector("em").textContent).toBe("Test");
      if(z.url) {
        expect(n.tagName).toBe("A");
        expect(n.getAttribute("href"),id).toBe(z.url);
        expect(n.getAttribute("title"),id).toBe(opis(z,jezyk)+" — "+(z.osadzenie
          ? (jezyk==="pl"?"skan otwiera się tutaj":"the scan opens here")
          : (jezyk==="pl"?"tekst otwiera się u wydawcy, w nowej karcie":"the text opens at the publisher, in a new tab")));
        expect(n.getAttribute("rel")).toBe("noopener");
        expect(n.getAttribute("data-osadzenie")).toBe(z.osadzenie || null);
        expect(n.getAttribute("data-opis")).toBe(z.osadzenie?opis(z,jezyk):null);
      } else {
        expect(n, id).toBeNull();
      }
    }
  });
  it("nieznany klucz nadal jest błędem", () => {
    expect(()=>funkcje.zrodlo.call({ctx:{}},"źródło-nie-istnieje")).toThrow("Nieznane źródło");
  });
  it("agenda linkuje A4, A13 i A19 do konkretnego dzieła, nie do obcego rocznika", () => {
    for (const [a,id] of [["A4","acta-1685"],["A13","schott-1664-amicus"],["A19","acta-1685-leibniz"]]) {
      const doc=fragment(funkcje.podlinkuj(A.find(p=>p.id===a).zrodlo,"pl"));
      expect(doc.querySelectorAll("a")).toHaveLength(1);
      expect(doc.querySelector("a").getAttribute("href")).toBe(Z[id].url);
    }
    for(const a of ["A14","A15","A20"]) {
      const doc=fragment(funkcje.podlinkuj(A.find(p=>p.id===a).zrodlo));
      expect(doc.querySelectorAll("a"),a).toHaveLength(0);
    }
  });
  it("jedno przejście obsługuje powtórzenia i nie tworzy zagnieżdżonych kotwic", () => {
    const fraza='Acta Eruditorum 1685, Observationes cyclometricae';
    const txt=`${fraza} & ${fraza} <tag>`;
    const html=funkcje.podlinkuj(txt);
    const dom=fragment(html);
    expect(dom.textContent).toBe(txt);
    expect(dom.querySelectorAll("a.zrodlo")).toHaveLength(2);
    expect(dom.querySelectorAll("tag,a a")).toHaveLength(0);
    expect((html.match(/<a\b/g)||[]).length).toBe((html.match(/<\/a>/g)||[]).length);
  });
});
describe.skipIf(!existsSync("_site/pl/zrodla/index.html"))("bibliografia: wyrenderowane strony", () => {
  it("oba wykazy mają wszystkie rekordy, identyczne adresy i status braku skanu", () => {
    for(const f of ["_site/pl/zrodla/index.html","_site/en/sources/index.html"]) {
      const doc=fragment(read(f));
      const wpisy=[...doc.querySelectorAll(".agenda-poz[id]")];
      expect(wpisy.map(n=>n.id)).toEqual(Object.keys(Z));
      for(const n of wpisy) {
        const z=Z[n.id]; expect(n.querySelector("a")?.getAttribute("href")||null,n.id).toBe(z.url);
        if(!z.url) expect(n.querySelector(".status"),n.id).toBeTruthy();
        const details=n.querySelector("p").textContent;
        if(z.tom) expect(details,n.id).toContain(String(z.tom));
        if(z.strony) expect(details,n.id).toContain(z.strony);
        expect(details,n.id).not.toMatch(/(?:s\.|pp\.)\s+(?:s\.|k\.|nr\.|N\.)/);
      }
    }
  });
  const adresy=new Set(Object.values(Z).map(z=>z.url));
  it("wszystkie pary wyjściowych stron mają zgodne źródła także z dołączanych szablonów", () => {
    for(const [k,p] of pary) if(p.pl&&p.en) {
      const wynik = f => {
        const route=pole(read(f),"permalink");
        const filename=join("_site",route,"index.html");
        const doc=fragment(read(filename));
        const links=[...doc.querySelectorAll("a.zrodlo")];
        for(const n of links) expect(adresy.has(n.getAttribute("href")),k+": "+n.getAttribute("href")).toBe(true);
        return links.map(n=>[n.getAttribute("href"),cyfry(n.textContent)]);
      };
      expect(wynik(p.en),k).toEqual(wynik(p.pl));
    }
  },60000);
  it("dynamiczne odsyłacze Chin odpowiadają dokładnie lokatorom danych", () => {
    for(const f of ["_site/pl/pytania-o-chiny/index.html","_site/en/questions-about-china/index.html"]) {
      const doc=fragment(read(f));
      for(const p of C.pytania) {
        const list=doc.querySelector('.cn-lista li[value="'+p.nr+'"]');
        const rzeczywiste=[...list.querySelectorAll("a.zrodlo")].map(n=>[n.getAttribute("href"),n.textContent]);
        const spodziewane=[[Z["aa-i-14"].url,"I,14 s. "+p.s]];
        if(p.odp) spodziewane.push([Z["aa-i-15"].url,"I,15 s. "+p.odp.s]);
        if(p.koch) spodziewane.push([Z["aa-i-15"].url,"I,15 s. "+p.koch.s]);
        expect(rzeczywiste).toEqual(spodziewane);
      }
    }
  });
  it("oś Listów przesyła identyczny komplet bibliograficzny w obu językach", () => {
    for(const f of ["_site/pl/listy/index.html","_site/en/letters/index.html"]) {
      const doc=fragment(read(f));
      expect(JSON.parse(doc.querySelector("[data-listy]").getAttribute("data-listy"))).toEqual(L);
    }
  });
});
