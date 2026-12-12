// Tor Merkurego na tarczy Słońca 10 listopada 1690 roku (31 października
// starego stylu), widziany z Zamku Królewskiego w Warszawie, minuta po minucie.
//
// Liczy astronomy-engine (pozycje pozorne, topocentryczne). Jego Merkury
// różni się od katalogu Freda Espenaka (NASA/GSFC) o około 10″ w najmniejszej
// odległości od środka tarczy (732″ zamiast 742,1″), co przesuwa kontakty
// o 1–2 minuty. Dlatego Merkurego przesuwamy o stały wektor KOREKTA,
// prostopadle do toru, tak by geocentryczna najmniejsza odległość zgadzała się
// z katalogiem. Po tej poprawce kontakty geocentryczne zgadzają się z katalogiem
// co do minuty (test w tests/merkury.test.js).
//
// Uruchomienie: node scripts/merkury-tor.mjs  → src/assets/js/modules/merkury-dane.js

import * as A from "astronomy-engine";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const MIEJSCE = { szer: 52.2478, dl: 21.0153, wys: 100 };  // Zamek Królewski
export const KOREKTA = { x: 3.82, y: 9.0 };   // ″, wschód i północ
const AU = 149597870.7, AS = 206264.806, D = Math.PI / 180;
const R_SLONCA = 695700, R_MERKUREGO = 2439.7;   // km
export const START = Date.UTC(1690, 10, 10, 3, 45);   // UT
export const MINUT = 240;                               // do 07:45 UT

// Przesunięcie Merkurego względem środka Słońca w sekundach łuku:
// x ku wschodowi, y ku północy (rzut gnomoniczny).
function przesuniecie(s, m) {
  const r1 = s.ra * 15 * D, d1 = s.dec * D, r2 = m.ra * 15 * D, d2 = m.dec * D;
  const c = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(r2 - r1);
  return {
    x: Math.cos(d2) * Math.sin(r2 - r1) / c * AS + KOREKTA.x,
    y: (Math.cos(d1) * Math.sin(d2) - Math.sin(d1) * Math.cos(d2) * Math.cos(r2 - r1)) / c * AS + KOREKTA.y,
    rs: Math.atan(R_SLONCA / (s.dist * AU)) * AS,
    rm: Math.atan(R_MERKUREGO / (m.dist * AU)) * AS
  };
}

export function geocentrycznie(ms) {
  const t = A.MakeTime(new Date(ms));
  const s = A.EquatorFromVector(A.GeoVector(A.Body.Sun, t, true));
  const m = A.EquatorFromVector(A.GeoVector(A.Body.Mercury, t, true));
  return przesuniecie(s, m);
}

export function topocentrycznie(ms) {
  const t = A.MakeTime(new Date(ms));
  const o = new A.Observer(MIEJSCE.szer, MIEJSCE.dl, MIEJSCE.wys);
  const s = A.Equator(A.Body.Sun, t, o, true, true);
  const m = A.Equator(A.Body.Mercury, t, o, true, true);
  const p = przesuniecie(s, m);
  const H = (A.SiderealTime(t) * 15 + MIEJSCE.dl - s.ra * 15) * D;   // kąt godzinny Słońca
  // kąt paralaktyczny: o ile kierunek do zenitu odchyla się od północy na tarczy
  const q = Math.atan2(Math.sin(H), Math.tan(MIEJSCE.szer * D) * Math.cos(s.dec * D) - Math.sin(s.dec * D) * Math.cos(H)) / D;
  const h = A.Horizon(t, o, s.ra, s.dec, "normal");
  const prawdziwy = (((12 + H / D / 15) % 24) + 24) % 24;   // czas prawdziwy słoneczny, godziny
  return { ...p, wys: h.altitude, q, prawdziwy };
}

// Chwile kontaktów (ms) przez przeszukanie co 5 s.
export function kontakty(f) {
  const k = {}; let p = null, min = Infinity;
  for (let ms = Date.UTC(1690, 10, 10, 3, 0); ms <= Date.UTC(1690, 10, 10, 8, 30); ms += 5000) {
    const o = f(ms), s = Math.hypot(o.x, o.y);
    const z = s - o.rs - o.rm, w = s - o.rs + o.rm;
    if (p) {
      if (p.z > 0 && z <= 0) k.I = ms;
      if (p.w > 0 && w <= 0) k.II = ms;
      if (p.w < 0 && w >= 0) k.III = ms;
      if (p.z < 0 && z >= 0) k.IV = ms;
    }
    if (s < min) { min = s; k.najblizej = ms; k.odleglosc = s; }
    p = { z, w };
  }
  return k;
}

export function tabela() {
  const wiersze = [];
  let rs = 0, rm = 0;
  for (let i = 0; i <= MINUT; i++) {
    const o = topocentrycznie(START + i * 60000);
    rs += o.rs; rm += o.rm;
    wiersze.push([+o.x.toFixed(1), +o.y.toFixed(1), +o.wys.toFixed(2), +o.q.toFixed(2), +(o.prawdziwy * 60).toFixed(2)]);
  }
  return { rs: +(rs / wiersze.length).toFixed(1), rm: +(rm / wiersze.length).toFixed(2), wiersze };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = tabela();
  const k = kontakty(topocentrycznie);
  const hm = (ms) => new Date(ms).toISOString().slice(11, 19);
  const tekst = `// Wygenerowane przez scripts/merkury-tor.mjs — nie edytować ręcznie.
// Tor Merkurego 10 XI 1690 z Zamku Królewskiego w Warszawie, co minutę od 03:45 UT.
// Wiersz: [x″ ku wschodowi, y″ ku północy, wysokość Słońca °, kąt paralaktyczny °,
//          czas prawdziwy słoneczny w minutach od północy].
export const START_UT = ${START};
export const KROK_MS = 60000;
export const PROMIEN_SLONCA = ${t.rs};
export const PROMIEN_MERKUREGO = ${t.rm};
// Kontakty widziane z Warszawy (UT): I ${hm(k.I)}, II ${hm(k.II)}, III ${hm(k.III)}, IV ${hm(k.IV)}.
export const KONTAKTY = ${JSON.stringify({ I: k.I, II: k.II, III: k.III, IV: k.IV, najblizej: k.najblizej })};
export const TOR = ${JSON.stringify(t.wiersze)};
`;
  writeFileSync("src/assets/js/modules/merkury-dane.js", tekst);
  console.log("topo", Object.fromEntries(Object.entries(k).map(([a, b]) => [a, a === "odleglosc" ? b.toFixed(1) : hm(b)])));
  const g = kontakty(geocentrycznie);
  console.log("geo ", Object.fromEntries(Object.entries(g).map(([a, b]) => [a, a === "odleglosc" ? b.toFixed(1) : hm(b)])));
}
