// Przyrząd „Dwie średnie”: mechaniczne wyznaczanie dwóch średnich
// proporcjonalnych według Kochańskiego, „Acta Eruditorum” 1682, s. 235–236
// (Propositio III „duobus tantum digitis” i Propositio IV „una Circini
// apertura”, tablica XII, figury 6 i 7).
//
// Geometria (Propositio II, s. 234): w półkolu na średnicy AC cięciwa AD
// tworzy z AC kąt θ; DE jest prostopadła do AC, a EF prostopadła do AD.
// Wtedy AF : AE = AE : AD = AD : AC = cos θ, czyli cztery odcinki stoją
// w ciągłej proporcji. Kursor na linijce AZ stoi w odległości AF = AB od A
// i opada prostopadle do linijki; konstrukcja jest trafiona, gdy kursor
// przecina AC dokładnie w stopie pionu z D.

// Kąt, przy którym kursor trafia w stopę pionu: cos³θ = AB / AC.
export const katTrafienia = (stosunek) => Math.acos(Math.cbrt(1 / stosunek));

// Cztery odcinki ciągłej proporcji przy AB = 1 i AC = stosunek.
export const srednie = (stosunek) => {
  const q = Math.cbrt(stosunek);
  return { AB: 1, AE: q, AD: q * q, AC: stosunek };
};

// Położenie punktów rysunku dla kąta θ. A w początku układu, AC wzdłuż osi x
// (w prawo), półkole nad AC (oś y w górę). AF = AB = ac / stosunek.
export function uklad(stosunek, theta, ac = 1) {
  const c = Math.cos(theta), s = Math.sin(theta);
  const ad = ac * c;
  const D = { x: ad * c, y: ad * s };
  const ePion = D.x;                 // stopa pionu z D na AC
  const af = ac / stosunek;
  const F = { x: af * c, y: af * s };
  const eKursor = af / c;            // gdzie kursor (prostopadły do AZ w F) tnie AC
  return { D, F, ePion, eKursor, roznica: eKursor - ePion, ad, af };
}

const SVGNS = "http://www.w3.org/2000/svg";

export default function init(root) {
  const $ = (id) => root.querySelector(`#${id}`);
  const T = JSON.parse(root.querySelector("[data-ds]").dataset.ds);
  const svg = $("dsRys");
  // Skala rysunku: A w (70, 330), AC = 460 jednostek viewBoksa.
  const A = { x: 70, y: 330 }, AC = 460;
  const P = (p) => ({ x: A.x + p.x, y: A.y - p.y });
  const ustaw = (id, at) => { const el = $(id); if (el) for (const [k, v] of Object.entries(at)) el.setAttribute(k, v); };
  const liczba = (x, m = 4) => x.toFixed(m).replace(".", T.przecinek ? "," : ".");

  let stosunek = Number($("dsStosunek").value);
  let theta = Number($("dsKat").value) * Math.PI / 180;
  let wersja = "pion";

  function rysuj() {
    const u = uklad(stosunek, theta, AC);
    const c = Math.cos(theta), s = Math.sin(theta);
    const D = P(u.D), F = P(u.F);
    const C = { x: A.x + AC, y: A.y }, O = { x: A.x + AC / 2, y: A.y };
    const Bp = { x: A.x + u.af, y: A.y };
    // Linijka AZ: od A przez D, trochę dalej niż promień.
    const dl = AC * 0.98;
    const Z = P({ x: dl * c, y: dl * s });
    // Kursor FY: prostopadły do AZ w F, opada poniżej AC.
    const dlK = u.af * Math.tan(theta) + 45;
    const Y = { x: F.x + dlK * s, y: F.y + dlK * c };
    const Ek = { x: A.x + u.eKursor, y: A.y };
    const Ep = { x: A.x + u.ePion, y: A.y };
    ustaw("dsAC", { x1: A.x, y1: A.y, x2: C.x, y2: C.y });
    ustaw("dsLuk", { d: `M ${A.x} ${A.y} A ${AC / 2} ${AC / 2} 0 0 1 ${C.x} ${C.y}` });
    ustaw("dsAZ", { x1: A.x, y1: A.y, x2: Z.x, y2: Z.y });
    ustaw("dsFY", { x1: F.x, y1: F.y, x2: Y.x, y2: Y.y });
    ustaw("dsDE", { x1: D.x, y1: D.y, x2: D.x, y2: A.y + 46 });
    ustaw("dsCiezar", { cx: D.x, cy: A.y + 52 });
    ustaw("dsPtD", { cx: D.x, cy: D.y });
    ustaw("dsPtF", { cx: F.x, cy: F.y });
    ustaw("dsPtB", { cx: Bp.x, cy: Bp.y });
    ustaw("dsPtEk", { cx: Ek.x, cy: Ek.y });
    ustaw("dsPtEp", { cx: Ep.x, cy: Ep.y });
    ustaw("dsLD", { x: D.x - 4, y: D.y - 14 });
    ustaw("dsLF", { x: F.x - 22, y: F.y - 4 });
    ustaw("dsLB", { x: Bp.x - 5, y: A.y + 24 });
    ustaw("dsLE", { x: Ep.x + 6, y: A.y + 24 });
    ustaw("dsLC", { x: C.x - 5, y: A.y + 24 });
    ustaw("dsLZ", { x: Z.x + 6, y: Z.y });
    ustaw("dsLY", { x: Y.x + 6, y: Y.y + 4 });
    // Propositio IV: cyrkiel z nóżką w O, ramię OD; równoległobok KLMN
    // z bokiem KL nieruchomym, a MN przesuwanym i zawsze prostopadłym do AC.
    ustaw("dsOD", { x1: O.x, y1: O.y, x2: D.x, y2: D.y });
    ustaw("dsPtO", { cx: O.x, cy: O.y });
    ustaw("dsLO", { x: O.x + 6, y: A.y - 10 });
    const kx = A.x - 40;
    ustaw("dsKL", { x1: kx, y1: A.y - 250, x2: kx, y2: A.y + 60 });
    ustaw("dsMN", { x1: D.x, y1: A.y - 250, x2: D.x, y2: A.y + 60 });
    ustaw("dsKM", { x1: kx, y1: A.y - 245, x2: D.x, y2: A.y - 245 });
    ustaw("dsLN", { x1: kx, y1: A.y + 45, x2: D.x, y2: A.y + 45 });
    for (const el of root.querySelectorAll("[data-ds-wersja]"))
      el.setAttribute("opacity", el.dataset.dsWersja === wersja ? "1" : "0");

    const trafione = Math.abs(u.roznica) < 1;
    $("dsPtEk").setAttribute("fill", trafione ? "var(--verd)" : "var(--sun)");
    $("dsLuz").setAttribute("opacity", trafione ? "0" : "1");
    ustaw("dsLuz", { x1: Ep.x, y1: A.y + 8, x2: Ek.x, y2: A.y + 8 });

    // Odczyty: odcinki w jednostkach AB, na żywo dla ustawionego kąta.
    const ab = u.af;
    const AE = u.ePion / ab, AD = u.ad / ab, ACw = AC / ab;
    $("dsKatO").textContent = `${liczba(theta * 180 / Math.PI, 1)}°`;
    $("dsAE").textContent = liczba(AE);
    $("dsAD").textContent = liczba(AD);
    $("dsIlorazy").textContent = [AE / 1, AD / AE, ACw / AD].map((x) => liczba(x, 3)).join(" · ");
    $("dsStan").textContent = trafione ? T.trafione : (u.roznica > 0 ? T.zaDaleko : T.zaBlisko);
    szesciany(trafione ? AE : null);
  }

  // Dwa sześciany: na AB i na AE. Objętość drugiego liczona z odczytu.
  function szesciany(ae) {
    const g = $("dsSzesciany");
    g.replaceChildren();
    const rys = (x0, a, etykieta) => {
      const k = a * 0.5;
      const pkt = (x, y) => `${x0 + x},${200 - y}`;
      const sciany = [
        [[0, 0], [a, 0], [a, a], [0, a]],
        [[0, a], [a, a], [a + k, a + k], [k, a + k]],
        [[a, 0], [a + k, k], [a + k, a + k], [a, a]]
      ];
      sciany.forEach((sc, i) => {
        const p = document.createElementNS(SVGNS, "polygon");
        p.setAttribute("points", sc.map(([x, y]) => pkt(x, y)).join(" "));
        p.setAttribute("fill", ["var(--plate)", "var(--rule-soft)", "var(--rule)"][i]);
        p.setAttribute("stroke", "var(--ink)");
        p.setAttribute("stroke-width", "1.2");
        g.append(p);
      });
      const t = document.createElementNS(SVGNS, "text");
      t.setAttribute("class", "t");
      t.setAttribute("x", x0);
      t.setAttribute("y", 228);
      t.textContent = etykieta;
      g.append(t);
    };
    const bok = 55;
    rys(40, bok, T.szescianAB);
    if (ae) rys(260, bok * ae, `${T.szescianAE} ${liczba(ae ** 3, 3)}`);
    $("dsObjetosc").textContent = ae ? liczba(ae ** 3, 3) : "—";
  }

  // Przeciąganie punktu D po łuku: kąt wynika z położenia wskaźnika względem A.
  const doKata = (ev) => {
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    const m = svg.getScreenCTM();
    if (!m) return;
    const q = pt.matrixTransform(m.inverse());
    const t = Math.atan2(A.y - q.y, q.x - A.x);
    theta = Math.min(Math.max(t, 0.02), Math.PI / 2 - 0.02);
    $("dsKat").value = (theta * 180 / Math.PI).toFixed(1);
    rysuj();
  };
  let ciagnie = false;
  const uchwyt = $("dsPtD");
  uchwyt.style.touchAction = "none";
  uchwyt.addEventListener("pointerdown", (ev) => { ciagnie = true; uchwyt.setPointerCapture?.(ev.pointerId); });
  uchwyt.addEventListener("pointermove", (ev) => { if (ciagnie) doKata(ev); });
  uchwyt.addEventListener("pointerup", () => { ciagnie = false; });
  uchwyt.addEventListener("pointercancel", () => { ciagnie = false; });

  $("dsKat").addEventListener("input", () => { theta = Number($("dsKat").value) * Math.PI / 180; rysuj(); });
  $("dsStosunek").addEventListener("input", () => {
    stosunek = Number($("dsStosunek").value);
    $("dsStosunekO").textContent = `${liczba(stosunek, 1)} : 1`;
    rysuj();
  });
  $("dsDopasuj").addEventListener("click", () => {
    theta = katTrafienia(stosunek);
    $("dsKat").value = (theta * 180 / Math.PI).toFixed(1);
    rysuj();
  });
  for (const b of root.querySelectorAll("[data-ds-tryb]")) {
    b.addEventListener("click", () => {
      wersja = b.dataset.dsTryb;
      for (const x of root.querySelectorAll("[data-ds-tryb]"))
        x.setAttribute("aria-pressed", String(x === b));
      $("dsOpisWersji").textContent = T.wersje[wersja];
      rysuj();
    });
  }
  $("dsStosunekO").textContent = `${liczba(stosunek, 1)} : 1`;
  $("dsOpisWersji").textContent = T.wersje[wersja];
  rysuj();
}
