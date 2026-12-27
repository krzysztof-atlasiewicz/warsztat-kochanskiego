import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const odciski = new Map();
const agenda = JSON.parse(readFileSync("pdca/agenda.json", "utf8"));
const zrodla = JSON.parse(readFileSync("src/_data/zrodla.json", "utf8"));
const ETYKIETY = {
  pl: { naglowek: "Pytanie otwarte", dotyczy: "dotyczy", zmieni: "Co się zmieni", gdzie: "Gdzie szukać", rejestr: "cała pozycja w rejestrze", url: "/pl/agenda/",
        rozstrzygniete: "Rozstrzygnięte tutaj", brakPytan: "Do tego przyrządu nie ma już pytań otwartych.",
        otworzTutaj: "skan otwiera się tutaj", otworzUWydawcy: "tekst otwiera się u wydawcy, w nowej karcie",
        objasnienieObca: "objaśnienie poza serwisem, otwiera się w nowej karcie",
        naglowekZ: "Pytanie rozstrzygnięte", zmienilo: "Co się zmieniło", wynik: "Co ustalono dotąd" },
  en: { naglowek: "Open question", dotyczy: "concerns", zmieni: "What will change", gdzie: "Where to look", rejestr: "full entry in the register", url: "/en/agenda/",
        rozstrzygniete: "Settled here", brakPytan: "No open questions remain for this instrument.",
        otworzTutaj: "the scan opens here", otworzUWydawcy: "the text opens at the publisher, in a new tab",
        objasnienieObca: "an explanation outside this site, opens in a new tab",
        naglowekZ: "Settled question", zmienilo: "What changed", wynik: "What has been found so far" }
};

// Treść dymka i URL pochodzą z rejestru, nie z gotowego HTML.
const atrybut = (wartosc) => String(wartosc).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default function (eleventyConfig) {
  eleventyConfig.addFilter("odcisk", (sciezka) => {
    if (odciski.has(sciezka)) return odciski.get(sciezka);
    const plik = "src" + sciezka;
    const h = existsSync(plik)
      ? createHash("sha1").update(readFileSync(plik)).digest("hex").slice(0, 8)
      : "0";
    odciski.set(sciezka, h);
    return h;
  });

  eleventyConfig.ignores.add("src/assets/**");
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "src/.assetsignore": ".assetsignore" });

  // Odnośnik do źródła z rejestru. Bez ustalonego skanu zwraca sam tekst,
  // żeby nigdy nie powstał odnośnik prowadzący donikąd.
  const odnosnikZrodla = (id, tekst, jezyk) => {
    const z = zrodla[id];
    if (!z) throw new Error(`Nieznane źródło: ${id}`);
    const napis = tekst || atrybut(z.w || z.tytul);
    if (!z.url) return napis;
    const opis = [z.autor, z.tytul, z.w, z.tom ? `${jezyk === "en" ? "vol." : "t."} ${z.tom}` : null, z.rok,
      z.strony ? `${jezyk === "en" ? "Locator" : "Lokalizacja"}: ${z.strony}` : null]
      .filter(Boolean).join(", ");
    // Skan z ustalonym osadzeniem otwiera się w okienku nad stroną; źródło bez
    // osadzenia — w osobnej karcie, żeby czytelnik nie tracił miejsca w przyrządzie.
    // Dwa rodzaje odnośnika do źródła wyglądały dotąd tak samo, a zachowują
    // się inaczej: skan z ustalonym osadzeniem otwiera się w okienku nad
    // stroną, a tekst u wydawcy — w osobnej karcie, bo polityka bezpieczeństwa
    // serwisu dopuszcza w ramkach wyłącznie Archive, a i tak większość witryn
    // zabrania osadzania u siebie. Czytelnik ma wiedzieć przed kliknięciem,
    // która z tych dwóch rzeczy go czeka, więc odnośniki różnią się klasą
    // i tytułem, a ten drugi niesie widoczny znak wyjścia na zewnątrz.
    const osadz = z.osadzenie
      ? ` data-osadzenie="${atrybut(z.osadzenie)}" data-opis="${atrybut(opis)}"`
      : ` target="_blank"`;
    const klasa = z.osadzenie ? "zrodlo zrodlo-skan" : "zrodlo zrodlo-obca";
    const e = ETYKIETY[jezyk] || ETYKIETY.pl;
    const tytul = z.osadzenie ? `${opis} — ${e.otworzTutaj}` : `${opis} — ${e.otworzUWydawcy}`;
    return `<a class="${klasa}" href="${atrybut(z.url)}" rel="noopener" title="${atrybut(tytul)}"${osadz}>${napis}</a>`;
  };
  eleventyConfig.addShortcode("zrodlo", function (id, tekst = null) {
    return odnosnikZrodla(id, tekst, this.ctx?.jezyk);
  });

  // Objaśnienie: odnośnik, który mówi, CZYM jest rzecz wspomniana w zdaniu,
  // a nie CZYM to zdanie jest poparte. Kim był Huygens, co to perpetuum
  // mobile, czym jest wahacz. To nie jest źródło i celowo nie trafia do
  // rejestru źródeł — serwis stoi na rozróżnieniu „co ze źródła, co nasze",
  // a wpuszczenie encyklopedii do rejestru rozmyłoby je do zera. Kontrola
  // „objasnienia" pilnuje, żeby żaden z tych adresów nie wszedł do rejestru.
  eleventyConfig.addShortcode("objasnij", function (tekst, url, czym = "") {
    const e = ETYKIETY[this.ctx?.jezyk] || ETYKIETY.pl;
    const tytul = [czym, e.objasnienieObca].filter(Boolean).join(" — ");
    return `<a class="objasnienie" href="${url}" target="_blank" rel="noopener"` +
      ` title="${tytul}">${tekst}</a>`;
  });

  // Agenda przekazuje tu zwykły tekst. Najdłuższe rozpoznane frazy mają
  // pierwszeństwo; fraza wspólna dla wielu źródeł nie rozstrzyga, o które chodzi.
  // Pojedynczy przebieg nie skanuje wygenerowanego HTML (atrybutów ani linków).
  const frazyZrodel = new Map();
  for (const [id, z] of Object.entries(zrodla)) {
    if (!z.url) continue;
    for (const fraza of z.frazy || []) {
      if (!fraza) continue;
      if (!frazyZrodel.has(fraza)) frazyZrodel.set(fraza, new Set());
      frazyZrodel.get(fraza).add(id);
    }
  }
  const frazy = [...frazyZrodel.keys()].sort((a, b) => b.length - a.length);
  const wzorzec = frazy.length
    ? new RegExp(frazy.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g")
    : null;
  eleventyConfig.addFilter("podlinkuj", (tekst, jezyk = "pl") => {
    if (!tekst) return tekst;
    const wejscie = String(tekst);
    if (!wzorzec) return atrybut(wejscie);
    let out = "", koniec = 0;
    for (const m of wejscie.matchAll(wzorzec)) {
      out += atrybut(wejscie.slice(koniec, m.index));
      const ids = frazyZrodel.get(m[0]);
      out += ids.size === 1
        ? odnosnikZrodla([...ids][0], atrybut(m[0]), jezyk)
        : atrybut(m[0]);
      koniec = m.index + m[0].length;
    }
    return out + atrybut(wejscie.slice(koniec));
  });

  // Zakładka strony przyrządu. Bez skryptu wszystkie trzy zostają widoczne
  // jedna pod drugą, więc treść nigdy nie znika z dokumentu.
  eleventyConfig.addPairedShortcode("karta", (tresc, nazwa, tytul) =>
    `<section class="karta-przyrzadu" id="k-${nazwa}" role="tabpanel" aria-labelledby="z-${nazwa}" tabindex="-1">`
    + `<h2 class="tytul-karty">${tytul}</h2>${tresc}</section>`);

  const ZAMKNIETE = new Set(["zamknięta", "nierozstrzygalna"]);
  // Statusy w rejestrze zostają polskie, bo od nich zależą filtry; widok
  // angielski tylko je tłumaczy. Notatki pod pytaniem nie mają jeszcze
  // przekładu, więc w widoku angielskim dostają lang="pl".
  const STATUS_EN = { "otwarta": "Open", "w toku": "In progress", "zamknięta": "Resolved", "nierozstrzygalna": "Cannot be settled" };
  const statusJ = (status, jezyk) => (jezyk === "en" ? STATUS_EN[status] || status : status);
  const pytanieJ = (p, jezyk) => (jezyk === "en" && p.pytanie_en ? p.pytanie_en : p.pytanie);
  const polski = (tekst, jezyk) => (jezyk === "en" ? `<span lang="pl">${tekst}</span>` : tekst);
  // Krótki wynik dotychczasowej kwerendy, żeby karta na stronie przyrządu
  // nie odsyłała do rejestru z pustymi rękami. Pole jest opcjonalne.
  const wynikJ = (p, jezyk) => {
    if (!p.wynik) return "";
    return jezyk === "en" ? (p.wynik_en || polski(p.wynik, jezyk)) : p.wynik;
  };
  eleventyConfig.addFilter("statusJ", statusJ);
  eleventyConfig.addFilter("pytanieJ", pytanieJ);
  const kartaPytania = (p, jezyk) => {
    const e = ETYKIETY[jezyk] || ETYKIETY.pl;
    // Nagłówek i czas gramatyczny idą za statusem pozycji. Karta pozycji
    // rozstrzygniętej, która nadal głosi „pytanie otwarte” i „co się zmieni”,
    // jest fałszem na stronie — a to ten sam błąd, przed którym serwis ostrzega.
    const zamkn = ZAMKNIETE.has(p.status);
    const nag = zamkn ? e.naglowekZ : e.naglowek;
    return `<aside class="pytanie${zamkn ? " rozstrzygnieta" : ""}" id="pytanie-${p.id}" aria-label="${nag} ${p.id}">
  <p class="pytanie-nag"><span class="znak" aria-hidden="true">${zamkn ? "!" : "?"}</span> ${nag} ${p.id} — <span class="dotyczy">${e.dotyczy}: ${polski(p.dotyczy, jezyk)}</span></p>
  <p class="pytanie-tresc">${pytanieJ(p, jezyk)}</p>
  <p><strong>${zamkn ? e.zmienilo : e.zmieni}:</strong> ${polski(p.zmieni, jezyk)}</p>${wynikJ(p, jezyk) ? `
  <p><strong>${e.wynik}:</strong> ${wynikJ(p, jezyk)}</p>` : ""}
  <p class="pytanie-stopka"><span class="status">${statusJ(p.status, jezyk)}</span> <a href="${e.url}#${p.id}">${e.rejestr}</a></p>
</aside>`;
  };

  // Pozycje agendy przypisane do danego miejsca. Jedno źródło prawdy: rejestr,
  // nie ręczna lista w nagłówku strony, która potrafi się z nim rozminąć.
  // Zakładka nazywa się „Pytania otwarte", więc pozycje zamknięte do niej nie
  // należą — ale nie mogą też zniknąć bez śladu, bo ślad jest tu treścią.
  // Stąd dwa zbiory: otwarte wchodzą na zakładkę jako karty, zamknięte
  // jednym wierszem z odesłaniem do rejestru.
  const wszystkieMiejsca = (miejsce) => agenda.pozycje.filter((p) => p.miejsca?.includes(miejsce));
  const pytaniaMiejsca = (miejsce) => wszystkieMiejsca(miejsce).filter((p) => !ZAMKNIETE.has(p.status));
  const pytaniaZamkniete = (miejsce) => wszystkieMiejsca(miejsce).filter((p) => ZAMKNIETE.has(p.status));
  eleventyConfig.addFilter("pytaniaMiejsca", pytaniaMiejsca);
  eleventyConfig.addFilter("pytaniaZamkniete", pytaniaZamkniete);
  eleventyConfig.addFilter("agendaOtwarte", (poz) => poz.filter((p) => !ZAMKNIETE.has(p.status)));
  eleventyConfig.addFilter("pole", (lista, klucz) => lista.map((x) => x[klucz]));
  eleventyConfig.addFilter("agendaZamkniete", (poz) => poz.filter((p) => ZAMKNIETE.has(p.status)));

  eleventyConfig.addShortcode("pytanie", (id, jezyk = "pl") => {
    const p = agenda.pozycje.find((x) => x.id === id);
    if (!p) throw new Error(`Nieznana pozycja agendy: ${id}`);
    return kartaPytania(p, jezyk);
  });

  eleventyConfig.addShortcode("pytaniaTu", (miejsce, jezyk = "pl") => {
    const e = ETYKIETY[jezyk] || ETYKIETY.pl;
    const karty = pytaniaMiejsca(miejsce).map((p) => kartaPytania(p, jezyk));
    // Zakładka bez ani jednej karty nie może zostać pusta: milczenie czyta się
    // jako brak pytań albo jako awarię, a to dwie różne rzeczy.
    if (!karty.length) karty.push(`<p class="rozstrzygniete-tu">${e.brakPytan}</p>`);
    const z = pytaniaZamkniete(miejsce);
    if (z.length) {
      const lista = z.map((p) => `<a href="${e.url}#${p.id}">${p.id}</a>`).join(", ");
      karty.push(`<p class="rozstrzygniete-tu">${e.rozstrzygniete}: ${lista}.</p>`);
    }
    return karty.join("\n");
  });

  // Wcięcia z szablonów nie niosą treści, a ważą: strona gnomonu stoi na
  // granicy budżetu 150 kB. Zdejmujemy wcięcia na początku wierszy, zostawiając
  // sam znak nowego wiersza, więc odstęp między słowami się nie zmienia.
  // Bloki <pre> i <textarea> zostają nietknięte, bo tam odstęp jest treścią.
  eleventyConfig.addTransform("wciecia", (tresc, sciezka) => {
    if (!sciezka || !sciezka.endsWith(".html")) return tresc;
    return tresc.split(/(<(pre|textarea)\b[\s\S]*?<\/\2>)/)
      .map((kawalek, i) => (i % 3 === 0 ? kawalek.replace(/\n[ \t]+/g, "\n") : i % 3 === 1 ? kawalek : ""))
      .join("");
  });

  // Komentarze w arkuszu stylów są dla czytającego kod, nie dla przeglądarki,
  // a ważyły ponad 5 kB po kompresji. Kopia w _site idzie bez nich; źródło
  // w src zostaje z komentarzami. Odcisk ?v= liczony jest ze źródła, więc
  // zmiana samego komentarza też odświeży pamięć podręczną — to nieszkodliwe.
  eleventyConfig.on("eleventy.after", ({ dir }) => {
    const katalog = join(dir.output, "assets", "css");
    for (const plik of readdirSync(katalog).filter((p) => p.endsWith(".css"))) {
      const sciezka = join(katalog, plik);
      const tekst = readFileSync(sciezka, "utf8");
      writeFileSync(sciezka, tekst.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*\n/g, "\n"));
    }
  });

  eleventyConfig.addCollection("przyrzady", (api) =>
    api.getFilteredByGlob("src/*/*.njk")
      .filter((p) => p.data.przyrzad)
      .sort((a, b) => a.data.kolejnosc - b.data.kolejnosc)
  );

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk"
  };
}
