// Żaglowiec 3D w przyrządzie rejsu. Ten sam model co w zakładce „Modele 3D”,
// tyle że tu kołysze się według suwaka „Stan morza”: przechył w stopniach
// to amplituda przechyłu, a wahadło w kabinie zatacza łuk o trzy stopnie
// szerszy, dokładnie jak w rachunku przyrządu. Od progu, przy którym model
// przyjmuje, że wychwyt gubi impuls, wahadło wisi nieruchomo.
// Biblioteka i model ważą kilka megabajtów, więc wczytujemy je dopiero na
// prośbę widza; do tego czasu na pulpicie stoi rysunek.

const MODEL = "/assets/modele/zaglowiec_zegary.glb";

export async function uruchom(pole, { opis = "", kolysanieStop = 11 } = {}) {
  const THREE = await import("../vendor/three/three.module.js");
  const { GLTFLoader } = await import("../vendor/three/GLTFLoader.js");
  const { OrbitControls } = await import("../vendor/three/OrbitControls.js");
  const { RoomEnvironment } = await import("../vendor/three/RoomEnvironment.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", opis);
  pole.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdfe8ee, 0x3a4a52, 0.55));
  const slonce = new THREE.DirectionalLight(0xfff2dd, 1.6);
  slonce.position.set(-8, 12, 10);
  scene.add(slonce);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 400);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * 0.49;          // kamera nie schodzi pod wodę

  // Morze: siatka, której wierzchołki podnosi suma dwóch fal biegnących
  // w poprzek okrętu. Wysokość i tempo fal rosną ze stanem morza.
  const morzeGeo = new THREE.PlaneGeometry(90, 90, 120, 120);
  morzeGeo.rotateX(-Math.PI / 2);
  const baza = morzeGeo.attributes.position.array.slice();
  const morze = new THREE.Mesh(morzeGeo, new THREE.MeshStandardMaterial({
    color: 0x2f5866, roughness: 0.35, metalness: 0.05, flatShading: true
  }));
  scene.add(morze);
  const POZIOM = -0.25;                              // linia wody w układzie modelu
  const fala = (x, z, wys, w, t) =>
    wys * Math.sin(z * 0.32 - w * t) + wys * 0.35 * Math.sin(x * 0.21 + z * 0.12 - w * 0.7 * t);
  const ciemny = document.documentElement.dataset.theme === "dark" ||
    (document.documentElement.dataset.theme !== "light" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  scene.fog = new THREE.Fog(ciemny ? 0x1c2429 : 0xc9d3d6, 25, 70);

  const gltf = await new GLTFLoader().loadAsync(MODEL);
  const okret = new THREE.Group();
  okret.add(gltf.scene);
  scene.add(okret);

  // Wahadło prowadzimy sami, żeby jego łuk zależał od kołysania. Balans
  // obraca się według animacji dołączonej do modelu.
  const wahadlo = gltf.scene.getObjectByName("PendulumPivot");
  const mixer = new THREE.AnimationMixer(gltf.scene);
  for (const clip of gltf.animations)
    if (!clip.tracks.some((t) => t.name.startsWith("PendulumPivot"))) mixer.clipAction(clip).play();

  const box = new THREE.Box3().setFromObject(gltf.scene);
  const srodek = box.getCenter(new THREE.Vector3());
  const r = box.getSize(new THREE.Vector3()).length() / 2;

  // Kamera z ćwiartki rufowej: widać przechył i okna kabiny z zegarami.
  const kabina = gltf.scene.getObjectByName("SternCabin");
  const rufa = kabina ? Math.sign(new THREE.Box3().setFromObject(kabina).getCenter(new THREE.Vector3()).x - srodek.x) || 1 : 1;
  const kadruj = () => {
    const d = r / Math.sin((camera.fov * Math.PI) / 360) * 0.66;
    camera.position.set(srodek.x + rufa * d * 0.62, srodek.y + d * 0.2, srodek.z + d * 0.78);
    controls.target.set(srodek.x, srodek.y * 0.9, srodek.z);
    controls.minDistance = r * 0.5;
    controls.maxDistance = d * 1.6;
    controls.update();
  };
  const rozmiar = () => {
    const w = pole.clientWidth || 400, h = Math.round(w * 0.62);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const obserwator = new ResizeObserver(rozmiar);
  obserwator.observe(pole);
  rozmiar();
  kadruj();

  const ruchOgraniczony = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let kolysanie = 5;
  let widoczny = true;
  const io = new IntersectionObserver(([e]) => { widoczny = e.isIntersecting; });
  io.observe(pole);

  let t = 0, poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (!widoczny || document.hidden) return;
    if (!ruchOgraniczony) t += dt;

    // fale: amplituda od 0,1 m przy gładkim morzu do około 0,65 m w sztormie.
    // Kadłub ma około 2,7 m od stępki do pokładu, a linia wody leży na
    // wysokości POZIOM, więc nawet grzbiet sztormowej fali nie sięga burty.
    const wys = 0.1 + kolysanie * 0.04;
    const okres = Math.max(2.5, 9 - kolysanie * 0.46);   // jak fale na rysunku
    const w = (2 * Math.PI) / okres;
    const p = morzeGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = baza[i], z = baza[i + 2];
      p[i + 1] = POZIOM + fala(x, z, wys, w, t);
    }
    morzeGeo.attributes.position.needsUpdate = true;
    morzeGeo.computeVertexNormals();

    // okręt: przechył o amplitudzie równej nastawie, w rytmie fali
    const przechyl = (kolysanie * Math.PI) / 180;
    okret.rotation.x = przechyl * Math.sin(w * t - 0.6);
    okret.rotation.z = przechyl * 0.15 * Math.sin(w * 0.7 * t);
    // Okręt unosi się razem z wodą pod sobą (dotąd szedł w przeciwfazie
    // i wyglądał, jakby tonął), z lekkim opóźnieniem jak ciało pływające.
    okret.position.y = 0.85 * fala(srodek.x, srodek.z, wys, w, t - 0.15);

    // wahadło: łuk 3° + przechył, okres jednej sekundy; od progu stoi
    if (wahadlo) {
      const luk = kolysanie >= kolysanieStop ? 0 : ((3 + kolysanie) * Math.PI) / 180;
      wahadlo.rotation.z = luk * Math.sin(Math.PI * 2 * t);
    }
    mixer.update(ruchOgraniczony ? 0 : dt);
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    ustaw(k) { kolysanie = Number(k) || 0; },
    zniszcz() {
      renderer.setAnimationLoop(null);
      obserwator.disconnect();
      io.disconnect();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
