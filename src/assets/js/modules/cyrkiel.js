import { KOCHANSKI } from "./matematyka.js";

// ── Ułamki π: tablica stosunków arytmetycznych, „Acta Eruditorum” 1685, s. 395 ──
// Każdy nowy stosunek średnicy do obwodu powstaje z poprzedniego za dużego
// (D : P): (k·D + 1) : (k·P + 3), gdzie k to „genitor”. Kochański podaje pary
// genitorów, przy których stosunek jest jeszcze za mały i już za duży. Sposobu
// znajdowania genitorów nie podaje („in Cogitatis & Inventis Polymathematicis”
// ma to wyłożyć pełniej). Rachunek na liczbach całkowitych dowolnej wielkości.
export const PI_CYFRY = "314159265358979323846264338327950288419716939937510";
export const POZIOMY = [
  { d: 7n, p: 22n, druk: [15, 16] },
  { d: 113n, p: 355n, druk: [4697, 4698] },
  { d: 530875n, p: 1667793n, druk: [5448, 5449], poprawka: [5548, 5549] },
  { d: 2945825376n, p: 9254583360n, druk: [14774, 14775] }
];
export const nowyStosunek = (poz, k) => [BigInt(k) * poz.d + 1n, BigInt(k) * poz.p + 3n];
const SKALA = 10n ** 50n;
const PI_SKALA = BigInt(PI_CYFRY);           // π · 10^50
// Różnica P/D − π razy 10^50, liczba całkowita ze znakiem.
export const roznica = ([d, p]) => (p * SKALA) / d - PI_SKALA;
export const zaDuzy = (st) => roznica(st) > 0n;
// Para przełączająca: k z niedomiarem i k + 1 z nadmiarem.
export function genitor(poz) {
  let lo = 1, hi = 1;
  while (!zaDuzy(nowyStosunek(poz, hi))) hi *= 2;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (zaDuzy(nowyStosunek(poz, m))) hi = m; else lo = m; }
  return lo;
}
// Ile cyfr po przecinku zgadza się z π.
export function zgodneCyfry([d, p]) {
  const q = ((p * SKALA) / d).toString();
  let n = 0;
  while (n < q.length && q[n] === PI_CYFRY[n]) n++;
  return Math.max(0, n - 1);
}

const KROKI = [
  ["k1", "k1b", "ptA", "ptB"], ["k2"], ["k3", "k3a", "k3l", "ptC", "lC"],
  ["k4", "k4a", "k4b", "ptD", "lD", "l3r"], ["k5", "l5"]
];


export default function init(root) {
  const $ = (id) => root.querySelector(`#${id}`);
  const OPISY = JSON.parse($("opis").dataset.kroki);
  let krok = 0;
  const n3 = (x) => x.toFixed(3).replace(".", ",");

  function pokaz() {
    KROKI.forEach((grupa, i) =>
      grupa.forEach((id) => $(id)?.setAttribute("opacity", i <= krok ? "1" : "0")));
    $("opis").innerHTML = OPISY[krok];
    $("cofnij").disabled = krok === 0;
    $("dalej").disabled = krok === OPISY.length - 1;
    // Pole z suwakiem i odczytami pojawia się dopiero na ostatnim kroku, ale
    // miejsce zajmuje od początku: inaczej przejście z kroku 4 na 5 wydłużało
    // stronę o sto pięćdziesiąt punktów i widok podskakiwał.
    $("panel").classList.remove("hide");
    $("panel").classList.toggle("przygaszony", krok !== 4);
  }
  function licz() {
    const r = Number($("promien").value);
    const a = KOCHANSKI * r, b = Math.PI * r, d = (b - a) * 1000;
    $("promienO").textContent = `${r} mm`;
    $("w1").innerHTML = `${n3(a)} <small>mm</small>`;
    $("w2").innerHTML = `${n3(b)} <small>mm</small>`;
    $("w3").innerHTML = d < 1000
      ? `${d.toFixed(1).replace(".", ",")} <small>µm</small>`
      : `${(d / 1000).toFixed(2).replace(".", ",")} <small>mm</small>`;
  }
  $("dalej").addEventListener("click", () => { if (krok < 4) { krok++; pokaz(); } });
  $("cofnij").addEventListener("click", () => { if (krok > 0) { krok--; pokaz(); } });
  $("promien").addEventListener("input", licz);
  pokaz(); licz();
  ulamki(root);
}

function ulamki(root) {
  const el = root.querySelector("[data-ul]");
  if (!el) return;
  const T = JSON.parse(el.dataset.ul);
  const $ = (id) => root.querySelector(`#${id}`);
  const sep = T.przecinek ? "," : ".";
  const wstaw = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => String(o[k]));
  let poz = 0;
  const zakresy = [[1, 40], [4600, 4800], [5450, 5650], [14700, 14850]];
  function dziesietnie([d, p], cyfr = 20) {
    const q = ((p * 10n ** BigInt(cyfr)) / d).toString();
    return `${q[0]}${sep}${q.slice(1).replace(/(\d{5})(?=\d)/g, "$1 ")}`;
  }
  function blad(st) {
    let r = roznica(st);
    const znak = r < 0n ? "−" : "+";
    if (r < 0n) r = -r;
    const q = r.toString().padStart(51, "0");
    const zera = q.length - 50;
    const ulamek = q.slice(zera);
    const i = ulamek.search(/[1-9]/);
    return `${znak}0${sep}${ulamek.slice(0, Math.min(50, i + 3)).replace(/(\d{5})(?=\d)/g, "$1 ")}`;
  }
  function licz() {
    const P = POZIOMY[poz], k = Number($("ulK").value), st = nowyStosunek(P, k);
    $("ulKO").textContent = String(k);
    $("ulPodstawa").textContent = wstaw(T.podstawa, { k, d: P.d, p: P.p });
    $("ulStosunek").textContent = `${st[0]} ad ${st[1]}`;
    $("ulWartosc").textContent = dziesietnie(st);
    $("ulBlad").textContent = blad(st);
    $("ulRodzaj").textContent = zaDuzy(st) ? T.za_duzy : T.za_maly;
    $("ulCyfry").textContent = String(zgodneCyfry(st));
    const g = genitor(P);
    const traf = k === g || k === g + 1;
    $("ulTrafienie").hidden = !traf;
    if (traf) $("ulTrafienie").textContent = wstaw(T.trafienie, { k: g, k1: g + 1 });
  }
  function ustawPoziom(i) {
    poz = i;
    for (const b of root.querySelectorAll("[data-ul-poziom]")) b.setAttribute("aria-pressed", String(Number(b.dataset.ulPoziom) === i));
    const [a, b] = zakresy[i];
    Object.assign($("ulK"), { min: a, max: b });
    $("ulK").value = String(a + Math.round((b - a) / 3));
    $("ulDrukOpis").hidden = true;
    licz();
  }
  for (const b of root.querySelectorAll("[data-ul-poziom]")) b.addEventListener("click", () => ustawPoziom(Number(b.dataset.ulPoziom)));
  $("ulK").addEventListener("input", licz);
  $("ulMniej").addEventListener("click", () => { $("ulK").value = String(Number($("ulK").value) - 1); licz(); });
  $("ulWiecej").addEventListener("click", () => { $("ulK").value = String(Number($("ulK").value) + 1); licz(); });
  $("ulDruk").addEventListener("click", () => {
    const P = POZIOMY[poz], [a, b] = P.poprawka || P.druk;
    const c = nowyStosunek(P, a), e = nowyStosunek(P, b);
    $("ulDrukOpis").textContent = P.poprawka ? T.drukBlad : wstaw(T.drukZwykly, { a, b, c: `${c[0]} ad ${c[1]}`, e: `${e[0]} ad ${e[1]}` });
    $("ulDrukOpis").hidden = false;
  });
  ustawPoziom(0);
}
