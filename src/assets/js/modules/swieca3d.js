// Model 3D do części „Świeca i wahadło” na stronie Miar uniwersalnych.
// Kochański, „Acta Eruditorum” 1687, s. 261: płomień świecy w spokojnym
// powietrzu drga w odstępach równych na oko; wahadło, którego jedno wahnięcie
// trwa cztery albo sześć drgnięć, daje miarę czasu i długości. Pokój, lichtarz,
// stojak z zaciskiem i podziałka w calach reńskich są naszą rekonstrukcją.
// Scena jest budowana w kodzie (bez pliku GLB), w metrach, +Y w górę.
import { dlugoscWahadla, CAL_RENSKI_MM } from "./miary.js";

export const BLAT = 0.78;                    // wysokość blatu stołu
export const ZACISK = [0.62, 1.86, 0.05];     // punkt zawieszenia nici
export const SWIECA = [-0.28, BLAT, 0.05];    // podstawa lichtarza
export const PLOMIEN_Y = BLAT + 0.125 + 0.2 + 0.03;
export const OKNO = [-0.55, 1.62];          // środek okna w ścianie
export const AMPLITUDA = 0.14;               // rad, około 8°

// Kąt wahadła i numer drgnięcia (1…n) w chwili s od początku wahnięcia.
// Jedno wahnięcie (pół okresu) trwa n·τ; drgnięcie nr 1 zaczyna każde wahnięcie.
export function stanWahadla(s, tau, n, amp = AMPLITUDA) {
  const T = n * tau;
  return { kat: amp * Math.cos(Math.PI * s / T), nr: Math.floor(s / tau + 1e-9) % n + 1, faza: (s % tau) / tau };
}

// Przystanki: cel i kamera w metrach, ruch: czy wahadło ma się kołysać.
export const TRASA = [
  { cel: [0.2, 1.15, 0], kamera: [1.75, 1.55, 2.75], ruch: true },
  { cel: [SWIECA[0], PLOMIEN_Y + 0.01, SWIECA[2]], kamera: [-0.1, PLOMIEN_Y + 0.07, 0.42], ruch: true },
  { cel: [ZACISK[0], ZACISK[1] - 0.1, ZACISK[2]], kamera: [0.78, 1.7, 0.55], ruch: false },
  { cel: [ZACISK[0] + 0.02, ZACISK[1] - 0.17, 0], kamera: [0.86, 1.66, 0.62], ruch: false },
  { cel: [OKNO[0], OKNO[1], -0.6], kamera: [-0.2, 1.35, 1.1], ruch: false },
  { cel: [0.2, 1.25, 0], kamera: [0.15, 1.35, 2.9], ruch: true }
];

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let scena = null;
  $("s3Start").addEventListener("click", async () => {
    $("s3Start").disabled = true;
    $("s3Stan").textContent = t.wczytywanie;
    try {
      scena = await zbuduj(el, t, $);
      el.swieca3d = scena;
      $("s3Start").hidden = true;
      $("s3Stan").textContent = "";
    } catch (e) {
      console.error("swieca3d", e);
      $("s3Stan").textContent = t.blad;
      $("s3Start").disabled = false;
    }
  });
  return () => scena;
}

// ── tekstury rysowane na płótnie ──
function plotno(w, h, rysuj) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  rysuj(c.getContext("2d"), w, h);
  return c;
}
function losowy(ziarno) {
  let s = ziarno >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function teksturaDeski(THREE, jasna) {
  const r = losowy(jasna ? 7 : 3);
  const c = plotno(512, 512, (g, w, h) => {
    const desek = jasna ? 1 : 6;
    for (let i = 0; i < desek; i++) {
      const x0 = (i * w) / desek, dw = w / desek;
      const ton = jasna ? 0 : (r() - 0.5) * 18;
      g.fillStyle = `rgb(${(jasna ? 150 : 92) + ton},${(jasna ? 104 : 60) + ton * 0.7},${(jasna ? 62 : 34) + ton * 0.4})`;
      g.fillRect(x0, 0, dw, h);
      for (let k = 0; k < 70; k++) {
        const x = x0 + r() * dw;
        g.strokeStyle = `rgba(${jasna ? 70 : 40},${jasna ? 42 : 22},${jasna ? 20 : 10},${0.05 + r() * 0.12})`;
        g.lineWidth = 0.6 + r() * 1.8;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / 60 + k) * 2.5 + (r() - 0.5) * 1.5, y);
        g.stroke();
      }
      if (!jasna) { g.fillStyle = "rgba(20,10,4,.55)"; g.fillRect(x0, 0, 2, h); }
    }
  });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.anisotropy = 4;
  return tx;
}

function teksturaTynku(THREE) {
  const r = losowy(11);
  const c = plotno(256, 256, (g, w, h) => {
    g.fillStyle = "#cdbb9a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const v = r();
      g.fillStyle = `rgba(${v > 0.5 ? 255 : 90},${v > 0.5 ? 245 : 75},${v > 0.5 ? 225 : 55},${0.025 + r() * 0.05})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4);
    }
  });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  return tx;
}

// Podziałka: cale reńskie od zacisku w dół, liczby co 6 cali.
function teksturaPodzialki(THREE, dlugosc, przecinek) {
  const px = 2048, napisy = 160;
  const c = plotno(napisy, px, (g, w, h) => {
    g.fillStyle = "#e6d6b0"; g.fillRect(0, 0, w, h);
    const cali = Math.floor((dlugosc * 1000) / CAL_RENSKI_MM);
    const na1 = h / ((dlugosc * 1000) / CAL_RENSKI_MM);
    g.strokeStyle = "#2a1c10"; g.fillStyle = "#2a1c10";
    g.font = "bold 30px serif"; g.textAlign = "left"; g.textBaseline = "middle";
    for (let i = 0; i <= cali * 4; i++) {
      const y = (i / 4) * na1, pelny = i % 4 === 0, szesc = i % 24 === 0;
      g.lineWidth = szesc ? 3 : pelny ? 2 : 1;
      g.beginPath(); g.moveTo(0, y); g.lineTo(szesc ? 70 : pelny ? 46 : 22, y); g.stroke();
      if (szesc && i > 0) g.fillText(String(i / 4), 78, y);
    }
    g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
}

function teksturaPoswiaty(THREE) {
  const c = plotno(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,214,140,0.9)");
    gr.addColorStop(0.25, "rgba(255,170,80,0.35)");
    gr.addColorStop(1, "rgba(255,140,40,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// ── budowa sceny ──
export function zbudujPokoj(THREE) {
  const swiat = new THREE.Group();
  const cien = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  const dab = new THREE.MeshStandardMaterial({ map: teksturaDeski(THREE, true), roughness: 0.55, metalness: 0 });
  const podloga = new THREE.MeshStandardMaterial({ map: teksturaDeski(THREE, false), roughness: 0.8 });
  podloga.map.repeat.set(2, 2);
  const tynk = new THREE.MeshStandardMaterial({ map: teksturaTynku(THREE), roughness: 0.95 });
  tynk.map.repeat.set(3, 2);
  const mosiadz = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 });
  const wosk = new THREE.MeshStandardMaterial({ color: 0xf2e4be, roughness: 0.5, emissive: 0xb8682a, emissiveIntensity: 0.3 });
  const ciemne = new THREE.MeshStandardMaterial({ map: dab.map, color: 0x7a5a40, roughness: 0.6 });

  // podłoga i ściany
  const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), podloga);
  p.rotation.x = -Math.PI / 2; p.receiveShadow = true; swiat.add(p);
  // ściana z otworem okiennym (środek okna OKNO, otwór 0,76 × 0,96 m)
  const [ox, oy] = OKNO, ow = 0.38, oh = 0.48;
  const ksztalt = new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(3, 3.2), new THREE.Vector2(-3, 3.2)]);
  ksztalt.holes.push(new THREE.Path([new THREE.Vector2(ox - ow, oy - oh), new THREE.Vector2(ox - ow, oy + oh), new THREE.Vector2(ox + ow, oy + oh), new THREE.Vector2(ox + ow, oy - oh)]));
  const tynkSciany = tynk.clone();
  tynkSciany.map = tynk.map.clone(); tynkSciany.map.repeat.set(0.5, 0.6);
  const sciana = new THREE.Mesh(new THREE.ExtrudeGeometry(ksztalt, { depth: 0.1, bevelEnabled: false }), tynkSciany);
  sciana.position.z = -0.75; sciana.receiveShadow = true; sciana.castShadow = true;
  swiat.add(sciana);
  const bok = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.2, 3), tynk);
  bok.position.set(-1.6, 1.6, 0.8); bok.receiveShadow = true; swiat.add(bok);
  const listwa = new THREE.Mesh(new THREE.BoxGeometry(6, 0.14, 0.03), ciemne);
  listwa.position.set(0, 0.07, -0.64); swiat.add(listwa);

  // okno z nocnym niebem
  const okno = new THREE.Group();
  okno.position.set(OKNO[0], OKNO[1], -0.64);
  const niebo = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ color: 0x0b1428 }));
  niebo.position.z = -0.2; okno.add(niebo);
  const r = losowy(5), poz = [];
  for (let i = 0; i < 260; i++) poz.push((r() - 0.5) * 1.3, (r() - 0.5) * 1.5, -0.19);
  const gw = new THREE.BufferGeometry();
  gw.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  okno.add(new THREE.Points(gw, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 0.008, sizeAttenuation: true })));
  const rama = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), ciemne); m.position.set(x, y, 0); m.castShadow = true; okno.add(m); };
  rama(0.82, 0.06, 0, 0.48); rama(0.82, 0.06, 0, -0.48); rama(0.06, 1.02, -0.38, 0); rama(0.06, 1.02, 0.38, 0);
  rama(0.02, 0.9, 0, 0); rama(0.7, 0.02, 0, 0.15); rama(0.7, 0.02, 0, -0.15);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.16), dab);
  parapet.position.set(0, -0.53, 0.06); okno.add(parapet);
  swiat.add(okno);

  // stół: blat i toczone nogi
  const blat = cien(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.62), dab));
  blat.position.set(-0.15, BLAT - 0.0225, 0); swiat.add(blat);
  const profilNogi = [[0.03, 0], [0.03, 0.12], [0.022, 0.16], [0.032, 0.22], [0.02, 0.3], [0.018, 0.5], [0.028, 0.56], [0.024, 0.6], [0.032, 0.64], [0.032, BLAT - 0.045]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const geoNogi = new THREE.LatheGeometry(profilNogi, 20);
  for (const [x, z] of [[-0.65, -0.26], [0.35, -0.26], [-0.65, 0.26], [0.35, 0.26]]) {
    const n = cien(new THREE.Mesh(geoNogi, dab)); n.position.set(x, 0, z); swiat.add(n);
  }
  const oskrzynie = cien(new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.5), dab));
  oskrzynie.position.set(-0.15, BLAT - 0.085, 0); swiat.add(oskrzynie);

  // lichtarz mosiężny i świeca woskowa
  const lichtarz = new THREE.Group();
  lichtarz.position.set(...SWIECA);
  const prof = [[0, 0], [0.065, 0], [0.068, 0.006], [0.06, 0.012], [0.03, 0.02], [0.014, 0.03], [0.012, 0.055], [0.02, 0.065], [0.012, 0.075], [0.011, 0.1], [0.04, 0.108], [0.044, 0.114], [0.02, 0.118], [0.017, 0.125], [0, 0.125]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  lichtarz.add(cien(new THREE.Mesh(new THREE.LatheGeometry(prof, 48), mosiadz)));
  const swieca = cien(new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.012, 0.2, 32), wosk));
  swieca.position.y = 0.125 + 0.1; lichtarz.add(swieca);
  const r2 = losowy(9);
  for (let i = 0; i < 3; i++) {                     // zacieki wosku
    const a = r2() * Math.PI * 2, d = 0.02 + r2() * 0.05;
    const z = cien(new THREE.Mesh(new THREE.CapsuleGeometry(0.0028, d, 4, 8), wosk));
    z.position.set(Math.cos(a) * 0.0118, 0.325 - d / 2 - 0.004, Math.sin(a) * 0.0118); lichtarz.add(z);
  }
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.0008, 0.001, 0.012, 6), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 }));
  knot.position.y = 0.331; knot.rotation.z = 0.15; lichtarz.add(knot);
  swiat.add(lichtarz);

  // płomień: trzy warstwy addytywne i poświata
  const plomien = new THREE.Group();
  plomien.position.set(SWIECA[0], PLOMIEN_Y - 0.022, SWIECA[2]);
  const kropla = (w, h) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(new THREE.Vector2(w * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - u * 0.35), h * u)); }
    return new THREE.LatheGeometry(pts, 24);
  };
  const warstwa = (geo, kolor, op) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  plomien.add(warstwa(kropla(0.0085, 0.048), 0xff8a2a, 0.45));
  plomien.add(warstwa(kropla(0.0055, 0.036), 0xffd27a, 0.85));
  const rdzen = warstwa(kropla(0.0032, 0.012), 0x4a6cff, 0.6); rdzen.position.y = -0.001; plomien.add(rdzen);
  const poswiata = new THREE.Sprite(new THREE.SpriteMaterial({ map: teksturaPoswiaty(THREE), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  poswiata.scale.set(0.22, 0.22, 1); poswiata.position.y = 0.022; plomien.add(poswiata);
  swiat.add(plomien);

  const swiatlo = new THREE.PointLight(0xffb15e, 1.6, 0, 1.6);
  swiatlo.position.set(SWIECA[0], PLOMIEN_Y + 0.01, SWIECA[2]);
  swiatlo.castShadow = true;
  swiatlo.shadow.mapSize.set(1024, 1024);
  swiatlo.shadow.bias = -0.002;
  swiatlo.shadow.radius = 3;
  swiat.add(swiatlo);

  // stojak wahadła: krzyżak, słup, ramię, zacisk z dwóch policzków
  const stojak = new THREE.Group();
  const slupX = ZACISK[0] + 0.36;
  const sl = cien(new THREE.Mesh(new THREE.BoxGeometry(0.05, ZACISK[1] + 0.08, 0.05), ciemne));
  sl.position.set(slupX, (ZACISK[1] + 0.08) / 2, ZACISK[2]); stojak.add(sl);
  for (const kat of [0, Math.PI / 2]) {
    const s = cien(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.06), ciemne));
    s.position.set(slupX, 0.025, ZACISK[2]); s.rotation.y = kat; stojak.add(s);
  }
  const ramie = cien(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.05), ciemne));
  ramie.position.set(ZACISK[0] + 0.18, ZACISK[1] + 0.045, ZACISK[2]); stojak.add(ramie);
  const zastrzal = cien(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.03), ciemne));
  zastrzal.position.set(slupX - 0.09, ZACISK[1] - 0.06, ZACISK[2]); zastrzal.rotation.z = -Math.PI / 4; stojak.add(zastrzal);
  for (const dz of [-0.006, 0.006]) {
    const pol = cien(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.008), mosiadz));
    pol.position.set(ZACISK[0], ZACISK[1] + 0.003, ZACISK[2] + dz); stojak.add(pol);
  }
  const sruba = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 10), mosiadz);
  sruba.rotation.x = Math.PI / 2; sruba.position.set(ZACISK[0] + 0.008, ZACISK[1] + 0.008, ZACISK[2]); stojak.add(sruba);
  const kolek = cien(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 12), dab));
  kolek.rotation.x = Math.PI / 2; kolek.position.set(slupX, ZACISK[1] - 0.25, ZACISK[2] + 0.05); stojak.add(kolek);
  swiat.add(stojak);

  // zapas nici: od zacisku po ramieniu do kołka
  const nicMat = new THREE.LineBasicMaterial({ color: 0xe8dcc0 });
  const zapas = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(ZACISK[0], ZACISK[1], ZACISK[2]), new THREE.Vector3(ZACISK[0] + 0.02, ZACISK[1] + 0.072, ZACISK[2] + 0.028),
    new THREE.Vector3(slupX - 0.03, ZACISK[1] + 0.072, ZACISK[2] + 0.028), new THREE.Vector3(slupX - 0.004, ZACISK[1] - 0.25, ZACISK[2] + 0.06)
  ]);
  swiat.add(new THREE.Line(zapas, nicMat));

  // podziałka za nicią, w calach reńskich
  const DL = 1.5;
  const podzialka = cien(new THREE.Mesh(new THREE.BoxGeometry(0.05, DL, 0.008), [
    ciemne, ciemne, ciemne, ciemne, new THREE.MeshStandardMaterial({ map: null, roughness: 0.7 }), ciemne
  ]));
  podzialka.position.set(ZACISK[0] + 0.045, ZACISK[1] - DL / 2, ZACISK[2] - 0.05);
  swiat.add(podzialka);
  const wieszak = cien(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.04, 0.06), ciemne));
  wieszak.position.set(ZACISK[0] + 0.045, ZACISK[1] + 0.005, ZACISK[2] - 0.025); swiat.add(wieszak);

  // wahadło: nić i mosiężna kula z uszkiem
  const wahadlo = new THREE.Group();
  wahadlo.position.set(...ZACISK);
  const nic = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 1, 6), new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.9 }));
  nic.castShadow = true; wahadlo.add(nic);
  const kula = cien(new THREE.Mesh(new THREE.SphereGeometry(0.022, 40, 28), mosiadz));
  wahadlo.add(kula);
  const uszko = new THREE.Mesh(new THREE.TorusGeometry(0.0045, 0.0013, 8, 16), mosiadz);
  wahadlo.add(uszko);
  swiat.add(wahadlo);

  const ustawDlugosc = (L) => {
    nic.scale.y = L - 0.026; nic.position.y = -(L - 0.026) / 2;
    kula.position.y = -L; uszko.position.y = -L + 0.026;
  };

  return { swiat, plomien, poswiata, swiatlo, wahadlo, podzialka, wosk, ustawDlugosc, ksiezyc: null };
}

async function zbuduj(el, t, $) {
  const { utworzScene } = await import("./scena3d.js");
  const { THREE, scene, renderer, lec, naKlatke, ruchOgraniczony } = await utworzScene($("s3Scena"), t.scenaOpis);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMappingExposure = 1.05;
  scene.background = new THREE.Color(0x0d0905);
  scene.environmentIntensity = 0.2;
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  if (hemi) { hemi.intensity = 0.12; hemi.color.set(0x8fa4d0); hemi.groundColor.set(0x2a1a0c); }
  const m = zbudujPokoj(THREE);
  scene.add(m.swiat);
  const ksiezyc = new THREE.DirectionalLight(0x9fb6ff, 0.25);
  ksiezyc.position.set(-0.6, 2.4, -2.5); scene.add(ksiezyc);
  m.podzialka.material[4].map = teksturaPodzialki(THREE, 1.5, t.przecinek);
  m.podzialka.material[4].needsUpdate = true;

  const przecinek = (x, n) => x.toFixed(n).replace(".", t.przecinek ? "," : ".");
  const stan = { tau: Number($("s3Tau").value), n: 4, s: 0, gra: !ruchOgraniczony, nr: 0 };

  function przelicz() {
    const T = stan.n * stan.tau, L = dlugoscWahadla(T);
    m.ustawDlugosc(L);
    $("s3TauO").textContent = `${przecinek(stan.tau, 3)} s`;
    $("s3T").textContent = `${przecinek(T, 3)} s`;
    $("s3L").textContent = `${przecinek(L * 100, 1)} cm`;
    $("s3Lc").textContent = przecinek(L * 1000 / CAL_RENSKI_MM, 1);
  }

  const r = losowy(17);
  let szum = 0;
  naKlatke((dt) => {
    if (stan.gra) stan.s += dt;
    const w = stanWahadla(stan.s, stan.tau, stan.n);
    m.wahadlo.rotation.z = w.kat;
    // drgnięcie: płomień skacze w górę i jaśnieje na początku odstępu, potem opada
    const skok = stan.gra ? Math.exp(-w.faza * 9) : 0;
    szum += ((r() - 0.5) * 0.6 - szum) * Math.min(1, dt * 12);
    m.plomien.scale.set(1 - 0.06 * skok, 1 + 0.32 * skok + 0.03 * szum, 1 - 0.06 * skok);
    m.plomien.rotation.z = 0.025 * szum;
    m.swiatlo.intensity = 1.5 + 0.55 * skok + 0.08 * szum;
    m.poswiata.material.opacity = 0.75 + 0.25 * skok;
    m.wosk.emissiveIntensity = 0.28 + 0.12 * skok;
    $("s3Nr").textContent = stan.gra ? `${w.nr} / ${stan.n}` : "—";
  });

  function graj(tak) {
    stan.gra = tak;
    $("s3Graj").textContent = tak ? t.zatrzymaj : t.uruchom;
    $("s3Graj").setAttribute("aria-pressed", String(tak));
  }

  function przystanek(i, odRazu = false) {
    stan.nr = Math.max(0, Math.min(TRASA.length - 1, i));
    const p = TRASA[stan.nr];
    graj(p.ruch && !ruchOgraniczony);
    if (!p.ruch) stan.s = 0;
    $("s3NrP").textContent = String(t.przystanek || "").replace("{n}", stan.nr + 1).replace("{z}", TRASA.length);
    $("s3Tytul").textContent = t.wycieczka[stan.nr]?.t || "";
    $("s3Tekst").textContent = t.wycieczka[stan.nr]?.o || "";
    $("s3Wstecz").disabled = stan.nr === 0;
    $("s3Dalej").disabled = stan.nr === TRASA.length - 1;
    for (const b of el.querySelectorAll("[data-przystanek-s3]")) b.setAttribute("aria-pressed", String(Number(b.dataset.przystanekS3) === stan.nr));
    lec(p.cel, p.kamera, { odRazu, near: 0.01, far: 40, minDistance: 0.08, maxDistance: 8, odsun: stan.nr !== 1 });
  }

  $("s3Tau").addEventListener("input", () => { stan.tau = Number($("s3Tau").value); stan.s = 0; przelicz(); });
  for (const b of el.querySelectorAll("[data-s3-ile]")) {
    b.addEventListener("click", () => {
      stan.n = Number(b.dataset.s3Ile); stan.s = 0;
      for (const x of el.querySelectorAll("[data-s3-ile]")) x.setAttribute("aria-pressed", String(x === b));
      przelicz();
    });
  }
  $("s3Graj").addEventListener("click", () => graj(!stan.gra));
  $("s3Wstecz").addEventListener("click", () => przystanek(stan.nr - 1));
  $("s3Dalej").addEventListener("click", () => przystanek(stan.nr + 1));
  for (const b of el.querySelectorAll("[data-przystanek-s3]")) b.addEventListener("click", () => przystanek(Number(b.dataset.przystanekS3)));

  $("s3Panel").hidden = false;
  $("s3Wycieczka").hidden = false;
  przelicz();
  przystanek(0, true);
  return { stan, przystanek, model: m, THREE, scene, renderer };
}
