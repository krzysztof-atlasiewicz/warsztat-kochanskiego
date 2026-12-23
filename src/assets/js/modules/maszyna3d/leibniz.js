import * as THREE from "../../vendor/three/three.module.js";

// Maszyna rachunkowa Leibniza z zewnątrz, według ryciny i opisu w: Jacob
// Leupold, „Theatrum arithmetico-geometricum” (Lipsk 1727), rozdział X,
// § 41–42, tablica VIII, figura I. Leupold podaje, że zachował opis samego
// Leibniza i dodał tylko litery na rycinie.
//
// Z druku pochodzą: dwie części, nieruchoma (A–B) z dwunastoma okienkami
// a, b, c… i ruchoma (wózek E–F–G) z ośmioma małymi tarczami ze wskazówkami,
// tarcza o czterech kręgach (cyfry w zewnętrznym i w trzecim, obracany krąg K
// z otworami w drugim), kołek wkładany w otwór przy cyfrze mnożnika, czop
// między 0 a 9, wielkie koło z rękojeścią prawie pośrodku wózka, przesuwanie
// wózka o jedno miejsce w lewo przy każdej następnej cyfrze mnożnika, podniesione
// wieko i uchwyt z boku skrzyni. Nasze są: wymiary, drewno, mosiądz i kolory, kształt
// okienek i przełożenie koła na krąg K. Kierunek cyfr na tarczach, otworki
// małych tarcz i kolejność cyfr w trzecim kręgu wzięto z ryciny (obraz
// tablicy VIII, karta 235 skanu).

export const MIEJSCA = 12; // okienka części nieruchomej
export const NASTAWY = 8; // tarcze wózka
export const PRZESUNIECIA = MIEJSCA - NASTAWY; // wózek przesuwa się o 0–4 miejsca
export const KROK = 0.04; // odstęp okienek w metrach (nasz)
const X_A = 0.24; // okienko a, pierwsze z prawej
const KAT = (2 * Math.PI) / 10; // jedna cyfra na tarczy

export const MAKS = 10 ** MIEJSCA;

export function cyfry(n) {
  return String(Math.floor(Math.abs(n))).split("").map(Number);
}

// Przebieg mnożenia według § 42: dla każdej cyfry mnożnika od jedności wózek
// stoi o tyle miejsc w lewo, ile cyfr już przeczytano, kołek idzie w otwór tej
// cyfry, a obrót koła dodaje mnożną tyle razy, ile wskazuje kołek.
export function przebieg(a, b) {
  const kroki = [];
  let wynik = 0;
  cyfry(b).reverse().forEach((k, s) => {
    const przed = wynik;
    wynik = (wynik + a * k * 10 ** s) % MAKS;
    kroki.push({ s, k, przed, po: wynik });
  });
  return kroki;
}

export function dopuszczalne(a, b) {
  return Number.isInteger(a) && Number.isInteger(b) && a >= 0 && a < 10 ** NASTAWY && b >= 1 && b < 10 ** (PRZESUNIECIA + 1) && a * b < MAKS;
}

// Kąt kołka na tarczy: jak na rycinie cyfra d zewnętrznego kręgu stoi
// o (d + ½) działki od czopu, przeciwnie do ruchu wskazówek zegara (0 tuż
// z lewej czopu, 9 tuż z prawej); czop jest u góry. Koło L kręci się
// „rechter Hand” (s. 36), zgodnie z ruchem wskazówek zegara, i kołek
// w otworze k dochodzi do czopu po obrocie kręgu K o k działek.
export const katCyfry = (d) => Math.PI / 2 + (d + 0.5) * KAT;

// ——— rysunki na płótnie ———

const ATRAMENT = "#22140a";
const FONT = (px) => `italic 600 ${px}px Georgia, 'EB Garamond', serif`;

function plotno(w, h) {
  const c = typeof document === "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}
function tekstura(c, powtarzaj = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (powtarzaj) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 0.1); }
  return t;
}

// Pasek cyfr bębna w okienku: 0 u góry, 9 u dołu.
function pasekCyfr(tlo = "#f1ead6", tusz = ATRAMENT) {
  const c = plotno(64, 800), x = c.getContext("2d");
  x.fillStyle = tlo; x.fillRect(0, 0, 64, 800);
  x.fillStyle = tusz; x.font = FONT(56); x.textAlign = "center"; x.textBaseline = "middle";
  for (let d = 0; d < 10; d++) x.fillText(String(d), 32, d * 80 + 44);
  return c;
}

// Pochyła deska części nieruchomej z literami okienek (Leupold: a, b, c… od prawej).
function deskaArt(szer, gleb, okna) {
  const S = 2048 / szer, c = plotno(2048, Math.round(gleb * S)), x = c.getContext("2d");
  x.fillStyle = "#6e4526"; x.fillRect(0, 0, c.width, c.height);
  for (let j = 0; j < c.height; j += 3) { x.fillStyle = `rgba(30,15,5,${0.05 + 0.05 * Math.sin(j * 0.21) ** 2})`; x.fillRect(0, j, c.width, 1); }
  x.fillStyle = "#e7d9b5"; x.font = FONT(30); x.textAlign = "center"; x.textBaseline = "middle";
  // Na rycinie podpisane są tylko okienka a–e, od prawej.
  okna.forEach(([u, v], i) => {
    const px = (u + szer / 2) * S, py = (gleb / 2 - v) * S;
    x.fillStyle = "#3b2414"; x.fillRect(px - 24, py - 28, 48, 56);
    x.fillStyle = "#e7d9b5"; if (i < 5) x.fillText("abcde"[i], px, py - 52);
  });
  x.font = FONT(44);
  x.fillText("A", (okna[MIEJSCA - 1][0] + szer / 2) * S - 70, c.height * 0.25);
  x.fillText("B", (okna[0][0] + szer / 2) * S + 70, c.height * 0.25);
  return c;
}

// Mała tarcza nastawcza jak na rycinie: u góry otworek, w którym widać
// nastawioną cyfrę (s. 36), cyfry 0–9 zgodnie z ruchem wskazówek zegara,
// 9 z lewej otworka, 0 z prawej.
function tarczaMalaArt() {
  const c = plotno(256, 256), x = c.getContext("2d");
  x.fillStyle = "#efe8d4"; x.beginPath(); x.arc(128, 128, 126, 0, 2 * Math.PI); x.fill();
  x.strokeStyle = ATRAMENT; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 120, 0, 2 * Math.PI); x.stroke();
  x.fillStyle = ATRAMENT; x.font = FONT(40); x.textAlign = "center"; x.textBaseline = "middle";
  for (let d = 0; d < 10; d++) {
    const k = -Math.PI / 2 + (d + 0.5) * KAT;
    x.fillText(String(d), 128 + 94 * Math.cos(k), 128 + 94 * Math.sin(k));
    x.beginPath(); x.arc(128 + 66 * Math.cos(k), 128 + 66 * Math.sin(k), 5, 0, 2 * Math.PI); x.fill();
  }
  x.fillStyle = "#1d120a"; x.beginPath(); x.ellipse(128, 34, 24, 17, 0, 0, 2 * Math.PI); x.fill();
  return c;
}

// Tarcza mnożnika: krąg zewnętrzny z cyframi, miejsce na krąg K, trzeci krąg z cyframi.
function tarczaZZArt() {
  const c = plotno(512, 512), x = c.getContext("2d"), o = 256;
  x.fillStyle = "#efe8d4"; x.beginPath(); x.arc(o, o, 254, 0, 2 * Math.PI); x.fill();
  x.strokeStyle = ATRAMENT; x.lineWidth = 3;
  for (const r of [250, 206, 150, 96]) { x.beginPath(); x.arc(o, o, r, 0, 2 * Math.PI); x.stroke(); }
  x.fillStyle = ATRAMENT; x.textAlign = "center"; x.textBaseline = "middle";
  for (let d = 0; d < 10; d++) {
    const k = -katCyfry(d); // płótno ma oś y w dół
    x.font = FONT(44); x.fillText(String(d), o + 228 * Math.cos(k), o + 228 * Math.sin(k));
    // Trzeci krąg (do dzielenia): jak na rycinie cyfry idą w drugą stronę,
    // 0 tuż z prawej czopu, więc naprzeciw cyfry d stoi 9 − d.
    x.font = FONT(32); x.fillText(String(9 - d), o + 123 * Math.cos(k), o + 123 * Math.sin(k));
  }
  return c;
}

// Krąg K: pierścień z dziesięcioma otworami naprzeciw cyfr.
function kragKArt() {
  const c = plotno(512, 512), x = c.getContext("2d"), o = 256;
  x.fillStyle = "#b48a3c"; x.beginPath(); x.arc(o, o, 254, 0, 2 * Math.PI); x.fill();
  x.strokeStyle = "rgba(60,35,10,.6)"; x.lineWidth = 4; x.beginPath(); x.arc(o, o, 250, 0, 2 * Math.PI); x.stroke();
  x.fillStyle = "#1d120a";
  for (let d = 0; d < 10; d++) {
    const k = -katCyfry(d);
    x.beginPath(); x.arc(o + 220 * Math.cos(k), o + 220 * Math.sin(k), 17, 0, 2 * Math.PI); x.fill();
  }
  return c;
}

// ——— model ———

const stan = new WeakMap();

const NAZWY_CZESCI = ["skrzynia", "nieruchoma", "wozek", "tarcza", "kolo"];

export function createModel() {
  const g = new THREE.Group(); g.name = "MaszynaLeibniza";
  const czesci = Object.fromEntries(NAZWY_CZESCI.map((n) => [n, []]));
  const mat = (czesc, color, o = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
    if (czesc) czesci[czesc].push(m);
    return m;
  };
  const dodaj = (rodzic, geo, m, nazwa, [px, py, pz] = [0, 0, 0]) => {
    const s = new THREE.Mesh(geo, m); s.name = nazwa; s.position.set(px, py, pz); rodzic.add(s); return s;
  };
  const dab = (c) => mat(c, 0x5e3a1e, { roughness: 0.62 });
  const mosiadz = (c) => mat(c, 0xc9a04a, { metalness: 0.85, roughness: 0.32 });
  const stal = (c) => mat(c, 0x9aa1a6, { metalness: 0.9, roughness: 0.3 });

  // Podstawa i ściany boczne skrzyni.
  dodaj(g, new THREE.BoxGeometry(0.72, 0.014, 0.33), dab("skrzynia"), "Podstawa", [0, 0.007, 0]);
  dodaj(g, new THREE.BoxGeometry(0.74, 0.008, 0.35), dab("skrzynia"), "Listwa", [0, 0.004, 0]);
  for (const sx of [-1, 1]) dodaj(g, new THREE.BoxGeometry(0.012, 0.14, 0.31), dab("skrzynia"), sx < 0 ? "ScianaLewa" : "ScianaPrawa", [sx * 0.354, 0.084, -0.005]);
  // Uchwyt z boku (na rycinie z lewej).
  const uchwyt = dodaj(g, new THREE.TorusGeometry(0.03, 0.0035, 8, 32, Math.PI), mosiadz("skrzynia"), "Uchwyt", [-0.362, 0.075, -0.005]);
  uchwyt.rotation.y = Math.PI / 2; uchwyt.rotation.z = Math.PI;

  // Część nieruchoma A–B: graniastosłup z pochyłą deską u góry.
  const profil = new THREE.Shape();
  // x profilu = −z świata, y profilu = y świata
  profil.moveTo(0.15, 0.014); profil.lineTo(0.03, 0.014); profil.lineTo(0.03, 0.12); profil.lineTo(0.15, 0.16); profil.closePath();
  const bryla = new THREE.ExtrudeGeometry(profil, { depth: 0.696, bevelEnabled: false });
  bryla.rotateY(Math.PI / 2); bryla.translate(-0.348, 0, 0);
  dodaj(g, bryla, dab("nieruchoma"), "CzescNieruchoma");
  const glebDeski = Math.hypot(0.12, 0.04), nachylenie = Math.atan2(0.04, 0.12);
  const okna = Array.from({ length: MIEJSCA }, (_, i) => [X_A - i * KROK, -glebDeski / 2 + 0.026]);
  const deskaTex = tekstura(deskaArt(0.696, glebDeski, okna));
  const deska = dodaj(g, new THREE.PlaneGeometry(0.696, glebDeski), mat("nieruchoma", 0xffffff, { map: deskaTex, roughness: 0.6 }), "DeskaOkienek", [0, 0.14 + 0.0004, -0.09]);
  deska.rotation.x = -Math.PI / 2 + nachylenie;
  // Bębny cyfr w okienkach: pasek z cyframi przesuwany teksturą.
  const pasek = pasekCyfr();
  const bebny = okna.map(([u, v], i) => {
    const t = tekstura(pasek, true);
    t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.0115, 0.0135), mat("nieruchoma", 0xffffff, { map: t, roughness: 0.5 }));
    m.name = `Okienko${i + 1}`;
    m.position.set(u, v, 0.0003);
    deska.add(m);
    return { t, cel: 0, teraz: 0 };
  });

  // Wieko na zawiasach z tyłu, podniesione jak na rycinie.
  const zawias = new THREE.Group(); zawias.name = "Wieko"; zawias.position.set(0, 0.16, -0.155);
  const wieko = dab("skrzynia");
  dodaj(zawias, new THREE.BoxGeometry(0.72, 0.01, 0.31), wieko, "WiekoPlyta", [0, 0.045, 0.155]);
  for (const sx of [-1, 1]) dodaj(zawias, new THREE.BoxGeometry(0.01, 0.045, 0.31), wieko, "WiekoBok", [sx * 0.355, 0.0225, 0.155]);
  dodaj(zawias, new THREE.BoxGeometry(0.72, 0.045, 0.01), wieko, "WiekoPrzod", [0, 0.0225, 0.305]);
  zawias.rotation.x = -1.95;
  g.add(zawias);

  // Wózek E–F–G.
  const wozek = new THREE.Group(); wozek.name = "Wozek";
  g.add(wozek);
  // Przód i boki korpusu leżą w tych samych płaszczyznach co tarcza z prawej (TarczaPlyta, TarczaBok);
  // przesunięcie głębi korpusu do tyłu usuwa migotanie bez zmiany wymiarów.
  const korpusMat = dab("wozek"); korpusMat.polygonOffset = true; korpusMat.polygonOffsetFactor = 1; korpusMat.polygonOffsetUnits = 4;
  dodaj(wozek, new THREE.BoxGeometry(0.44, 0.098, 0.07), korpusMat, "WozekKorpus", [0.11, 0.063, 0.005]);
  dodaj(wozek, new THREE.BoxGeometry(0.444, 0.005, 0.074), mat("wozek", 0x3e2412, { roughness: 0.5 }), "WozekListwa", [0.11, 0.1145, 0.005]);
  // Prowadnica w podstawie (nieruchoma).
  dodaj(g, new THREE.BoxGeometry(0.66, 0.004, 0.01), stal("nieruchoma"), "Prowadnica", [0, 0.016, 0.03]);
  // Uchwyt E na lewym końcu wózka.
  dodaj(wozek, new THREE.BoxGeometry(0.012, 0.07, 0.06), mosiadz("wozek"), "UchwytE", [-0.116, 0.065, 0.01]);

  // Osiem tarcz nastawczych na przedniej ścianie wózka.
  const malaTex = tekstura(tarczaMalaArt());
  const pasekCiemny = pasekCyfr("#2a1a0e", "#f1e3bf");
  const tarczeGeo = new THREE.CircleGeometry(0.0145, 40);
  const wskGeo = new THREE.BoxGeometry(0.0018, 0.012, 0.0012); wskGeo.translate(0, 0.006, 0);
  const nastawy = Array.from({ length: NASTAWY }, (_, j) => {
    const x = X_A - j * KROK;
    const t = dodaj(wozek, tarczeGeo, mat("wozek", 0xffffff, { map: malaTex, roughness: 0.45 }), `Tarcza${j + 1}`, [x, 0.095, 0.0402]);
    dodaj(wozek, new THREE.TorusGeometry(0.0148, 0.0012, 6, 40), mosiadz("wozek"), `Obwodka${j + 1}`, [x, 0.095, 0.0402]);
    const w = dodaj(wozek, wskGeo, stal("wozek"), `Wskazowka${j + 1}`, [x, 0.095, 0.0418]);
    dodaj(wozek, new THREE.CylinderGeometry(0.0016, 0.0016, 0.003, 12).rotateX(Math.PI / 2), mosiadz("wozek"), `Os${j + 1}`, [x, 0.095, 0.0418]);
    // Otworek u góry tarczy: nastawiona cyfra, w rzędzie z innymi (s. 36).
    const ot = tekstura(pasekCiemny, true); ot.needsUpdate = true;
    dodaj(wozek, new THREE.PlaneGeometry(0.0044, 0.0034), mat("wozek", 0xffffff, { map: ot, roughness: 0.5 }), `Otworek${j + 1}`, [x, 0.095 + 0.0108, 0.0405]);
    return { t, w, ot, cel: 0, teraz: 0 };
  });

  // Tarcza mnożnika (cztery kręgi) na prawym końcu wózka.
  const ZX = 0.302, ZY = 0.07;
  dodaj(wozek, new THREE.BoxGeometry(0.06, 0.098, 0.008), dab("tarcza"), "TarczaPlyta", [ZX, 0.063, 0.036]);
  dodaj(wozek, new THREE.BoxGeometry(0.018, 0.098, 0.07), dab("tarcza"), "TarczaBok", [ZX + 0.02, 0.063, 0.005]);
  dodaj(wozek, new THREE.CircleGeometry(0.026, 64), mat("tarcza", 0xffffff, { map: tekstura(tarczaZZArt()), roughness: 0.45 }), "TarczaZZ", [ZX, ZY, 0.0402]);
  dodaj(wozek, new THREE.TorusGeometry(0.0262, 0.0015, 6, 64), mosiadz("tarcza"), "TarczaObwodka", [ZX, ZY, 0.0402]);
  const krag = new THREE.Group(); krag.name = "KragK"; krag.position.set(ZX, ZY, 0.0406);
  wozek.add(krag);
  const kragGeo = new THREE.RingGeometry(0.0152, 0.0211, 64);
  dodaj(krag, kragGeo, mosiadz("tarcza"), "KragKPierscien").material.map = tekstura(kragKArt());
  // Mapowanie UV pierścienia: RingGeometry daje UV w kwadracie [0,1] całej tarczy.
  const r0 = 0.0211, uv = kragGeo.attributes.uv, poz = kragGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + poz.getX(i) / (2 * r0), 0.5 + poz.getY(i) / (2 * r0));
  const kolek = dodaj(krag, new THREE.CylinderGeometry(0.0018, 0.0018, 0.007, 16).rotateX(Math.PI / 2), stal("tarcza"), "Kolek");
  dodaj(wozek, new THREE.CylinderGeometry(0.0014, 0.0014, 0.008, 12).rotateX(Math.PI / 2), stal("tarcza"), "Czop", [ZX, ZY + 0.0181, 0.046]);
  dodaj(wozek, new THREE.CylinderGeometry(0.004, 0.004, 0.003, 24).rotateX(Math.PI / 2), mosiadz("tarcza"), "TarczaSrodek", [ZX, ZY, 0.0412]);

  // Wielkie koło L z rękojeścią m (s. 36), prawie pośrodku wózka, przed nim.
  const kolo = new THREE.Group(); kolo.name = "Kolo"; kolo.position.set(0.1, 0.052, 0.055);
  wozek.add(kolo);
  dodaj(kolo, new THREE.CylinderGeometry(0.038, 0.038, 0.004, 72).rotateX(Math.PI / 2), mat("kolo", 0xeee6d0, { roughness: 0.4 }), "KoloTarcza");
  dodaj(kolo, new THREE.TorusGeometry(0.038, 0.0022, 8, 72), mosiadz("kolo"), "KoloObrecz");
  dodaj(kolo, new THREE.BoxGeometry(0.002, 0.074, 0.0016), mat("kolo", 0x2a1a0e), "KoloKreska", [0, 0, 0.0025]);
  dodaj(kolo, new THREE.CylinderGeometry(0.004, 0.006, 0.012, 16).rotateX(Math.PI / 2), mosiadz("kolo"), "KoloPiasta", [0, 0, 0.007]);
  const raczka = new THREE.Group(); raczka.name = "RekojescM"; raczka.position.set(0, -0.031, 0.002); kolo.add(raczka);
  dodaj(raczka, new THREE.CylinderGeometry(0.0015, 0.0015, 0.012, 10).rotateX(Math.PI / 2), stal("kolo"), "RekojescTrzpien", [0, 0, 0.006]);
  dodaj(raczka, new THREE.SphereGeometry(0.0055, 16, 12).scale(1, 1, 1.5), mat("kolo", 0x3a2414, { roughness: 0.4 }), "RekojescGalka", [0, 0, 0.015]);

  const st = {
    czesci, bebny, nastawy, wozek, krag, kolek, kolo,
    przes: { cel: 0, teraz: 0 },
    obrot: null, // { k, a, s, dzialka, start }
    wynik: 0, a: 0, kolekCyfra: null, podswietl: null, czas: 0
  };
  stan.set(g, st);
  ustaw(g, { a: 0, s: 0, wynik: 0, kolek: null }, true);
  return g;
}

// Ustawia maszynę w spoczynku: nastawy z mnożnej, wózek na miejscu s, okienka z wynikiem,
// kołek w otworze danej cyfry (albo wyjęty) i krąg K w położeniu wyjściowym.
export function ustaw(g, { a = 0, s = 0, wynik = 0, kolek = null, czesc = null }, natychmiast = false) {
  const st = stan.get(g);
  st.obrot = null;
  st.a = a; st.wynik = wynik % MAKS; st.kolekCyfra = kolek;
  const ca = String(a).padStart(NASTAWY, "0").split("").map(Number).reverse();
  st.nastawy.forEach((n, j) => { n.cel = ca[j]; if (natychmiast) n.teraz = n.cel; });
  const cw = String(st.wynik).padStart(MIEJSCA, "0").split("").map(Number).reverse();
  st.bebny.forEach((b, i) => { b.cel = cw[i]; if (natychmiast) b.teraz = b.cel; });
  st.przes.cel = s; if (natychmiast) st.przes.teraz = s;
  st.krag.rotation.z = 0; st.kolo.rotation.z = 0;
  st.kolek.visible = kolek != null;
  if (kolek != null) {
    const k = katCyfry(kolek);
    st.kolek.position.set(0.0181 * Math.cos(k), 0.0181 * Math.sin(k), 0.0035);
  }
  podswietl(g, czesc);
  odswiez(st);
}

// Jeden obrót koła dla cyfry k mnożnika: kołek z otworu k dochodzi do czopu,
// a każda działka dodaje mnożną przesuniętą o s miejsc.
export function obroc(g, k, natychmiast = false) {
  const st = stan.get(g);
  const s = Math.round(st.przes.cel);
  ustaw(g, { a: st.a, s, wynik: st.wynik, kolek: k, czesc: st.podswietl }, natychmiast);
  if (!k) return st.wynik;
  const koniec = (st.wynik + st.a * k * 10 ** s) % MAKS;
  if (natychmiast) {
    st.wynik = koniec;
    st.krag.rotation.z = -k * KAT; st.kolo.rotation.z = -k * KAT;
    const cw = String(koniec).padStart(MIEJSCA, "0").split("").map(Number).reverse();
    st.bebny.forEach((b, i) => { b.cel = b.teraz = cw[i]; });
    odswiez(st);
    return koniec;
  }
  st.obrot = { k, s, a: st.a, start: st.wynik, dzialka: 0, kat: 0, czekaj: 0.35 };
  return koniec;
}

export function podswietl(g, czesc) {
  const st = stan.get(g);
  st.podswietl = czesc;
  for (const [n, lista] of Object.entries(st.czesci)) for (const m of lista) m.emissive.setHex(n === czesc ? 0x3a2408 : 0x000000);
}

// Bęben pokazuje cyfrę v (może być ułamkowa w trakcie przewijania).
function pokazBeben(b) {
  b.t.offset.y = (((9 - b.teraz) % 10) + 10) % 10 / 10;
}

function odswiez(st) {
  st.bebny.forEach(pokazBeben);
  st.nastawy.forEach((n) => { n.w.rotation.z = -(n.teraz + 0.5) * KAT; n.ot.offset.y = (((9 - Math.round(n.teraz)) % 10) + 10) % 10 / 10; });
  st.wozek.position.x = -st.przes.teraz * KROK;
}

// Krok animacji; dt w sekundach. Zwraca true, gdy coś się rusza.
export function animuj(g, dt, spokojnie = false) {
  const st = stan.get(g);
  st.czas += dt;
  let ruch = false;
  const t = spokojnie ? 1 : 1 - Math.exp(-dt * 6);
  for (const n of st.nastawy) {
    if (Math.abs(n.cel - n.teraz) > 1e-4) { n.teraz += (n.cel - n.teraz) * t; ruch = true; } else n.teraz = n.cel;
  }
  if (Math.abs(st.przes.cel - st.przes.teraz) > 1e-4) { st.przes.teraz += (st.przes.cel - st.przes.teraz) * t; ruch = true; } else st.przes.teraz = st.przes.cel;
  const o = st.obrot;
  if (o && spokojnie) {
    st.obrot = null;
    obroc(g, o.k, true);
    return true;
  }
  if (o) {
    ruch = true;
    if (o.czekaj > 0) o.czekaj -= dt;
    else {
      o.kat = Math.min(o.k * KAT, o.kat + dt * 1.6);
      st.krag.rotation.z = -o.kat; st.kolo.rotation.z = -o.kat;
      const d = Math.min(o.k, Math.floor(o.kat / KAT + 1e-9));
      if (d > o.dzialka) {
        o.dzialka = d;
        st.wynik = (o.start + o.a * d * 10 ** o.s) % MAKS;
        const cw = String(st.wynik).padStart(MIEJSCA, "0").split("").map(Number).reverse();
        // Bęben toczy się tylko do przodu: 9 → 0 przez przewinięcie.
        st.bebny.forEach((b, i) => { let c = cw[i]; while (c < b.cel - 1e-9) c += 10; b.cel = c; });
      }
      if (o.kat >= o.k * KAT - 1e-9 && o.dzialka >= o.k) st.obrot = null;
    }
  }
  for (const b of st.bebny) {
    if (Math.abs(b.cel - b.teraz) > 1e-3) { b.teraz += (b.cel - b.teraz) * (spokojnie ? 1 : 1 - Math.exp(-dt * 9)); ruch = true; }
    else { b.teraz = b.cel = ((b.cel % 10) + 10) % 10; }
  }
  odswiez(st);
  return ruch;
}

// Stan do testów i opisu słownego.
export function odczyt(g) {
  const st = stan.get(g);
  return {
    wynik: st.wynik,
    okienka: st.bebny.map((b) => ((Math.round(b.cel) % 10) + 10) % 10).reverse().join(""),
    nastawy: st.nastawy.map((n) => n.cel).reverse().join(""),
    s: st.przes.cel,
    kolek: st.kolekCyfra,
    kreci: !!st.obrot
  };
}

// Położenie okienka i (0 = a) i tarczy j wózka w świecie, do testu zgrania.
export function xOkienka(i) { return X_A - i * KROK; }
export function xTarczy(g, j) { const st = stan.get(g); return X_A - j * KROK + st.wozek.position.x; }
