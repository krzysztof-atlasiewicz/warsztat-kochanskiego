// Modele 3D na stronie Wahadła: dwa zegary Thureta sterowane prostym modelem
// chodu i poglądowy żaglowiec z zegarem wahadłowym i balansowym. Biblioteka
// Three.js i pliki modeli ważą kilka megabajtów, więc nic nie wczytujemy,
// dopóki widz sam o to nie poprosi.

// Przystanki wycieczki po żaglowcu: cel i położenie kamery w układzie modelu
// (+X rufa, −X dziób, +Y w górę) oraz to, czy kabina ma być odsłonięta.
// Wnętrze oglądamy bez żagli, lin i masztów, żeby nie zasłaniały zegarów.
const PRZYSTANKI = [
  { cel: [-1.1, 4.6, 0], kamera: [-13.6, 10.6, 17.8], wnetrze: false },
  { cel: [-6.4, 3.0, 0], kamera: [-14.2, 5.6, 8.4], wnetrze: false },
  { cel: [-1.4, 2.2, 0], kamera: [-7.4, 5.6, 5.2], wnetrze: false },
  { cel: [-1.6, 6.2, 0], kamera: [-6.4, 7.6, 19.5], wnetrze: false },
  { cel: [4.4, 3.3, 0], kamera: [11.6, 5.4, 7.4], wnetrze: false },
  { cel: [4.15, 3.04, 0], kamera: [-0.25, 5.55, 5.3], wnetrze: true },
  { cel: [4.76, 3.12, -0.67], kamera: [2.08, 3.35, -1.03], wnetrze: true },
  { cel: [4.77, 3.13, 0.67], kamera: [2.08, 3.35, 0.96], wnetrze: true },
  { cel: [3.6, 2.57, 0.05], kamera: [1.55, 4.65, 2.65], wnetrze: true }
];
const UKRYWANE_WE_WNETRZU = ["CanvasSails", "StandingAndRunningRigging", "MastsAndYards",
  "CabinRoof", "CabinStarboardWall", "CabinPortWall", "CabinFrontWall"];

const MODELE = {
  zegary: "/assets/modele/dwa_zegary_thureta.glb",
  okret: "/assets/modele/zaglowiec_zegary.glb"
};

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let wybor = "zegary";
  let scena = null;

  for (const b of el.querySelectorAll("[data-m3d]")) {
    b.addEventListener("click", () => {
      wybor = b.dataset.m3d;
      for (const x of el.querySelectorAll("[data-m3d]")) x.setAttribute("aria-pressed", String(x === b));
      $("m3dOpis").textContent = t["opis_" + wybor] || "";
      $("m3dSterowanie").hidden = wybor !== "zegary";
      if (scena) scena.wczytaj(wybor);
      else $("m3dWycieczka").hidden = true;
    });
  }

  $("m3dStart").addEventListener("click", async () => {
    $("m3dStart").disabled = true;
    $("m3dStan").textContent = t.wczytywanie;
    try {
      if (!scena) scena = await zbuduj(el, t, $);
      await scena.wczytaj(wybor);
      $("m3dStart").hidden = true;
    } catch (e) {
      console.error("modele3d", e);
      $("m3dStan").textContent = t.blad;
      $("m3dStart").disabled = false;
    }
  });
}

async function zbuduj(el, t, $) {
  const THREE = await import("../vendor/three/three.module.js");
  const { GLTFLoader } = await import("../vendor/three/GLTFLoader.js");
  const { OrbitControls } = await import("../vendor/three/OrbitControls.js");
  const { RoomEnvironment } = await import("../vendor/three/RoomEnvironment.js");
  const { bindClockGLTF } = await import("./zegary/gltf-controller.js");
  const { createSimulation, LOCATIONS } = await import("./zegary/simulation.js");

  const pole = $("m3dScena");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  pole.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-label", t.scenaOpis);
  renderer.domElement.setAttribute("role", "img");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a60, 0.6));
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  const rozmiar = () => {
    const w = pole.clientWidth, h = Math.max(320, Math.round(w * 0.62));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(rozmiar).observe(pole);
  rozmiar();

  const loader = new GLTFLoader();
  const cache = {};
  let biezacy = null, zegary = null, mixer = null, lot = null, nrPrzystanku = 0;
  const sim = createSimulation({ timeScale: 1 });
  const ruchOgraniczony = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let pauza = !!ruchOgraniczony;

  const kadruj = (obj) => {
    const box = new THREE.Box3().setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
    const d = r / Math.sin((camera.fov * Math.PI) / 360);
    camera.near = d / 100; camera.far = d * 10; camera.updateProjectionMatrix();
    camera.position.set(c.x + d * 0.35, c.y + d * 0.2, c.z + d * 0.9);
    controls.target.copy(c); controls.update();
  };

  async function wczytaj(nazwa) {
    $("m3dStan").textContent = t.wczytywanie;
    if (!cache[nazwa]) cache[nazwa] = await loader.loadAsync(MODELE[nazwa]);
    const g = cache[nazwa];
    if (biezacy) scene.remove(biezacy);
    biezacy = g.scene; scene.add(biezacy);
    zegary = null; mixer = null;
    if (nazwa === "zegary") {
      if (!g.zegary) g.zegary = { seconds: bindClockGLTF(g.scene, { id: "seconds" }), halfseconds: bindClockGLTF(g.scene, { id: "halfseconds" }) };
      zegary = g.zegary;
      const otwarte = $("m3dWnetrze").checked ? 1 : 0;
      for (const z of Object.values(zegary)) z.setPresentation({ doorOpen: otwarte, cutaway: otwarte, exploded: 0 });
    } else {
      mixer = new THREE.AnimationMixer(g.scene);
      for (const clip of g.animations) mixer.clipAction(clip).play();
    }
    $("m3dWycieczka").hidden = nazwa !== "okret";
    if (nazwa === "okret") przystanek(nrPrzystanku, true);
    else { lot = null; kadruj(biezacy); }
    $("m3dStan").textContent = "";
    $("m3dPanel").hidden = false;
  }

  // ── wycieczka po żaglowcu ──────────────────────────────────────────────
  const lista = t.wycieczka || [];
  function przystanek(i, odRazu = false) {
    nrPrzystanku = Math.max(0, Math.min(PRZYSTANKI.length - 1, i));
    const p = PRZYSTANKI[nrPrzystanku], tekst = lista[nrPrzystanku] || {};
    const model = cache.okret?.scene;
    if (model) for (const n of UKRYWANE_WE_WNETRZU) { const o = model.getObjectByName(n); if (o) o.visible = !p.wnetrze; }
    $("m3dNr").textContent = String(t.przystanek || "").replace("{n}", nrPrzystanku + 1).replace("{z}", PRZYSTANKI.length);
    $("m3dTytul").textContent = tekst.t || "";
    $("m3dTekst").textContent = tekst.o || "";
    $("m3dWstecz").disabled = nrPrzystanku === 0;
    $("m3dDalej").disabled = nrPrzystanku === PRZYSTANKI.length - 1;
    for (const b of el.querySelectorAll("[data-przystanek]")) b.setAttribute("aria-pressed", String(Number(b.dataset.przystanek) === nrPrzystanku));
    const cel = new THREE.Vector3(...p.cel), poz = new THREE.Vector3(...p.kamera);
    if (camera.aspect < 1.2 && !p.wnetrze) poz.sub(cel).multiplyScalar(1.35).add(cel);
    camera.near = p.wnetrze ? 0.02 : 0.1; camera.far = 400; camera.updateProjectionMatrix();
    controls.minDistance = p.wnetrze ? 0.35 : 3; controls.maxDistance = p.wnetrze ? 12 : 70;
    if (odRazu || ruchOgraniczony) { camera.position.copy(poz); controls.target.copy(cel); lot = null; controls.update(); }
    else lot = { od: performance.now(), zPoz: camera.position.clone(), zCel: controls.target.clone(), doPoz: poz, doCel: cel };
  }
  $("m3dWstecz").addEventListener("click", () => przystanek(nrPrzystanku - 1));
  $("m3dDalej").addEventListener("click", () => przystanek(nrPrzystanku + 1));
  for (const b of el.querySelectorAll("[data-przystanek]")) b.addEventListener("click", () => przystanek(Number(b.dataset.przystanek)));

  const srodowisko = () => {
    const miejsce = $("m3dMiejsce").value;
    const temp = Number($("m3dTemp").value);
    $("m3dTempO").textContent = `${temp} °C`;
    sim.setEnvironment({ latitudeDeg: LOCATIONS[miejsce].latitudeDeg, tempC: temp });
    const s = sim.getState?.() || sim.step(0);
    const fmt = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1).replace(".", t.przecinek ? "," : ".") + " s";
    $("m3dChodS").textContent = fmt(s.clocks.seconds.errorPerDay);
    $("m3dChodP").textContent = fmt(s.clocks.halfseconds.errorPerDay);
  };
  $("m3dMiejsce").addEventListener("change", srodowisko);
  $("m3dTemp").addEventListener("input", srodowisko);
  $("m3dWnetrze").addEventListener("change", () => {
    if (!zegary) return;
    const o = $("m3dWnetrze").checked ? 1 : 0;
    for (const z of Object.values(zegary)) z.setPresentation({ doorOpen: o, cutaway: o, exploded: 0 });
  });
  const przyciskPauzy = () => { $("m3dPauza").textContent = pauza ? t.wznow : t.pauza; };
  $("m3dPauza").addEventListener("click", () => { pauza = !pauza; przyciskPauzy(); });
  przyciskPauzy();
  srodowisko();

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    const krok = pauza || document.hidden ? 0 : dt;
    if (zegary) {
      const s = sim.step(krok);
      for (const [id, z] of Object.entries(zegary)) {
        const c = s.clocks[id];
        z.update({ phase: c.phase, amplitude: c.amplitudeRad, length: c.length, displaySeconds: 10 * 3600 + 8 * 60 + c.displaySeconds });
      }
    }
    if (mixer) mixer.update(krok);
    if (lot) {
      const f = Math.min(1, (teraz - lot.od) / 1300), e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      camera.position.lerpVectors(lot.zPoz, lot.doPoz, e);
      controls.target.lerpVectors(lot.zCel, lot.doCel, e);
      if (f >= 1) lot = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return { wczytaj };
}
