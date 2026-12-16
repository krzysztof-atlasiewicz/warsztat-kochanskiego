// Przyrząd „Dwie równie”: kula leżąca między dwiema prostopadłymi równiami
// i pięć sposobów rozliczenia jej ciężaru.
//
// Źródła: „Acta Eruditorum” XI 1684, s. 511–513 (autor podpisany J. F. V.
// z Lukki) i VI 1685, s. 262–265 (odpowiedź Kochańskiego). Litery jak na
// rycinie ze s. 263: równia XC z wysokością XN i podstawą NC, równia CZ
// z wysokością ZO i podstawą CO, kula o środku I dotyka XC w F i CZ w H.
// Kąt XCZ jest prosty, więc nachylenia obu równi dają razem 90°.
//
// sinA = XN : XC (nachylenie XC), sinB = ZO : CZ (nachylenie CZ), B = 90° − A.
//  • Autor z Lukki: moment „na XC” to W·sinA, „na ZC” W·sinB; zakłada, że
//    razem dają cały ciężar, a wychodzi więcej — stąd jego wniosek, że prawo
//    równi pochyłej jest fałszywe.
//  • Kochański: na każdej równi ciężar całkowity dzieli się na część
//    „złamaną” (fracta) W·sin i „odłożoną” (deposita) W·(1 − sin); obie
//    równie liczy razem, więc całość to dwa ciężary i dzieli przez dwa.
//    Dla 3–4–5 i 12 uncji: 8 2/5 i 3 3/5, razem 12 (s. 264–265).
//  • G. G. L. (Leibniz), XI 1685, s. 501–505: na każdą równię działają dwie
//    przyczyny nacisku, „podtrzymanie” W·(1 − sin własnej równi) i „przejęcie”
//    W·sin drugiej równi. Razem dałyby dwa ciężary, więc stosuje „regułę
//    alternatywnych” i bierze połowę każdej: na XC W·((1 − sinA) + sinB)/2,
//    na ZC W·((1 − sinB) + sinA)/2. Dla 3–4–5: 3/5 i 2/5, dla 5–12–13: 10/13
//    i 3/13 ciężaru (s. 504).
//  • Vanni (autor z Lukki), „Investigatio momentorum”, Rzym 1693, prop. XLVIII,
//    s. 93: momenty staczania po obu równiach „simul sumpta per intellectum”
//    równają się momentowi całkowitemu, więc mają się jak kąty nachylenia, a nie
//    jak wysokości (za Cardanem). Na XC W·A/90°, na ZC W·B/90°, razem zawsze W.
//  • Dziś: nacisk na XC jest prostopadły do XC i wynosi W·cosA = W·sinB,
//    nacisk na CZ W·sinA. Jako liczby dają więcej niż W, jako wektory dokładnie W.

export const CIEZAR = 12; // uncji, „Asse uno, sive Unciis 12”

export function rachunki(katA, W = CIEZAR) {
  const sA = Math.sin(katA), sB = Math.cos(katA);
  const autor = { naXC: W * sA, naZC: W * sB };
  autor.razem = autor.naXC + autor.naZC;
  const kochanski = {
    fracta: W * (sA + sB) / 2,
    deposita: W * ((1 - sA) + (1 - sB)) / 2
  };
  kochanski.razem = kochanski.fracta + kochanski.deposita;
  const leibniz = { naXC: W * ((1 - sA) + sB) / 2, naZC: W * ((1 - sB) + sA) / 2 };
  leibniz.razem = leibniz.naXC + leibniz.naZC;
  const vanni = { naXC: W * katA / (Math.PI / 2), naZC: W * (Math.PI / 2 - katA) / (Math.PI / 2) };
  vanni.razem = vanni.naXC + vanni.naZC;
  const nXC = W * sB, nZC = W * sA;
  const dzis = { naXC: nXC, naZC: nZC, liczby: nXC + nZC, wektory: Math.hypot(nXC, nZC) };
  return { autor, kochanski, leibniz, vanni, dzis };
}

// Kąt nachylenia równi XC dla trójkąta o wysokości h i przeciwprostokątnej p.
export const katZBokow = (h, p) => Math.asin(h / p);

const SVGNS = "http://www.w3.org/2000/svg";

export default function init(root) {
  const T = JSON.parse(root.querySelector("[data-rw]").dataset.rw);
  const $ = (id) => root.querySelector(`#${id}`);
  const svg = $("rwRys");
  const liczba = (x, m = 2) => x.toFixed(m).replace(".", T.przecinek ? "," : ".");
  const st = (r) => r * 180 / Math.PI;

  let katA = katZBokow(3, 5);
  let przewidywanie = null;
  let sily = false;

  const C = { x: 300, y: 300 }, L = 230, R = 62;
  const kier = (a) => ({ x: Math.cos(a), y: -Math.sin(a) });
  const plus = (p, d, s) => ({ x: p.x + d.x * s, y: p.y + d.y * s });
  const zrob = (tag, at = {}) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(at)) el.setAttribute(k, v);
    return el;
  };
  const warstwa = zrob("g");
  svg.append(warstwa);

  function strzalka(g, z, do_, kolor) {
    g.append(zrob("line", { x1: z.x, y1: z.y, x2: do_.x, y2: do_.y, stroke: kolor, "stroke-width": 3 }));
    const a = Math.atan2(do_.y - z.y, do_.x - z.x), d = 9;
    const p1 = { x: do_.x - d * Math.cos(a - 0.4), y: do_.y - d * Math.sin(a - 0.4) };
    const p2 = { x: do_.x - d * Math.cos(a + 0.4), y: do_.y - d * Math.sin(a + 0.4) };
    g.append(zrob("path", { d: `M${do_.x},${do_.y}L${p1.x},${p1.y}L${p2.x},${p2.y}Z`, fill: kolor }));
  }
  function napis(g, p, t, dx = 0, dy = 0) {
    const el = zrob("text", { x: p.x + dx, y: p.y + dy, class: "t" });
    el.textContent = t;
    g.append(el);
  }

  function rysuj() {
    warstwa.replaceChildren();
    const A = katA, B = Math.PI / 2 - A;
    const dXC = kier(Math.PI - A), dCZ = kier(B);
    const X = plus(C, dXC, L), Z = plus(C, dCZ, L);
    const N = { x: X.x, y: C.y }, O = { x: Z.x, y: C.y };
    const I = plus(C, kier(3 * Math.PI / 4 - A), R * Math.SQRT2);
    const F = plus(C, dXC, R), H = plus(C, dCZ, R);
    warstwa.append(zrob("line", { x1: 40, y1: C.y, x2: 560, y2: C.y, stroke: "var(--rule-ster)", "stroke-width": 1.2, "stroke-dasharray": "4 4" }));
    warstwa.append(zrob("path", { d: `M${N.x},${N.y}L${X.x},${X.y}L${C.x},${C.y}Z`, fill: "var(--plate)", stroke: "var(--ink)", "stroke-width": 1.6 }));
    warstwa.append(zrob("path", { d: `M${O.x},${O.y}L${Z.x},${Z.y}L${C.x},${C.y}Z`, fill: "var(--plate)", stroke: "var(--ink)", "stroke-width": 1.6 }));
    warstwa.append(zrob("circle", { cx: I.x, cy: I.y, r: R, fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": 2 }));
    for (const p of [I, F, H]) warstwa.append(zrob("circle", { cx: p.x, cy: p.y, r: 3.5, fill: "var(--ink)" }));
    napis(warstwa, X, "X", -16, -4); napis(warstwa, N, "N", -16, 18); napis(warstwa, C, "C", -5, 22);
    napis(warstwa, O, "O", 6, 18); napis(warstwa, Z, "Z", 6, -4); napis(warstwa, I, "I", 6, -6);
    napis(warstwa, F, "F", -18, 14); napis(warstwa, H, "H", 8, 14);
    if (sily) {
      const r = rachunki(A), skala = 6;
      strzalka(warstwa, I, { x: I.x, y: I.y + CIEZAR * skala }, "var(--ink)");
      const nF = { x: (I.x - F.x) / R, y: (I.y - F.y) / R }, nH = { x: (I.x - H.x) / R, y: (I.y - H.y) / R };
      strzalka(warstwa, F, plus(F, nF, r.dzis.naXC * skala), "var(--verd)");
      strzalka(warstwa, H, plus(H, nH, r.dzis.naZC * skala), "var(--sun)");
    }
  }

  function odczyty() {
    const r = rachunki(katA);
    const wid = przewidywanie !== null;
    $("rwKatA").textContent = `${liczba(st(katA), 1)}°`;
    $("rwKatB").textContent = `${liczba(90 - st(katA), 1)}°`;
    $("rwWagaXC").textContent = wid ? `${liczba(r.dzis.naXC)} ${T.uncji}` : "—";
    $("rwWagaZC").textContent = wid ? `${liczba(r.dzis.naZC)} ${T.uncji}` : "—";
    $("rwWagiRazem").textContent = wid ? `${liczba(r.dzis.liczby)} ${T.uncji}` : "—";
    $("rwAutorXC").textContent = liczba(r.autor.naXC);
    $("rwAutorZC").textContent = liczba(r.autor.naZC);
    $("rwAutorRazem").textContent = liczba(r.autor.razem);
    $("rwKochFracta").textContent = liczba(r.kochanski.fracta);
    $("rwKochDeposita").textContent = liczba(r.kochanski.deposita);
    $("rwKochRazem").textContent = liczba(r.kochanski.razem);
    $("rwLeibXC").textContent = liczba(r.leibniz.naXC);
    $("rwLeibZC").textContent = liczba(r.leibniz.naZC);
    $("rwLeibRazem").textContent = liczba(r.leibniz.razem);
    $("rwVanniXC").textContent = liczba(r.vanni.naXC);
    $("rwVanniZC").textContent = liczba(r.vanni.naZC);
    $("rwVanniRazem").textContent = liczba(r.vanni.razem);
    $("rwDzisXC").textContent = liczba(r.dzis.naXC);
    $("rwDzisZC").textContent = liczba(r.dzis.naZC);
    $("rwDzisLiczby").textContent = liczba(r.dzis.liczby);
    $("rwDzisWektory").textContent = liczba(r.dzis.wektory);
    $("rwTabela").hidden = !wid;
    let stan = T.przewidz;
    if (wid) {
      const wiecej = r.dzis.liczby > CIEZAR + 0.005;
      const trafione = (przewidywanie === "wiecej" && wiecej) || (przewidywanie === "rowno" && !wiecej);
      stan = `${trafione ? T.trafione : T.nietrafione} ${T.wyjasnienie.replace("{suma}", liczba(r.dzis.liczby))}`;
    }
    $("rwStan").textContent = stan;
    for (const b of root.querySelectorAll("[data-rw-odp]")) b.setAttribute("aria-pressed", String(b.dataset.rwOdp === przewidywanie));
    $("rwSily").setAttribute("aria-pressed", String(sily));
    const druk = Math.abs(katA - katZBokow(3, 5)) < 1e-6;
    $("rwDruk").hidden = !druk || !wid;
    for (const b of root.querySelectorAll("[data-rw-trojkat]")) {
      const [h, p] = b.dataset.rwTrojkat.split(",").map(Number);
      b.setAttribute("aria-pressed", String(Math.abs(katA - katZBokow(h, p)) < 1e-6));
    }
  }

  function odswiez() { rysuj(); odczyty(); }

  $("rwKat").addEventListener("input", (e) => { katA = Number(e.target.value) * Math.PI / 180; odswiez(); });
  for (const b of root.querySelectorAll("[data-rw-trojkat]")) b.addEventListener("click", () => {
    const [h, p] = b.dataset.rwTrojkat.split(",").map(Number);
    katA = katZBokow(h, p);
    $("rwKat").value = st(katA).toFixed(2);
    odswiez();
  });
  for (const b of root.querySelectorAll("[data-rw-odp]")) b.addEventListener("click", () => { przewidywanie = b.dataset.rwOdp; odswiez(); });
  $("rwSily").addEventListener("click", () => { sily = !sily; odswiez(); });
  $("rwKat").value = st(katA).toFixed(2);
  odswiez();
}
