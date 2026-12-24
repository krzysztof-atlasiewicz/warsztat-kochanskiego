// Przyrząd „Maszyna rachunkowa”: spór Kochańskiego z Leibnizem z lat 1695–1696
// o to, czy maszyna mnoży łatwiej niż dobrze przygotowana tablica.
//
// Źródła (Akademie-Ausgabe, repozytorium Leibniz-Archiv):
//  • Leibniz, 16/26 VII 1695, I,11 N. 402, s. 583: maszyna gotowa, iloczyn do
//    12 cyfr, mnożna do 8; tyle obrotów pewnego koła, ile cyfr ma mnożnik;
//    „nihil habet commune cum Neperianis”;
//  • Kochański, 14 III 1696, I,12 N. 305, s. 470: wątpi, czy maszyna da więcej
//    niż „Abacus … Tabella Multiplicationis, vel Divisionis Novenaria”, która
//    sprowadza wszystko do dodawania i odejmowania;
//  • Leibniz, 26 III (5 IV) 1696, I,12 N. 335, s. 519: maszyna nie wymaga
//    uwagi, dodawania ani tabliczki Pitagorasa; dziecko poradzi sobie;
//  • Kochański, 18 IV 1696, I,12 N. 352, s. 553–554: słownik zasłon (rota =
//    „periodus”, mnożenie = „generatio”) i maszynka do nacinania zębów.
//
// Liczenie „pracy głowy” jest nasze: liczymy dodawania jednocyfrowe
// (kolumny dodawania pisemnego) i przeniesienia, które musi wykonać człowiek.

const cyfry = (n) => String(n).split("").map(Number);

// Dodawanie pisemne: wynik, liczba kolumn i liczba przeniesień.
export function dodajPisemnie(x, y) {
  const a = cyfry(x).reverse(), b = cyfry(y).reverse();
  let kolumny = 0, przeniesienia = 0, p = 0;
  for (let i = 0; i < Math.max(a.length, b.length) || p; i++) {
    const s = (a[i] || 0) + (b[i] || 0) + p;
    if ((i < a.length) + (i < b.length) + (p ? 1 : 0) >= 2) kolumny++;
    p = s >= 10 ? 1 : 0;
    przeniesienia += p;
  }
  return { suma: x + y, kolumny, przeniesienia };
}

// Sposób Kochańskiego: wypisz dziewięć wielokrotności mnożnej, budując każdą
// przez dodanie mnożnej do poprzedniej; potem dla każdej cyfry mnożnika
// przepisz właściwy wiersz z przesunięciem i dodaj wiersze.
export function tablica(a, b) {
  const wiersze = [a];
  let praca = { dodawania: 0, kolumny: 0, przeniesienia: 0, odczyty: 0 };
  for (let k = 2; k <= 9; k++) {
    const d = dodajPisemnie(wiersze[k - 2], a);
    wiersze.push(d.suma);
    praca.dodawania++; praca.kolumny += d.kolumny; praca.przeniesienia += d.przeniesienia;
  }
  const cb = cyfry(b).reverse();
  const czesci = [];
  cb.forEach((c, i) => { if (c) { czesci.push({ cyfra: c, miejsce: i, wiersz: wiersze[c - 1], wartosc: wiersze[c - 1] * 10 ** i }); praca.odczyty++; } });
  let suma = czesci.length ? czesci[0].wartosc : 0;
  for (const cz of czesci.slice(1)) {
    const d = dodajPisemnie(suma, cz.wartosc);
    suma = d.suma; praca.dodawania++; praca.kolumny += d.kolumny; praca.przeniesienia += d.przeniesienia;
  }
  return { wiersze, czesci, wynik: suma, praca };
}

// Pałeczki Napiera („Rabdologiae”, Edynburg 1617): każda paleczka niesie
// wielokrotności jednej cyfry, w kratce rozciętej ukośnie na dziesiątki
// i jedności. Iloczyn przez cyfrę d czyta się z wiersza d, sumując ukosy
// od prawej i przenosząc dziesiątki.
export function paleczka(c) {
  return Array.from({ length: 9 }, (_, i) => { const v = c * (i + 1); return [Math.floor(v / 10), v % 10]; });
}

export function wierszNapiera(a, d) {
  const kratki = cyfry(a).map((c) => paleczka(c)[d - 1]);
  // ukos j (od prawej): jedności kratki n-1-j i dziesiątki kratki n-j
  const n = kratki.length, ukosy = [];
  let p = 0, kolumny = 0, przeniesienia = 0;
  for (let j = 0; j <= n; j++) {
    const sk = [];
    if (j < n) sk.push(kratki[n - 1 - j][1]);
    if (j > 0) sk.push(kratki[n - j][0]);
    const s = sk.reduce((x, y) => x + y, 0) + p;
    const dodawan = sk.length - 1 + (p ? 1 : 0);
    kolumny += Math.max(0, dodawan);
    ukosy.push({ skladniki: sk, przeniesienie: p, cyfra: s % 10 });
    p = Math.floor(s / 10);
    przeniesienia += p ? 1 : 0;
  }
  const wynik = Number(ukosy.map((u) => u.cyfra).reverse().join(""));
  return { kratki, ukosy, wynik, kolumny, przeniesienia };
}

export function napier(a, b) {
  const praca = { dodawania: 0, kolumny: 0, przeniesienia: 0, odczyty: 0 };
  const czesci = [];
  cyfry(b).reverse().forEach((c, i) => {
    if (!c) return;
    const w = wierszNapiera(a, c);
    czesci.push({ cyfra: c, miejsce: i, wiersz: w, wartosc: w.wynik * 10 ** i });
    praca.odczyty++; praca.kolumny += w.kolumny; praca.przeniesienia += w.przeniesienia;
  });
  let suma = czesci.length ? czesci[0].wartosc : 0;
  for (const cz of czesci.slice(1)) {
    const d = dodajPisemnie(suma, cz.wartosc);
    suma = d.suma; praca.dodawania++; praca.kolumny += d.kolumny; praca.przeniesienia += d.przeniesienia;
  }
  return { czesci, wynik: suma, praca };
}

// Zasada walca schodkowego (model zasady, nie rekonstrukcja maszyny z 1696):
// mnożną nastawia się raz, potem dla każdej cyfry mnożnika ustawia się ją na
// tarczy mnożnika i wykonuje jeden obrót koła, który d razy dodaje mnożną do
// licznika; wózek przesuwa się o jedno miejsce. Głowa nie dodaje niczego.
export function walec(a, b) {
  const kroki = [];
  let licznik = 0, dodaniaMaszyny = 0;
  cyfry(b).reverse().forEach((c, i) => {
    licznik += c * a * 10 ** i;
    dodaniaMaszyny += c;
    kroki.push({ cyfra: c, miejsce: i, licznik });
  });
  const n = kroki.length;
  return { kroki, wynik: licznik, praca: { obroty: n, przesuniecia: n - 1, dodaniaMaszyny, kolumny: 0, przeniesienia: 0 } };
}

// Słownik zasłon z listu Kochańskiego z 18 IV 1696 (I,12 s. 553–554).
export const ZASLONY = [
  { co: { pl: "koło (rota)", en: "wheel (rota)" }, slowo: "periodus, peri" },
  { co: { pl: "walec żłobkowany, zębnik (Trieb)", en: "grooved cylinder, pinion (Trieb)" }, slowo: "Nentrum, Kent" },
  { co: { pl: "mnożenie", en: "multiplication" }, slowo: "Generatio, Prolificatio" },
  { co: { pl: "dzielenie", en: "division" }, slowo: "Amputatio, Applicatio, Sectio, Mensuratio" },
  { co: { pl: "zęby kół", en: "teeth of the wheels" }, slowo: "Passus, Cubiti, Spithamae" },
  { co: { pl: "koła zapadkowe (Spehr-Räder)", en: "ratchet wheels (Spehr-Räder)" }, slowo: "SSS, ISS, Deferentes" }
];

const MAKS_A = 99999999, MAKS_B = 9999;

export default function init(korzen) {
  // Rycina Petita w zakładce „Skąd to wiemy” wczytuje się dopiero po
  // rozwinięciu, żeby nie obciążać strony (budżet kontroli).
  for (const d of document.querySelectorAll("details[data-brulion]")) {
    d.addEventListener("toggle", () => {
      const img = d.querySelector("img[data-obraz]");
      if (d.open && img && !img.getAttribute("src")) img.src = img.dataset.obraz;
    });
  }
  const el = korzen.querySelector("[data-ms]") || korzen;
  const t = JSON.parse(el.dataset.ms || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  const fmt = (n) => n.toLocaleString(t.jezyk === "en" ? "en-GB" : "pl-PL");
  const li = (html) => { const e = document.createElement("li"); e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  const czytaj = () => {
    let a = Math.round(Number($("msA").value)), b = Math.round(Number($("msB").value));
    const ok = Number.isFinite(a) && Number.isFinite(b) && a >= 1 && b >= 1 && a <= MAKS_A && b <= MAKS_B;
    $("msBlad").hidden = ok;
    return ok ? { a, b } : null;
  };

  const rysuj = () => {
    const w = czytaj();
    if (!w) return;
    const { a, b } = w;
    const T = tablica(a, b), N = napier(a, b), W = walec(a, b);
    $("msWynik").textContent = fmt(a * b);

    // tablica
    $("msTabWiersze").replaceChildren(...T.wiersze.map((v, i) => {
      const uzyty = T.czesci.some((c) => c.cyfra === i + 1);
      const e = li(`<span class="ms-k">${i + 1}·</span> ${esc(fmt(v))}`);
      if (uzyty) e.classList.add("ms-uzyty");
      return e;
    }));
    $("msTabSuma").replaceChildren(...T.czesci.map((c) => li(t.czescTab.replaceAll("{c}", c.cyfra).replace("{m}", c.miejsce).replace("{w}", esc(fmt(c.wartosc))))));
    // Napier
    const opisN = N.czesci.map((c) => {
      const uk = c.wiersz.ukosy.map((u) => (u.skladniki.join("+") + (u.przeniesienie ? "+" + u.przeniesienie : "")) + "→" + u.cyfra).reverse().join(" | ");
      return li(t.czescNap.replace("{c}", c.cyfra).replace("{u}", esc(uk)).replace("{w}", esc(fmt(c.wartosc))));
    });
    $("msNapSuma").replaceChildren(...opisN);
    rysujPaleczki(a, N.czesci.length ? N.czesci[0].cyfra : 1);
    // walec
    $("msWalKroki").replaceChildren(...W.kroki.map((k) => li(t.krokWal.replace("{c}", k.cyfra).replace("{m}", k.miejsce).replace("{l}", esc(fmt(k.licznik))))));

    // liczniki
    const ile = Math.min(50, Math.max(1, Math.round(Number($("msIle").value) || 1)));
    const B = tablica(a, 0).praca;
    const ustaw = (p, kol, prz) => { $(p + "Kol").textContent = kol; $(p + "Prz").textContent = prz; };
    ustaw("msTab", B.kolumny + ile * (T.praca.kolumny - B.kolumny), B.przeniesienia + ile * (T.praca.przeniesienia - B.przeniesienia));
    ustaw("msNap", ile * N.praca.kolumny, ile * N.praca.przeniesienia);
    ustaw("msWal", 0, 0);
    $("msTabRek").textContent = t.rekaTab.replace("{w}", 9).replace("{o}", T.praca.odczyty);
    $("msNapRek").textContent = t.rekaNap.replace("{p}", String(a).length).replace("{o}", N.praca.odczyty);
    $("msWalRek").textContent = t.rekaWal.replace("{o}", W.praca.obroty).replace("{s}", W.praca.przesuniecia).replace("{d}", W.praca.dodaniaMaszyny);
    const kt = B.kolumny + ile * (T.praca.kolumny - B.kolumny), kn = ile * N.praca.kolumny;
    $("msWniosek").textContent = (kt <= kn ? t.wniosekTab : t.wniosekNap).replace("{t}", kt).replace("{n}", kn).replace("{i}", ile).replace("{o}", ile * W.praca.obroty);
  };

  // Pałeczki dla cyfr mnożnej; podświetlony wiersz pierwszej cyfry mnożnika.
  const rysujPaleczki = (a, d) => {
    const svg = $("msPaleczki");
    const c = cyfry(a), k = 30, wys = k * 10 + 8, szer = c.length * (k + 6) + 4;
    svg.setAttribute("viewBox", `0 0 ${szer} ${wys}`);
    svg.style.width = Math.round(szer * 1.3) + "px";
    let s = "";
    c.forEach((cyf, i) => {
      const x = 2 + i * (k + 6);
      s += `<rect x="${x}" y="2" width="${k}" height="${wys - 4}" class="ms-pal"/>`;
      s += `<text x="${x + k / 2}" y="${2 + k * 0.7}" class="ms-gl">${cyf}</text>`;
      paleczka(cyf).forEach(([dz, je], r) => {
        const y = 2 + k * (r + 1);
        const wiersz = r + 1 === d;
        s += `<rect x="${x}" y="${y}" width="${k}" height="${k}" class="${wiersz ? "ms-kratka ms-akt" : "ms-kratka"}"/>`;
        s += `<line x1="${x + k}" y1="${y}" x2="${x}" y2="${y + k}" class="ms-ukos"/>`;
        s += `<text x="${x + k * 0.3}" y="${y + k * 0.42}" class="ms-c">${dz}</text><text x="${x + k * 0.7}" y="${y + k * 0.86}" class="ms-c">${je}</text>`;
      });
    });
    svg.innerHTML = s;
    svg.setAttribute("aria-label", t.paleczkiOpis.replace("{a}", a).replace("{d}", d));
  };

  for (const id of ["msA", "msB", "msIle"]) $(id).addEventListener("input", rysuj);
  el.querySelectorAll("[data-ms-przyklad]").forEach((b) => b.addEventListener("click", () => {
    const [a, m, i] = b.dataset.msPrzyklad.split("x");
    $("msA").value = a; $("msB").value = m; $("msIle").value = i || 1; rysuj();
  }));
  rysuj();
  return { rysuj };
}
