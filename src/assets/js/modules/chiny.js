// Przyrząd „Pytania o Chiny”: 26 pytań Kochańskiego z 4 grudnia 1697,
// odpowiedź Charles’a Le Gobiena z 15 maja 1698 i rachunek zaćmienia
// z listu Kochańskiego z 11 czerwca 1698.
//
// Źródła: Akademie-Ausgabe I,14 N. 449–450 (s. 786–793) i I,15 N. 367
// (s. 570–573), N. 411 (s. 637–640).
//
// Rachunek Kochańskiego (I,15 s. 637–638), za Mentzlem (1696):
//  • rok 1683 zamyka 73. cykl sześćdziesięcioletni, więc od początku
//    rachuby do narodzin Chrystusa mija 73·60 − 1683 = 2697 lat,
//    czyli 44 cykle i 57 lat;
//  • zaćmienie w 7. roku cesarza Guangwu wypada w 28. roku 46. cyklu,
//    czyli po 45 pełnych cyklach i 28 latach;
//  • różnica: 31 lat od narodzin. Jeśli Chrystus zmarł w 33. roku życia,
//    era Dionizego „integro biennio deficere”, myli się o całe dwa lata;
//  • Jerozolima i zachodnie prowincje Chin różnią się o około 75° długości,
//    czyli 5 godzin: ciemność od szóstej do dziewiątej godziny w Jerozolimie
//    (od południa do trzeciej) to w Chinach około piątej po południu,
//    godzinę przed zachodem Słońca w porze równonocy.

export const KONIEC_CYKLU = { cykl: 73, rok: 1683 };

// Lata od początku rachuby chińskiej do narodzin Chrystusa, jak u Kochańskiego.
export const LATA_DO_NARODZIN = KONIEC_CYKLU.cykl * 60 - KONIEC_CYKLU.rok; // 2697

// Rok naszej ery (w rachubie Kochańskiego: lata od narodzin) dla roku r cyklu c.
export const rokEry = (cykl, rok) => (cykl - 1) * 60 + rok - LATA_DO_NARODZIN;

export function rozbij(lata) {
  return { cykle: Math.floor(lata / 60), lata: lata % 60 };
}

// Przesunięcie ery: o ile lat era Dionizego „spóźnia się” wobec kroniki.
export const przesuniecieEry = (wiekSmierci, cykl = 46, rok = 28) => wiekSmierci - rokEry(cykl, rok);

// Godzina w Chinach przy danej godzinie w Jerozolimie i różnicy długości.
export const godzinaChiny = (godzJerozolima, roznicaDl = 75) => godzJerozolima + roznicaDl / 15;

// Dzisiejszy rachunek (nasz, astronomy-engine, sprawdzany w teście):
// obrączkowe zaćmienie Słońca 10 maja 31 roku (kalendarz juliański), rano;
// w Luoyang, stolicy Hanów, częściowe, około 08:10 czasu miejscowego,
// Księżyc zakrył około połowy tarczy Słońca. Zaćmienie Słońca jest zawsze
// w nowiu, nigdy w pełni paschalnej.
export const DZIS = { data: "31-05-10", lokalnie: "08:10", zakrycie: 0.53 };

export default function init(root) {
  const T = JSON.parse(root.querySelector("[data-cn]").dataset.cn);
  const $ = (id) => root.querySelector(`#${id}`);

  // Zgadywanie: przycisk odsłania odpowiedź z Paryża.
  for (const blok of root.querySelectorAll("[data-cn-zgadnij]")) {
    const dobra = Number(blok.dataset.cnZgadnij);
    const wynik = blok.querySelector(".cn-wynik");
    for (const b of blok.querySelectorAll("button[data-cn-opcja]")) {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.cnOpcja);
        for (const x of blok.querySelectorAll("button[data-cn-opcja]")) x.setAttribute("aria-pressed", String(x === b));
        wynik.hidden = false;
        wynik.querySelector(".cn-ocena").textContent = i === dobra ? T.trafione : T.nietrafione;
      });
    }
  }

  // Filtr katalogu pytań.
  const pytania = [...root.querySelectorAll("[data-cn-grupa]")];
  let grupa = "wszystkie", tylkoBez = false;
  function filtruj() {
    let widac = 0;
    for (const p of pytania) {
      const ok = (grupa === "wszystkie" || p.dataset.cnGrupa === grupa) && (!tylkoBez || p.dataset.cnOdp === "nie");
      p.hidden = !ok;
      if (ok) widac++;
    }
    $("cnLicznik").textContent = T.licznik.replace("{n}", widac);
    for (const b of root.querySelectorAll("[data-cn-filtr]")) b.setAttribute("aria-pressed", String(b.dataset.cnFiltr === grupa));
    $("cnBez").setAttribute("aria-pressed", String(tylkoBez));
  }
  for (const b of root.querySelectorAll("[data-cn-filtr]")) b.addEventListener("click", () => { grupa = b.dataset.cnFiltr; filtruj(); });
  $("cnBez").addEventListener("click", () => { tylkoBez = !tylkoBez; filtruj(); });
  filtruj();

  // Rachunek zaćmienia.
  function licz() {
    const c = Number($("cnCykl").value), r = Number($("cnRok").value);
    const wiek = Number($("cnWiek").value), dl = Number($("cnDl").value);
    const rokE = rokEry(c, r);
    const n = rozbij(LATA_DO_NARODZIN);
    $("cnKrok1").textContent = T.krok1.replace("{a}", KONIEC_CYKLU.cykl * 60);
    $("cnKrok2").textContent = T.krok2.replace("{b}", LATA_DO_NARODZIN).replace("{c}", n.cykle).replace("{l}", n.lata);
    $("cnKrok3").textContent = T.krok3.replace("{c}", c).replaceAll("{r}", r).replace("{p}", c - 1);
    $("cnRokEry").textContent = rokE > 0 ? T.poNarodzinach.replace("{n}", rokE) : T.przedNarodzinami.replace("{n}", 1 - rokE);
    const p = wiek - rokE;
    $("cnWiekA").textContent = `${wiek}`;
    const ile = (n) => {
      const k = n === 1 ? 0 : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 1 : 2);
      return `${n} ${T.lata[k]}`;
    };
    $("cnPrzes").textContent = p === 0 ? T.zgodna : (p > 0 ? T.przesuniecie : T.wyprzedza).replace("{n}", ile(Math.abs(p)));
    $("cnDlA").textContent = `${dl}°`;
    const g1 = godzinaChiny(12, dl), g2 = godzinaChiny(15, dl);
    const fmt = (g) => { const h = Math.floor(g), m = Math.round((g - h) * 60); return `${h}:${String(m).padStart(2, "0")}`; };
    $("cnGodz").textContent = T.godziny.replace("{a}", fmt(g1)).replace("{b}", fmt(g2));
    $("cnWidac").textContent = g1 >= 18 ? T.poZachodzie : (g2 > 18 ? T.doZachodu.replace("{a}", fmt(g1)) : T.wDzien);
  }
  for (const id of ["cnCykl", "cnRok", "cnWiek", "cnDl"]) $(id).addEventListener("input", licz);
  licz();
}
