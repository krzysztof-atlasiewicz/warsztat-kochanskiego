// Budowa sceny modelu 3D zegara słonecznego na alkierzu pałacu w Wilanowie.
// Wszystko powstaje w przeglądarce z geometrii i tekstur rysowanych na płótnie:
// nie ma pliku GLB, bo cień musi padać według daty i godziny wybranej przez
// widza, a siatka linii jest liczona z tych samych nodusów, które rzucają cień.
//
// Rzeźba, draperia i detale architektury są naszą rekonstrukcją z fotografii
// na wolnych licencjach (Smolak 2011, Paul 2006, Panek 2026). Skala i orientacja
// ściany pochodzą z odczytów GIS muzeum; nodusy są dopasowane do linii.
import {
  SCIANA, ZD, SRODEK, DZWONKI, NODUS_SRODKOWY, NODUS_LEWY, NODUS_PRAWY, TARCZE, POLA,
  DEKLINACJE_DAT, OBROT_SCIANY, zZdjecia, liniaGodziny, krzywaDnia, napisGodziny, wewnatrz
} from "./zegar3d-geometria.js";

// Prosty generator liczb pseudolosowych: model wygląda tak samo przy każdym wczytaniu.
function los(ziarno) {
  let s = ziarno >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Granice draperii odczytane z fotografii (lewa połowa, prawa jest lustrzana).
const GORA = [[102, 425], [160, 410], [200, 404], [260, 414], [330, 427], [400, 430], [460, 424], [520, 405], [560, 380], [610, 353], [680, 340], [775, 342]];
const DOL = [[102, 520], [110, 560], [130, 585], [170, 603], [230, 622], [300, 632], [380, 630], [450, 618], [500, 600], [530, 586], [560, 576], [620, 586], [700, 593], [775, 595]];
function krawedz(pkt, px) {
  const x = px <= 775 ? px : 1550 - px;
  for (let i = 1; i < pkt.length; i++) {
    if (x <= pkt[i][0]) {
      const [x0, y0] = pkt[i - 1], [x1, y1] = pkt[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return pkt[pkt.length - 1][1];
}
const X0 = zZdjecia(102, 0)[0], X1 = zZdjecia(1448, 0)[0];
const gornaKrawedz = (x) => zZdjecia(0, krawedz(GORA, 775 + x / ((7.75) / 1350)))[1];
const dolnaKrawedz = (x) => {
  const px = 775 + x / (7.75 / 1350);
  // Drobne fale obrąbka.
  return zZdjecia(0, krawedz(DOL, px))[1] + 0.018 * Math.abs(Math.sin(px / 8.5));
};

// Płótno tekstury draperii: x od TX0 do TX1, y od TY0 do TY1 (metry ściany).
const TX0 = -3.95, TX1 = 3.95, TY0 = 5.1, TY1 = 6.95, TW = 3072, TH = 768;
const doU = (x) => ((x - TX0) / (TX1 - TX0)) * TW;
const doV = (y) => ((TY1 - y) / (TY1 - TY0)) * TH;

function odlegloscOdWielokata([x, y], w) {
  let m = Infinity;
  for (let i = 0, j = w.length - 1; i < w.length; j = i++) {
    const [ax, ay] = w[j], [bx, by] = w[i];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return m;
}
const POLA_LISTA = [POLA.srodkowe, POLA.lewe, POLA.prawe];
// 0 w polu tarczy (płasko), 1 na fałdach draperii.
function maskaFald(x, y) {
  for (const p of POLA_LISTA) {
    const d = odlegloscOdWielokata([x, y], p);
    if (wewnatrz([x, y], p)) return 0;
    if (d < 0.07) return (d / 0.07) ** 2;
  }
  return 1;
}
const fald = (x, y) => Math.sin(x * 23 + 2.2 * Math.sin(y * 3.1 + x * 1.7)) * 0.6 + Math.sin(x * 51 + y * 4) * 0.25;

function rysujZnak(ctx, znak, x, y, rozmiar, kolor) {
  ctx.save();
  ctx.font = `${rozmiar}px "Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = kolor;
  ctx.fillText(znak + "︎", x, y);
  ctx.restore();
}

// Złote godła wokół tarczy środkowej: znaki zodiaku po bokach, znaki planet
// (dni tygodnia) pod spodem. Na zabytku są to płaskorzeźby figur; tu znaki.
const ZODIAK = ["♒", "♓", "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑"];
const PLANETY = ["☾", "♂", "☿", "♃", "♀", "♄", "☉"];
function zlotePolozenia() {
  const lista = [];
  // Sześć znaków po lewej i sześć po prawej stronie pola środkowego (jak na fotografii).
  const lewe = [[600, 360], [585, 410], [580, 460], [598, 505], [620, 540], [575, 545]];
  const prawe = [[950, 355], [955, 405], [962, 450], [955, 500], [935, 540], [985, 545]];
  lewe.forEach(([px, py], i) => lista.push({ znak: ZODIAK[i], p: zZdjecia(px, py), r: 0.11 }));
  prawe.forEach(([px, py], i) => lista.push({ znak: ZODIAK[6 + i], p: zZdjecia(px, py), r: 0.11 }));
  [[650, 515], [690, 545], [730, 548], [830, 545], [870, 530], [905, 505], [780, 548]].forEach(([px, py], i) =>
    lista.push({ znak: PLANETY[i], p: zZdjecia(px, py + 25), r: 0.09 }));
  return lista;
}

function teksturyDraperii(THREE, cyfry) {
  const nowe = () => { const c = document.createElement("canvas"); c.width = TW; c.height = TH; return c; };
  const kolor = nowe(), wypuklosc = nowe(), metal = nowe();
  const k = kolor.getContext("2d"), b = wypuklosc.getContext("2d"), m = metal.getContext("2d");
  const r = los(1684);

  // Podkład piksel po pikselu: bordowa tkanina z fałdami i przetarciami,
  // jaśniejsze, ochrowe pola tarcz.
  const kd = k.createImageData(TW, TH), bd = b.createImageData(TW, TH);
  const plamy = [];
  for (let i = 0; i < 340; i++) plamy.push([r() * TW, r() * TH, 8 + r() * 60, r() - 0.5]);
  const siatkaPlam = new Float32Array(TW * TH);
  // Plamy: szybkie przybliżenie przez sumę stożków na rzadkiej siatce.
  const S = 8, sw = Math.ceil(TW / S), sh = Math.ceil(TH / S), rzadka = new Float32Array(sw * sh);
  for (const [px, py, pr, a] of plamy) {
    for (let y = Math.max(0, Math.floor((py - pr) / S)); y < Math.min(sh, Math.ceil((py + pr) / S)); y++)
      for (let x = Math.max(0, Math.floor((px - pr) / S)); x < Math.min(sw, Math.ceil((px + pr) / S)); x++) {
        const d = Math.hypot(x * S - px, y * S - py) / pr;
        if (d < 1) rzadka[y * sw + x] += a * (1 - d) * (1 - d);
      }
  }
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) siatkaPlam[y * TW + x] = rzadka[Math.min(sh - 1, (y / S) | 0) * sw + Math.min(sw - 1, (x / S) | 0)];

  for (let py = 0; py < TH; py++) {
    const wy = TY1 - (py / TH) * (TY1 - TY0);
    for (let px = 0; px < TW; px++) {
      const wx = TX0 + (px / TW) * (TX1 - TX0);
      const i = (py * TW + px) * 4;
      const mf = maskaFald(wx, wy);
      const f = fald(wx, wy);
      const szum = (r() - 0.5) * 10 + siatkaPlam[py * TW + px] * 40;
      // tkanina
      const cien = 1 + 0.16 * f * mf;
      let R = (112 + szum) * cien, G = (50 + szum * 0.6) * cien, B = (44 + szum * 0.5) * cien;
      // pole tarczy: ochra z przetarciami, przenikająca w tkaninę na brzegu
      const pole = 1 - mf;
      if (pole > 0) {
        const pr = 196 + szum * 1.5, pg = 152 + szum * 1.2, pb = 100 + szum * 0.8;
        R = R * (1 - pole) + pr * pole; G = G * (1 - pole) + pg * pole; B = B * (1 - pole) + pb * pole;
      }
      kd.data[i] = R; kd.data[i + 1] = G; kd.data[i + 2] = B; kd.data[i + 3] = 255;
      const h = 128 + 70 * f * mf + szum * 0.3;
      bd.data[i] = bd.data[i + 1] = bd.data[i + 2] = h; bd.data[i + 3] = 255;
    }
  }
  k.putImageData(kd, 0, 0);
  b.putImageData(bd, 0, 0);
  m.fillStyle = "rgb(0,235,0)"; m.fillRect(0, 0, TW, TH);

  const zloto = "#d6a640";
  const sciezka = (ctx, pkt) => { ctx.beginPath(); pkt.forEach(([x, y], i) => (i ? ctx.lineTo(doU(x), doV(y)) : ctx.moveTo(doU(x), doV(y)))); };

  // Siatki linii: tylko wewnątrz pól.
  for (const t of TARCZE) {
    k.save();
    sciezka(k, t.pole); k.closePath(); k.clip();
    k.strokeStyle = "rgba(74,44,30,0.82)"; k.lineWidth = 3; k.lineCap = "round";
    for (const n of t.godziny) { const l = liniaGodziny(t.nodus, t.rachuba, n); if (l.length > 1) { sciezka(k, l); k.stroke(); } }
    k.lineWidth = 2.4;
    for (const d of DEKLINACJE_DAT) { const l = krzywaDnia(t.nodus, d.d); if (l.length > 1) { sciezka(k, l); k.stroke(); } }
    k.restore();
  }

  // Cyfry. Tarcza środkowa: rzymskie na łuku wokół maski słońca.
  k.fillStyle = "rgba(70,40,28,0.9)"; k.textAlign = "center"; k.textBaseline = "middle";
  k.font = "600 22px Georgia, 'Times New Roman', serif";
  const srodkowa = TARCZE[0];
  for (const n of srodkowa.godziny) {
    const l = liniaGodziny(srodkowa.nodus, "rowne", n);
    if (!l.length) continue;
    // Punkt linii najbliższy łukowi o promieniu 0,52 m wokół środka.
    let best = null, bd2 = Infinity;
    for (const p of l) { const d = Math.abs(Math.hypot(p[0] - SRODEK[0], p[1] - SRODEK[1]) - 0.6); if (d < bd2) { bd2 = d; best = p; } }
    if (best && wewnatrz(best, srodkowa.pole)) k.fillText(napisGodziny(srodkowa, n), doU(best[0]), doV(best[1]) - 4);
  }
  // Tarcze boczne: przy najniższym punkcie linii w polu.
  k.font = "600 24px Georgia, 'Times New Roman', serif";
  for (const t of TARCZE.slice(1)) {
    for (const n of t.godziny) {
      const l = liniaGodziny(t.nodus, t.rachuba, n).filter((p) => wewnatrz(p, t.pole));
      if (!l.length) continue;
      const p = l[l.length - 1];
      const q = [p[0], p[1] + 0.07];
      if (wewnatrz(q, t.pole)) k.fillText(String(n), doU(q[0]), doV(q[1]));
    }
  }

  // Złoto: znaki dat przy końcach krzywych, godła wokół pola środkowego,
  // frędzla wzdłuż górnej krawędzi. Każde złoto ma też wypukłość i metal.
  const zlote = [];
  for (const t of TARCZE.slice(1)) {
    const strona = t.id === "lewa" ? -1 : 1;
    for (const d of DEKLINACJE_DAT) {
      const l = krzywaDnia(t.nodus, d.d).filter((p) => wewnatrz(p, t.pole));
      if (!l.length) continue;
      const p = strona < 0 ? l[0] : l[l.length - 1];
      zlote.push({ znak: d.znak, p: [p[0] + strona * 0.1, p[1] + 0.02], r: 0.085 });
      if (d.d === 0) zlote.push({ znak: "♎", p: [(strona < 0 ? l[l.length - 1] : l[0])[0] - strona * 0.1, p[1] + 0.02], r: 0.085 });
    }
  }
  zlote.push(...zlotePolozenia());
  for (const z of zlote) {
    const u = doU(z.p[0]), v = doV(z.p[1]), s = z.r * (TW / (TX1 - TX0));
    rysujZnak(k, z.znak, u, v, s, zloto);
    b.save(); b.shadowColor = "#fff"; b.shadowBlur = 6; rysujZnak(b, z.znak, u, v, s, "#f4f4f4"); b.restore();
    rysujZnak(m, z.znak, u, v, s, "rgb(0,80,255)");
  }
  // Frędzla: złote łuki wzdłuż górnej krawędzi.
  for (let x = TX0; x < TX1; x += 0.07) {
    const y = gornaKrawedz(x);
    for (const [ctx, c] of [[k, zloto], [b, "#eee"], [m, "rgb(0,90,255)"]]) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.ellipse(doU(x + 0.035), doV(y) + 6, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(doU(x), doV(y) - 4, doU(x + 0.07) - doU(x) + 1, 12);
    }
  }

  const t1 = new THREE.CanvasTexture(kolor); t1.colorSpace = THREE.SRGBColorSpace; t1.anisotropy = 8;
  const t2 = new THREE.CanvasTexture(wypuklosc); t2.anisotropy = 8;
  const t3 = new THREE.CanvasTexture(metal);
  return { mapa: t1, wypuklosc: t2, metal: t3 };
}

function geometriaDraperii(THREE) {
  const nx = 220, ny = 46;
  const poz = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny;
    for (let i = 0; i <= nx; i++) {
      const x = X0 + ((X1 - X0) * i) / nx;
      const yb = dolnaKrawedz(x), yt = gornaKrawedz(x);
      const y = yb + v * (yt - yb);
      const mf = maskaFald(x, y);
      const brzeg = Math.min(1, Math.abs(x - X0) / 0.5, Math.abs(X1 - x) / 0.5);
      let z = ZD + mf * (0.02 + 0.035 * fald(x, y) + 0.07 * (1 - v) ** 2);
      z += (1 - brzeg) * 0.08 * Math.sin(y * 31 + x * 3) ** 2;
      if (v > 0.93) z += (v - 0.93) * 0.7;
      poz.push(x, y, z);
      uv.push((x - TX0) / (TX1 - TX0), (y - TY0) / (TY1 - TY0));
    }
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b2 = a + 1, c = a + nx + 1, d = c + 1;
    idx.push(a, b2, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function materialy(THREE) {
  const std = (color, roughness = 0.85, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  return {
    tynk: std(0xe9dcc0, 0.93),
    zolty: std(0xd9a440, 0.8),
    szaryPanel: std(0xb9b5ab, 0.95),
    stiuk: std(0xbdb9b0, 0.8),
    skrzydlo: std(0x4f5254, 0.78, 0, { side: THREE.DoubleSide }),
    broda: std(0x3b3b39, 0.9),
    zloto: std(0xd9a93c, 0.3, 1),
    zlotoMat: std(0xc99a35, 0.45, 1),
    terakota: std(0xb5715a, 0.85),
    szyba: std(0x324249, 0.12, 0.3),
    rama: std(0xf3f2ee, 0.6),
    miedz: std(0x5e9884, 0.75, 0.2),
    cokol: std(0xb7b0a2, 0.95),
    zwir: std(0xc0b49c, 1),
    trawa: std(0x6c8b4a, 1),
    zelazo: std(0x2e2c29, 0.6, 0.6),
    znacznik: new THREE.MeshBasicMaterial({ color: 0xff3b2f })
  };
}

export function zbudujModel(THREE) {
  const M = materialy(THREE);
  const swiat = new THREE.Group(); swiat.name = "World";
  const sciana = new THREE.Group(); sciana.name = "WallFrame";
  sciana.rotation.y = OBROT_SCIANY;
  swiat.add(sciana);

  const dodaj = (rodzic, geo, mat, x = 0, y = 0, z = 0, nazwa) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
    if (nazwa) o.name = nazwa;
    rodzic.add(o); return o;
  };
  const pudlo = (rodzic, w, h, d, mat, x, y, z, nazwa) => dodaj(rodzic, new THREE.BoxGeometry(w, h, d), mat, x, y, z, nazwa);
  const grupa = (rodzic, nazwa) => { const g = new THREE.Group(); g.name = nazwa; rodzic.add(g); return g; };
  const v3 = (a) => new THREE.Vector3(...a);
  // Walec lub kapsuła między dwoma punktami.
  function miedzy(rodzic, a, b, r, mat, kapsula = false) {
    const A = v3(a), B = v3(b), d = B.clone().sub(A), L = d.length();
    const g = kapsula ? new THREE.CapsuleGeometry(r, Math.max(0.001, L - 2 * r), 4, 10) : new THREE.CylinderGeometry(r, r, L, 10);
    const o = dodaj(rodzic, g, mat);
    o.position.copy(A.clone().add(B).multiplyScalar(0.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  }
  function elipsoida(rodzic, c, r, mat, szum = 0, ziarno = 1) {
    const g = new THREE.IcosahedronGeometry(1, szum ? 4 : 3);
    if (szum) {
      const p = g.attributes.position, rr = los(ziarno), fazy = [rr() * 6, rr() * 6, rr() * 6];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const f = 1 + szum * (Math.sin(x * 9 + fazy[0]) * Math.sin(y * 11 + fazy[1]) * Math.sin(z * 10 + fazy[2]));
        p.setXYZ(i, x * f, y * f, z * f);
      }
      g.computeVertexNormals();
    }
    const o = dodaj(rodzic, g, mat, ...c);
    o.scale.set(...r);
    return o;
  }

  // ---------- Architektura alkierza ----------
  const W = SCIANA.szerokosc, H = SCIANA.wysokosc;
  const arch = grupa(sciana, "Architecture");
  pudlo(arch, W, H, SCIANA.glebokosc, M.tynk, 0, H / 2, -SCIANA.glebokosc / 2, "Wall");
  pudlo(arch, W + 0.1, 0.85, SCIANA.glebokosc + 0.1, M.cokol, 0, 0.42, -SCIANA.glebokosc / 2 + 0.03, "Plinth");
  // Pilastry narożne z szarymi płycinami.
  for (const s of [-1, 1]) {
    pudlo(arch, 0.5, H - 0.85, 0.08, M.zolty, s * (W / 2 - 0.25), 0.85 + (H - 0.85) / 2, 0.04, "Pilasters");
    for (const [y0, y1] of [[1.0, 4.6], [5.5, 8.1]]) pudlo(arch, 0.24, y1 - y0, 0.04, M.szaryPanel, s * (W / 2 - 0.25), (y0 + y1) / 2, 0.09);
  }
  // Pas z meandrem pod draperią.
  const meander = document.createElement("canvas"); meander.width = 2048; meander.height = 64;
  {
    const c = meander.getContext("2d");
    c.fillStyle = "#e4b24c"; c.fillRect(0, 0, 2048, 64);
    c.strokeStyle = "#9b7428"; c.lineWidth = 4;
    for (let x = 0; x < 2048; x += 40) {
      c.beginPath(); c.moveTo(x, 52); c.lineTo(x, 12); c.lineTo(x + 30, 12); c.lineTo(x + 30, 42); c.lineTo(x + 12, 42); c.lineTo(x + 12, 24); c.lineTo(x + 20, 24); c.stroke();
    }
    c.fillStyle = "#c99a35"; c.fillRect(0, 0, 2048, 5); c.fillRect(0, 59, 2048, 5);
  }
  const tm = new THREE.CanvasTexture(meander); tm.colorSpace = THREE.SRGBColorSpace; tm.wrapS = THREE.RepeatWrapping; tm.repeat.set(2.3, 1);
  pudlo(arch, W - 1.0, 0.22, 0.05, new THREE.MeshStandardMaterial({ map: tm, roughness: 0.8 }), 0, 5.3, 0.03, "Frieze");
  pudlo(arch, W, 0.06, 0.1, M.zolty, 0, 5.44, 0.05);
  pudlo(arch, W, 0.06, 0.1, M.zolty, 0, 5.16, 0.05);
  // Belkowanie nad mezzaninem i gzyms wieńczący.
  pudlo(arch, W, 0.16, 0.12, M.zolty, 0, 8.26, 0.06, "Cornice");
  pudlo(arch, W + 0.3, 0.12, 0.3, M.zolty, 0, 8.66, 0.12);
  pudlo(arch, W + 0.6, 0.2, 0.55, M.zolty, 0, 8.82, 0.2);
  pudlo(arch, W + 0.9, 0.16, 0.8, M.zolty, 0, 8.98, 0.3);
  // Dach miedziany: spadek od gzymsu w głąb bryły.
  {
    const dach = new THREE.Shape();
    dach.moveTo(0.75, 0); dach.lineTo(-SCIANA.glebokosc / 2, 2.6); dach.lineTo(-SCIANA.glebokosc - 0.5, 0); dach.lineTo(0.75, 0);
    const g = new THREE.ExtrudeGeometry(dach, { depth: W + 0.9, bevelEnabled: false });
    const o = dodaj(arch, g, M.miedz, -(W + 0.9) / 2, 9.06, 0, "Roof");
    o.rotation.y = Math.PI / 2; o.position.x = -(W + 0.9) / 2; o.position.z = 0;
    o.rotation.y = -Math.PI / 2; o.position.x = (W + 0.9) / 2;
  }
  // Okna: mezzanina i piano nobile.
  const okno = (cx, y0, y1, w, czapka) => {
    const g = grupa(arch, "Window");
    pudlo(g, w + 0.36, y1 - y0 + 0.36, 0.05, M.zolty, cx, (y0 + y1) / 2, 0.025);
    // Szyba przed licem obramienia (0,05–0,07 m), nie w tej samej płaszczyźnie:
    // wspólna płaszczyzna dawała migotanie przy obracaniu kamery.
    pudlo(g, w, y1 - y0, 0.02, M.szyba, cx, (y0 + y1) / 2, 0.06);
    pudlo(g, w, 0.05, 0.06, M.rama, cx, y0 + 0.025, 0.06);
    pudlo(g, w, 0.05, 0.06, M.rama, cx, y1 - 0.025, 0.06);
    for (const dx of [-w / 2 + 0.03, 0, w / 2 - 0.03]) pudlo(g, 0.06, y1 - y0, 0.06, M.rama, cx + dx, (y0 + y1) / 2, 0.06);
    for (let k2 = 1; k2 < 4; k2++) pudlo(g, w, 0.02, 0.05, M.rama, cx, y0 + ((y1 - y0) * k2) / 4, 0.055);
    pudlo(g, w + 0.5, 0.06, 0.16, M.zolty, cx, y0 - 0.2, 0.08);
    if (czapka) { pudlo(g, w + 0.8, 0.12, 0.28, M.zolty, cx, y1 + 0.35, 0.12); pudlo(g, w + 0.6, 0.2, 0.18, M.zolty, cx, y1 + 0.22, 0.08); }
  };
  const [lx] = zZdjecia(387, 0), [, my0] = zZdjecia(0, 370), [, my1] = zZdjecia(0, 150);
  for (const s of [-1, 1]) {
    okno(s * Math.abs(lx), my0, my1, 1.26, false);
    okno(s * Math.abs(lx), 1.35, 4.4, 1.35, true);
  }
  // Grunt, trawnik i bryła korpusu na zachód od alkierza (tło).
  const grunt = dodaj(swiat, new THREE.PlaneGeometry(90, 90), M.zwir, 0, -0.01, 15, "Ground");
  grunt.rotation.x = -Math.PI / 2; grunt.castShadow = false;
  for (const s of [-1, 1]) {
    const t = dodaj(swiat, new THREE.PlaneGeometry(9, 22), M.trawa, s * 7, 0.005, 22, "Lawn");
    t.rotation.x = -Math.PI / 2; t.castShadow = false;
  }
  const korpus = grupa(sciana, "MainBody");
  pudlo(korpus, 24, 9.6, 14, M.tynk, -W / 2 - 12, 4.8, -6.5);
  pudlo(korpus, 24.5, 0.5, 14.6, M.zolty, -W / 2 - 12, 9.4, -6.5);
  pudlo(korpus, 24, 1.6, 12, M.miedz, -W / 2 - 12, 10.4, -7);
  for (let i = 0; i < 6; i++) {
    const x = -W / 2 - 2 - i * 3.8;
    pudlo(korpus, 1.3, 2.9, 0.06, M.szyba, x, 2.9, 0.53);
    pudlo(korpus, 1.6, 3.2, 0.04, M.zolty, x, 2.9, 0.51);
    pudlo(korpus, 1.2, 1.2, 0.06, M.szyba, x, 7.0, 0.53);
    pudlo(korpus, 1.5, 1.5, 0.04, M.zolty, x, 7.0, 0.51);
  }

  // ---------- Dekoracja zegara ----------
  const dek = grupa(sciana, "Sundial");
  const tex = teksturyDraperii(THREE);
  const matDraperii = new THREE.MeshStandardMaterial({
    map: tex.mapa, bumpMap: tex.wypuklosc, bumpScale: 2.2, metalnessMap: tex.metal, roughnessMap: tex.metal,
    metalness: 1, roughness: 1, side: THREE.DoubleSide
  });
  const drap = dodaj(dek, geometriaDraperii(THREE), matDraperii, 0, 0, 0, "Drapery");

  // Medaliony: złote tło, rama, muszla u góry.
  const medalion = (c, rx, ry, nazwa) => {
    const g = grupa(dek, nazwa);
    const tlo = dodaj(g, new THREE.CircleGeometry(1, 48), M.zlotoMat, c[0], c[1], 0.012); tlo.scale.set(rx, ry, 1);
    const rama = dodaj(g, new THREE.TorusGeometry(1, 0.075, 10, 64), M.zolty, c[0], c[1], 0.03); rama.scale.set(rx, ry, 0.45);
    const muszla = grupa(g, nazwa + "Shell");
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.15 + (0.7 * i) / 8);
      miedzy(muszla, [c[0], c[1] + ry + 0.05, 0.05], [c[0] + Math.cos(a) * 0.2, c[1] + ry + 0.05 + Math.sin(a) * 0.17, 0.06], 0.022, M.stiuk, true);
    }
    // Girlanda perełek po bokach.
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) elipsoida(g, [c[0] + s * (rx + 0.1), c[1] + ry - 0.05 - i * 0.075, 0.04], [0.032, 0.03, 0.03], M.stiuk);
    return g;
  };
  const mSat = zZdjecia(785, 255), mL = zZdjecia(135, 255), mP = zZdjecia(1425, 255);
  medalion(mSat, 0.42, 0.47, "SaturnMedallion");
  medalion(mL, 0.47, 0.53, "MedallionWest");
  medalion(mP, 0.47, 0.53, "MedallionEast");
  // Popiersia w medalionach bocznych.
  const popiersie = (c, broda, ziarno) => {
    const g = grupa(dek, "Bust");
    elipsoida(g, [c[0], c[1] - 0.24, 0.07], [0.24, 0.13, 0.08], M.terakota);
    elipsoida(g, [c[0], c[1] - 0.08, 0.1], [0.07, 0.1, 0.07], M.terakota);
    elipsoida(g, [c[0] + 0.02, c[1] + 0.06, 0.12], [0.1, 0.125, 0.1], M.terakota, 0.03, ziarno);
    if (broda) elipsoida(g, [c[0] + 0.04, c[1] - 0.04, 0.17], [0.07, 0.09, 0.05], M.terakota, 0.12, ziarno + 1);
    else elipsoida(g, [c[0] - 0.05, c[1] + 0.12, 0.08], [0.09, 0.07, 0.07], M.terakota, 0.1, ziarno + 2);
  };
  popiersie(mL, true, 11);
  popiersie(mP, false, 21);

  // Saturn / Chronos: brodaty, skrzydlaty starzec w medalionie.
  const sat = grupa(dek, "Saturn");
  const glowa = [mSat[0] - 0.05, mSat[1] + 0.17, 0.33];
  elipsoida(sat, [mSat[0] + 0.12, mSat[1] - 0.22, 0.22], [0.33, 0.27, 0.21], M.stiuk);
  elipsoida(sat, glowa, [0.12, 0.145, 0.13], M.stiuk, 0.015, 3);
  elipsoida(sat, [glowa[0], glowa[1] - 0.17, glowa[2] + 0.06], [0.1, 0.16, 0.085], M.broda, 0.16, 4);
  elipsoida(sat, [glowa[0], glowa[1] + 0.02, glowa[2] - 0.03], [0.13, 0.12, 0.12], M.broda, 0.08, 5).scale.multiplyScalar(0.98);
  elipsoida(sat, glowa, [0.115, 0.14, 0.128], M.stiuk);
  // Prawa ręka (po lewej dla widza) zgięta, dłoń przy piersi trzyma złoty kłos.
  const ramieP = [mSat[0] - 0.22, mSat[1] - 0.08, 0.33], lokiec = [mSat[0] - 0.18, mSat[1] - 0.42, 0.45];
  const dlon = [mSat[0] + 0.03, mSat[1] - 0.33, 0.55];
  miedzy(sat, ramieP, lokiec, 0.062, M.stiuk, true);
  miedzy(sat, lokiec, dlon, 0.05, M.stiuk, true);
  elipsoida(sat, dlon, [0.055, 0.05, 0.05], M.stiuk);
  const klos = elipsoida(sat, [dlon[0] + 0.05, dlon[1] + 0.13, dlon[2] - 0.02], [0.035, 0.13, 0.015], M.zloto, 0.1, 9);
  klos.name = "Saturn_Attribute"; klos.rotation.z = -0.35;
  // Lewa ręka (po prawej dla widza) wyciągnięta w bok, trzyma kosę.
  const ramieL = [mSat[0] + 0.38, mSat[1] - 0.06, 0.3], dlonL = [mSat[0] + 0.95, mSat[1] - 0.42, 0.33];
  miedzy(sat, ramieL, dlonL, 0.058, M.stiuk, true);
  elipsoida(sat, dlonL, [0.06, 0.05, 0.06], M.stiuk);
  const kosa = grupa(sat, "Scythe");
  const kTop = zZdjecia(870, 215), kDol = zZdjecia(995, 338);
  miedzy(kosa, [kTop[0], kTop[1], 0.24], [kDol[0], kDol[1], 0.3], 0.018, M.zloto);
  {
    const krzywa = new THREE.QuadraticBezierCurve3(v3([kTop[0], kTop[1], 0.24]), v3([kTop[0] + 0.3, kTop[1] + 0.12, 0.2]), v3([kTop[0] + 0.62, kTop[1] - 0.12, 0.16]));
    const o = dodaj(kosa, new THREE.TubeGeometry(krzywa, 24, 0.03, 6), M.zloto);
    o.scale.z = 0.35; o.position.z = 0.14;
  }
  // Wstęgi.
  for (const [a, b, c] of [[[560, 240], [610, 270], [640, 310]], [[930, 250], [990, 285], [1010, 325]]]) {
    const pts = [a, b, c].map(([px, py], i) => { const [x, y] = zZdjecia(px, py); return v3([x, y, 0.06 + 0.03 * Math.sin(i * 2)]); });
    const o = dodaj(dek, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.035, 6), M.zloto, 0, 0, 0, "Ribbon");
    o.scale.z = 0.4;
  }
  // Skrzydła: trzy warstwy piór o falistej krawędzi, wyciągnięte z fazą,
  // jak stiuk. Duże po lewej dla widza, mniejsze za medalionem po prawej.
  const pioro = (L, w) => {
    const s2 = new THREE.Shape();
    s2.moveTo(0, 0); s2.quadraticCurveTo(w, L * 0.45, 0, L); s2.quadraticCurveTo(-w * 0.6, L * 0.45, 0, 0);
    return new THREE.ShapeGeometry(s2, 6);
  };
  const warstwa = (L0, L1, kat0, kat1, n, zab) => {
    // Obrys wachlarza: łuk od kąta kat0 do kat1, długości od L0 do L1, z zębami piór.
    const s2 = new THREE.Shape();
    s2.moveTo(0, 0);
    for (let i = 0; i <= n * 6; i++) {
      const f = i / (n * 6), kat = (kat0 + (kat1 - kat0) * f) * Math.PI / 180;
      const fala = 1 - zab * (1 - Math.abs(Math.cos(Math.PI * f * n)) ** 0.6);
      const L = (L0 + (L1 - L0) * Math.sin(Math.PI * Math.min(1, f * 1.15) * 0.5 + 0.0)) * fala;
      s2.lineTo(Math.cos(kat) * L, Math.sin(kat) * L);
    }
    s2.lineTo(0, 0);
    return new THREE.ExtrudeGeometry(s2, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 });
  };
  const skrzydlo = (u, lustro, skala, nazwa) => {
    const g = grupa(sat, nazwa);
    g.position.set(...u); g.scale.set(lustro * skala, skala, 1);
    const war = [[0.35, 1.05, 100, 205, 11, 0.16], [0.3, 0.72, 98, 200, 9, 0.18], [0.22, 0.45, 96, 190, 7, 0.22]];
    war.forEach(([L0, L1, a0, a1, n, zab], i) => {
      const o = dodaj(g, warstwa(L0, L1, a0, a1, n, zab), M.skrzydlo, 0, 0, i * 0.035);
      o.material = M.skrzydlo;
    });
    // Lotki rysowane pojedynczo na wierzchu, żeby było widać pióra.
    for (let i = 0; i < 12; i++) {
      const kat = 108 + i * 8, L = 0.5 + 0.45 * Math.sin((i / 11) * Math.PI * 0.6 + 0.4);
      const o = dodaj(g, pioro(L, 0.07), M.skrzydlo, 0, 0, 0.11 + i * 0.002);
      o.rotation.z = (kat - 90) * Math.PI / 180;
    }
    return g;
  };
  skrzydlo([mSat[0] - 0.12, mSat[1] + 0.05, 0.06], 1, 1, "WingWest");
  skrzydlo([mSat[0] + 0.14, mSat[1] + 0.16, 0.0], -1, 0.45, "WingEast");

  // Maska słońca w środku tarczy i dzwonki.
  const maska = grupa(dek, "SunMask");
  elipsoida(maska, [SRODEK[0], SRODEK[1], ZD + 0.02], [0.07, 0.075, 0.04], M.zloto, 0.05, 31);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    miedzy(maska, [SRODEK[0] + Math.cos(a) * 0.06, SRODEK[1] + Math.sin(a) * 0.06, ZD + 0.02], [SRODEK[0] + Math.cos(a) * (i % 2 ? 0.11 : 0.14), SRODEK[1] + Math.sin(a) * (i % 2 ? 0.11 : 0.14), ZD + 0.01], 0.012, M.zloto, true);
  }
  const profilDzwonka = [[0, 0], [0.05, 0], [0.048, 0.012], [0.036, 0.04], [0.03, 0.075], [0.022, 0.09], [0, 0.095]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const [nazwa, p] of Object.entries(DZWONKI)) {
    const o = dodaj(dek, new THREE.LatheGeometry(profilDzwonka, 20), M.zloto, p[0], p[1] - 0.05, ZD + 0.05, "Bell_" + nazwa);
    o.scale.z = 0.6;
  }

  // Putta: dwa przy narożach, dwa wewnętrzne trzymają wskazówki boczne,
  // dwa zwisają pod draperią między polami.
  const putto = (c, opcje, ziarno) => {
    const g = grupa(dek, "Putto");
    const [x, y] = c, z = opcje.z ?? 0.18;
    const glowaP = [x, y + 0.16, z + 0.04];
    elipsoida(g, [x, y, z], [0.12, 0.14, 0.1], M.stiuk);
    elipsoida(g, glowaP, [0.1, 0.105, 0.1], M.stiuk);
    elipsoida(g, [glowaP[0], glowaP[1] + 0.03, glowaP[2] - 0.02], [0.108, 0.1, 0.1], M.stiuk, 0.09, ziarno);
    for (const r2 of opcje.rece) {
      const bark = [x + Math.sign(r2[0] - x) * 0.09, y + 0.07, z];
      miedzy(g, bark, r2, 0.035, M.stiuk, true);
      elipsoida(g, r2, [0.035, 0.035, 0.035], M.stiuk);
    }
    if (opcje.nogi) for (const s of [-1, 1]) miedzy(g, [x + s * 0.05, y - 0.1, z], [x + s * 0.08 + opcje.nogi, y - 0.36, z + 0.05], 0.042, M.stiuk, true);
    for (const s of [-1, 1]) {
      const sk = dodaj(g, pioro(0.2, 0.08), M.stiuk, x + s * 0.06, y + 0.06, z - 0.08);
      sk.rotation.z = s * -0.9; sk.rotation.y = s * 0.4;
    }
    return g;
  };
  const rekaWsk = (n) => [n[0] + 0.05, n[1] + 0.12, 0.25];
  for (const s of [-1, 1]) {
    const px = (p) => (s < 0 ? p : 1550 - p);
    const naroze = zZdjecia(px(180), 388);
    putto(naroze, { rece: [[...zZdjecia(px(125), 420), 0.12], [...zZdjecia(px(232), 420), 0.12]] }, 40 + s);
    const nod = s < 0 ? NODUS_LEWY : NODUS_PRAWY;
    const wew = zZdjecia(px(372), 402);
    const reka = rekaWsk(nod); reka[0] = nod[0] - s * 0.05;
    putto(wew, { rece: [reka, [...zZdjecia(px(330), 428), 0.13]] }, 50 + s);
    const dolne = zZdjecia(px(528), 538);
    putto(dolne, { z: 0.16, rece: [[...zZdjecia(px(505), 500), 0.12], [...zZdjecia(px(552), 502), 0.12]], nogi: s * 0.04 }, 60 + s);
  }

  // Wskazówki: cienkie pręty zakończone kulką (nodusem). Położenia nasze.
  const nodusy = [];
  const wskazowka = (nazwa, z, ku) => {
    const g = grupa(dek, nazwa);
    miedzy(g, z, ku, 0.007, M.zelazo);
    const kulka = dodaj(g, new THREE.SphereGeometry(0.028, 18, 14), M.zloto, ...ku);
    kulka.name = nazwa + "_Nodus";
    nodusy.push(kulka);
    return g;
  };
  wskazowka("Gnomon_01", dlon, NODUS_SRODKOWY);
  wskazowka("Gnomon_02", [NODUS_LEWY[0] + 0.05, NODUS_LEWY[1] + 0.12, 0.25], NODUS_LEWY);
  wskazowka("Gnomon_03", [NODUS_PRAWY[0] - 0.05, NODUS_PRAWY[1] + 0.12, 0.25], NODUS_PRAWY);

  // Znaczniki punktu cienia (do włączenia przyciskiem).
  const znaczniki = [NODUS_SRODKOWY, NODUS_LEWY, NODUS_PRAWY].map((n, i) => {
    const o = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.056, 32), M.znacznik);
    o.name = "ShadowMarker_0" + (i + 1); o.visible = false; o.position.z = ZD + 0.004;
    dek.add(o); return o;
  });

  // Słońce i niebo.
  const slonce = new THREE.DirectionalLight(0xfff3df, 3.2);
  slonce.name = "Sun";
  slonce.castShadow = true;
  slonce.shadow.camera.left = -6; slonce.shadow.camera.right = 6;
  slonce.shadow.camera.top = 6; slonce.shadow.camera.bottom = -6;
  slonce.shadow.camera.near = 1; slonce.shadow.camera.far = 80;
  slonce.shadow.bias = -0.0002; slonce.shadow.normalBias = 0.012;
  swiat.add(slonce);
  const cel = new THREE.Object3D(); cel.position.set(0, 5, 0); swiat.add(cel); slonce.target = cel;

  swiat.traverse((o) => { if (o.isMesh && o.material === M.szyba) o.receiveShadow = false; });
  drap.castShadow = true;
  return { swiat, sciana, slonce, nodusy, znaczniki, draperia: drap };
}
