// Przyrząd „Obrót Ziemi”: wielki eksperyment Kochańskiego z 1685 roku,
// ryba z perłą i relacje o trzęsieniach ziemi.
//
// Źródło: „Acta Eruditorum”, lipiec 1685, s. 317–327 (Considerationes et
// Observationes Physico-Mathematicae circa Diurnam Telluris Vertiginem).
//  • §19 (s. 325): armata długa na 12 stóp ustawiona pionowo na szczycie góry,
//    pod którą na zachód leży rozległa równina; żołnierze na linii ku
//    zachodowi patrzą, gdzie spadają kule. Jeśli stale na zachód, Ziemia się
//    obraca.
//  • §14 (s. 323): według Kochańskiego górne powietrze nie nadąża za obrotem
//    i znosi kulę na zachód.
//  • §22 (s. 326): ptolemeusz odpowie, że na zachód znosi ją ruch pierwszego
//    poruszyciela; Kochański przyznaje, że nie umie tego solidnie odeprzeć.
//  • §16 (s. 323–324): ryba 10 łokci pod wodą rzeki płynącej z zachodu na
//    wschód wyrzuca perłę pionowo: na 9 łokci wraca w to samo miejsce, na 20
//    łokci (10 nad wodą) spada np. 2 łokcie na zachód.
//
// Dziś (nasze): w próżni ciało wystrzelone pionowo z prędkością v0 spada
// na zachód o (4/3)·ω·cosφ·v0³/g² (pierwsze przybliżenie w ω). Kochański
// i ptolemeusz nie podają odległości, więc dla nich rysujemy tylko kierunek.

export const OMEGA = 7.2921159e-5; // rad/s, obrót względem gwiazd
export const G = 9.81; // m/s²
export const R_ZIEMI = 6371000; // m

export function strzal(v0, phi, g = G) {
  const czas = 2 * v0 / g;
  return {
    czas,
    wysokosc: v0 * v0 / (2 * g),
    zachod: (4 / 3) * OMEGA * Math.cos(phi) * v0 ** 3 / (g * g),
    predkoscGruntu: OMEGA * R_ZIEMI * Math.cos(phi),
    przesuniecieGruntu: OMEGA * R_ZIEMI * Math.cos(phi) * czas
  };
}

// Liczby Kochańskiego dla perły (§16): wysokość rzutu w łokciach → odchylenie
// na zachód w łokciach. Druk podaje tylko te dwa przypadki.
export const PERLA = { glebokosc: 10, rzuty: { 9: 0, 20: 2 } };

const SVGNS = "http://www.w3.org/2000/svg";

export default function init(root) {
  const T = JSON.parse(root.querySelector("[data-oz]").dataset.oz);
  const $ = (id) => root.querySelector(`#${id}`);
  const liczba = (x, m = 1) => x.toLocaleString(T.jezyk, { minimumFractionDigits: m, maximumFractionDigits: m });
  const bezRuchu = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const klatka = window.requestAnimationFrame?.bind(window) || ((f) => setTimeout(() => f(Date.now()), 16));
  const zrob = (tag, at = {}, tekst) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(at)) el.setAttribute(k, v);
    if (tekst !== undefined) el.textContent = tekst;
    return el;
  };

  // ── Część 1: wielki eksperyment ──
  const MODELE = ["stoi", "kochanski", "ptolemeusz", "dzis"];
  const KOLOR = { stoi: "var(--ink-soft)", kochanski: "var(--verd)", ptolemeusz: "var(--sun)", dzis: "var(--ink)" };
  let v0 = 200, phi = 52 * Math.PI / 180, przewidywanie = null, model = "dzis", t0 = null;
  const bok = $("ozBok"), gora = $("ozGora");
  const wBok = zrob("g"), wGora = zrob("g"), kula = zrob("circle", { r: 5, fill: "var(--ink)" });
  bok.append(wBok, kula); gora.append(wGora);

  // Widok z boku nie jest w skali: góra, armata i tor pionowy z opisem wysokości.
  const SZCZYT = { x: 420, y: 230 }, WYS_RYS = 150;
  function rysujBok() {
    wBok.replaceChildren();
    wBok.append(zrob("path", { d: "M20,330 L300,330 L420,230 L560,330 L580,330 L580,340 L20,340Z", fill: "var(--plate)", stroke: "var(--ink)", "stroke-width": 1.4 }));
    wBok.append(zrob("rect", { x: SZCZYT.x - 4, y: SZCZYT.y - 22, width: 8, height: 22, fill: "var(--ink)" }));
    wBok.append(zrob("line", { x1: SZCZYT.x, y1: SZCZYT.y - 22, x2: SZCZYT.x, y2: SZCZYT.y - 22 - WYS_RYS, stroke: "var(--rule-ster)", "stroke-dasharray": "4 4" }));
    wBok.append(zrob("text", { x: 30, y: 322, class: "t" }, T.zachod));
    wBok.append(zrob("text", { x: 520, y: 322, class: "t" }, T.wschod));
    wBok.append(zrob("text", { x: 120, y: 318, class: "t dim" }, T.rownina));
    for (let i = 0; i < 5; i++) {
      const x = 270 - i * 50;
      wBok.append(zrob("circle", { cx: x, cy: 322, r: 3, fill: "var(--ink-soft)" }));
      wBok.append(zrob("line", { x1: x, y1: 325, x2: x, y2: 330, stroke: "var(--ink-soft)" }));
    }
    const s = strzal(v0, phi);
    wBok.append(zrob("text", { x: SZCZYT.x + 10, y: SZCZYT.y - 22 - WYS_RYS + 4, class: "t" }, `${liczba(s.wysokosc / 1000, 1)} km`));
    wBok.append(zrob("text", { x: 30, y: 60, class: "t dim" }, T.nieWSkali));
  }

  // Widok z góry na szczyt: wylot lufy w środku, zachód w lewo, skala w metrach.
  const SRODEK = { x: 300, y: 80 };
  function skalaGory() {
    const s = strzal(v0, phi);
    const zasieg = Math.max(2, s.zachod * 1.4);
    const krok = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((k) => k >= zasieg / 2) || 1000;
    return { px: 240 / zasieg, krok };
  }
  function rysujGore() {
    wGora.replaceChildren();
    const s = strzal(v0, phi), { px, krok } = skalaGory();
    wGora.append(zrob("line", { x1: 40, y1: SRODEK.y, x2: 560, y2: SRODEK.y, stroke: "var(--rule-ster)", "stroke-dasharray": "4 4" }));
    wGora.append(zrob("circle", { cx: SRODEK.x, cy: SRODEK.y, r: 7, fill: "none", stroke: "var(--ink)", "stroke-width": 2 }));
    wGora.append(zrob("text", { x: SRODEK.x - 18, y: SRODEK.y - 14, class: "t" }, T.lufa));
    wGora.append(zrob("text", { x: 44, y: SRODEK.y - 8, class: "t dim" }, `← ${T.zachod}`));
    wGora.append(zrob("text", { x: 500, y: SRODEK.y - 8, class: "t dim" }, `${T.wschod} →`));
    wGora.append(zrob("line", { x1: SRODEK.x, y1: 162, x2: SRODEK.x - krok * px, y2: 162, stroke: "var(--ink)", "stroke-width": 2 }));
    wGora.append(zrob("text", { x: SRODEK.x - krok * px, y: 178, class: "t" }, `${krok} m`));
    if (przewidywanie === null) return;
    // Kochański i ptolemeusz: kierunek bez liczby — strzałka i znak zapytania.
    const strzalkaBezLiczby = (y, kolor, napis) => {
      wGora.append(zrob("line", { x1: SRODEK.x - 10, y1: y, x2: 60, y2: y, stroke: kolor, "stroke-width": 3, "stroke-dasharray": "2 6" }));
      wGora.append(zrob("path", { d: `M52,${y}L64,${y - 6}L64,${y + 6}Z`, fill: kolor }));
      wGora.append(zrob("text", { x: 70, y: y - 6, class: "t" }, napis));
    };
    strzalkaBezLiczby(SRODEK.y - 40, KOLOR.kochanski, T.etyKochanski);
    strzalkaBezLiczby(SRODEK.y + 52, KOLOR.ptolemeusz, T.etyPtolemeusz);
    const xd = SRODEK.x - s.zachod * px;
    wGora.append(zrob("circle", { cx: xd, cy: SRODEK.y, r: 6, fill: KOLOR.dzis }));
    wGora.append(zrob("text", { x: xd - 10, y: SRODEK.y + 24, class: "t" }, T.etyDzis.replace("{m}", liczba(s.zachod, 1))));
    wGora.append(zrob("circle", { cx: SRODEK.x, cy: SRODEK.y, r: 3, fill: KOLOR.stoi }));
  }

  function pozycjaKuli(u) {
    // u od 0 do 1: w górę i w dół po paraboli w czasie; poziomo na rysunku
    // bez skali tylko zaznaczamy kierunek wybranego wyjaśnienia.
    const h = 4 * u * (1 - u);
    const odch = { stoi: 0, kochanski: 40, ptolemeusz: 40, dzis: 14 }[model];
    // Odchylenie narasta głównie w drugiej połowie lotu; kula, która minie
    // wylot, spada dalej na zbocze.
    const x = SZCZYT.x - odch * u * u * (3 - 2 * u);
    const wylot = SZCZYT.y - 22, xKon = SZCZYT.x - odch;
    const grunt = odch ? SZCZYT.y + (SZCZYT.x - xKon) * 100 / 120 - 5 : wylot;
    return { x, y: wylot - WYS_RYS * h + u * u * (grunt - wylot) };
  }
  function animuj() {
    if (bezRuchu || przewidywanie === null) {
      const p = pozycjaKuli(przewidywanie === null ? 0 : 1);
      kula.setAttribute("cx", p.x); kula.setAttribute("cy", p.y);
      return;
    }
    t0 = null;
    const krok = (t) => {
      if (t0 === null) t0 = t;
      const u = Math.min(1, (t - t0) / 3000);
      const p = pozycjaKuli(u);
      kula.setAttribute("cx", p.x); kula.setAttribute("cy", p.y);
      if (u < 1) klatka(krok);
    };
    klatka(krok);
  }

  function odczyty() {
    const s = strzal(v0, phi), wid = przewidywanie !== null;
    $("ozV0A").textContent = `${v0} m/s`;
    $("ozPhiA").textContent = `${liczba(phi * 180 / Math.PI, 0)}°`;
    $("ozWys").textContent = `${liczba(s.wysokosc / 1000, 2)} km`;
    $("ozCzas").textContent = `${liczba(s.czas, 0)} s`;
    $("ozGrunt").textContent = T.grunt.replace("{v}", liczba(s.predkoscGruntu, 0)).replace("{km}", liczba(s.przesuniecieGruntu / 1000, 1));
    $("ozZachod").textContent = wid ? `${liczba(s.zachod, 1)} m` : "—";
    $("ozWyjasnienia").hidden = !wid;
    let stan = T.przewidz;
    if (wid) {
      const ocena = przewidywanie === "?" ? "" : `${przewidywanie === "zachod" ? T.trafione : T.nietrafione} `;
      stan = `${ocena}${T.wyjasnienie.replace("{m}", liczba(s.zachod, 1))}`;
    }
    $("ozStan").textContent = stan;
    $("ozOpisModelu").textContent = T[`model_${model}`];
    for (const b of root.querySelectorAll("[data-oz-odp]")) b.setAttribute("aria-pressed", String(b.dataset.ozOdp === przewidywanie));
    for (const b of root.querySelectorAll("[data-oz-model]")) b.setAttribute("aria-pressed", String(b.dataset.ozModel === model));
  }
  function odswiez(ruch = false) { rysujBok(); rysujGore(); odczyty(); if (ruch) animuj(); else { const p = pozycjaKuli(przewidywanie === null ? 0 : 1); kula.setAttribute("cx", p.x); kula.setAttribute("cy", p.y); } }

  $("ozV0").addEventListener("input", (e) => { v0 = Number(e.target.value); odswiez(); });
  $("ozPhi").addEventListener("input", (e) => { phi = Number(e.target.value) * Math.PI / 180; odswiez(); });
  for (const b of root.querySelectorAll("[data-oz-odp]")) b.addEventListener("click", () => { przewidywanie = b.dataset.ozOdp; odswiez(true); });
  for (const b of root.querySelectorAll("[data-oz-model]")) b.addEventListener("click", () => { model = b.dataset.ozModel; if (przewidywanie === null) przewidywanie = "?"; odswiez(true); });
  $("ozStrzel").addEventListener("click", () => { if (przewidywanie === null) przewidywanie = "?"; odswiez(true); });
  odswiez();

  // ── Część 2: ryba i perła ──
  const rzeka = $("ozRzeka"), wRzeka = zrob("g"), perla = zrob("circle", { r: 4, fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": 1.5 });
  rzeka.append(wRzeka, perla);
  let rzut = 9, uklad = "ryba", tp = null;
  const LOKIEC = 11, POW = 150, RYBA0 = 300, PRAD = 1.6; // px na łokieć, y powierzchni, x ryby, łokcie na jednostkę czasu (nasze)
  function perlaW(u) {
    // u od 0 do 1: czas rzutu. Wysokość nad rybą rośnie i maleje symetrycznie.
    const h = rzut * 4 * u * (1 - u);
    const ponadWode = Math.max(0, h - PERLA.glebokosc);
    // Znos na zachód narasta, gdy perła jest w powietrzu; po powrocie do wody
    // perła opada pionowo (tak opisuje to druk).
    const doZnosu = PERLA.rzuty[rzut] || 0;
    const wPowietrzu = rzut > PERLA.glebokosc;
    let znos = 0;
    if (wPowietrzu) {
      const uWej = (1 - Math.sqrt(1 - PERLA.glebokosc / rzut)) / 2, uWyj = 1 - uWej;
      znos = doZnosu * Math.min(1, Math.max(0, (u - uWej) / (uWyj - uWej)));
    }
    const przes = uklad === "brzeg" ? PRAD * u * 4 : 0;
    return { x: RYBA0 + (przes - znos) * LOKIEC, y: POW + (PERLA.glebokosc - h) * LOKIEC, rybaX: RYBA0 + przes * LOKIEC, ponadWode };
  }
  function rysujRzeke(u) {
    wRzeka.replaceChildren();
    const p = perlaW(u);
    wRzeka.append(zrob("rect", { x: 20, y: POW, width: 520, height: PERLA.glebokosc * LOKIEC + 14, fill: "var(--verd)", "fill-opacity": 0.12 }));
    wRzeka.append(zrob("line", { x1: 20, y1: POW, x2: 540, y2: POW, stroke: "var(--verd)", "stroke-width": 2 }));
    wRzeka.append(zrob("text", { x: 26, y: POW - 6, class: "t dim" }, `← ${T.zachod}`));
    wRzeka.append(zrob("text", { x: 460, y: POW - 6, class: "t dim" }, `${T.wschod} →`));
    wRzeka.append(zrob("text", { x: 26, y: POW + 18, class: "t dim" }, uklad === "brzeg" ? T.pradBrzeg : T.pradRyba));
    const yr = POW + PERLA.glebokosc * LOKIEC;
    wRzeka.append(zrob("path", { d: `M${p.rybaX - 16},${yr} q16,-10 32,0 q-16,10 -32,0Z M${p.rybaX + 16},${yr} l8,-6 l0,12Z`, fill: "var(--ink)" }));
    wRzeka.append(zrob("line", { x1: p.rybaX, y1: yr, x2: p.rybaX, y2: POW - 10 * LOKIEC, stroke: "var(--rule-ster)", "stroke-dasharray": "3 4" }));
    for (let l = 0; l <= 20; l += 5) {
      const y = POW + (PERLA.glebokosc - l) * LOKIEC;
      wRzeka.append(zrob("text", { x: 556, y: y + 4, class: "t dim" }, `${l}`));
    }
    wRzeka.append(zrob("text", { x: 500, y: POW - 10 * LOKIEC - 10, class: "t dim" }, T.lokcie));
    const slad = [];
    for (let k = 0; k <= 40; k++) { const q = perlaW(u * k / 40); slad.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`); }
    wRzeka.append(zrob("polyline", { points: slad.join(" "), fill: "none", stroke: "var(--sun)", "stroke-width": 1.5 }));
    perla.setAttribute("cx", p.x); perla.setAttribute("cy", p.y);
  }
  function odczytyRzeki() {
    $("ozPerla").textContent = T.perla[String(rzut)];
    for (const b of root.querySelectorAll("[data-oz-rzut]")) b.setAttribute("aria-pressed", String(Number(b.dataset.ozRzut) === rzut));
    for (const b of root.querySelectorAll("[data-oz-uklad]")) b.setAttribute("aria-pressed", String(b.dataset.ozUklad === uklad));
  }
  function rzucaj() {
    odczytyRzeki();
    if (bezRuchu) { rysujRzeke(1); return; }
    tp = null;
    const krok = (t) => {
      if (tp === null) tp = t;
      const u = Math.min(1, (t - tp) / 2600);
      rysujRzeke(u);
      if (u < 1) klatka(krok);
    };
    klatka(krok);
  }
  for (const b of root.querySelectorAll("[data-oz-rzut]")) b.addEventListener("click", () => { rzut = Number(b.dataset.ozRzut); rzucaj(); });
  for (const b of root.querySelectorAll("[data-oz-uklad]")) b.addEventListener("click", () => { uklad = b.dataset.ozUklad; rzucaj(); });
  rysujRzeke(0); odczytyRzeki();
}
