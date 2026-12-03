// Przyrząd „Perpetuum mobile”: trzy projekty z epoki i bilans energii.
// Każdy model jest nasz: liczy dzisiejszą mechaniką to, co autorzy z epoki
// opisali słowami. Wspólna zasada: siła ciężkości i siła magnesu mają
// potencjał, więc praca na zamkniętej drodze jest zerowa, a tarcie zabiera
// resztę. Model niczego nie „udowadnia” w imieniu autorów; pokazuje, gdzie
// ucieka energia.

const G = 9.81;
const SVGNS = "http://www.w3.org/2000/svg";

// ── koło z ciężarami na przegubach ────────────────────────────────────────
// Ciężar wisi na ramieniu przegubowo osadzonym na obwodzie. Ramię może się
// odchylać od kierunku promienia tylko w jedną stronę (do oporu), a ciężar
// zajmuje najniższe położenie, na jakie pozwala ogranicznik. Położenia zależą
// więc wyłącznie od kąta koła — a wtedy energia potencjalna jest funkcją kąta
// i po pełnym obrocie wraca do tej samej wartości.
export const KOLO = { n: 40, m: 50 * 0.4536, R: 14 * 0.3048 / 2, a: 0.3048, zakres: (160 * Math.PI) / 180 };

function katRamienia(fi, zakres) {
  // kąt bezwzględny ramienia; dozwolone δ = ψ − fi ∈ [−zakres, 0].
  // Ciężar zajmuje najniższe położenie w tym przedziale: pionowo w dół, jeśli
  // ogranicznik na to pozwala, a jeśli nie, przy tym końcu, który leży niżej.
  // Tak dobrane położenie zmienia się z kątem koła w sposób ciągły.
  let d = -Math.PI / 2 - fi;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  for (const k of [d, d - 2 * Math.PI]) if (k <= 0 && k >= -zakres) return fi + k;
  const a = fi, b = fi - zakres;
  return Math.sin(a) < Math.sin(b) ? a : b;
}

export function polozeniaKola(theta, k = KOLO) {
  const out = [];
  for (let i = 0; i < k.n; i++) {
    const fi = theta + (2 * Math.PI * i) / k.n;
    const hx = k.R * Math.cos(fi), hy = k.R * Math.sin(fi);
    const psi = katRamienia(fi, k.zakres);
    out.push({ hx, hy, x: hx + k.a * Math.cos(psi), y: hy + k.a * Math.sin(psi) });
  }
  return out;
}

export const energiaKola = (theta, k = KOLO) =>
  polozeniaKola(theta, k).reduce((s, p) => s + k.m * G * p.y, 0);

// Moment liczony wprost z ramion dźwigni: Σ m·g·x (dodatni obraca w prawo,
// czyli zgodnie ze wskazówkami zegara przy osi x w prawo i y w górę).
export function momentyKola(theta, k = KOLO) {
  let prawa = 0, lewa = 0, nP = 0, nL = 0;
  for (const p of polozeniaKola(theta, k)) {
    const m = k.m * G * p.x;
    if (p.x >= 0) { prawa += m; nP++; } else { lewa -= m; nL++; }
  }
  return { prawa, lewa, nP, nL };
}

// Praca ciężarów na pełny obrót: całka momentu po kącie. Liczona numerycznie
// z energii, wychodzi zero z dokładnością rachunku.
export function pracaNaObrot(k = KOLO, krokow = 720) {
  return energiaKola(0, k) - energiaKola(-2 * Math.PI, k);
}

// ── pochylnia z magnesem ──────────────────────────────────────────────────
// Droga zamknięta: kula idzie pochylnią w górę ku magnesowi, wpada w otwór
// i rynną pod spodem wraca do podnóża. Energia potencjalna to ciężkość plus
// przyciąganie magnesu −k/r. Obie siły mają potencjał, więc na pełnym
// okrążeniu ich praca jest zerowa.
export const POCHYLNIA = { m: 0.05, L: 1, alfa: (30 * Math.PI) / 180, magnes: { x: 0.95, y: 0.62 }, otwor: 0.82 };

export function punktDrogi(u, p = POCHYLNIA) {
  // u ∈ [0, 1): pierwsza połowa to pochylnia, druga to rynna powrotna
  const u1 = ((u % 1) + 1) % 1;
  const sx = p.L * Math.cos(p.alfa), sy = p.L * Math.sin(p.alfa);
  if (u1 < 0.5) {
    const s = (u1 / 0.5) * p.otwor;
    return { x: s * sx, y: s * sy };
  }
  const t = (u1 - 0.5) / 0.5;
  const x0 = p.otwor * sx, y0 = p.otwor * sy;
  // rynna: łuk pod pochylnią, opadający bez przerwy aż do podnóża, które
  // jest najniższym punktem drogi
  return { x: x0 * (1 - t), y: y0 * (1 - t) ** 2 };
}

export function energiaPochylni(u, sila, p = POCHYLNIA) {
  const q = punktDrogi(u, p);
  const r = Math.max(0.03, Math.hypot(p.magnes.x - q.x, p.magnes.y - q.y));
  return p.m * G * q.y - sila / r;
}

// ── młyn wodny ze śrubą Archimedesa ───────────────────────────────────────
// Woda z górnego koryta spada na koło, koło kręci śrubą, śruba podnosi wodę
// z powrotem. Na każdy litr, który spadł, wraca sprawnośćKoła × sprawnośćŚruby
// litra, pomniejszone o to, co zabiera mielenie.
export function obiegMlyna({ kolo, sruba, mielenie }) {
  const wraca = Math.max(0, kolo * sruba - mielenie);
  return { wraca, traci: 1 - wraca };
}

// ── pulpit ────────────────────────────────────────────────────────────────
export default function init(root) {
  const $ = (id) => root.querySelector(`#${id}`);
  const svg = $("pmRys");
  const E = JSON.parse(root.querySelector("[data-pm]").dataset.pm);
  const pl = (x, d = 0) => x.toFixed(d).replace(".", E.przecinek ? "," : ".");
  let tryb = "kolo", anim = 0, stan = {};

  const el = (nazwa, atr = {}) => {
    const e = document.createElementNS(SVGNS, nazwa);
    for (const [k, v] of Object.entries(atr)) e.setAttribute(k, v);
    return e;
  };

  function rysujKolo() {
    svg.replaceChildren();
    const s = 46, cx = 210, cy = 170;
    const g = el("g");
    g.append(el("circle", { cx, cy, r: KOLO.R * s, fill: "none", stroke: "var(--ink)", "stroke-width": 1.4 }));
    g.append(el("line", { x1: cx, y1: 20, x2: cx, y2: 320, stroke: "var(--rule-soft)", "stroke-dasharray": "4 4" }));
    for (const p of polozeniaKola(stan.theta)) {
      g.append(el("line", { x1: cx + p.hx * s, y1: cy - p.hy * s, x2: cx + p.x * s, y2: cy - p.y * s, stroke: "var(--ink-soft)", "stroke-width": 1 }));
      g.append(el("circle", { cx: cx + p.x * s, cy: cy - p.y * s, r: 4.2, fill: p.x >= 0 ? "var(--sun)" : "var(--verd)" }));
    }
    g.append(el("circle", { cx, cy, r: 5, fill: "var(--ink)" }));
    svg.append(g);
    const m = momentyKola(stan.theta);
    $("pmA").textContent = `${m.nL} / ${m.nP}`;
    $("pmB").textContent = `${pl(m.lewa)} / ${pl(m.prawa)} N·m`;
    $("pmBilans").textContent = `${pl(Math.abs(pracaNaObrot()), 0)} J`;
    $("pmStan").textContent = `${pl(stan.omega * 60 / (2 * Math.PI), 1)} ${E.obrMin}`;
  }

  function krokKolo(dt) {
    const I = KOLO.n * KOLO.m * KOLO.R ** 2;
    const h = 1e-3;
    const tau = -(energiaKola(stan.theta + h) - energiaKola(stan.theta - h)) / (2 * h);
    stan.omega += ((tau - 40 * stan.omega) / I) * dt;
    stan.theta += stan.omega * dt;
  }

  function rysujPochylnie() {
    svg.replaceChildren();
    const s = 300, ox = 50, oy = 290;
    const g = el("g");
    let d = "";
    for (let i = 0; i <= 100; i++) {
      const q = punktDrogi(i / 100 * 0.999);
      d += `${i ? "L" : "M"}${ox + q.x * s},${oy - q.y * s}`;
    }
    g.append(el("path", { d, fill: "none", stroke: "var(--ink)", "stroke-width": 1.4 }));
    const M = POCHYLNIA.magnes;
    g.append(el("rect", { x: ox + M.x * s - 12, y: oy - M.y * s - 12, width: 24, height: 24, fill: "var(--sun)" }));
    const q = punktDrogi(stan.u);
    g.append(el("circle", { cx: ox + q.x * s, cy: oy - q.y * s, r: 7, fill: "var(--verd)" }));
    svg.append(g);
    const ep = (u) => energiaPochylni(u, stan.sila);
    const U = ep(stan.u), K = 0.5 * POCHYLNIA.m * stan.v ** 2;
    $("pmA").textContent = `${pl(stan.okrazenia, 0)}`;
    $("pmB").textContent = `${pl(Math.max(0, stan.E0 - U - K) * 1000, 1)} mJ`;
    $("pmBilans").textContent = `${pl(Math.abs(ep(0) - ep(0.9999)) * 1000, 1)} mJ`;
    $("pmStan").textContent = Math.abs(stan.v) < 0.01 ? E.stoi : E.toczySie;
  }

  function krokPochylnia(dt) {
    // ruch wzdłuż parametru drogi z długością łuku przybliżoną różnicowo
    const h = 1e-4;
    const a = punktDrogi(stan.u), b = punktDrogi(stan.u + h);
    const ds = Math.hypot(b.x - a.x, b.y - a.y) / h;
    // tuż za podnóżem różnica wsteczna sięgałaby końca rynny, za zapadką
    const lewy = stan.u - Math.floor(stan.u) < h ? stan.u : stan.u - h;
    const F = -(energiaPochylni(stan.u + h, stan.sila) - energiaPochylni(lewy, stan.sila)) / (stan.u + h - lewy) / ds;
    stan.v += (F / POCHYLNIA.m - 0.6 * stan.v) * dt;
    const przed = stan.u;
    stan.u += (stan.v * dt) / ds;
    // u podnóża rynna kończy się zapadką: kula nie wjedzie w nią od dołu,
    // a uderzenie w zapadkę tylko zabiera energię
    if (stan.u < Math.floor(przed)) { stan.u = Math.floor(przed); stan.v = Math.max(0, stan.v); }
    if (Math.floor(stan.u) > Math.floor(przed)) stan.okrazenia++;
  }

  function rysujMlyn() {
    svg.replaceChildren();
    const g = el("g");
    const { wraca } = obiegMlyna(stan.mlyn);
    const plynie = stan.poziom > 0.001;
    // dolny zbiornik, z którego śruba czerpie
    g.append(el("rect", { x: 20, y: 285, width: 390, height: 30, fill: "var(--verd)", opacity: 0.35 }));
    g.append(el("line", { x1: 20, y1: 285, x2: 410, y2: 285, stroke: "var(--ink)" }));
    // górne koryto
    const H = 90 * stan.poziom;
    g.append(el("rect", { x: 30, y: 30, width: 130, height: 90, fill: "none", stroke: "var(--ink)" }));
    g.append(el("rect", { x: 30, y: 120 - H, width: 130, height: H, fill: "var(--verd)", opacity: 0.6 }));
    // strumień na koło
    if (plynie) g.append(el("path", { d: "M160,112 L262,112 L282,152", fill: "none", stroke: "var(--verd)", "stroke-width": 5, opacity: 0.7 }));
    // koło wodne
    g.append(el("circle", { cx: 300, cy: 212, r: 60, fill: "none", stroke: "var(--ink)", "stroke-width": 1.4 }));
    for (let i = 0; i < 8; i++) {
      const f = stan.kat + (i * Math.PI) / 4;
      g.append(el("line", { x1: 300, y1: 212, x2: 300 + 60 * Math.cos(f), y2: 212 + 60 * Math.sin(f), stroke: "var(--ink-soft)" }));
    }
    // śruba Archimedesa: rura od dolnego zbiornika do koryta, zwoje biegną z obrotem
    const A = { x: 190, y: 300 }, B = { x: 120, y: 60 };
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), nx = -dy / L * 12, ny = dx / L * 12;
    g.append(el("line", { x1: A.x + nx, y1: A.y + ny, x2: B.x + nx, y2: B.y + ny, stroke: "var(--ink)" }));
    g.append(el("line", { x1: A.x - nx, y1: A.y - ny, x2: B.x - nx, y2: B.y - ny, stroke: "var(--ink)" }));
    const zwoje = 9, faza = ((stan.kat / (2 * Math.PI)) % 1 + 1) % 1;
    for (let k = 0; k < zwoje; k++) {
      const s = (k + faza) / zwoje, s2 = Math.min(1, s + 0.6 / zwoje);
      g.append(el("line", { x1: A.x + dx * s + nx, y1: A.y + dy * s + ny, x2: A.x + dx * s2 - nx, y2: A.y + dy * s2 - ny, stroke: "var(--ink-soft)" }));
    }
    // wał od koła do śruby
    g.append(el("line", { x1: 300, y1: 212, x2: A.x + dx * 0.45, y2: A.y + dy * 0.45, stroke: "var(--rule-soft)", "stroke-dasharray": "4 4" }));
    svg.append(g);
    $("pmA").textContent = `${pl(wraca * 100, 0)} %`;
    $("pmB").textContent = `${pl(stan.poziom * 100, 0)} %`;
    $("pmBilans").textContent = `${pl((1 - wraca) * 100, 0)} %`;
    $("pmStan").textContent = stan.poziom <= 0.001 ? E.pusto : E.plynie;
  }

  function krokMlyn(dt) {
    const { wraca } = obiegMlyna(stan.mlyn);
    if (stan.poziom > 0) {
      stan.poziom = Math.max(0, stan.poziom - 0.02 * (1 - wraca) * dt);
      stan.kat += dt * 2;
    }
  }

  const TRYBY = {
    kolo: { start: () => ({ theta: 0, omega: 2.5 }), krok: krokKolo, rysuj: rysujKolo },
    magnes: { start: () => { const s = { u: 0, v: 0, okrazenia: 0, sila: stan.sila ?? Number($("pmSila").value) / 100 }; s.E0 = energiaPochylni(0, s.sila) + 0.5 * POCHYLNIA.m * s.v ** 2; return s; }, krok: krokPochylnia, rysuj: rysujPochylnie },
    sruba: { start: () => ({ poziom: 1, kat: 0, mlyn: odczytMlyna() }), krok: krokMlyn, rysuj: rysujMlyn }
  };

  function odczytMlyna() {
    return { kolo: Number($("pmKolo").value) / 100, sruba: Number($("pmSruba").value) / 100, mielenie: $("pmMiel").checked ? 0.1 : 0 };
  }

  function ustawTryb(t) {
    tryb = t;
    for (const b of root.querySelectorAll("[data-tryb-pm]")) b.setAttribute("aria-pressed", b.dataset.trybPm === t ? "true" : "false");
    for (const p of root.querySelectorAll("[data-panel-pm]")) p.hidden = p.dataset.panelPm !== t;
    for (const [k, v] of Object.entries(E.etykiety[t])) { const x = $(k); if (x) x.textContent = v; }
    stan = TRYBY[t].start();
    TRYBY[t].rysuj();
  }

  function petla(ts) {
    if (!petla.ost) petla.ost = ts;
    const dt = Math.min(0.05, (ts - petla.ost) / 1000);
    petla.ost = ts;
    for (let i = 0; i < 10; i++) TRYBY[tryb].krok(dt / 10);
    TRYBY[tryb].rysuj();
    anim = requestAnimationFrame(petla);
  }

  for (const b of root.querySelectorAll("[data-tryb-pm]")) b.addEventListener("click", () => ustawTryb(b.dataset.trybPm));
  $("pmPusc").addEventListener("click", () => {
    cancelAnimationFrame(anim); petla.ost = 0;
    stan = TRYBY[tryb].start();
    if (typeof requestAnimationFrame === "function") anim = requestAnimationFrame(petla);
  });
  $("pmSila").addEventListener("input", () => { stan.sila = Number($("pmSila").value) / 100; $("pmSilaO").textContent = $("pmSila").value; if (tryb === "magnes") TRYBY.magnes.rysuj(); });
  for (const id of ["pmKolo", "pmSruba", "pmMiel"]) $(id).addEventListener("input", () => {
    $("pmKoloO").textContent = `${$("pmKolo").value} %`; $("pmSrubaO").textContent = `${$("pmSruba").value} %`;
    if (tryb === "sruba") { stan.mlyn = odczytMlyna(); TRYBY.sruba.rysuj(); }
  });
  ustawTryb("kolo");
}
