// Wspólny rdzeń przeglądarki modeli 3D: scena, światło, kamera z lotem między
// przystankami i pętla rysowania. Korzystają z niego zegary na stronie Wahadła
// i modele na stronie Perpetuum. Biblioteka three.js wczytuje się dopiero
// przy pierwszym wywołaniu, czyli gdy widz sam poprosi o model.

export async function utworzScene(pole, opis) {
  const THREE = await import("../vendor/three/three.module.js");
  const { GLTFLoader } = await import("../vendor/three/GLTFLoader.js");
  const { OrbitControls } = await import("../vendor/three/OrbitControls.js");
  const { RoomEnvironment } = await import("../vendor/three/RoomEnvironment.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  pole.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-label", opis || "");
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

  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let lot = null;

  // Kadr obejmujący cały obiekt, gdy model nie ma wycieczki.
  const kadruj = (obj) => {
    lot = null;
    const box = new THREE.Box3().setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
    const d = r / Math.sin((camera.fov * Math.PI) / 360);
    camera.near = d / 100; camera.far = d * 10; camera.updateProjectionMatrix();
    camera.position.set(c.x + d * 0.35, c.y + d * 0.2, c.z + d * 0.9);
    controls.target.copy(c); controls.update();
  };

  // Lot kamery do przystanku. Na wąskim ekranie kamera odsuwa się o 30 %,
  // chyba że przystanek zagląda do ciasnego wnętrza.
  const lec = (cel, kamera, { odRazu = false, near, far, minDistance, maxDistance, odsun = true } = {}) => {
    const c = new THREE.Vector3(...cel), poz = new THREE.Vector3(...kamera);
    if (odsun && camera.aspect < 1.2) poz.sub(c).multiplyScalar(1.3).add(c);
    if (near) camera.near = near;
    if (far) camera.far = far;
    camera.updateProjectionMatrix();
    if (minDistance !== undefined) controls.minDistance = minDistance;
    if (maxDistance !== undefined) controls.maxDistance = maxDistance;
    if (odRazu || ruchOgraniczony) { camera.position.copy(poz); controls.target.copy(c); lot = null; controls.update(); }
    else lot = { od: performance.now(), zPoz: camera.position.clone(), zCel: controls.target.clone(), doPoz: poz, doCel: c };
  };

  const zadania = [];
  const naKlatke = (fn) => zadania.push(fn);
  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    for (const fn of zadania) fn(document.hidden ? 0 : dt, teraz);
    if (lot) {
      const f = Math.min(1, (teraz - lot.od) / 1300), e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      camera.position.lerpVectors(lot.zPoz, lot.doPoz, e);
      controls.target.lerpVectors(lot.zCel, lot.doCel, e);
      if (f >= 1) lot = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, loader: new GLTFLoader(), kadruj, lec, naKlatke, ruchOgraniczony };
}
