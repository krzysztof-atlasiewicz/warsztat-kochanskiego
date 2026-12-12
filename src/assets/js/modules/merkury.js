// Przyrząd „Merkury”: przejście Merkurego przed tarczą Słońca 10 listopada
// 1690 roku (31 października starego stylu), obserwowane przez Kochańskiego
// z Zamku Królewskiego w Warszawie. Relacja: wyciąg z listu Kochańskiego,
// „Actorum Eruditorum Supplementa” t. II, 1696, s. 276–277, tablica V fig. 1.
//
// Trzy części:
// - pamięć: przerys fig. 1 na kilka sekund, potem czytelnik stawia punkt;
// - jeden punkt: przez jedno miejsce przechodzi każdy tor (Kochański: „haec
//   enim ex una inspectione obtineri non poterat”), potem tor z rachunku;
// - tor: Merkury minuta po minucie, z czasem prawdziwym słonecznym, który
//   pokazywał przenośny zegar pierścieniowy Kochańskiego.
//
// Tor liczy scripts/merkury-tor.mjs (astronomy-engine, poprawka do katalogu
// Espenaka) i zapisuje w merkury-dane.js; tu tylko go rysujemy.

import { TOR, START_UT, KROK_MS, PROMIEN_SLONCA, KONTAKTY } from "./merkury-dane.js";

// Przerys fig. 1 z tablicy V, w promieniach tarczy: u w prawo (ku „Occ.”),
// v w górę (ku „Sept.”). Odczytane z obrazu tablicy (archive.org
// s1id13206660, obraz 0288). Linie kropkowane: pionowa przez środek, stroma
// przez środek i płaska cięciwa; Kochański narysował je, żeby z ich
// przecięcia zapamiętać miejsce Merkurego (s. 277).
export const RYCINA = {
  linie: [
    [[0, 1.1], [0, -1]],
    [[-0.502, 1.104], [0.512, -1.016]],
    [[-1.213, 0.332], [0.493, 1.081]]
  ],
  znak: [-0.417, 0.512],          // znak Merkurego obok przecięcia
  przeciecie: [-0.32, 0.724]      // przecięcie obu linii skośnych
};

// Czas prawdziwy słoneczny podany przez Kochańskiego i jego szacunek wyjścia,
// w minutach od północy.
export const ODCZYTY = { pierwszy: 525, drugi: 528, wyjscie: 540 };
export const DLUGOSC_WARSZAWY_MIN = 21.0153 * 4;   // czas średni miejscowy = UT + 84 min

// Pierwsza minuta po wschodzie Słońca (górny brzeg z refrakcją). Wcześniej
// tarczy nie było widać, a ustawienie „zenit u góry” nie ma sensu.
export const WSCHOD = TOR.findIndex((w) => w[2] > -0.27);

export const wiersz = (i) => TOR[Math.max(0, Math.min(TOR.length - 1, i))];
export const indeksUT = (ms) => Math.round((ms - START_UT) / KROK_MS);

// Minuta, w której zegar słoneczny pokazuje najbliżej `minuty`.
export function indeksPrawdziwy(minuty) {
  let best = 0;
  TOR.forEach((w, i) => { if (Math.abs(w[4] - minuty) < Math.abs(TOR[best][4] - minuty)) best = i; });
  return best;
}

// Położenie Merkurego w promieniach tarczy, w układzie rysunku:
// u w prawo, v w górę. Niebo jak gołym okiem: północ u góry, wschód po lewej.
// „zenit”: obraz obrócony tak, by kierunek do zenitu był u góry — tak tarczę
// widział obserwator przy oknie.
export function naTarczy(w, orientacja = "polnoc") {
  const [x, y, , q] = w;
  let u = -x / PROMIEN_SLONCA, v = y / PROMIEN_SLONCA;
  if (orientacja === "zenit") {
    const r = q * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    [u, v] = [u * c + v * s, -u * s + v * c];
  }
  return [u, v];
}

// Kąt prostej przez punkty, w stopniach od pionu, dodatni ku lewej (wschodowi).
export const katOdPionu = (a, b) => {
  let k = Math.atan2(-(b[0] - a[0]), b[1] - a[1]) * 180 / Math.PI;
  if (k > 90) k -= 180;
  if (k <= -90) k += 180;
  return k;
};

export const hhmm = (minuty) => {
  const m = Math.round(((minuty % 1440) + 1440) % 1440);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

const SVGNS = "http://www.w3.org/2000/svg";
const CX = 300, CY = 210, R = 180;
const zrob = (nazwa, atr = {}, tekst) => {
  const e = document.createElementNS(SVGNS, nazwa);
  for (const [k, v] of Object.entries(atr)) e.setAttribute(k, v);
  if (tekst !== undefined) e.textContent = tekst;
  return e;
};
const X = (u) => +(CX + u * R).toFixed(1);
const Y = (v) => +(CY - v * R).toFixed(1);

// Znak Merkurego narysowany kreskami (krój pisma go nie ma).
function znakMerkurego(u, v, kolor = "var(--ink)") {
  const g = zrob("g", { transform: `translate(${X(u)} ${Y(v)})`, stroke: kolor, "stroke-width": 1.6, fill: "none" });
  g.append(zrob("path", { d: "M-5 -13 Q0 -7 5 -13" }), zrob("circle", { cx: 0, cy: -4, r: 4.5 }),
    zrob("line", { x1: 0, y1: 0.5, x2: 0, y2: 12 }), zrob("line", { x1: -5, y1: 7, x2: 5, y2: 7 }));
  return g;
}

function tarcza(svg, T, podpisy = true) {
  svg.replaceChildren();
  svg.append(zrob("circle", { cx: CX, cy: CY, r: R, fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": 2, class: "me-dysk" }));
  if (podpisy) {
    svg.append(zrob("text", { x: CX, y: CY - R - 10, "text-anchor": "middle", class: "t me-strona" }, T.sept));
    svg.append(zrob("text", { x: CX - R - 12, y: CY + 5, "text-anchor": "end", class: "t me-strona" }, T.or));
    svg.append(zrob("text", { x: CX + R + 12, y: CY + 5, class: "t me-strona" }, T.occ));
  }
}

function przerys(svg, { linie = true, znak = true } = {}) {
  const g = zrob("g", { class: "me-przerys" });
  if (linie) for (const [a, b] of RYCINA.linie)
    g.append(zrob("line", { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), stroke: "var(--ink)", "stroke-width": 1.4, "stroke-dasharray": "2 5", "stroke-linecap": "round" }));
  if (znak) g.append(znakMerkurego(...RYCINA.znak));
  svg.append(g);
  return g;
}

// Punkt kliknięty na rysunku → współrzędne w promieniach tarczy.
function punktZKlikniecia(svg, e) {
  const p = svg.createSVGPoint();
  p.x = e.clientX; p.y = e.clientY;
  const m = svg.getScreenCTM();
  if (!m) return null;
  const q = p.matrixTransform(m.inverse());
  return [(q.x - CX) / R, (CY - q.y) / R];
}

export default function init(root) {
  const $ = (id) => root.querySelector(`#${id}`);
  const T = JSON.parse(root.querySelector("[data-me]").dataset.me);
  const liczba = (x, m = 0) => x.toFixed(m).replace(".", T.przecinek ? "," : ".").replace("-", "−");

  for (const b of root.querySelectorAll("[data-me-tryb]")) {
    b.addEventListener("click", () => {
      for (const x of root.querySelectorAll("[data-me-tryb]")) x.setAttribute("aria-pressed", String(x === b));
      for (const c of root.querySelectorAll("[data-me-czesc]")) c.hidden = c.dataset.meCzesc !== b.dataset.meTryb;
      zatrzymajPamiec();
    });
  }

  // ── pamięć ──
  const svgP = $("mePamiec");
  let zegar = 0, wolno = false, strzal = null, warstwaRyciny = null;
  function rysujPamiec(pokazRycine) {
    tarcza(svgP, T);
    if (pokazRycine) warstwaRyciny = przerys(svgP);
    else if ($("meLinie").checked) przerys(svgP, { znak: false });
    if (strzal) svgP.append(zrob("circle", { cx: X(strzal[0]), cy: Y(strzal[1]), r: 6, fill: "var(--sun)", stroke: "var(--ink)", "stroke-width": 1.2 }));
  }
  function zatrzymajPamiec() { if (zegar) clearInterval(zegar); zegar = 0; }
  $("mePokaz").addEventListener("click", () => {
    zatrzymajPamiec();
    strzal = null; wolno = false;
    $("meOdslon").disabled = true;
    $("meWynikP").textContent = "—";
    rysujPamiec(true);
    let zostalo = 5;
    $("meStanP").textContent = `${T.patrz} ${zostalo} s`;
    zegar = setInterval(() => {
      zostalo -= 1;
      if (zostalo > 0) { $("meStanP").textContent = `${T.patrz} ${zostalo} s`; return; }
      zatrzymajPamiec();
      wolno = true;
      rysujPamiec(false);
      $("meStanP").textContent = T.postaw;
    }, 1000);
  });
  svgP.addEventListener("click", (e) => {
    if (!wolno) return;
    const p = punktZKlikniecia(svgP, e);
    if (!p || Math.hypot(...p) > 1) return;
    strzal = p;
    rysujPamiec(false);
    $("meOdslon").disabled = false;
    $("meStanP").textContent = T.postawiony;
  });
  $("meLinie").addEventListener("change", () => { if (wolno) rysujPamiec(false); });
  $("meOdslon").addEventListener("click", () => {
    if (!strzal) return;
    wolno = false;
    rysujPamiec(true);
    const d = Math.hypot(strzal[0] - RYCINA.znak[0], strzal[1] - RYCINA.znak[1]);
    $("meWynikP").textContent = `${liczba(d * 100)} % ${T.promienia}`;
    $("meStanP").textContent = T.odsloniete;
    $("meOdslon").disabled = true;
  });
  rysujPamiec(false);
  $("meStanP").textContent = T.zacznij;

  // ── jeden punkt ──
  const svgK = $("mePunkt");
  const iK = indeksPrawdziwy(ODCZYTY.pierwszy), iK2 = indeksPrawdziwy(ODCZYTY.drugi);
  let pokazRachunek = false;
  function rysujPunkt() {
    const kat = Number($("meKierunek").value);
    $("meKierunekO").textContent = `${kat}°`;
    tarcza(svgK, T);
    przerys(svgK);
    const [pu, pv] = RYCINA.przeciecie;
    // cięciwa przez punkt pod kątem `kat` od pionu, ku lewej
    const r = kat * Math.PI / 180, du = -Math.sin(r), dv = Math.cos(r);
    const b = pu * du + pv * dv, c = pu * pu + pv * pv - 1, s = Math.sqrt(b * b - c);
    const t1 = -b - s, t2 = -b + s;
    svgK.append(zrob("line", { x1: X(pu + t1 * du), y1: Y(pv + t1 * dv), x2: X(pu + t2 * du), y2: Y(pv + t2 * dv), stroke: "var(--sun)", "stroke-width": 3, "stroke-linecap": "round" }));
    if (pokazRachunek) {
      const pkt = TOR.slice(Math.max(WSCHOD, indeksUT(KONTAKTY.I)), indeksUT(KONTAKTY.IV) + 1).map((w) => naTarczy(w, "zenit"));
      svgK.append(zrob("polyline", { points: pkt.map(([u, v]) => `${X(u)},${Y(v)}`).join(" "), fill: "none", stroke: "var(--verd)", "stroke-width": 2.2 }));
      for (const i of [iK, iK2]) {
        const [u, v] = naTarczy(wiersz(i), "zenit");
        svgK.append(zrob("circle", { cx: X(u), cy: Y(v), r: 4, fill: "var(--verd)", stroke: "var(--ink)", "stroke-width": 1 }));
      }
    }
    svgK.append(zrob("circle", { cx: X(pu), cy: Y(pv), r: 5, fill: "var(--ink)" }));
  }
  $("meKierunek").addEventListener("input", rysujPunkt);
  $("meMalo").addEventListener("click", () => { $("meCytat").hidden = false; });
  $("meRachunek").addEventListener("click", () => {
    pokazRachunek = !pokazRachunek;
    $("meRachunek").setAttribute("aria-pressed", String(pokazRachunek));
    $("mePorownanie").hidden = !pokazRachunek;
    $("meUwagaPunktu").hidden = !pokazRachunek;
    if (pokazRachunek) {
      const a = naTarczy(wiersz(iK), "zenit"), b = naTarczy(wiersz(iK + 30), "zenit");
      $("meKierR").textContent = `${liczba(Math.abs(katOdPionu(b, a)))}°`;
      const d = Math.hypot(a[0] - RYCINA.przeciecie[0], a[1] - RYCINA.przeciecie[1]);
      $("meOdlR").textContent = `${liczba(d * PROMIEN_SLONCA / 60, 1)}′ · ${liczba(d * 100)} % ${T.promienia}`;
    }
    rysujPunkt();
  });
  rysujPunkt();

  // ── tor minuta po minucie ──
  const svgT = $("meTor"), svgO = $("meOs");
  let orientacja = "polnoc";
  const iI = indeksUT(KONTAKTY.I), iIV = indeksUT(KONTAKTY.IV), iIII = indeksUT(KONTAKTY.III);
  const iWschod = WSCHOD;
  function rysujTor() {
    const i = Number($("meCzas").value), w = wiersz(i);
    const ut = (START_UT + i * KROK_MS) % 86400000 / 60000;
    $("meCzasO").textContent = `${hhmm(ut)} UT`;
    $("meUT").textContent = hhmm(ut);
    $("meSredni").textContent = hhmm(ut + DLUGOSC_WARSZAWY_MIN);
    $("mePrawdziwy").textContent = hhmm(w[4]);
    $("meWys").textContent = `${liczba(w[2], 1)}°`;
    $("meStan").textContent = i < iI ? T.przed : i > iIV ? T.po : w[2] < -0.27 ? T.podHoryzontem : T.naTarczy;

    tarcza(svgT, T, orientacja === "polnoc");
    if (orientacja === "zenit") svgT.append(zrob("text", { x: CX, y: CY - R - 10, "text-anchor": "middle", class: "t me-strona" }, T.zenitU));
    const od = orientacja === "zenit" ? Math.max(iI, iWschod) : iI;
    const pkt = TOR.slice(od, iIV + 1).map((x) => naTarczy(x, orientacja));
    svgT.append(zrob("polyline", { points: pkt.map(([u, v]) => `${X(u)},${Y(v)}`).join(" "), fill: "none", stroke: "var(--verd)", "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
    for (let k = od + ((15 - od % 30) + 30) % 30; k <= iIV; k += 30) {
      const [u, v] = naTarczy(wiersz(k), orientacja);
      svgT.append(zrob("circle", { cx: X(u), cy: Y(v), r: 2.5, fill: "var(--ink-soft)" }));
      const ut2 = (START_UT + k * KROK_MS) % 86400000 / 60000;
      svgT.append(zrob("text", { x: X(u), y: Y(v) + 16, "text-anchor": "middle", class: "t me-male" }, hhmm(ut2)));
    }
    if (i >= od && i <= iIV) {
      const [u, v] = naTarczy(w, orientacja);
      svgT.append(zrob("circle", { cx: X(u), cy: Y(v), r: 6, fill: "var(--ink)" }));
    }
    if (orientacja === "zenit" && i < iWschod) svgT.append(zrob("text", { x: CX, y: CY, "text-anchor": "middle", class: "t" }, T.przedWschodem));
    svgT.querySelector(".me-dysk").setAttribute("fill", w[2] < -0.27 ? "var(--rule-soft)" : "var(--paper)");
    rysujOs(i);
  }
  // Oś: 03:45–07:45 UT; zacienione, gdy Słońce pod horyzontem; pasek przejścia;
  // znaczniki czasu prawdziwego z listu Kochańskiego.
  function rysujOs(i) {
    svgO.replaceChildren();
    const L = 20, P = 580, x = (k) => L + (P - L) * k / (TOR.length - 1);
    svgO.append(zrob("rect", { x: L, y: 20, width: x(iWschod) - L, height: 26, fill: "var(--rule-soft)" }));
    svgO.append(zrob("text", { x: (L + x(iWschod)) / 2, y: 14, "text-anchor": "middle", class: "t me-male" }, T.noc));
    svgO.append(zrob("rect", { x: x(iI), y: 28, width: x(iIV) - x(iI), height: 10, fill: "var(--verd)", opacity: 0.55 }));
    svgO.append(zrob("line", { x1: L, y1: 46, x2: P, y2: 46, stroke: "var(--ink)" }));
    for (let k = 15; k < TOR.length; k += 60) {
      svgO.append(zrob("line", { x1: x(k), y1: 46, x2: x(k), y2: 52, stroke: "var(--ink)" }));
      svgO.append(zrob("text", { x: x(k), y: 64, "text-anchor": "middle", class: "t me-male" }, `${hhmm((START_UT + k * KROK_MS) % 86400000 / 60000)} UT`));
    }
    for (const [m, napis] of [[ODCZYTY.pierwszy, ""], [ODCZYTY.drugi, T.znacznikK], [ODCZYTY.wyjscie, T.znacznik9]]) {
      const k = indeksPrawdziwy(m);
      svgO.append(zrob("line", { x1: x(k), y1: 18, x2: x(k), y2: 48, stroke: "var(--sun)", "stroke-width": 2 }));
      if (napis) svgO.append(zrob("text", { x: x(k), y: 84, "text-anchor": m === ODCZYTY.wyjscie ? "start" : "end", class: "t me-male" }, napis));
    }
    svgO.append(zrob("line", { x1: x(i), y1: 16, x2: x(i), y2: 50, stroke: "var(--ink)", "stroke-width": 1.5 }));
    svgO.append(zrob("circle", { cx: x(i), cy: 46, r: 4, fill: "var(--ink)" }));
  }
  $("meCzas").addEventListener("input", rysujTor);
  for (const b of root.querySelectorAll("[data-me-orient]")) {
    b.addEventListener("click", () => {
      orientacja = b.dataset.meOrient;
      for (const x of root.querySelectorAll("[data-me-orient]")) x.setAttribute("aria-pressed", String(x === b));
      rysujTor();
    });
  }
  for (const b of root.querySelectorAll("[data-me-chwila]")) {
    b.addEventListener("click", () => {
      const c = b.dataset.meChwila;
      $("meCzas").value = String(c === "III" ? iIII : indeksPrawdziwy(Number(c)));
      rysujTor();
    });
  }
  rysujTor();
}
