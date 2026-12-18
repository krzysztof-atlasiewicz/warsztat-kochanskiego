// Modele 3D na stronie Perpetuum: nasze rekonstrukcje maszyn opisanych przez
// Worcestera i Wilkinsa, „Paradoxum Mechanicum” z „Technica curiosa” (1664,
// według ryciny Iconismus XIII)
// i trzech maszyn z „Analectów” Kochańskiego. Każdy plik GLB ma dwa klipy: „zamysl” (obieg, jaki
// przewidywał projekt, wymuszony dla objaśnienia) i „rzeczywistosc”
// (zamieranie ruchu przy przyjętych założeniach). Faza 0–1 to ułamek klipu.
// Przystanek: cel i położenie kamery w metrach (+Y w górę, widok od +Z),
// części do ukrycia, faza, wariant i czy ruch ma się toczyć.
const MODELE = {
  kolo: {
    plik: "/assets/modele/perpetuum_kolo.glb", teksty: "wycieczkaKolo",
    kamera: { near: 0.05, far: 200, minDistance: 0.6, maxDistance: 30 },
    trasa: [
      { cel: [0, 2.65, 0], kamera: [0.5, 3.35, 9.4], faza: 0, wariant: "zamysl", ruch: false },
      { cel: [0, 2.78, 0.95], kamera: [1.2, 3.25, 3.4], faza: 0, wariant: "zamysl", ruch: false },
      { cel: [2.09, 3.49, 0.34], kamera: [2.82, 3.78, 1.66], faza: 0, wariant: "zamysl", ruch: false },
      { cel: [1.91, 2.8, 0.2], kamera: [4.5, 3.1, 4.7], faza: 0.06, wariant: "zamysl", ruch: false },
      { cel: [-1.9, 2.9, 0.1], kamera: [-4.3, 3.55, 4.7], faza: 0.06, wariant: "zamysl", ruch: false },
      { cel: [0, 2.7, 0], kamera: [0.45, 3.3, 9.8], faza: 0, wariant: "zamysl", ruch: true },
      { cel: [0, 2.7, 0], kamera: [0, 3.15, 9.4], faza: 0.13, wariant: "zamysl", ruch: false },
      { cel: [0, 2.7, 0], kamera: [4.5, 3.9, 8.8], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  pochylnia: {
    plik: "/assets/modele/perpetuum_pochylnia.glb", teksty: "wycieczkaPochylnia",
    kamera: { near: 0.01, far: 40, minDistance: 0.15, maxDistance: 6 },
    trasa: [
      { cel: [-0.04, 0.43, 0.035], kamera: [-1.38, 1.48, 1.92], faza: 0.0, wariant: "zamysl", ruch: false },
      { cel: [0.34, 0.86, -0.02], kamera: [0.76, 1.04, 0.48], faza: 0.0, wariant: "zamysl", ruch: false },
      { cel: [-0.15, 0.41, 0.0], kamera: [0.51, 0.88, 1.02], faza: 0.24, wariant: "zamysl", ruch: true },
      { cel: [0.23, 0.63, 0.0], kamera: [0.5, 0.94, 0.48], faza: 0.53, wariant: "zamysl", ruch: false },
      { cel: [-0.14, 0.35, 0.16], kamera: [0.57, 0.73, 1.02], faza: 0.77, wariant: "zamysl", ruch: true },
      { cel: [-0.04, 0.43, 0.035], kamera: [-1.38, 1.48, 1.92], faza: 0.0, wariant: "zamysl", ruch: true },
      { cel: [-0.04, 0.43, 0.035], kamera: [-1.38, 1.48, 1.92], faza: 0.0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  mlyn: {
    plik: "/assets/modele/perpetuum_mlyn.glb", teksty: "wycieczkaMlyn",
    kamera: { near: 0.05, far: 200, minDistance: 0.6, maxDistance: 30 },
    trasa: [
      { cel: [0, 1.55, 0], kamera: [7.4, 5.2, 9.0], faza: 0.03, wariant: "zamysl", ruch: false },
      { cel: [2.72, 2.85, -0.42], kamera: [4.1, 4.7, 3.2], faza: 0.08, wariant: "zamysl", ruch: false },
      { cel: [-1.7, 1.55, 0.35], kamera: [-3.35, 2.65, 4.0], faza: 0.1, wariant: "zamysl", ruch: true },
      { cel: [-1.7, 1.72, -0.65], kamera: [-0.5, 2.6, -3.2], faza: 0.06, wariant: "zamysl", ruch: true },
      { cel: [0.35, 1.88, -0.48], kamera: [2.0, 3.5, 4.2], ukryj: ["ScrewTube", "UpperFeedChute", "Water_Stream"], faza: 0.18, wariant: "zamysl", ruch: true },
      { cel: [1.0, 1.27, 0.65], kamera: [2.0, 3.0, 3.25], ukryj: ["Hopper", "StoneCasing"], faza: 0.22, wariant: "zamysl", ruch: true },
      { cel: [0, 1.55, 0], kamera: [7.4, 5.2, 9.0], faza: 0, wariant: "zamysl", ruch: true },
      { cel: [0, 1.55, 0], kamera: [7.4, 5.2, 9.0], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  paradoxum: {
    plik: "/assets/modele/perpetuum_paradoxum.glb", teksty: "wycieczkaParadoxum",
    kamera: { near: 0.02, far: 100, minDistance: 0.3, maxDistance: 15 },
    trasa: [
      { cel: [0, 0.95, 0], kamera: [1.5, 1.6, 3.9], faza: 0, wariant: "zamysl", ruch: true },
      { cel: [1.03, 1.55, 0], kamera: [1.85, 1.95, 1.45], faza: 0.1, wariant: "zamysl", ruch: false },
      { cel: [0, 0.85, 0], kamera: [0.9, 1.35, 2.7], faza: 0.25, wariant: "zamysl", ruch: false },
      { cel: [0, 0.2, 0.05], kamera: [0.55, 0.6, 1.15], faza: 0.36, wariant: "zamysl", ruch: false },
      { cel: [0, 0.75, 0], kamera: [1.3, 1.15, 2.5], faza: 0.5, wariant: "zamysl", ruch: false },
      { cel: [0, 0.95, 0], kamera: [1.5, 1.6, 3.9], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  pragmatia1: {
    plik: "/assets/modele/perpetuum_pragmatia1.glb", teksty: "wycieczkaPragmatia1",
    kamera: { near: 0.02, far: 100, minDistance: 0.3, maxDistance: 15 },
    trasa: [
      { cel: [0, 1.4, 0], kamera: [3.4, 2.8, 4.6], faza: 0.0, wariant: "zamysl", ruch: true },
      { cel: [-0.78, 1.35, 0], kamera: [-1.6, 1.8, 1.65], faza: 0.13, wariant: "zamysl", ruch: false },
      { cel: [-0.75, 0.83, 0], kamera: [-1.35, 1.15, 1.0], ukryj: ["Sciana_tyl_AC"], faza: 0.23, wariant: "zamysl", ruch: false },
      { cel: [0, 1.2, 0], kamera: [1.0, 1.6, 2.5], faza: 0.4, wariant: "zamysl", ruch: false },
      { cel: [0, 1.45, 0], kamera: [2.7, 2.2, 3.0], faza: 0.7, wariant: "zamysl", ruch: false },
      { cel: [0, 1.35, 0], kamera: [3.4, 2.8, 4.6], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  pragmatia2: {
    plik: "/assets/modele/perpetuum_pragmatia2.glb", teksty: "wycieczkaPragmatia2",
    kamera: { near: 0.02, far: 100, minDistance: 0.3, maxDistance: 15 },
    trasa: [
      { cel: [0, 0.92, 0], kamera: [3.0, 2.57, 3.7], faza: 0.0, wariant: "zamysl", ruch: true },
      { cel: [0, 0.92, 0], kamera: [0.15, 1.62, 1.55], faza: 0.15, wariant: "zamysl", ruch: false },
      { cel: [0, 0.92, 0], kamera: [1.6, 1.12, 0.2], faza: 0.29, wariant: "zamysl", ruch: false },
      { cel: [0, 0.97, 0], kamera: [0.45, 1.57, 2.6], faza: 0.5, wariant: "zamysl", ruch: false },
      { cel: [0, 0.92, 0], kamera: [2.3, 3.07, 2.3], faza: 0.8, wariant: "zamysl", ruch: false },
      { cel: [0, 0.92, 0], kamera: [3.0, 2.57, 3.7], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  },
  pragmatia3: {
    plik: "/assets/modele/perpetuum_pragmatia3.glb", teksty: "wycieczkaPragmatia3",
    kamera: { near: 0.02, far: 100, minDistance: 0.3, maxDistance: 15 },
    trasa: [
      { cel: [0, 1.25, 0], kamera: [3.2, 2.8, 4.0], faza: 0.0, wariant: "zamysl", ruch: true },
      { cel: [0, 1.3, 0.16], kamera: [1.0, 1.9, 1.1], faza: 0.14, wariant: "zamysl", ruch: false },
      { cel: [0, 0.77, 0.16], kamera: [1.15, 0.85, 1.2], faza: 0.25, wariant: "zamysl", ruch: false },
      { cel: [0.48, 0.8, 0], kamera: [2.3, 1.5, 2.1], faza: 0.5, wariant: "zamysl", ruch: false },
      { cel: [0.55, 1.4, 0.15], kamera: [1.6, 1.95, 1.3], faza: 0.75, wariant: "zamysl", ruch: false },
      { cel: [0, 1.25, 0], kamera: [3.2, 2.8, 4.0], faza: 0, wariant: "rzeczywistosc", ruch: true }
    ]
  }
};

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let wybor = Object.keys(MODELE)[0];
  let scena = null;

  for (const b of el.querySelectorAll("[data-p3d]")) {
    b.addEventListener("click", () => {
      wybor = b.dataset.p3d;
      for (const x of el.querySelectorAll("[data-p3d]")) x.setAttribute("aria-pressed", String(x === b));
      $("p3dOpis").textContent = t["opis_" + wybor] || "";
      if (scena) scena.wczytaj(wybor);
    });
  }

  $("p3dStart").addEventListener("click", async () => {
    $("p3dStart").disabled = true;
    $("p3dStan").textContent = t.wczytywanie;
    try {
      if (!scena) scena = await zbuduj(el, t, $);
      await scena.wczytaj(wybor);
      $("p3dStart").hidden = true;
    } catch (e) {
      console.error("perpetuum3d", e);
      $("p3dStan").textContent = t.blad;
      $("p3dStart").disabled = false;
    }
  });
}

async function zbuduj(el, t, $) {
  const { utworzScene } = await import("./scena3d.js");
  const { THREE, scene, loader, lec, naKlatke, ruchOgraniczony } = await utworzScene($("p3dScena"), t.scenaOpis);
  const cache = {};
  let m = null, model = null, nr = 0, wariant = "zamysl", akcja = null;
  let pauza = ruchOgraniczony;
  const pamiec = {};

  async function wczytaj(wybor) {
    $("p3dStan").textContent = t.wczytywanie;
    if (!cache[wybor]) {
      const g = await loader.loadAsync(MODELE[wybor].plik);
      const mixer = new THREE.AnimationMixer(g.scene);
      const akcje = {};
      for (const k of ["zamysl", "rzeczywistosc"]) {
        const clip = g.animations.find((c) => c.name === k);
        if (!clip) continue;
        const a = mixer.clipAction(clip);
        // Zamieranie ruchu odtwarza się raz i zostaje na ostatniej klatce.
        if (k === "rzeczywistosc") { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
        akcje[k] = a;
      }
      cache[wybor] = { g, mixer, akcje, ukryte: [] };
    }
    if (m) scene.remove(m.g.scene);
    m = cache[wybor]; model = wybor;
    scene.add(m.g.scene);
    for (const ol of el.querySelectorAll("[data-wycieczka-p3d]")) ol.hidden = ol.dataset.wycieczkaP3d !== wybor;
    przystanek(pamiec[wybor] || 0, true);
    $("p3dStan").textContent = "";
    $("p3dWycieczka").hidden = false;
    $("p3dPanel").hidden = false;
  }

  function ustawWariant(w, faza, ruch) {
    wariant = w;
    for (const [k, a] of Object.entries(m.akcje)) {
      if (k !== w) { a.stop(); continue; }
      a.reset(); a.play();
      a.time = faza * a.getClip().duration;
      a.paused = !ruch || pauza;
    }
    akcja = m.akcje[w] || null;
    m.mixer.update(0);
    for (const b of el.querySelectorAll("[data-wariant-p3d]")) b.setAttribute("aria-pressed", String(b.dataset.wariantP3d === w));
    odczytFazy();
  }

  function ukryj(nazwy = []) {
    for (const o of m.ukryte) o.visible = true;
    m.ukryte = nazwy.map((n) => m.g.scene.getObjectByName(n)).filter(Boolean);
    for (const o of m.ukryte) o.visible = false;
  }

  function przystanek(i, odRazu = false) {
    const cfg = MODELE[model], trasa = cfg.trasa, lista = t[cfg.teksty] || [];
    nr = Math.max(0, Math.min(trasa.length - 1, i));
    pamiec[model] = nr;
    const p = trasa[nr], tekst = lista[nr] || {};
    ukryj(p.ukryj);
    ustawWariant(p.wariant, p.faza, p.ruch);
    $("p3dNr").textContent = String(t.przystanek || "").replace("{n}", nr + 1).replace("{z}", trasa.length);
    $("p3dTytul").textContent = tekst.t || "";
    $("p3dTekst").textContent = tekst.o || "";
    $("p3dWstecz").disabled = nr === 0;
    $("p3dDalej").disabled = nr === trasa.length - 1;
    for (const b of el.querySelectorAll(`[data-wycieczka-p3d="${model}"] [data-przystanek]`)) b.setAttribute("aria-pressed", String(Number(b.dataset.przystanek) === nr));
    lec(p.cel, p.kamera, { odRazu, ...cfg.kamera });
  }

  const odczytFazy = () => {
    if (!akcja) return;
    const f = Math.min(1, akcja.time / akcja.getClip().duration);
    $("p3dFaza").value = String(Math.round(f * 1000) / 1000);
    $("p3dFazaO").textContent = f.toFixed(2).replace(".", t.przecinek ? "," : ".");
  };

  $("p3dWstecz").addEventListener("click", () => przystanek(nr - 1));
  $("p3dDalej").addEventListener("click", () => przystanek(nr + 1));
  for (const b of el.querySelectorAll("[data-przystanek]")) b.addEventListener("click", () => przystanek(Number(b.dataset.przystanek)));
  for (const b of el.querySelectorAll("[data-wariant-p3d]")) b.addEventListener("click", () => ustawWariant(b.dataset.wariantP3d, 0, true));
  $("p3dFaza").addEventListener("input", (e) => {
    if (!akcja) return;
    pauza = true; przyciskPauzy();
    akcja.paused = true;
    akcja.time = Number(e.target.value) * akcja.getClip().duration * 0.9999;
    m.mixer.update(0);
    odczytFazy();
  });
  const przyciskPauzy = () => { $("p3dPauza").textContent = pauza ? t.wznow : t.pauza; };
  $("p3dPauza").addEventListener("click", () => {
    pauza = !pauza; przyciskPauzy();
    if (akcja) {
      // Wznowienie zakończonego zamierania zaczyna je od początku.
      if (!pauza && wariant === "rzeczywistosc" && akcja.time >= akcja.getClip().duration - 1e-3) { akcja.reset(); akcja.play(); }
      akcja.paused = pauza;
    }
  });
  przyciskPauzy();

  naKlatke((dt) => {
    if (!m) return;
    m.mixer.update(dt);
    if (akcja && !akcja.paused) odczytFazy();
  });

  return { wczytaj };
}
