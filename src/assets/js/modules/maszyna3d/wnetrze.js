import * as THREE from "../../vendor/three/three.module.js";

// Wnętrze maszyny Leibniza na pięć miejsc: walec schodkowy, koło odbierające,
// koło wyniku i przeniesienie dziesiątek. Leupold (1727) wnętrza nie opisuje;
// układ części idzie za opisem zachowanej „młodszej” maszyny w Hanowerze,
// który podał Erwin Stein (2016):
// – walec schodkowy ma dziewięć zębów różnej długości na połowie obwodu,
//   co 22,5°, razem 180°; ząb dla cyfry 1 jest najdłuższy, dla 9 najkrótszy;
// – gałka nastawcza przesuwa walec wzdłuż osi pod kołem odbierającym, więc
//   jeden obrót korby obraca to koło o tyle zębów, ile wynosi nastawiona cyfra;
// – przeniesienie idzie przez pojedynczy ząb, koło z wgłębieniem (18°),
//   pięciorożec i tarczę pięciokątną; przy jednym obrocie korby udają się
//   tylko dwa przeniesienia po sobie, a niedokończone zostawiają tarczę
//   pięciokątną skręconą o 18°;
// – niedokończone przeniesienia kończy się obrotami korby na pusto, z nastawą
//   zero (Badur 2004; według Steina znał to już Leibniz);
// – Lehmann w swoich odtworzeniach z lat 80. dał rogi kół przeniesienia
//   o malejącym rozwarciu, więc przeniesienia idą po kolei do końca.
// Nasze są: liczba miejsc, wymiary, kolory, uproszczony napęd od korby,
// kąt 72° pełnego przeniesienia na osi pięciorożca i zasada, że w trybie
// Leibniza obrót kończy łańcuch na dwóch przeniesieniach.

export const MIEJSCA = 5;
export const ODSTEP = 0.05;
const KAT = (2 * Math.PI) / 10;
const ZAB = (22.5 * Math.PI) / 180;
const DL = 0.045; // długość walca
const R = 0.011; // promień walca
const Y_WALCA = 0.03, Y_KOLA = 0.052;

export const xMiejsca = (i) => 0.1 - i * ODSTEP; // 0 = jedności, z prawej

// Długość zęba k (1–9): pierwszy na całą długość, dziewiąty najkrótszy.
export const dlugoscZeba = (k) => ((10 - k) / 9) * DL;
// Położenie środka walca wzdłuż osi przy cyfrze d: koło odbierające (z = 0)
// zahacza wtedy dokładnie o d zębów.
export const zWalca = (d) => DL / 2 - ((9.5 - d) / 9) * DL;
export function zeby(d) {
  const zc = zWalca(d);
  let n = 0;
  for (let k = 1; k <= 9; k++) if (zc - DL / 2 <= 0 && 0 <= zc - DL / 2 + dlugoscZeba(k)) n++;
  return n;
}

export const nowyStan = (liczba = 0) => {
  const c = String(liczba).padStart(MIEJSCA, "0").split("").map(Number).reverse().slice(0, MIEJSCA);
  return { cyfry: c, licznik: [...c], pelne: new Array(MIEJSCA).fill(0), zawieszone: new Array(MIEJSCA).fill(0), utracone: 0 };
};
export const wartosc = (s) => s.cyfry.reduce((a, c, i) => a + c * 10 ** i, 0);
export const niedokonczone = (s) => s.zawieszone.reduce((a, b) => a + b, 0);

// Jeden obrót korby z nastawą n (liczba do dodania; 0 = obrót na pusto).
// tryb "leibniz": łańcuch przeniesień kończy się po dwóch; "lehmann": idzie do końca.
// Zwraca nowy stan i listę zdarzeń przeniesienia (do animacji i opisu).
export function obrot(s0, n, tryb = "leibniz") {
  const s = { cyfry: [...s0.cyfry], licznik: [...s0.licznik], pelne: [...s0.pelne], zawieszone: [...s0.zawieszone], utracone: s0.utracone };
  const d = String(n).padStart(MIEJSCA, "0").split("").map(Number).reverse().slice(0, MIEJSCA);
  const kolejka = [], zdarzenia = [];
  for (let i = 0; i < MIEJSCA; i++) {
    s.licznik[i] += d[i];
    if (s.cyfry[i] + d[i] >= 10) kolejka.push({ j: i + 1, glebokosc: 0 });
    s.cyfry[i] = (s.cyfry[i] + d[i]) % 10;
  }
  for (let j = 1; j < MIEJSCA; j++) if (s.zawieszone[j]) { s.zawieszone[j] = 0; kolejka.push({ j, glebokosc: 0, dokonczenie: true }); }
  kolejka.sort((a, b) => a.j - b.j);
  while (kolejka.length) {
    const { j, glebokosc, dokonczenie } = kolejka.shift();
    if (j >= MIEJSCA) { s.utracone++; zdarzenia.push({ j, glebokosc, utracone: true }); continue; }
    s.cyfry[j] += 1; s.licznik[j] += 1; s.pelne[j] += 1;
    zdarzenia.push({ j, glebokosc, dokonczenie: !!dokonczenie });
    if (s.cyfry[j] === 10) {
      s.cyfry[j] = 0;
      const dalej = { j: j + 1, glebokosc: glebokosc + 1 };
      if (tryb === "leibniz" && dalej.glebokosc >= 2 && dalej.j < MIEJSCA) { s.zawieszone[dalej.j] = 1; zdarzenia.push({ ...dalej, zawieszone: true }); }
      else { kolejka.push(dalej); kolejka.sort((a, b) => a.j - b.j); }
    }
  }
  return { stan: s, zdarzenia };
}

// ——— rysunki ———
const ATRAMENT = "#22140a";
function plotno(w, h) {
  const c = typeof document === "undefined" ? new OffscreenCanvas(w, h) : document.createElement("canvas");
  c.width = w; c.height = h; return c;
}
function tekstura(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function tarczaArt() {
  const c = plotno(256, 256), x = c.getContext("2d");
  x.fillStyle = "#efe8d4"; x.beginPath(); x.arc(128, 128, 126, 0, 2 * Math.PI); x.fill();
  x.strokeStyle = ATRAMENT; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 120, 0, 2 * Math.PI); x.stroke();
  x.fillStyle = ATRAMENT; x.font = "italic 600 44px Georgia, 'EB Garamond', serif"; x.textAlign = "center"; x.textBaseline = "middle";
  for (let d = 0; d < 10; d++) { const k = -Math.PI / 2 + d * KAT; x.fillText(String(d), 128 + 92 * Math.cos(k), 128 + 92 * Math.sin(k)); }
  return c;
}

// ——— model ———
const stany = new WeakMap();
const CZESCI = ["walec", "kolo", "wynik", "przeniesienie", "korba"];

export function createModel() {
  const g = new THREE.Group(); g.name = "WnetrzeMaszyny";
  const czesci = Object.fromEntries(CZESCI.map((n) => [n, []]));
  const mat = (cz, color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.8, ...o }); if (cz) czesci[cz].push(m); return m; };
  const dodaj = (rodzic, geo, m, nazwa, p = [0, 0, 0]) => { const s = new THREE.Mesh(geo, m); s.name = nazwa; s.position.set(...p); rodzic.add(s); return s; };
  const osZ = (r, l, n = 24) => new THREE.CylinderGeometry(r, r, l, n).rotateX(Math.PI / 2);

  dodaj(g, new THREE.BoxGeometry(0.34, 0.006, 0.2), mat(null, 0x5e3a1e, { metalness: 0, roughness: 0.65 }), "Plyta", [0.0, -0.003, -0.01]);
  const tarczaTex = tekstura(tarczaArt());

  const miejsca = Array.from({ length: MIEJSCA }, (_, i) => {
    const x = xMiejsca(i);
    // Walec schodkowy: obraca się wokół osi z i przesuwa wzdłuż niej.
    const przesuw = new THREE.Group(); przesuw.name = `Walec${i + 1}`; przesuw.position.set(x, Y_WALCA, zWalca(0)); g.add(przesuw);
    const walec = new THREE.Group(); przesuw.add(walec);
    const stal = mat("walec", 0xa7adb2, { roughness: 0.3 });
    dodaj(walec, osZ(R, DL, 32), stal, `Walec${i + 1}Rdzen`);
    for (let k = 1; k <= 9; k++) {
      const l = dlugoscZeba(k);
      const z = dodaj(walec, new THREE.BoxGeometry(0.0028, 0.004, l), stal, `Walec${i + 1}Zab${k}`);
      const kat = Math.PI / 2 - (k - 1) * ZAB;
      z.position.set((R + 0.0016) * Math.cos(kat), (R + 0.0016) * Math.sin(kat), -DL / 2 + l / 2);
      z.rotation.z = kat - Math.PI / 2;
    }
    dodaj(przesuw, osZ(0.0025, 0.065), stal, `Walec${i + 1}Os`);

    // Koło odbierające (10 zębów) na wałku wyniku, wałek biegnie do przodu.
    const walek = new THREE.Group(); walek.name = `Walek${i + 1}`; walek.position.set(x, Y_KOLA, 0); g.add(walek);
    const mosiadz = mat("kolo", 0xc9a04a, { roughness: 0.32 });
    dodaj(walek, osZ(0.0058, 0.004), mosiadz, `Kolo${i + 1}`);
    for (let t = 0; t < 10; t++) {
      const z = dodaj(walek, new THREE.BoxGeometry(0.0024, 0.0034, 0.004), mosiadz, `Kolo${i + 1}Zab${t}`);
      const kat = t * KAT; z.position.set(0.0068 * Math.cos(kat), 0.0068 * Math.sin(kat), 0); z.rotation.z = kat - Math.PI / 2;
    }
    // Pręt kończy się wewnątrz tylnej płytki koła wyniku (z = 0,073), żeby nie przebijał tarczy z cyframi.
    dodaj(walek, osZ(0.0018, 0.158), mat("wynik", 0x9aa1a6), `Walek${i + 1}Pret`, [0, 0, -0.006]);
    // Koło wyniku z cyframi z przodu.
    dodaj(walek, new THREE.CircleGeometry(0.017, 48), mat("wynik", 0xffffff, { map: tarczaTex, metalness: 0, roughness: 0.45 }), `Wynik${i + 1}`, [0, 0, 0.075]);
    dodaj(walek, new THREE.TorusGeometry(0.0172, 0.0012, 6, 48), mat("wynik", 0xc9a04a), `Wynik${i + 1}Obwodka`, [0, 0, 0.075]);
    dodaj(walek, osZ(0.0175, 0.002, 48), mat("wynik", 0xc9a04a), `Wynik${i + 1}Tyl`, [0, 0, 0.0735]);
    // Pojedynczy ząb do przeniesienia, z tyłu.
    dodaj(walek, new THREE.BoxGeometry(0.003, 0.009, 0.004), mat("przeniesienie", 0xb06a2a), `Jednozab${i + 1}`, [0, 0.0045, -0.07]);
    // Wskaźnik nad kołem wyniku (nieruchomy).
    dodaj(g, new THREE.ConeGeometry(0.0025, 0.005, 12).rotateZ(Math.PI), mat("wynik", 0x2a1a0e, { metalness: 0 }), `Wskaznik${i + 1}`, [x, Y_KOLA + 0.021, 0.077]);

    // Oś przeniesienia do następnego miejsca: pięciorożec i tarcza pięciokątna.
    let przen = null;
    if (i > 0) {
      przen = new THREE.Group(); przen.name = `Przeniesienie${i + 1}`; przen.position.set(x + ODSTEP / 2, Y_KOLA + 0.014, -0.07); g.add(przen);
      const miedz = mat("przeniesienie", 0xb06a2a);
      const piec = new THREE.Shape();
      for (let r = 0; r < 10; r++) { const a = Math.PI / 2 + (r * Math.PI) / 5, rr = r % 2 ? 0.0035 : 0.0085; r ? piec.lineTo(rr * Math.cos(a), rr * Math.sin(a)) : piec.moveTo(rr * Math.cos(a), rr * Math.sin(a)); }
      dodaj(przen, new THREE.ExtrudeGeometry(piec, { depth: 0.003, bevelEnabled: false }).translate(0, 0, -0.0015), miedz, `Piecioroz${i + 1}`);
      const pk = new THREE.Shape();
      for (let r = 0; r < 5; r++) { const a = Math.PI / 2 + (r * 2 * Math.PI) / 5; r ? pk.lineTo(0.008 * Math.cos(a), 0.008 * Math.sin(a)) : pk.moveTo(0.008 * Math.cos(a), 0.008 * Math.sin(a)); }
      dodaj(przen, new THREE.ExtrudeGeometry(pk, { depth: 0.002, bevelEnabled: false }), mat("przeniesienie", 0xd8c28a, { metalness: 0.5 }), `Pieciokat${i + 1}`, [0, 0, -0.012]);
      dodaj(przen, osZ(0.0012, 0.03), mat("przeniesienie", 0x9aa1a6), `Przeniesienie${i + 1}Os`, [0, 0, -0.006]);
    }
    return { przesuw, walec, walek, przen, nastawa: 0, zTeraz: zWalca(0) };
  });

  // Korba i wałek napędowy (napęd uproszczony, nasz).
  const korba = new THREE.Group(); korba.name = "Korba"; korba.position.set(0.19, 0.012, -0.065); g.add(korba);
  const kmat = mat("korba", 0xc9a04a);
  dodaj(korba, new THREE.CylinderGeometry(0.0025, 0.0025, 0.32, 12).rotateZ(Math.PI / 2), mat("korba", 0x9aa1a6), "WalekNapedowy", [-0.17, 0, 0]);
  const kolo = dodaj(korba, new THREE.TorusGeometry(0.026, 0.0025, 8, 48).rotateY(Math.PI / 2), kmat, "KoloKorby");
  dodaj(kolo, new THREE.BoxGeometry(0.003, 0.052, 0.003), kmat, "Szprycha");
  dodaj(kolo, new THREE.CylinderGeometry(0.003, 0.003, 0.016, 10).rotateZ(Math.PI / 2), kmat, "Rekojesc", [0.008, -0.026, 0]);
  dodaj(kolo, new THREE.SphereGeometry(0.0055, 14, 10).scale(1.4, 1, 1), mat("korba", 0x3a2414, { metalness: 0 }), "Galka", [0.018, -0.026, 0]);
  for (const m of miejsca) dodaj(g, new THREE.CylinderGeometry(0.006, 0.006, 0.004, 16).rotateZ(Math.PI / 2), kmat, "Stozek", [m.przesuw.position.x, 0.012, -0.065]);

  const st = { czesci, miejsca, korba: kolo, stan: nowyStan(0), tryb: "leibniz", anim: null, nastawa: 0 };
  stany.set(g, st);
  ustaw(g, { liczba: 0, nastawa: 0 }, true);
  return g;
}

function katWalka(st, i, s = st.stan) { return s.licznik[i] * KAT; }
function katPrzen(st, j, s = st.stan) { return -(s.pelne[j] * (2 * Math.PI) / 5 + s.zawieszone[j] * (18 * Math.PI) / 180); }

function pokaz(st, s = st.stan) {
  st.miejsca.forEach((m, i) => {
    m.walek.rotation.z = katWalka(st, i, s);
    if (m.przen) m.przen.rotation.z = katPrzen(st, i, s);
    m.przesuw.position.z = m.zTeraz;
  });
}

export function podswietl(g, czesc) {
  const st = stany.get(g);
  for (const [n, lista] of Object.entries(st.czesci)) for (const m of lista) m.emissive.setHex(n === czesc ? 0x4a2c08 : 0);
}

// Stan spoczynkowy: licznik pokazuje liczbę, walce nastawione na nastawę;
// zawieszone = lista miejsc z niedokończonym przeniesieniem (do przystanków).
export function ustaw(g, { liczba = 0, nastawa = 0, tryb, czesc = null, zawieszone = [], stan = null }, natychmiast = false) {
  const st = stany.get(g);
  st.anim = null;
  if (tryb) st.tryb = tryb;
  st.stan = stan ? structuredClone(stan) : nowyStan(liczba);
  for (const j of zawieszone) st.stan.zawieszone[j] = 1;
  nastaw(g, nastawa, natychmiast);
  podswietl(g, czesc);
  pokaz(st);
}

export function nastaw(g, n, natychmiast = false) {
  const st = stany.get(g);
  st.nastawa = n;
  const d = String(n).padStart(MIEJSCA, "0").split("").map(Number).reverse();
  st.miejsca.forEach((m, i) => { m.nastawa = d[i]; if (natychmiast) m.zTeraz = zWalca(d[i]); });
}

export function tryb(g, t) { stany.get(g).tryb = t; }

// Obrót korby z bieżącą nastawą; natychmiast = bez animacji.
export function krec(g, natychmiast = false) {
  const st = stany.get(g);
  const { stan, zdarzenia } = obrot(st.stan, st.nastawa, st.tryb);
  if (natychmiast) { st.stan = stan; st.miejsca.forEach((m) => { m.zTeraz = zWalca(m.nastawa); m.walec.rotation.z = 0; }); st.korba.rotation.x = 0; pokaz(st); return { stan, zdarzenia }; }
  st.anim = { przed: st.stan, po: stan, t: 0 };
  return { stan, zdarzenia };
}

export function animuj(g, dt, spokojnie = false) {
  const st = stany.get(g);
  let ruch = false;
  const t = spokojnie ? 1 : 1 - Math.exp(-dt * 6);
  for (const m of st.miejsca) {
    const cel = zWalca(m.nastawa);
    if (Math.abs(cel - m.zTeraz) > 1e-6) { m.zTeraz += (cel - m.zTeraz) * t; ruch = true; } else m.zTeraz = cel;
  }
  const a = st.anim;
  if (a && spokojnie) { st.stan = a.po; st.anim = null; pokaz(st); return true; }
  if (a) {
    ruch = true;
    a.t = Math.min(1, a.t + dt / 2.4);
    const obr = a.t * 2 * Math.PI;
    st.korba.rotation.x = -obr;
    st.miejsca.forEach((m, i) => {
      m.walec.rotation.z = obr;
      // Pierwsza połowa obrotu: zęby walca obracają koło o nastawioną cyfrę.
      const z = Math.min(m.nastawa, Math.max(0, obr / ZAB));
      let kat = (a.przed.licznik[i] + z) * KAT;
      // Druga połowa: przeniesienia.
      const f = Math.max(0, (a.t - 0.55) / 0.4);
      if (f > 0) kat += Math.min(1, f) * (a.po.licznik[i] - a.przed.licznik[i] - m.nastawa) * KAT;
      m.walek.rotation.z = kat;
      if (m.przen) m.przen.rotation.z = katPrzen(st, i, a.przed) + Math.min(1, f) * (katPrzen(st, i, a.po) - katPrzen(st, i, a.przed));
      m.przesuw.position.z = m.zTeraz;
    });
    if (a.t >= 1) { st.stan = a.po; st.anim = null; st.miejsca.forEach((m) => { m.walec.rotation.z = 0; }); st.korba.rotation.x = 0; pokaz(st); }
    return ruch;
  }
  pokaz(st);
  return ruch;
}

export function odczyt(g) {
  const st = stany.get(g);
  return { wartosc: wartosc(st.stan), cyfry: [...st.stan.cyfry].reverse().join(""), zawieszone: niedokonczone(st.stan), utracone: st.stan.utracone, nastawa: st.nastawa, tryb: st.tryb, kreci: !!st.anim, stan: structuredClone(st.stan) };
}
