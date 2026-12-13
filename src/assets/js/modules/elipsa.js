// Przyrząd „Mirabilia chronometrica”: wskazówka zegara, która obiega elipsę.
//
// Źródło: Caspar Schott, „Technica curiosa”, Norymberga 1664, księga IX,
// propozycja XVII, s. 655–657, rycina: Iconismus VI, fig. 26. Według s. 655
// sposób wywodzi się z cyrkla Guidobalda del Monte do kreślenia elips.
//
// Budowa według s. 656: w płycie tarczy okrągły otwór o promieniu r ze
// środkiem N i czterema wycięciami pod kątem prostym. Ukryty krążek obraca się
// razem z kołem dobowym zegaru. Widoczny krążek ma środek na obwodzie otworu
// (czyli w odległości r od N) i dwa kołki I, N odległe o średnicę otworu, które
// chodzą w wycięciach. Wskazówka P siedzi na widocznym krążku.
//
// Rachunek (nasz): kołek pionowy w (0, 2r·sinφ), poziomy w (2r·cosφ, 0),
// środek widocznego krążka w połowie między nimi, (r·cosφ, r·sinφ). Punkt
// wskazówki w odległości d od środka krążka, na linii kołków, za kołkiem
// pionowym: P = ((r − d)·cosφ, (r + d)·sinφ). To elipsa o półosiach |d − r|
// (pozioma) i d + r (pionowa). Kąt φ rośnie jednostajnie z czasem, więc
// godziny przypadają co 30° kąta φ, ale łuki między nimi są nierówne: „horae 12
// spatiis inaequalibus distinctae, quae tamen aequali tempore … conficiuntur”
// (s. 657). Przy d > r wskazówka idzie w przeciwną stronę niż ukryty krążek,
// jak pisze druk.

export const GODZIN = 12;

// Położenie części mechanizmu dla kąta φ (radiany) ukrytego krążka.
export function polozenie(phi, r, d) {
  const c = Math.cos(phi), s = Math.sin(phi);
  return {
    srodek: { x: r * c, y: r * s },
    kolekPion: { x: 0, y: 2 * r * s },
    kolekPoz: { x: 2 * r * c, y: 0 },
    wskazowka: { x: (r - d) * c, y: (r + d) * s },
    obrotKrazka: Math.PI - phi // kierunek linii kołków
  };
}

// Kąt φ dla godziny h (0 = XII na górze); przy d > r rośnie razem z h.
export function katGodziny(h, d, r) {
  const znak = d > r ? 1 : -1;
  return Math.PI / 2 + znak * (2 * Math.PI * h) / GODZIN;
}

// Długość łuku elipsy dla φ od φ1 do φ2 (całkowanie Simpsona).
export function luk(phi1, phi2, r, d, n = 400) {
  const a = r - d, b = r + d;
  const f = (p) => Math.hypot(a * Math.sin(p), b * Math.cos(p));
  const h = (phi2 - phi1) / n;
  let s = f(phi1) + f(phi2);
  for (let i = 1; i < n; i++) s += f(phi1 + i * h) * (i % 2 ? 4 : 2);
  return Math.abs((s * h) / 3);
}

// Łuki dwunastu godzin: [od godziny h do h+1].
export function lukiGodzin(r, d) {
  const out = [];
  for (let h = 0; h < GODZIN; h++) out.push(luk(katGodziny(h, d, r), katGodziny(h + 1, d, r), r, d));
  return out;
}

export function zestawienie(r, d) {
  const l = lukiGodzin(r, d);
  const maks = Math.max(...l), min = Math.min(...l);
  return {
    luki: l,
    polosPozioma: Math.abs(d - r),
    polosPionowa: d + r,
    obwod: l.reduce((x, y) => x + y, 0),
    najdluzsza: l.indexOf(maks),
    najkrotsza: l.indexOf(min),
    stosunek: maks / min
  };
}

const RZYMSKIE = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
export const rzymska = (h) => RZYMSKIE[((h % 12) + 12) % 12];

const SVGNS = "http://www.w3.org/2000/svg";

export default function init(korzen) {
  const el = korzen.querySelector("[data-el]") || korzen;
  const t = JSON.parse(el.dataset.el || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  const liczba = (x, m = 1) => x.toFixed(m).replace(".", t.jezyk === "en" ? "." : ",");
  const svg = $("elRys");
  const zrob = (tag, at = {}) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(at)) e.setAttribute(k, v);
    return e;
  };
  const warstwa = zrob("g");
  svg.append(warstwa);

  const R = 22; // promień otworu w pikselach rysunku
  const S = { x: 220, y: 230 };
  const P = (p) => ({ x: S.x + p.x, y: S.y - p.y });
  let k = Number($("elD").value); // d / r
  let godz = 0; // czas w godzinach od XII
  let gra = null;

  function rysuj() {
    warstwa.replaceChildren();
    const d = k * R;
    const z = zestawienie(R, d);
    // elipsa wskazówki i godziny
    warstwa.append(zrob("ellipse", { cx: S.x, cy: S.y, rx: z.polosPozioma, ry: z.polosPionowa, class: "el-tor" }));
    for (let h = 0; h < GODZIN; h++) {
      const q = P(polozenie(katGodziny(h, d, R), R, d).wskazowka);
      const kier = { x: q.x - S.x, y: q.y - S.y };
      const dl = Math.hypot(kier.x, kier.y) || 1;
      const u = { x: kier.x / dl, y: kier.y / dl };
      warstwa.append(zrob("line", { x1: q.x - u.x * 6, y1: q.y - u.y * 6, x2: q.x + u.x * 8, y2: q.y + u.y * 8, class: "el-kreska" }));
      const tx = zrob("text", { x: q.x + u.x * 22, y: q.y + u.y * 22 + 4, class: "el-cyfra" });
      tx.textContent = rzymska(h);
      warstwa.append(tx);
    }
    // płyta z otworem i wycięciami
    warstwa.append(zrob("rect", { x: S.x - 2 * R - 4, y: S.y - 3, width: 4 * R + 8, height: 6, class: "el-wyciecie" }));
    warstwa.append(zrob("rect", { x: S.x - 3, y: S.y - 2 * R - 4, width: 6, height: 4 * R + 8, class: "el-wyciecie" }));
    warstwa.append(zrob("circle", { cx: S.x, cy: S.y, r: R, class: "el-otwor" }));
    const phi = katGodziny(godz, d, R);
    const m = polozenie(phi, R, d);
    const c = P(m.srodek), ki = P(m.kolekPion), kn = P(m.kolekPoz), w = P(m.wskazowka);
    // widoczny krążek: odcinek od kołka poziomego do wskazówki
    warstwa.append(zrob("line", { x1: kn.x, y1: kn.y, x2: w.x, y2: w.y, class: "el-ramie" }));
    warstwa.append(zrob("line", { x1: S.x, y1: S.y, x2: c.x, y2: c.y, class: "el-ukryty" }));
    for (const p of [ki, kn]) warstwa.append(zrob("circle", { cx: p.x, cy: p.y, r: 4, class: "el-kolek" }));
    warstwa.append(zrob("circle", { cx: c.x, cy: c.y, r: 3, class: "el-os" }));
    warstwa.append(zrob("circle", { cx: w.x, cy: w.y, r: 6, class: "el-grot" }));

    $("elGodz").textContent = `${rzymska(Math.floor(godz))}, ${t.minut.replace("{m}", String(Math.round((godz % 1) * 60)).padStart(2, "0"))}`;
    $("elOsie").textContent = `${liczba(z.polosPozioma / R)} r × ${liczba(z.polosPionowa / R)} r`;
    $("elMaks").textContent = `${liczba(z.luki[z.najdluzsza] / R, 2)} r`;
    $("elMin").textContent = `${liczba(z.luki[z.najkrotsza] / R, 2)} r`;
    $("elStos").textContent = liczba(z.stosunek, 2);
    $("elKA").textContent = liczba(k);
  }

  $("elD").addEventListener("input", (e) => { k = Number(e.target.value); rysuj(); });
  $("elCzas").addEventListener("input", (e) => { godz = Number(e.target.value); rysuj(); });
  $("elGraj").addEventListener("click", () => {
    if (gra) { clearInterval(gra); gra = null; $("elGraj").setAttribute("aria-pressed", "false"); return; }
    $("elGraj").setAttribute("aria-pressed", "true");
    gra = setInterval(() => {
      godz = (godz + 0.05) % GODZIN;
      $("elCzas").value = String(godz);
      rysuj();
    }, 50);
  });
  rysuj();
}
