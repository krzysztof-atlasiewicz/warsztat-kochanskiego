// Geometria modelu 3D zegara słonecznego na alkierzu pałacu w Wilanowie.
// Czysta matematyka bez DOM i bez three.js, żeby dało się ją testować.
//
// Układ ściany (metry): +x w prawo dla widza stojącego przed elewacją, czyli
// na wschód, +y w górę od spodu cokołu, +z na zewnątrz muru (ku ogrodowi).
// Układ świata: +X wschód, +Y góra, +Z południe; północ to −Z.
//
// Co jest pomiarem, a co nasze, opisuje strona i stała ZRODLA_GEOMETRII:
// szerokość kompozycji, wysokość dolnej krawędzi, rozstaw okien i azymut ściany
// pochodzą z odczytów publicznego GIS muzeum zebranych w kwerendzie z 10 grudnia
// 2026 roku. Azymut ściany i odsunięcia trzech końcówek wskazówek (nodusów) od
// płaszczyzny zegara podaje ekspertyza Tadeusza Przypkowskiego z 22 IX 1957
// (Muzeum im. Przypkowskich w Jędrzejowie); położenia nodusów na ścianie są
// naszym dopasowaniem do linii widocznych na fotografiach.

export const STOPIEN = Math.PI / 180;

export const MIEJSCE = { fi: 52.165027, lambda: 21.090588 };
// Azymut zewnętrznej normalnej ściany od północy zgodnie z ruchem wskazówek.
// Przypkowski obliczył w 1957 roku odchylenie ściany od linii południowej:
// 3°28′ w kierunku wschodnim, czyli 176,53°. Odczyt z planu parku w GIS muzeum
// (177,6° ± 2,0°) mieści się w tej wartości.
export const AZYMUT_SCIANY = 180 - (3 + 28 / 60);
// Obrót grupy ściany w świecie, wokół osi pionowej: 180° − A.
export const OBROT_SCIANY = (180 - AZYMUT_SCIANY) * STOPIEN;

// Fotografia Marka Smolaka z 2011 roku (niemal na wprost) daje rozmieszczenie,
// GIS daje skalę: kompozycja szeroka na 7,75 m zajmuje na zdjęciu zmniejszonym
// do 1600 px 1350 px, a jej dolna krawędź leży 5,17 m nad spodem cokołu.
export const SKALA_ZDJECIA = 7.75 / 1350;
export const zZdjecia = (px, py) => [(px - 775) * SKALA_ZDJECIA, 5.17 + (635 - py) * SKALA_ZDJECIA];

export const SCIANA = { szerokosc: 9.86, wysokosc: 9.0, glebokosc: 9.5 };
// Płaszczyzna pól tarcz na draperii, odsunięta od muru.
export const ZD = 0.06;
// Odsunięcie nodusów tarcz bocznych od płaszczyzny tarczy według ekspertyzy
// Przypkowskiego z 1957 roku: 195 mm (do 2026 roku w modelu nasze 0,33 m).
export const ODSUNIECIE = 0.195;

const TAN_FI = Math.tan(MIEJSCE.fi * STOPIEN);

// Kierunek ku Słońcu w układzie wschód–północ–góra z deklinacji i kąta godzinnego.
export function wektorENU(deklinacja, katGodzinny, fi = MIEJSCE.fi) {
  const d = deklinacja * STOPIEN, h = katGodzinny * STOPIEN, f = fi * STOPIEN;
  return [
    -Math.cos(d) * Math.sin(h),
    Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(h),
    Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h)
  ];
}

// Z azymutu (od północy) i wysokości do wschód–północ–góra.
export function enuZAzymutu(azymut, wysokosc) {
  const a = azymut * STOPIEN, h = wysokosc * STOPIEN;
  return [Math.sin(a) * Math.cos(h), Math.cos(a) * Math.cos(h), Math.sin(h)];
}

export const swiatZENU = ([e, n, u]) => [e, u, -n];

// Wektor ze świata do układu ściany (odwrotność obrotu grupy ściany).
export function lokalnyZeSwiata([X, Y, Z], obrot = OBROT_SCIANY) {
  const c = Math.cos(obrot), s = Math.sin(obrot);
  return [X * c - Z * s, Y, X * s + Z * c];
}
export function swiatZLokalnego([x, y, z], obrot = OBROT_SCIANY) {
  const c = Math.cos(obrot), s = Math.sin(obrot);
  return [x * c + z * s, y, -x * s + z * c];
}
export const lokalnyZENU = (enu) => lokalnyZeSwiata(swiatZENU(enu));

// Cień punktu P na płaszczyźnie z = zd przy kierunku ku Słońcu s (układ ściany).
// Zwraca null, gdy przednia strona ściany nie jest oświetlona.
export function cienPunktu(P, s, zd = ZD) {
  if (s[2] <= 1e-6) return null;
  const t = (P[2] - zd) / s[2];
  return [P[0] - t * s[0], P[1] - t * s[1]];
}

// Środek tarczy środkowej: złota maska słońca.
export const SRODEK = zZdjecia(780, 378);
// Nodus tarczy środkowej: gałka na końcu pręta stoi tuż przed maską (fot. 2026).
// Wysokość i odsunięcie od muru dopasowaliśmy do cienia na fotografii Marka
// Smolaka z 17 VII 2011, 10:38 UTC: koniec cienia około px 455 przy obserwowanym
// 452–465. Wcześniej nodus stał 0,42 m pod maską, a cień wypadał o 0,5 m za nisko.
// Przypkowski podaje 295 mm od płaszczyzny zegara, „nie od wypukłego w tym
// miejscu stiuku”; nasze dopasowanie (0,30 m) zgadza się z tym pomiarem.
export const ODSUNIECIE_SRODKOWE = 0.295;
export const NODUS_SRODKOWY = [...zZdjecia(780, 368), ZD + ODSUNIECIE_SRODKOWE];
// Oś świata przez nodus przecina ścianę wyżej, za ramieniem Saturna: tam
// zbiegają się linie godzin równych. Kierunek osi ku biegunowi południowemu:
const osPoludniowa = lokalnyZENU([0, -Math.cos(MIEJSCE.fi * STOPIEN), -Math.sin(MIEJSCE.fi * STOPIEN)]);
const t1 = ODSUNIECIE_SRODKOWE / osPoludniowa[2];
export const ZBIEG_LINII = [NODUS_SRODKOWY[0] - t1 * osPoludniowa[0], NODUS_SRODKOWY[1] - t1 * osPoludniowa[1]];

// Nodusy tarcz bocznych: pionowo nad dzwonkami, tak żeby w południe przesilenia
// letniego cień końcówki trafiał tuż nad dzwonek, jak krzywa raka na zdjęciu.
const NOON_LATO = 90 - MIEJSCE.fi + 23.44;
const nodusBoczny = (x, yDzwonka) => [x, yDzwonka + 0.07 + ODSUNIECIE * Math.tan(NOON_LATO * STOPIEN), ZD + ODSUNIECIE];
export const DZWONKI = { srodkowy: zZdjecia(780, 495), lewy: zZdjecia(380, 545), prawy: zZdjecia(1170, 545) };
export const NODUS_LEWY = nodusBoczny(DZWONKI.lewy[0], DZWONKI.lewy[1]);
export const NODUS_PRAWY = nodusBoczny(DZWONKI.prawy[0], DZWONKI.prawy[1]);

// Obrysy pól z siatką linii, odczytane z tej samej fotografii.
const obrys = (lista) => lista.map(([px, py]) => zZdjecia(px, py));
export const POLA = {
  srodkowe: obrys([[566, 368], [690, 350], [860, 350], [994, 368], [990, 470], [905, 560], [780, 590], [655, 560], [570, 470]]),
  lewe: obrys([[205, 446], [330, 428], [470, 432], [548, 460], [552, 520], [500, 588], [380, 604], [250, 590], [160, 535], [150, 470]]),
  prawe: obrys([[1000, 460], [1080, 432], [1220, 428], [1345, 446], [1400, 470], [1390, 535], [1300, 590], [1170, 604], [1050, 588], [998, 520]])
};

export function wewnatrz([x, y], wielokat) {
  let w = false;
  for (let i = 0, j = wielokat.length - 1; i < wielokat.length; j = i++) {
    const [xi, yi] = wielokat[i], [xj, yj] = wielokat[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) w = !w;
  }
  return w;
}

// Godzina słoneczna wschodu i zachodu środka Słońca (horyzont geometryczny).
export function pologodzinnyLuk(deklinacja, fi = MIEJSCE.fi) {
  const c = -Math.tan(fi * STOPIEN) * Math.tan(deklinacja * STOPIEN);
  return Math.acos(Math.max(-1, Math.min(1, c))) / STOPIEN / 15;
}

const PRZESILENIE = 23.44;
// Linia godziny dla danej rachuby: punkty cienia nodusu dla deklinacji od
// przesilenia zimowego do letniego. Rachuby: równe (godzina słoneczna),
// włoskie (godziny od zachodu dnia poprzedniego), babilońskie (od wschodu).
export function godzinaSloneczna(rachuba, n, deklinacja) {
  const p = pologodzinnyLuk(deklinacja);
  if (rachuba === "rowne") return n;
  if (rachuba === "wloskie") return n - 24 + 12 + p;
  if (rachuba === "babilonskie") return 12 - p + n;
  throw new Error(rachuba);
}

export function punktLinii(nodus, rachuba, n, deklinacja) {
  const t = godzinaSloneczna(rachuba, n, deklinacja);
  const s = lokalnyZENU(wektorENU(deklinacja, 15 * (t - 12)));
  if (s[2] <= 0.02) return null;
  const enu = wektorENU(deklinacja, 15 * (t - 12));
  if (enu[2] <= 0) return null;
  return cienPunktu(nodus, s);
}

export function liniaGodziny(nodus, rachuba, n, kroki = 48) {
  const pkt = [];
  for (let i = 0; i <= kroki; i++) {
    const d = -PRZESILENIE + (2 * PRZESILENIE * i) / kroki;
    const q = punktLinii(nodus, rachuba, n, d);
    if (q) pkt.push(q);
  }
  return pkt;
}

// Krzywa dnia: ślad cienia nodusu w ciągu dnia o stałej deklinacji.
export function krzywaDnia(nodus, deklinacja, krok = 1 / 12) {
  const pkt = [];
  const p = pologodzinnyLuk(deklinacja);
  for (let t = 12 - p; t <= 12 + p + 1e-9; t += krok) {
    const enu = wektorENU(deklinacja, 15 * (t - 12));
    if (enu[2] <= 0.01) continue;
    const q = cienPunktu(nodus, lokalnyZENU(enu));
    if (q) pkt.push(q);
  }
  return pkt;
}

export const DEKLINACJE_DAT = [
  { znak: "♑", d: -PRZESILENIE },
  { znak: "♈", d: 0 },
  { znak: "♋", d: PRZESILENIE }
];

// Tarcze: nodus, pole, rachuba linii, godziny tej rachuby i cyfry na ścianie.
// Linie tarcz bocznych biegną tak, jak na ścianie: lewa ma nachylenie linii
// babilońskich (od wschodu Słońca), prawa włoskich (od zachodu). Widać to na
// fotografii z 2011 roku i na dawnej fotografii muzealnej (MPWil-Wil.Zb.Ikon.0336),
// gdzie lewa tarcza ma jeszcze cyfry babilońskie 1–10. Dzisiejsze cyfry (po lewej
// 14–22, po prawej 2–10) namalowano przy rekonstrukcji z lat 1963–1964 i są
// cyframi drugiej rachuby: na lewej tarczy cyfra = godzina babilońska + 8, na
// prawej cyfra = godzina włoska − 8. Model zostawia cyfry takie, jak dziś.
// Położenie nodusów bocznych jest naszym dopasowaniem do cienia z fotografii,
// więc rysujemy tylko te linie, które przy nim przechodzą przez pole tarczy:
// po lewej cyfry 14–18, po prawej 5–10.
export const TARCZE = [
  { id: "srodkowa", nodus: NODUS_SRODKOWY, pole: POLA.srodkowe, rachuba: "rowne", godziny: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16], przesuniecie: 0 },
  { id: "lewa", nodus: NODUS_LEWY, pole: POLA.lewe, rachuba: "babilonskie", godziny: [6, 7, 8, 9, 10, 11], przesuniecie: 8 },
  { id: "prawa", nodus: NODUS_PRAWY, pole: POLA.prawe, rachuba: "wloskie", godziny: [13, 14, 15, 16, 17, 18], przesuniecie: -8 }
];

const RZYM = { 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII", 13: "I", 14: "II", 15: "III", 16: "IV" };
// Cyfra, którą linia godziny n nosi na ścianie.
export const napisGodziny = (tarcza, n) => (tarcza.rachuba === "rowne" ? RZYM[n] : String(n + tarcza.przesuniecie));

export const ZRODLA_GEOMETRII = {
  pomiar: ["szerokość kompozycji 7,75 m", "dolna krawędź 5,17 m nad spodem cokołu", "rozstaw osi okien 4,55 m", "odchylenie ściany 3°28′ na wschód (Przypkowski 1957)", "odsunięcie nodusów od płaszczyzny zegara: środkowy 295 mm, boczne 195 mm (Przypkowski 1957)"],
  nasze: ["położenia trzech nodusów na ścianie", "obrys pól z fotografii", "rzeźba, draperia i detale architektury"]
};
