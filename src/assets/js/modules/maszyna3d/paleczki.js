import * as THREE from "../../vendor/three/three.module.js";

// Pałeczki Napiera według „Rabdologiae” (Edynburg 1617), księga I, rozdział I,
// i karta z tablicą dziewięciu wielokrotności, którą Kochański przeciwstawił
// maszynie Leibniza (list z 14 marca 1696 roku, AA I,12 nr 305, s. 470).
//
// Z druku Napiera pochodzą: dziesięć pałeczek o przekroju kwadratowym, długość
// „trzech palców, mniej więcej”, szerokość i wysokość równe jednej dziesiątej
// długości, dziewięć kwadratowych pól z połówką pola na marginesy u góry
// i u dołu, przekątne od lewego dolnego do prawego górnego rogu, cyfry w polach,
// kolejność ścian (pierwsza na wprost oczu, druga w prawo, trzecia ku ziemi,
// czwarta w lewo), ściany przeciwległe dające razem dziewięć i zapisane
// odwrotnie, przydział cyfr do pałeczek (s. 2–8) oraz cyfra z pierwszego pola
// wycięta także na czubku pałeczki i pałeczki stojące w otwartym pudełku
// (s. 9). Nasze są: przeliczenie trzech palców na 60 mm, stół, kształt
// i wymiary pudełka, ułożenie w nim pałeczek, kolory, karta i jej układ.

export const L = 0.06; // długość pałeczki w metrach (nasze przeliczenie)
export const W = L / 10; // szerokość = wysokość = jedna dziesiąta długości
const POLE = W; // dziewięć pól kwadratowych
const MARGINES = W / 2;

// Cyfry ścian pierwszej i drugiej dla pałeczek 1–10 (Napier, księga I, rozdz. I).
// Ściana trzecia leży naprzeciw pierwszej, czwarta naprzeciw drugiej; na każdej
// z nich jest dopełnienie do dziewięciu, zapisane odwrotnie.
export const PALECZKI = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];

export function sciany(i) {
  const [a, b] = PALECZKI[i];
  return [a, b, 9 - a, 9 - b];
}

export function cyfry(liczba) {
  return String(Math.floor(Math.abs(liczba))).split("").map(Number);
}

// Dobiera pałeczki do cyfr liczby (od lewej). Każda pałeczka służy jednej cyfrze.
// Zwraca listę { cyfra, paleczka, sciana } albo null, gdy dziesięć pałeczek
// nie wystarcza (Napier: komplet dziesięciu dla liczb mniejszych od 11111).
export function dobierz(liczba) {
  const c = cyfry(liczba);
  const kandydaci = c.map((d) => {
    const lista = [];
    for (let i = 0; i < PALECZKI.length; i++) {
      const s = sciany(i).indexOf(d);
      if (s >= 0) lista.push({ paleczka: i, sciana: s });
    }
    return lista;
  });
  const przydzial = new Array(PALECZKI.length).fill(-1); // pałeczka → pozycja cyfry
  const wybor = new Array(c.length).fill(null);
  const szukaj = (p, odwiedzone) => {
    for (const k of kandydaci[p]) {
      if (odwiedzone.has(k.paleczka)) continue;
      odwiedzone.add(k.paleczka);
      const zajeta = przydzial[k.paleczka];
      if (zajeta < 0 || szukaj(zajeta, odwiedzone)) {
        przydzial[k.paleczka] = p;
        wybor[p] = k;
        return true;
      }
    }
    return false;
  };
  for (let p = 0; p < c.length; p++) if (!szukaj(p, new Set())) return null;
  return c.map((d, p) => ({ cyfra: d, paleczka: wybor[p].paleczka, sciana: wybor[p].sciana }));
}

// Odczyt wiersza k z ułożonych pałeczek: w każdym polu iloczyn cyfry przez k,
// dziesiątki nad przekątną, jedności pod nią; sumy na ukosach od prawej,
// z przeniesieniami, które zostają dla głowy.
export function wiersz(liczba, k) {
  const pola = cyfry(liczba).map((d) => [Math.floor((d * k) / 10), (d * k) % 10]);
  const n = pola.length;
  const ukosy = [];
  for (let m = 0; m <= n; m++) { // m = 0: ukos najbardziej na prawo
    // Najpierw dziesiątki pola z prawej, potem jedności pola z lewej; pustych
    // dziesiątek (iloczyn mniejszy od 10) Napier nie pisze, więc ich nie liczymy.
    const sk = [];
    if (m > 0 && pola[n - m][0]) sk.push(pola[n - m][0]);
    if (m < n) sk.push(pola[n - 1 - m][1]);
    if (sk.length) ukosy.push(sk);
  }
  let przen = 0, przeniesienia = 0;
  const wynik = [];
  for (const sk of ukosy) {
    const s = sk.reduce((a, b) => a + b, 0) + przen;
    if (s >= 10) przeniesienia++;
    wynik.unshift(s % 10);
    przen = Math.floor(s / 10);
  }
  if (przen) wynik.unshift(przen);
  return { pola, ukosy, przeniesienia, wartosc: Number(wynik.join("")) };
}

// Wiersze tablicy dziewięciu wielokrotności, każdy budowany dodaniem mnożnej do poprzedniego.
export function tablica(liczba) {
  const w = [];
  for (let k = 1; k <= 9; k++) w.push(liczba * k);
  return w;
}

// Położenie pałeczki, przy którym ściana s leży na wierzchu, a jej głowa
// (pierwsze pole) jest dalej od patrzącego (oś −z).
const NORMALNE = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(-1, 0, 0)];
const GLOWY = [new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)];
const baza = (n, h) => new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(h, n), h.clone(), n.clone());

export function orientacja(s) {
  const lokalna = baza(NORMALNE[s], GLOWY[s]);
  const swiat = baza(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1));
  return new THREE.Quaternion().setFromRotationMatrix(swiat.multiply(lokalna.transpose()));
}

function plotno(w, h) {
  const c = typeof document === "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}
function tekstura(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const BUKSZPAN = "#e8cf98", ATRAMENT = "#24130a";

// Czubek pałeczki (s. 9): cyfra z pierwszego pola każdej ściany wycięta też
// na końcu pałeczki, przy krawędzi tej ściany. Na końcu z głową ścian 1 i 2
// stoją ich cyfry, na drugim końcu cyfry ścian 3 i 4, które są zapisane odwrotnie.
// Płótno: góra = lokalne +y; dla końca −z płaszczyzna jest obrócona, więc
// lokalne +x wypada po lewej stronie płótna, dla końca +z po prawej.
function czubekArt(gora, bok, bokZLewej) {
  const c = plotno(128, 128), b = c.getContext("2d");
  b.fillStyle = BUKSZPAN; b.fillRect(0, 0, 128, 128);
  b.strokeStyle = "rgba(60,35,10,.5)"; b.lineWidth = 3; b.strokeRect(2, 2, 124, 124);
  b.fillStyle = ATRAMENT; b.textAlign = "center"; b.textBaseline = "middle";
  b.font = "italic 600 46px Georgia, 'EB Garamond', serif";
  if (gora != null) b.fillText(String(gora.d), 64, gora.y);
  b.fillText(String(bok), bokZLewej ? 30 : 98, 66);
  return tekstura(c);
}

// Ściana pałeczki: 96 × 960 pikseli, margines pół pola u góry i u dołu.
function scianaArt(d) {
  const c = plotno(96, 960), b = c.getContext("2d");
  b.fillStyle = BUKSZPAN; b.fillRect(0, 0, 96, 960);
  for (let j = 0; j < 960; j += 3) { b.fillStyle = `rgba(120,80,30,${0.035 + 0.03 * Math.sin(j * 0.37)})`; b.fillRect(0, j, 96, 1); }
  b.strokeStyle = ATRAMENT; b.fillStyle = ATRAMENT; b.lineWidth = 2.2;
  b.textAlign = "center"; b.textBaseline = "middle";
  b.font = "italic 600 40px Georgia, 'EB Garamond', serif";
  for (let k = 1; k <= 9; k++) {
    const y = 48 + (k - 1) * 96;
    b.strokeRect(3, y, 90, 96);
    b.beginPath(); b.moveTo(3, y + 96); b.lineTo(93, y); b.stroke();
    const v = d * k;
    if (v >= 10) b.fillText(String(Math.floor(v / 10)), 28, y + 28);
    b.fillText(String(v % 10), 68, y + 68);
  }
  return tekstura(c);
}

// Karta z tablicą dziewięciu wielokrotności (nasz układ): wiersze 1–9,
// zaznaczone wiersze cyfr mnożnika i dodawanie iloczynów częściowych.
export function rysujKarte(c, a, b, krok) {
  const x = c.getContext("2d"), W2 = c.width, H = c.height;
  x.fillStyle = "#efe4c8"; x.fillRect(0, 0, W2, H);
  for (let j = 0; j < H; j += 4) { x.fillStyle = `rgba(110,80,40,${0.02 + 0.02 * Math.sin(j * 0.11)})`; x.fillRect(0, j, W2, 2); }
  x.fillStyle = ATRAMENT; x.strokeStyle = ATRAMENT;
  x.textBaseline = "alphabetic";
  x.font = "italic 40px Georgia, 'EB Garamond', serif";
  x.textAlign = "center";
  x.fillText("Tabella novenaria", W2 / 2, 62);
  x.font = "italic 34px Georgia, 'EB Garamond', serif";
  const cb = cyfry(b).reverse(); // od jedności
  const uzyte = new Set(cb.slice(0, krok));
  const wiersze = tablica(a);
  for (let k = 1; k <= 9; k++) {
    const y = 90 + k * 52;
    if (uzyte.has(k)) { x.fillStyle = "rgba(196,120,40,.45)"; x.fillRect(40, y - 36, W2 - 80, 48); x.fillStyle = ATRAMENT; }
    x.textAlign = "left"; x.fillText(String(k), 60, y);
    x.textAlign = "right"; x.fillText(String(wiersze[k - 1]), W2 - 60, y);
  }
  x.lineWidth = 2;
  x.beginPath(); x.moveTo(40, 90 + 9 * 52 + 22); x.lineTo(W2 - 40, 90 + 9 * 52 + 22); x.stroke();
  let y = 90 + 9 * 52 + 70, suma = 0;
  x.font = "italic 30px Georgia, 'EB Garamond', serif";
  for (let i = 0; i < Math.min(krok, cb.length); i++) {
    const czesc = a * cb[i] * 10 ** i;
    suma += czesc;
    x.textAlign = "left"; x.fillText(`${cb[i]}${"0".repeat(i)}`, 60, y);
    x.textAlign = "right"; x.fillText(String(czesc), W2 - 60, y);
    y += 40;
  }
  if (krok > 1) {
    x.beginPath(); x.moveTo(W2 / 2, y - 26); x.lineTo(W2 - 40, y - 26); x.stroke();
    x.textAlign = "right"; x.fillText(String(suma), W2 - 60, y + 8);
  }
}

const NAZWY = Array.from({ length: 10 }, (_, i) => `Paleczka${i + 1}`);
const stan = new WeakMap();

export function createModel() {
  const g = new THREE.Group(); g.name = "Przybory";
  const mat = (color, roughness, map = null) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, map });

  const blat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.2), mat(0x5b3a22, 0.62));
  blat.name = "Stol"; blat.position.y = -0.006; g.add(blat);

  // Otwarte pudełko (s. 9: „aperta pixide, & virgulis erectis”): pałeczki stoją
  // w nim pionowo, głowami do góry. Kształt i wymiary pudełka są nasze.
  const pudelko = new THREE.Group(); pudelko.name = "Pudelko";
  const drewno = mat(0x8a5a30, 0.55);
  const [BX, BZ, BH, T] = [0.056, 0.026, 0.036, 0.0025];
  const dno = new THREE.Mesh(new THREE.BoxGeometry(BX, 0.003, BZ), drewno); dno.position.y = 0.0015; pudelko.add(dno);
  for (const [sx, sz, px, pz] of [[BX, T, 0, -(BZ - T) / 2], [BX, T, 0, (BZ - T) / 2], [T, BZ, -(BX - T) / 2, 0], [T, BZ, (BX - T) / 2, 0]]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(sx, BH, sz), drewno); s.position.set(px, BH / 2, pz); pudelko.add(s);
  }
  pudelko.position.set(-0.095, 0, 0.005); g.add(pudelko);

  const rdzen = new THREE.BoxGeometry(W * 0.998, W * 0.998, L * 0.998);
  const plaszczyzna = new THREE.PlaneGeometry(W, L);
  const drewnoP = mat(0xe3c58c, 0.5);
  const paleczki = NAZWY.map((nazwa, i) => {
    const p = new THREE.Group(); p.name = nazwa;
    const r = new THREE.Mesh(rdzen, drewnoP); r.name = `${nazwa}Rdzen`; p.add(r);
    sciany(i).forEach((d, s) => {
      const m = new THREE.Mesh(plaszczyzna, mat(0xffffff, 0.55, scianaArt(d)));
      m.name = `${nazwa}Sciana${s + 1}`;
      const n = NORMALNE[s], h = GLOWY[s];
      m.quaternion.setFromRotationMatrix(baza(n, h));
      m.position.copy(n).multiplyScalar(W / 2 + 0.00002);
      p.add(m);
    });
    const [s1, s2, s3, s4] = sciany(i);
    const glowa = new THREE.Mesh(new THREE.PlaneGeometry(W, W).rotateY(Math.PI), mat(0xffffff, 0.55, czubekArt({ d: s1, y: 30 }, s2, true)));
    glowa.name = `${nazwa}Czubek`; glowa.position.z = -L / 2 - 0.00002; p.add(glowa);
    const stopa = new THREE.Mesh(new THREE.PlaneGeometry(W, W), mat(0xffffff, 0.55, czubekArt({ d: s3, y: 100 }, s4, true)));
    stopa.name = `${nazwa}Stopa`; stopa.position.z = L / 2 + 0.00002; p.add(stopa);
    g.add(p);
    return p;
  });

  const pasek = new THREE.Mesh(new THREE.PlaneGeometry(1, POLE), new THREE.MeshBasicMaterial({ color: 0xd98a2b, transparent: true, opacity: 0.35, depthWrite: false }));
  pasek.name = "Pasek"; pasek.rotation.x = -Math.PI / 2; pasek.visible = false; g.add(pasek);

  const kartaPlotno = plotno(600, 1000);
  const kartaTex = tekstura(kartaPlotno);
  const karta = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.0004, 0.11), [mat(0xe9dcbc, 0.9), mat(0xe9dcbc, 0.9), mat(0xffffff, 0.85, kartaTex), mat(0xe9dcbc, 0.9), mat(0xe9dcbc, 0.9), mat(0xe9dcbc, 0.9)]);
  karta.name = "Karta"; karta.position.set(0.1, 0.0002, 0.004); karta.rotation.y = -0.06; g.add(karta);

  stan.set(g, { paleczki, pasek, karta, kartaPlotno, kartaTex, cele: paleczki.map(() => null), czas: 0, obrot: -1 });
  ustaw(g, { a: 347, b: 26, krok: 0, tryb: "komplet" }, true);
  return g;
}

// Pozycja w pudełku: dwa rzędy po pięć, pałeczki stoją głową do góry,
// pierwszą ścianą do patrzącego, tak że na czubkach widać cyfry ścian 1 i 2.
const wPudelku = (i) => new THREE.Vector3(-0.095 + ((i % 5) - 2) * 0.0098, 0.003 + L / 2, 0.005 + (i < 5 ? -0.0045 : 0.0045));
const STOI = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);

// Ustawia przybory: tryb "komplet" (wszystkie w pudełku), "ulozone" (pałeczki
// mnożnej obok siebie na stole), "obrot" (jedna pałeczka obraca się nad stołem).
// krok = ile cyfr mnożnika (od jedności) już przeczytano; 0 = żadnej.
export function ustaw(g, { a, b, krok = 0, tryb = "ulozone", paleczka = 5 }, natychmiast = false) {
  const st = stan.get(g);
  const dobor = tryb === "ulozone" ? dobierz(a) : [];
  const uzyte = new Map((dobor || []).map((d, p) => [d.paleczka, { ...d, p }]));
  const n = dobor ? dobor.length : 0;
  const x0 = -0.004 - (n * W) / 2;
  st.obrot = tryb === "obrot" ? paleczka : -1;
  st.paleczki.forEach((p, i) => {
    let poz, q;
    if (uzyte.has(i)) {
      const u = uzyte.get(i);
      poz = new THREE.Vector3(x0 + W / 2 + u.p * W, W / 2, 0);
      q = orientacja(u.sciana);
    } else if (tryb === "obrot" && i === paleczka) {
      poz = new THREE.Vector3(-0.004, 0.022, 0);
      q = orientacja(0);
    } else {
      poz = wPudelku(i);
      q = STOI.clone();
    }
    st.cele[i] = { poz, q };
    if (natychmiast) { p.position.copy(poz); p.quaternion.copy(q); }
  });
  const cb = cyfry(b).reverse();
  const k = tryb === "ulozone" && dobor && krok > 0 ? cb[Math.min(krok, cb.length) - 1] : 0;
  st.pasek.visible = k > 0;
  if (k > 0) {
    st.pasek.scale.x = n * W + 0.004;
    st.pasek.position.set(x0 + (n * W) / 2, W + 0.0003, -L / 2 + MARGINES + (k - 0.5) * POLE);
  }
  rysujKarte(st.kartaPlotno, a, b, krok);
  st.kartaTex.needsUpdate = true;
  return { dobor, wiersz: k > 0 ? k : null };
}

// Przesuwa pałeczki ku celom; dt w sekundach. Zwraca true, gdy coś się rusza.
export function animuj(g, dt, spokojnie = false) {
  const st = stan.get(g);
  let ruch = false;
  const t = 1 - Math.exp(-dt * 7);
  st.czas += dt;
  st.paleczki.forEach((p, i) => {
    const c = st.cele[i];
    if (!c) return;
    let q = c.q;
    if (i === st.obrot && !spokojnie) q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), st.czas * 0.9);
    if (p.position.distanceToSquared(c.poz) > 1e-12 || 1 - Math.abs(p.quaternion.dot(q)) > 1e-9) {
      p.position.lerp(c.poz, t);
      p.quaternion.slerp(q, i === st.obrot && !spokojnie ? 1 : t);
      ruch = true;
    }
  });
  return ruch;
}

// Cyfra, którą pałeczka pokazuje na wierzchu przy danym położeniu (do testów i opisu).
export function cyfraNaWierzchu(i, q) {
  let best = 0, maks = -2;
  NORMALNE.forEach((n, s) => {
    const y = n.clone().applyQuaternion(q).y;
    if (y > maks) { maks = y; best = s; }
  });
  const glowa = GLOWY[best].clone().applyQuaternion(q);
  return { cyfra: sciany(i)[best], sciana: best, glowaOdPatrzacego: glowa.z < -0.99 };
}

export function cele(g) {
  return stan.get(g).cele;
}
