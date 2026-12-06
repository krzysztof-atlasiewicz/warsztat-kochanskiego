// Przyrząd „Kwadraty magiczne”: sprawdza kwadrat dodawaniem i odejmowaniem
// według reguły Kochańskiego z „Acta Eruditorum” 1686. Odejmowanie: liczby
// linii od najmniejszej do największej, najmniejszą odjąć od następnej,
// resztę od kolejnej i tak dalej; ostatnia reszta jest „residuum”.
import { ocenKwadrat, kolejneLiczby, resztaKochanskiego, linieKwadratu } from "./matematyka.js";

// Jeden kwadrat 6×6, który spełnia Problema I. Znaleziony komputerem
// w 2026 roku; to nasz przykład, nie rozwiązanie z epoki.
export const ROZWIAZANIE_6 = [
  [18, 9, 30, 28, 35, 12],
  [22, 8, 33, 17, 2, 16],
  [10, 7, 34, 19, 11, 27],
  [26, 32, 25, 13, 6, 20],
  [1, 29, 15, 5, 24, 4],
  [31, 23, 3, 36, 14, 21]
];
// Cztery kwadraty odejmowania 4×4 z „Acta Eruditorum” 1686, s. 394, odczytane
// z obrazu strony. W wierszach i kolumnach reszta 8, na przekątnych 4 —
// tak, jak pisze Kochański („In Trabibus & Columnis Residuum est 8,
// in Diagoniis 4”). Test wartości historycznej pilnuje każdej liczby.
export const KWADRATY_1686 = [
  [[1, 6, 13, 2], [8, 3, 4, 15], [7, 12, 11, 16], [10, 5, 14, 9]],
  [[1, 8, 15, 2], [6, 3, 4, 13], [5, 12, 11, 14], [10, 7, 16, 9]],
  [[1, 2, 13, 6], [10, 9, 14, 5], [7, 16, 11, 12], [8, 15, 4, 3]],
  [[1, 8, 2, 15], [6, 3, 13, 4], [5, 12, 14, 11], [10, 7, 9, 16]]
];

// Wszystkie kwadraty z artykułu, które dają się sprawdzić rachunkiem, w kolejności
// druku. Odczytane ze zrzutów stron skanu (s. 392–395); każdy test sprawdza,
// że linie dają to, co pisze Kochański pod tabelą. „grupa” to klucz napisu
// w i18n.kw.grupy. Ułamki to ćwiartki, więc liczby zmiennoprzecinkowe są tu
// dokładne. Kwadrat 5×5 dodawania z liczbą 1686 jest w druku błędny (grupa
// „rokA”): pokazujemy go tak, jak wydrukowano, i obok poprawkę Z. Pawlikowskiej
// z 1969 roku; „uwaga” to klucz napisu w i18n.kw.
export const ARTYKUL = [
  { grupa: "dod4", kw: [[1, 15, 14, 4], [12, 6, 7, 9], [8, 10, 11, 5], [13, 3, 2, 16]] },
  { grupa: "dod4", kw: [[11, 8, 5, 10], [14, 1, 4, 15], [2, 13, 16, 3], [7, 12, 9, 6]] },
  { grupa: "dod4", kw: [[12, 6, 7, 9], [1, 15, 14, 4], [13, 3, 2, 16], [8, 10, 11, 5]] },
  { grupa: "dod4", kw: [[16, 13, 2, 3], [4, 1, 14, 15], [5, 8, 11, 10], [9, 12, 7, 6]] },
  { grupa: "dod5", kw: [[11, 24, 7, 20, 3], [4, 12, 25, 8, 16], [17, 5, 13, 21, 9], [10, 18, 1, 14, 22], [23, 6, 19, 2, 15]] },
  { grupa: "dod5", kw: [[11, 17, 24, 5, 8], [7, 14, 20, 23, 1], [4, 10, 13, 16, 22], [25, 3, 6, 12, 19], [18, 21, 2, 9, 15]] },
  { grupa: "dod5", kw: [[12, 21, 20, 9, 3], [1, 15, 24, 18, 7], [10, 4, 13, 22, 16], [19, 8, 2, 11, 25], [23, 17, 6, 5, 14]] },
  { grupa: "dod5", kw: [[15, 4, 7, 16, 23], [24, 12, 1, 8, 20], [17, 21, 13, 5, 9], [6, 18, 25, 14, 2], [3, 10, 19, 22, 11]] },
  { grupa: "odj4", kw: [[1, 6, 13, 2], [10, 5, 14, 9], [7, 12, 11, 16], [8, 3, 4, 15]] },
  { grupa: "odj4", kw: [[1, 15, 8, 2], [5, 11, 12, 14], [10, 16, 7, 9], [6, 4, 3, 13]] },
  { grupa: "odj4", kw: [[7, 10, 9, 16], [8, 1, 2, 15], [3, 6, 13, 4], [12, 5, 14, 11]] },
  { grupa: "odj4", kw: [[11, 7, 16, 12], [13, 1, 2, 6], [4, 8, 15, 3], [14, 10, 9, 5]] },
  { grupa: "odj5", kw: [[11, 24, 9, 16, 3], [4, 12, 25, 8, 20], [19, 5, 13, 21, 7], [6, 18, 1, 14, 22], [23, 10, 17, 2, 15]] },
  { grupa: "odj5", kw: [[8, 24, 5, 20, 12], [22, 3, 17, 15, 10], [1, 19, 13, 7, 25], [16, 11, 9, 23, 4], [14, 6, 21, 2, 18]] },
  { grupa: "odj5", kw: [[12, 21, 16, 7, 3], [1, 15, 24, 18, 9], [6, 4, 13, 22, 20], [17, 8, 2, 11, 25], [23, 19, 10, 5, 14]] },
  { grupa: "odj5", kw: [[15, 4, 9, 20, 23], [24, 12, 1, 8, 16], [19, 21, 13, 5, 7], [10, 18, 25, 14, 2], [3, 6, 17, 22, 11]] },
  ...KWADRATY_1686.map((kw) => ({ grupa: "przek", kw })),
  { grupa: "rok", kw: [[423, 421, 418, 424], [428, 414, 417, 427], [416, 426, 429, 415], [419, 425, 422, 420]] },
  { grupa: "rok", kw: [[1690.25, 2744, 1901, 847.25], [215, 2533.25, 4.25, 1058], [3165.5, 2111.75, 1268.75, 2322.5], [2954.75, 636.5, 1479.5, 425.75]] },
  { grupa: "rok", kw: [[1406, 2526, 426, 3366, 986], [1126, 1826, 2106, 286, 2806], [3226, 706, 1686, 2666, 146], [566, 3086, 1266, 1546, 2246], [2386, 6, 2946, 846, 1966]] },
  { grupa: "rokA", uwaga: "uwagaDruk", kw: [[336, 346, 330, 341, 327], [326, 339, 348, 332, 343], [340, 328, 338, 346, 334], [331, 342, 326, 335, 350], [347, 333, 344, 330, 338]] },
  { grupa: "rokA", uwaga: "uwagaPawlikowska", kw: [[336, 346, 330, 347, 327], [330, 339, 348, 332, 337], [340, 328, 338, 346, 334], [333, 342, 326, 335, 350], [347, 331, 344, 326, 338]] }
];

// Zapis liczby z ćwiartkami tak jak w druku: 1690 1/4, 3165 2/4.
export function zapisLiczby(x) {
  const c = Math.floor(x), cw = Math.round((x - c) * 4);
  if (!cw) return String(c);
  return c ? `${c} ${cw}/4` : `${cw}/4`;
}
// Odczyt pola: 12, 1690 1/4, 1690,25 albo 1690.25. Zwraca NaN, gdy się nie da.
export function czytajLiczbe(tekst) {
  const s = String(tekst).trim().replace(",", ".");
  const m = s.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
  if (m) return (m[1] ? Number(m[1]) : 0) + Number(m[2]) / Number(m[3]);
  return s === "" ? NaN : Number(s);
}

export function rachunekReszty(liczby) {
  const s = [...liczby].sort((a, b) => a - b);
  const kroki = [];
  let r = s[0];
  for (let i = 1; i < s.length; i += 1) { kroki.push(`${zapisLiczby(s[i])} − ${zapisLiczby(r)} = ${zapisLiczby(s[i] - r)}`); r = s[i] - r; }
  return { posortowane: s, kroki, reszta: r };
}

export default function init(root) {
  const box = root.querySelector(".kw");
  if (!box) return;
  const t = JSON.parse(box.dataset.kw || "{}");
  const $ = (id) => box.querySelector(`#${id}`);
  const podstaw = (w, d) => String(w || "").replace(/\{(\w+)\}/g, (_, k) => d[k] ?? "");
  let zestaw = "przyklad";

  const czytaj = () => {
    const n = Number($("kwBok").value);
    const pola = [...$("kwSiatka").querySelectorAll("input")];
    const kw = [];
    for (let i = 0; i < n; i += 1) kw.push(pola.slice(i * n, i * n + n).map((p) => czytajLiczbe(p.value)));
    const pelny = pola.every((p) => Number.isFinite(czytajLiczbe(p.value)));
    return { n, kw, pelny };
  };

  const siatka = (n, dane) => {
    const tab = $("kwSiatka");
    tab.replaceChildren();
    for (let i = 0; i < n; i += 1) {
      const tr = document.createElement("tr");
      for (let j = 0; j < n; j += 1) {
        const td = document.createElement("td");
        const inp = document.createElement("input");
        inp.type = "text"; inp.inputMode = "numeric"; inp.maxLength = 10;
        inp.setAttribute("aria-label", podstaw(t.pole, { w: i + 1, k: j + 1 }));
        inp.value = dane ? zapisLiczby(dane[i][j]) : "";
        inp.addEventListener("input", przelicz);
        const dl = dane ? Math.max(...dane.flat().map((x) => zapisLiczby(x).length)) : 0;
        if (dl > 4) { inp.style.width = `${dl + 0.4}ch`; inp.style.fontSize = "0.9rem"; }
        td.append(inp); tr.append(td);
      }
      tab.append(tr);
    }
  };

  function przelicz() {
    const { n, kw, pelny } = czytaj();
    const lista = $("kwLinie");
    lista.replaceChildren();
    $("kwKomunikat").classList.add("hide");
    if (!pelny) {
      $("kwDod").textContent = $("kwOdj").textContent = $("kwLiczby").textContent = t.niepelny;
      return;
    }
    const o = ocenKwadrat(kw);
    const { wiersze, kolumny, przekatne } = linieKwadratu(kw);
    const nazwy = [
      ...wiersze.map((_, i) => podstaw(t.wiersz, { n: i + 1 })),
      ...kolumny.map((_, i) => podstaw(t.kolumna, { n: i + 1 })),
      t.przekatna1, t.przekatna2
    ];
    const linie = [...wiersze, ...kolumny, ...przekatne];
    const czesto = (tab) => tab.slice().sort((a, b) => tab.filter((x) => x === b).length - tab.filter((x) => x === a).length)[0];
    const sumaWz = czesto(o.sumy), resztaWz = czesto(o.reszty);
    linie.forEach((l, i) => {
      const tr = document.createElement("tr");
      const r = rachunekReszty(l);
      const a = document.createElement("td"); a.textContent = nazwy[i];
      const b = document.createElement("td"); b.textContent = zapisLiczby(o.sumy[i]); if (o.sumy[i] !== sumaWz) b.className = "zle";
      const c = document.createElement("td"); c.textContent = `${zapisLiczby(r.reszta)}  (${r.kroki.join(", ")})`; if (o.reszty[i] !== resztaWz) c.className = "zle";
      tr.append(a, b, c); lista.append(tr);
    });
    $("kwDod").textContent = o.dodawanie !== null ? podstaw(t.wszedzie, { x: zapisLiczby(o.dodawanie) }) : t.rozne;
    $("kwOdj").textContent = o.odejmowanie !== null ? podstaw(t.wszedzie, { x: zapisLiczby(o.odejmowanie) }) :
      (o.odejmowanieBezPrzekatnych !== null ? podstaw(t.bezPrzekatnych, { x: o.odejmowanieBezPrzekatnych }) : t.rozne);
    $("kwLiczby").textContent = kolejneLiczby(kw) ? podstaw(t.kolejne, { n: n * n }) : t.niekolejne;
    if (zestaw === "zadanie" && n === 6 && kolejneLiczby(kw) && o.odejmowanie === 18) {
      $("kwKomunikat").textContent = t.zadanieRozwiazane;
      $("kwKomunikat").classList.remove("hide");
    }
  }

  const wybierz = (z) => {
    zestaw = z;
    for (const b of box.querySelectorAll("[data-kw-zestaw]")) b.setAttribute("aria-pressed", String(b.dataset.kwZestaw === z));
    $("kwOpis").textContent = t["opis_" + z] || "";
    $("kwRozwiazanie").hidden = z !== "zadanie";
    $("kwKtory").hidden = z !== "przyklad";
    if (z === "przyklad") {
      const wpis = ARTYKUL[Number($("kwKtory").value)];
      $("kwBok").value = String(wpis.kw.length); siatka(wpis.kw.length, wpis.kw);
      if (wpis.uwaga) { przelicz(); $("kwKomunikat").textContent = t[wpis.uwaga]; $("kwKomunikat").classList.remove("hide"); return; }
    }
    else if (z === "zadanie") { $("kwBok").value = "6"; siatka(6, null); }
    else siatka(Number($("kwBok").value), null);
    przelicz();
  };

  for (const b of box.querySelectorAll("[data-kw-zestaw]")) b.addEventListener("click", () => wybierz(b.dataset.kwZestaw));
  $("kwKtory").addEventListener("change", () => wybierz("przyklad"));
  $("kwBok").addEventListener("change", () => { zestaw = "wlasny"; wybierz("wlasny"); });
  $("kwRozwiazanie").addEventListener("click", () => {
    siatka(6, ROZWIAZANIE_6); przelicz();
    $("kwKomunikat").textContent = t.naszeRozwiazanie;
    $("kwKomunikat").classList.remove("hide");
  });
  wybierz("przyklad");
}
