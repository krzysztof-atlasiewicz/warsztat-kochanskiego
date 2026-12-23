import { describe, it, expect } from "vitest";
import { KOCHANSKI, grawitacja, przebiegRejsu, KOLYSANIE_STOP, PUNKTY, pozycjaDnia, dataDnia, przesun, JAWNY, KLUCZ, REJS,
  uprosc, szyfruj, odszyfruj, najlepszePrzesuniecie, ocenyPrzesuniec }
  from "../src/assets/js/modules/matematyka.js";

describe("przybliżenie Kochańskiego", () => {
  it("zgadza się z wartością historyczną do sześciu miejsc", () => {
    expect(KOCHANSKI).toBeCloseTo(3.141533, 6);
  });
  it("jest mniejsze od pi", () => {
    expect(Math.PI - KOCHANSKI).toBeGreaterThan(0);
    expect(Math.PI - KOCHANSKI).toBeLessThan(1e-4);
  });
  it("daje błąd poniżej 10 µm dla tarczy zegara", () => {
    expect((Math.PI - KOCHANSKI) * 150 * 1000).toBeLessThan(10);
  });
});

describe("grawitacja", () => {
  it("rośnie wraz z szerokością geograficzną", () => {
    expect(grawitacja(0)).toBeLessThan(grawitacja(52));
    expect(grawitacja(52)).toBeLessThan(grawitacja(90));
  });
  it("odtwarza obserwację Richera: około 2,5 minuty na dobę", () => {
    const strata = 86400 * (Math.sqrt(grawitacja(46.16) / grawitacja(4.94)) - 1);
    expect(strata).toBeGreaterThan(100);
    expect(strata).toBeLessThan(170);
  });
});

describe("rejs", () => {
  it("zaczyna od zerowego błędu", () => {
    const b = przebiegRejsu();
    expect(b[0].kmWahadlo).toBe(0);
    expect(b[0].kmSprezyna).toBe(0);
  });
  it("kończy się przekroczeniem progu nagrody bez kompensacji", () => {
    const b = przebiegRejsu({ kolysanie: 5 });
    expect(b[REJS.dni].kmWahadlo).toBeGreaterThan(56);
    expect(b[REJS.dni].kmSprezyna).toBeGreaterThan(56);
  });
  it("kompensacja temperatury radykalnie zmniejsza błąd sprężyny", () => {
    const bez = przebiegRejsu({ kompensacja: false })[REJS.dni].kmSprezyna;
    const z = przebiegRejsu({ kompensacja: true })[REJS.dni].kmSprezyna;
    expect(z).toBeLessThan(bez / 20);
  });
  it("silniejsze kołysanie pogarsza tylko wahadło", () => {
    const a = przebiegRejsu({ kolysanie: 0 })[REJS.dni];
    const b = przebiegRejsu({ kolysanie: KOLYSANIE_STOP - 1 })[REJS.dni];
    expect(b.kmWahadlo).toBeGreaterThan(a.kmWahadlo);
    expect(b.kmSprezyna).toBeCloseTo(a.kmSprezyna, 6);
  });
  it("zegar, który stanął, nie daje odczytu ani pozycji", () => {
    const b = przebiegRejsu({ kolysanie: KOLYSANIE_STOP })[REJS.dni];
    expect(b.wahadloStoi).toBe(true);
    expect(b.kmWahadlo).toBeNull();
    expect(b.dryfWahadlo).toBeNull();
    expect(b.kmSprezyna).toBeGreaterThan(0);
  });
  it("kompensacja nie spełnia progu z ustawy 1714", () => {
    const z = przebiegRejsu({ kompensacja: true })[REJS.dni].kmSprezyna;
    expect(z).toBeGreaterThan(56);
    expect(z).toBeLessThan(150);
  });
  it("15 marca okręt jest przy Cap Blanc", () => {
    expect(dataDnia(PUNKTY.capBlanc.dzien).toISOString().slice(0, 10)).toBe("1672-03-15");
    const p = pozycjaDnia(PUNKTY.capBlanc.dzien);
    expect(p.dlugosc).toBeCloseTo(PUNKTY.capBlanc.lon, 6);
    expect(p.szerokosc).toBeCloseTo(PUNKTY.capBlanc.lat, 6);
  });
});

describe("szyfr", () => {
  it("odszyfrowuje się kluczem dwanaście", () => {
    expect(przesun(przesun(JAWNY, KLUCZ), -KLUCZ)).toBe(JAWNY);
  });
  it("zachowuje spacje", () => {
    expect(przesun(JAWNY, KLUCZ).split(" ").length).toBe(JAWNY.split(" ").length);
  });
  it("nie zdradza tekstu przy błędnym kluczu", () => {
    expect(przesun(przesun(JAWNY, KLUCZ), -11)).not.toBe(JAWNY);
  });
});

describe("narzędzie szyfrujące", () => {
  it("szyfruje i odszyfrowuje w obie strony", () => {
    const w = "Zegar sloneczny w Wilanowie";
    expect(odszyfruj(szyfruj(w, 7), 7)).toBe(uprosc(w));
  });
  it("sprowadza polskie znaki do liter podstawowych", () => {
    expect(uprosc("Żółw ćma")).toBe("ZOLW CMA");
  });
  it("zachowuje spacje i znaki przestankowe", () => {
    expect(szyfruj("AB, CD!", 1)).toBe("BC, DE!");
  });
  it("przesunięcie 0 i 26 nie zmieniają tekstu", () => {
    expect(szyfruj("WARSZTAT", 0)).toBe("WARSZTAT");
    expect(szyfruj("WARSZTAT", 26)).toBe("WARSZTAT");
  });
  it("łamie zapis łaciński, wskazując klucz 12", () => {
    expect(najlepszePrzesuniecie(przesun(JAWNY, KLUCZ), "la").przesuniecie).toBe(KLUCZ);
  });
  it("łamie tekst polskiej długości jednego zdania", () => {
    const w = uprosc("Konstrukcja ogloszona w Acta Eruditorum w roku tysiac szescset osiemdziesiatym piatym");
    expect(najlepszePrzesuniecie(szyfruj(w, 19), "pl").przesuniecie).toBe(19);
  });
  it("łamie tekst angielski", () => {
    const w = uprosc("The sundial on the garden front shows three different hours at once");
    expect(najlepszePrzesuniecie(szyfruj(w, 5), "en").przesuniecie).toBe(5);
  });
  it("zwraca dwadzieścia sześć ocen", () => {
    expect(ocenyPrzesuniec("ABC", "pl")).toHaveLength(26);
  });
});

describe("klucz anagramu z „Technica curiosa”", () => {
  // Kochański podał klucz do własnego zapisu dopiero dwadzieścia jeden lat po
  // druku Schotta, w liście ogłoszonym w „Acta Eruditorum” 1685 (s. 428):
  // „si dispositis 21 punctis, tertio cuique, inchoata a primo numeratione,
  // characteres, ut jacent, adscribantur” — rozmieściwszy 21 punktów, co
  // trzeciemu, licząc od pierwszego, przypisuje się znaki tak, jak leżą.
  //
  // Ten test odtwarza tę instrukcję i sprawdza ją na literach wydrukowanych
  // u Schotta na stronie 692. Jest testem wartości historycznej: gdy zacznie
  // nie przechodzić, znaczy to, że zmieniono odczyt druku albo rozumienie
  // klucza — a nie że popsuł się kod.
  const LITERY = "RGTTCOMMERIPNAEINSATE";   // RGT. TCO. MME. RIp. NAE. INS. ATE-
  const ODCZYT = "PERMAGNETISTRACTIONEM";   // per magnetis tractionem

  const rozmiesc = (ciag) => {
    const wolne = [...Array(21).keys()];
    const miejsca = [];
    let poz = 2;                            // pierwszy skok: co trzecie, od pierwszego
    for (let i = 0; i < 21; i += 1) {
      if (i > 0) poz = (poz + 3) % wolne.length;
      miejsca.push(wolne.splice(poz, 1)[0]);
      poz -= 1;
      if (wolne.length) poz = ((poz % wolne.length) + wolne.length) % wolne.length;
    }
    const wynik = Array(21);
    [...ciag].forEach((znak, i) => { wynik[miejsca[i]] = znak; });
    return { miejsca, tekst: wynik.join("") };
  };

  it("ciąg z druku ma dokładnie dwadzieścia jeden liter", () => {
    expect(LITERY).toHaveLength(21);
  });

  it("instrukcja z 1685 roku daje „per magnetis tractionem”", () => {
    expect(rozmiesc(LITERY).tekst).toBe(ODCZYT);
  });

  it("kolejność miejsc jest tą, którą opisuje instrukcja", () => {
    // Numeracja od jedynki, bo tak liczy druk.
    expect(rozmiesc(LITERY).miejsca.map((m) => m + 1))
      .toEqual([3, 6, 9, 12, 15, 18, 21, 4, 8, 13, 17, 1, 7, 14, 20, 10, 19, 11, 5, 16, 2]);
  });

  it("odczyt mówi o magnetyzmie, a nie o samym wahadle", () => {
    // Strona szyfru twierdziła przez rok, że zapis magnetyzmu nie dotyczy.
    // Ten test jest tamtą pomyłką, zamienioną w zaporę.
    expect(rozmiesc(LITERY).tekst).toContain("MAGNETIS");
  });
});

describe("przyrząd: dwa zapisy z „Technica curiosa”", async () => {
  const m = await import("../src/assets/js/modules/matematyka.js");
  it("s. 692: funkcja przyrządu daje to samo co instrukcja z 1685 roku", () => {
    expect(m.coTrzeciWolny(m.ZAPIS_692).tekst).toBe("PERMAGNETISTRACTIONEM");
    expect(m.coTrzeciWolny(m.ZAPIS_692).kroki.map((k) => k.dokad + 1))
      .toEqual([3, 6, 9, 12, 15, 18, 21, 4, 8, 13, 17, 1, 7, 14, 20, 10, 19, 11, 5, 16, 2]);
  });
  // Test wartości historycznej: litery przepisano z obrazu s. 827 egzemplarza
  // ETH Zürich (Rar 1182): „Etp. npa. alplme, apupqa. mma. anniah, icmaim. erh. enp.”
  it("s. 827: zapis ma trzydzieści dziewięć liter i daje łacińskie zdanie", () => {
    expect(m.ZAPIS_827).toHaveLength(39);
    expect(m.wspakPrzeplot(m.ZAPIS_827).tekst).toBe("PERMACHINAMQUAMPAPPENHEIMIANAMAPPELLANT");
  });
  it("s. 827: każda litera zapisu zostaje użyta dokładnie raz", () => {
    const { kroki } = m.wspakPrzeplot(m.ZAPIS_827);
    expect(new Set(kroki.map((k) => k.skad)).size).toBe(39);
    expect(new Set(kroki.map((k) => k.dokad)).size).toBe(39);
  });
});

describe("kwadraty magiczne Kochańskiego (1686)", async () => {
  const m = await import("../src/assets/js/modules/matematyka.js");
  const k = await import("../src/assets/js/modules/kwadraty.js");
  it("przykład z artykułu: 4, 6, 11, 19, 23 zostawia 13", () => {
    expect(m.resztaKochanskiego([4, 6, 11, 19, 23])).toBe(13);
    expect(m.resztaKochanskiego([23, 19, 4, 11, 6])).toBe(13);
  });
  // Test wartości historycznej: liczby przepisane z obrazu s. 394.
  it("cztery kwadraty ze s. 394: reszta 8 w wierszach i kolumnach, 4 na przekątnych", () => {
    for (const kw of k.KWADRATY_1686) {
      const o = m.ocenKwadrat(kw);
      expect(m.kolejneLiczby(kw)).toBe(true);
      expect(o.reszty.slice(0, 8)).toEqual(Array(8).fill(8));
      expect(o.reszty.slice(8)).toEqual([4, 4]);
    }
  });
  // Test wartości historycznej: każdy kwadrat z artykułu daje to, co Kochański
  // pisze pod tabelą („Aggregatum ubique est 34”, „Residuum in omnibus est 13”…).
  it("wszystkie kwadraty z artykułu dają wynik podany pod tabelą", () => {
    const oczekiwane = { dod4: ["dodawanie", 34], dod5: ["dodawanie", 65], odj4: ["odejmowanie", 8],
      odj5: ["odejmowanie", 13], przek: ["odejmowanieBezPrzekatnych", 8] };
    expect(k.ARTYKUL.length).toBe(25);
    for (const { grupa, kw, uwaga } of k.ARTYKUL) {
      const o = m.ocenKwadrat(kw);
      if (grupa === "rokA") {
        // druk: sumy od 1680 do 1692, odejmowanie wszędzie 338; poprawka Pawlikowskiej: sumy 1686
        if (uwaga === "uwagaDruk") {
          expect(o.dodawanie).toBe(null);
          expect([...new Set(o.sumy)].sort()).toEqual([1680, 1684, 1686, 1688, 1692]);
          expect(o.odejmowanie).toBe(338);
        } else expect(o.dodawanie).toBe(1686);
        continue;
      }
      if (grupa === "rok") {
        expect([o.dodawanie, o.odejmowanie]).toContain(1686);
        continue;
      }
      expect(m.kolejneLiczby(kw)).toBe(true);
      const [pole, wynik] = oczekiwane[grupa];
      expect(o[pole], grupa).toBe(wynik);
    }
  });
  it("ćwiartki zapisane jak w druku i odczytane z pola", () => {
    expect(k.zapisLiczby(1690.25)).toBe("1690 1/4");
    expect(k.zapisLiczby(3165.5)).toBe("3165 2/4");
    expect(k.zapisLiczby(215)).toBe("215");
    expect(k.czytajLiczbe("2111 3/4")).toBe(2111.75);
    expect(k.czytajLiczbe("4,25")).toBe(4.25);
    expect(Number.isNaN(k.czytajLiczbe(""))).toBe(true);
  });
  it("nasze rozwiązanie zadania I: liczby 1–36, reszta 18 w każdej linii", () => {
    expect(m.kolejneLiczby(k.ROZWIAZANIE_6)).toBe(true);
    expect(m.ocenKwadrat(k.ROZWIAZANIE_6).odejmowanie).toBe(18);
  });
});

describe("przyrząd: klucz Kochańskiego w obie strony", async () => {
  const m = await import("../src/assets/js/modules/matematyka.js");
  it("zakodowanie wiadomości z 1685 roku daje litery z druku s. 692", () => {
    const j = m.jednostkiSzyfru("Per magnetis tractionem");
    expect(m.zakodujWolne(j).join("")).toBe(m.ZAPIS_692);
    expect(m.odkodujWolne([...m.ZAPIS_692]).join("")).toBe("PERMAGNETISTRACTIONEM");
  });
  it("odkodowanie cofa zakodowanie dla liter, sylab i kroków 2–9", () => {
    const tekst = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    for (let k = 2; k <= 9; k += 1)
      for (let n = 1; n <= tekst.length; n += 1) {
        const j = tekst.slice(0, n);
        expect(m.odkodujWolne(m.zakodujWolne(j, k), k)).toEqual(j);
      }
    const syl = m.jednostkiSzyfru("mag-ne-tis trac ti o nem", true);
    expect(syl).toEqual(["MAG", "NE", "TIS", "TRAC", "TI", "O", "NEM"]);
    expect(m.odkodujWolne(m.zakodujWolne(syl))).toEqual(syl);
  });
});
