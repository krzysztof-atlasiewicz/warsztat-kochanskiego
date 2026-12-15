// Model 3D do strony „Maszyna rachunkowa”: pałeczki Napiera według
// „Rabdologiae” (1617), księga I, rozdział I, i karta z tablicą dziewięciu
// wielokrotności, którą Kochański przeciwstawił maszynie Leibniza
// (14 marca 1696). Moduł maszyna3d/paleczki.js buduje przybory w kodzie
// (bez pliku GLB). Biblioteka three.js wczytuje się dopiero na prośbę czytelnika.

// Bez importu modelu na starcie: paleczki.js ciągnie three.js.
const cyfry = (n) => String(Math.floor(Math.abs(n))).split("").map(Number);

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let stan = null;
  $("mzStart").addEventListener("click", async () => {
    $("mzStart").disabled = true;
    $("mzStan").textContent = t.wczytywanie;
    try {
      stan = await zbuduj(el, t, $);
      el.maszyna3d = stan;
      $("mzStart").hidden = true;
      $("mzStan").textContent = "";
    } catch (e) {
      console.error("maszyna3d", e);
      $("mzPanel").hidden = true;
      $("mzStan").textContent = t.blad;
      $("mzStart").disabled = false;
    }
  });
  return () => stan;
}

// Po polsku liczb czterocyfrowych nie dzielimy spacją.
const grupuj = (n, j) => (j !== "en" && n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, j === "en" ? "," : "\u00a0"));

// Opis bieżącego kroku: które pałeczki, jaki wiersz, co na ukosach, ile do tej pory.
export function opisKroku(t, P, a, b, krok, j = "pl") {
  const d = P.dobierz(a);
  if (!d) return { paleczki: t.zaMalo, odczyt: "", suma: "" };
  const paleczki = t.paleczki.replace("{lista}", d.map((x) => t.paleczka.replace("{c}", x.cyfra).replace("{p}", x.paleczka + 1).replace("{s}", x.sciana + 1)).join("; "));
  const cb = cyfry(b).reverse();
  if (!krok) return { paleczki, odczyt: t.wybierzKrok, suma: "" };
  const k = cb[Math.min(krok, cb.length) - 1];
  const w = P.wiersz(a, k);
  const ukosy = w.ukosy.map((u) => u.join("+") || "0").join(", ");
  const odczyt = t.odczyt.replace("{k}", k).replace("{u}", ukosy).replace("{w}", grupuj(w.wartosc, j)).replace("{p}", w.przeniesienia);
  let suma = 0;
  for (let i = 0; i < Math.min(krok, cb.length); i++) suma += a * cb[i] * 10 ** i;
  return { paleczki, odczyt, suma: t.suma.replace("{s}", grupuj(suma, j)).replace("{z}", grupuj(a * b, j)) };
}

async function zbuduj(el, t, $) {
  const [THREE, { OrbitControls }, { RoomEnvironment }, P, trasa] = await Promise.all([
    import("../vendor/three/three.module.js"),
    import("../vendor/three/OrbitControls.js"),
    import("../vendor/three/RoomEnvironment.js"),
    import("./maszyna3d/paleczki.js"),
    fetch(t.plik).then((r) => r.json())
  ]);
  const j = t.jezyk === "en" ? "en" : "pl";

  $("mzPanel").hidden = false;
  const pole = $("mzScena");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", t.scenaOpis);
  pole.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.005, 3);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = 0.04; controls.maxDistance = 1;
  controls.enableDamping = true; controls.dampingFactor = 0.15;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  pmrem.dispose();
  const swiatlo = new THREE.DirectionalLight(0xfff0d8, 2.2);
  swiatlo.position.set(-0.4, 1, 0.5);
  scene.add(swiatlo);

  const przybory = P.createModel();
  scene.add(przybory);

  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let krok = 0, nr = 0, tryb = "komplet";

  const rozmiar = () => {
    const w = pole.clientWidth, v = Math.max(300, Math.round(w * 0.62));
    renderer.setSize(w, v, false);
    camera.aspect = w / v; camera.updateProjectionMatrix();
  };
  const kadr = (kamera = trasa[nr].kamera, cel = trasa[nr].cel) => {
    const c = new THREE.Vector3(...cel), o = new THREE.Vector3(...kamera).sub(c);
    camera.position.copy(o.multiplyScalar(Math.max(1, 0.9 / camera.aspect))).add(c);
    controls.target.copy(c); controls.update();
  };
  const liczby = () => {
    const a = Math.round(+$("mzA").value), b = Math.round(+$("mzB").value);
    const ok = a >= 1 && a <= 99999 && b >= 1 && b <= 9999;
    $("mzBlad").hidden = ok;
    return ok ? { a, b } : null;
  };
  const odswiez = (natychmiast = false) => {
    const l = liczby();
    if (!l) return;
    const dl = cyfry(l.b).length;
    $("mzKrok").max = dl;
    krok = Math.min(krok, dl);
    $("mzKrok").value = krok;
    $("mzKrokO").textContent = krok ? `${krok} / ${dl}` : "—";
    P.ustaw(przybory, { ...l, krok, tryb }, natychmiast || ruchOgraniczony);
    const o = opisKroku(t, P, l.a, l.b, tryb === "ulozone" ? krok : 0, j);
    $("mzPaleczki").textContent = tryb === "ulozone" ? o.paleczki : "";
    $("mzOdczyt").textContent = tryb === "ulozone" ? o.odczyt : "";
    $("mzSuma").textContent = tryb === "ulozone" ? o.suma : "";
  };
  const opis = () => {
    const p = trasa[nr][j];
    $("mzNrP").textContent = t.przystanek.replace("{n}", nr + 1).replace("{z}", trasa.length);
    $("mzTytul").textContent = p.t;
    $("mzTekst").textContent = p.o;
    $("mzSpis").replaceChildren(...trasa.map((s, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = s[j].t;
      b.setAttribute("aria-pressed", String(i === nr));
      b.addEventListener("click", () => wybierz(i));
      li.append(b); return li;
    }));
    $("mzWstecz").disabled = nr === 0;
  };
  const wybierz = (i) => {
    nr = i;
    const p = trasa[i];
    $("mzA").value = p.a; $("mzB").value = p.b;
    krok = p.krok; tryb = p.tryb;
    odswiez();
    opis(); kadr();
  };

  $("mzUloz").addEventListener("click", () => { tryb = "ulozone"; krok = 0; odswiez(); });
  $("mzZloz").addEventListener("click", () => { tryb = "komplet"; krok = 0; odswiez(); });
  $("mzA").addEventListener("change", () => { tryb = "ulozone"; krok = 0; odswiez(); });
  $("mzB").addEventListener("change", () => { krok = 0; odswiez(); });
  $("mzKrok").addEventListener("input", (e) => { tryb = "ulozone"; krok = +e.target.value; odswiez(); });
  $("mzWidokP").addEventListener("click", () => kadr([-0.004, 0.11, 0.05], [-0.004, 0, -0.002]));
  $("mzWidokK").addEventListener("click", () => kadr([0.1, 0.13, 0.06], [0.1, 0, 0.004]));
  $("mzKadr").addEventListener("click", () => kadr([0, 0.22, 0.24], [0, 0, 0]));
  $("mzDalej").addEventListener("click", () => wybierz((nr + 1) % trasa.length));
  $("mzWstecz").addEventListener("click", () => wybierz(Math.max(nr - 1, 0)));

  new ResizeObserver(() => { rozmiar(); kadr(); }).observe(pole);
  rozmiar();
  wybierz(0);
  P.ustaw(przybory, { a: trasa[0].a, b: trasa[0].b, krok: trasa[0].krok, tryb: trasa[0].tryb }, true);

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (!document.hidden) P.animuj(przybory, ruchOgraniczony ? 10 : dt, ruchOgraniczony);
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, wybierz, model: przybory, get stan() { return { nr, krok, tryb }; } };
}
