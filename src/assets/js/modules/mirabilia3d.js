// Model 3D do strony „Mirabilia chronometrica”: zegar ze wskazówką eliptyczną
// według propozycji XVII księgi IX „Technica curiosa” (Norymberga 1664,
// s. 655–657, Iconismus VI, fig. 26). Ze źródła pochodzą trzy płyty, otwór
// z czterema wycięciami, dwa kołki, lilia P, zabierak R, dwanaście godzin
// w nierównych odstępach i ozdoby (siedem planet albo zodiak). Obudowa,
// wymiary, koło godzinowe i promień otworu 18 mm są rekonstrukcją.
// Moduł mirabilia3d/mirabilia.js buduje zegar w kodzie (bez pliku GLB).
// Biblioteka three.js wczytuje się dopiero na prośbę czytelnika.

export const OBIEG = 36; // sekund na dwanaście godzin, umownie

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let stan = null;
  $("m3Start").addEventListener("click", async () => {
    $("m3Start").disabled = true;
    $("m3Stan").textContent = t.wczytywanie;
    try {
      stan = await zbuduj(el, t, $);
      el.mirabilia3d = stan;
      $("m3Start").hidden = true;
      $("m3Stan").textContent = "";
    } catch (e) {
      console.error("mirabilia3d", e);
      $("m3Panel").hidden = true;
      $("m3Stan").textContent = t.blad;
      $("m3Start").disabled = false;
    }
  });
  return () => stan;
}

export function zegarek(h) {
  const m = Math.floor(((h % 12) + 12) % 12 * 60 + 1e-4);
  return String(Math.floor(m / 60) || 12).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}

async function zbuduj(el, t, $) {
  const [THREE, { OrbitControls }, { RoomEnvironment }, Z, trasa] = await Promise.all([
    import("../vendor/three/three.module.js"),
    import("../vendor/three/OrbitControls.js"),
    import("../vendor/three/RoomEnvironment.js"),
    import("./mirabilia3d/mirabilia.js"),
    fetch(t.plik).then((r) => r.json())
  ]);
  const j = t.jezyk === "en" ? "en" : "pl";
  const liczba = (x, n = 2) => x.toFixed(n).replace(".", j === "en" ? "." : ",");

  $("m3Panel").hidden = false;
  const pole = $("m3Scena");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.97;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", t.scenaOpis);
  pole.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, 0.002, 5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = 0.048; controls.maxDistance = 2;
  controls.enableDamping = true; controls.dampingFactor = 0.15;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.86;
  pmrem.dispose();
  const swiatla = [[[-2, 3, 4], 2.08, 0xffefd2], [[3, 0.8, 2], 1.2, 0xd9e9ff], [[1, 4, -3], 1.6, 0xffe6bd]].map(([p, moc, kolor]) => {
    const s = new THREE.DirectionalLight(kolor, moc);
    s.position.set(...p); scene.add(s); return s;
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const glowne = swiatla[0];
  glowne.castShadow = true;
  glowne.shadow.mapSize.set(1536, 1536);
  Object.assign(glowne.shadow.camera, { left: -0.4, right: 0.4, bottom: -0.44, top: 0.44, near: 4, far: 7 });
  glowne.shadow.camera.updateProjectionMatrix();
  glowne.shadow.bias = -0.00016; glowne.shadow.normalBias = 0.00022;

  const zegar = Z.createModel();
  scene.add(zegar);
  const cienie = () => zegar.traverse((o) => {
    if (o.isMesh) { o.castShadow = !o.name.startsWith("Roman") && !o.material.transparent; o.receiveShadow = true; }
  });
  cienie();

  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let krok = 0, h = 0, gra = false;

  const rozmiar = () => {
    const w = pole.clientWidth, v = Math.max(320, Math.round(w * 0.72));
    renderer.setSize(w, v, false);
    camera.aspect = w / v; camera.updateProjectionMatrix();
  };
  const kadr = (kamera = trasa[krok].kamera, cel = trasa[krok].cel) => {
    const c = new THREE.Vector3(...cel), o = new THREE.Vector3(...kamera).sub(c);
    const q = +$("m3D").value;
    const skala = Math.max(1, 0.79 / camera.aspect) * Math.max(1, (36 * (q + 1) + 66) / 246);
    camera.position.copy(o.multiplyScalar(skala)).add(c);
    controls.target.copy(c); controls.update();
  };
  const faza = (x) => {
    h = ((+x % 12) + 12) % 12;
    Z.setPhase(zegar, h);
    $("m3Faza").value = h;
    $("m3FazaO").textContent = zegarek(h);
  };
  const opisD = () => {
    const q = +$("m3D").value;
    $("m3DO").textContent = liczba(q);
    $("m3Polosie").textContent = t.polosie
      .replace("{d}", liczba(q * 18, 1)).replace("{a}", liczba(Math.abs(q - 1) * 18, 1)).replace("{b}", liczba((q + 1) * 18, 1));
    el.querySelectorAll("[data-m3-d]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.m3D === q)));
  };
  const ustawD = (q) => { $("m3D").value = q; Z.setD(zegar, q); cienie(); opisD(); kadr(); };
  const graj = (g) => {
    gra = g && !ruchOgraniczony;
    $("m3Graj").textContent = gra ? t.pauza : t.uruchom;
    $("m3Graj").setAttribute("aria-pressed", String(gra));
  };
  const opis = () => {
    const p = trasa[krok][j];
    $("m3NrP").textContent = t.przystanek.replace("{n}", krok + 1).replace("{z}", trasa.length);
    $("m3Tytul").textContent = p.t;
    $("m3Tekst").textContent = p.o;
    $("m3Spis").replaceChildren(...trasa.map((s, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = s[j].t;
      b.setAttribute("aria-pressed", String(i === krok));
      b.addEventListener("click", () => wybierz(i));
      li.append(b); return li;
    }));
    $("m3Wstecz").disabled = krok === 0;
  };
  const wybierz = (i) => {
    krok = i;
    const p = trasa[i];
    for (const n of ["Case", "Dial", "VisibleDisc", "HiddenDisc", "HourWheel"]) zegar.getObjectByName(n).visible = !p.ukryj.includes(n);
    const front = zegar.getObjectByName("FrontBody");
    if (front) front.visible = !p.ukryj.includes("FrontBody");
    $("m3D").value = p.d; $("m3Rozl").value = p.rozlozenie;
    $("m3Ozdoba").value = p.ozdoba || "planety";
    $("m3Slad").checked = !!p.slad; $("m3Przekroj").checked = !!p.przekroj;
    Z.setD(zegar, p.d); Z.setRozlozenie(zegar, p.rozlozenie); Z.setOzdoba(zegar, $("m3Ozdoba").value);
    Z.setSlad(zegar, !!p.slad); Z.setCutaway(zegar, !!p.przekroj);
    cienie(); faza(p.faza); graj(p.animacja); opisD(); opis(); kadr();
  };

  $("m3Graj").addEventListener("click", () => graj(!gra));
  $("m3Faza").addEventListener("input", (e) => { graj(false); faza(e.target.value); });
  $("m3D").addEventListener("input", (e) => ustawD(+e.target.value));
  el.querySelectorAll("[data-m3-d]").forEach((b) => b.addEventListener("click", () => ustawD(+b.dataset.m3D)));
  $("m3Rozl").addEventListener("input", (e) => Z.setRozlozenie(zegar, +e.target.value));
  $("m3Ozdoba").addEventListener("change", (e) => {
    Z.setOzdoba(zegar, e.target.value);
    if (e.target.value !== "brak") { $("m3Przekroj").checked = false; Z.setCutaway(zegar, false); }
  });
  $("m3Slad").addEventListener("change", (e) => Z.setSlad(zegar, e.target.checked));
  $("m3Przekroj").addEventListener("change", (e) => Z.setCutaway(zegar, e.target.checked));
  $("m3Przod").addEventListener("click", () => kadr([0, 0, 0.49], [0, 0, 0]));
  $("m3Tyl").addEventListener("click", () => kadr([0, 0, -0.87], [0, 0, -0.072]));
  $("m3Kadr").addEventListener("click", () => kadr());
  $("m3Dalej").addEventListener("click", () => wybierz((krok + 1) % trasa.length));
  $("m3Wstecz").addEventListener("click", () => wybierz(Math.max(krok - 1, 0)));

  new ResizeObserver(() => { rozmiar(); kadr(); }).observe(pole);
  rozmiar();
  wybierz(0);

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.16, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (gra && !document.hidden) faza(h + (12 * dt) / OBIEG);
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, wybierz, faza, ustawD, model: zegar, get stan() { return { krok, h, gra }; } };
}
