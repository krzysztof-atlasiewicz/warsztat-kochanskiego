// Model 3D do strony „Maszyna rachunkowa”: wnętrze maszyny Leibniza na pięć
// miejsc (walec schodkowy, koło odbierające, przeniesienie dziesiątek)
// według opisu zachowanej maszyny w Hanowerze (Stein 2016), z przełącznikiem
// przeniesienia: jak u Leibniza albo z poprawką Lehmanna. Moduł
// maszyna3d/wnetrze.js buduje części w kodzie (bez pliku GLB).

const grupuj = (n, j) => (j !== "en" && n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, j === "en" ? "," : " "));

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let stan = null;
  $("wnStart").addEventListener("click", async () => {
    $("wnStart").disabled = true;
    $("wnStan").textContent = t.wczytywanie;
    try {
      stan = await zbuduj(el, t, $);
      el.wnetrze3d = stan;
      $("wnStart").hidden = true;
      $("wnStan").textContent = "";
    } catch (e) {
      console.error("wnetrze3d", e);
      $("wnPanel").hidden = true;
      $("wnStan").textContent = t.blad;
      $("wnStart").disabled = false;
    }
  });
  return () => stan;
}

// Opis stanu: co pokazują koła, ile przeniesień wisi, nastawa i tryb.
export function opisStanu(t, o, j = "pl") {
  let s = t.stan.replace("{c}", o.cyfry).replace("{n}", grupuj(o.nastawa, j)).replace("{t}", o.tryb === "lehmann" ? t.trybLehmann : t.trybLeibniz);
  if (o.kreci) return s;
  if (o.zawieszone) s += " " + t.wisi.replace("{z}", o.zawieszone);
  if (o.utracone) s += " " + t.poza;
  return s;
}

async function zbuduj(el, t, $) {
  const [THREE, { OrbitControls }, { RoomEnvironment }, M, trasa] = await Promise.all([
    import("../vendor/three/three.module.js"),
    import("../vendor/three/OrbitControls.js"),
    import("../vendor/three/RoomEnvironment.js"),
    import("./maszyna3d/wnetrze.js"),
    fetch(t.plik).then((r) => r.json())
  ]);
  const j = t.jezyk === "en" ? "en" : "pl";

  $("wnPanel").hidden = false;
  const pole = $("wnScena");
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
  const swiatlo = new THREE.DirectionalLight(0xfff0d8, 2.0);
  swiatlo.position.set(-0.4, 1, 0.6);
  scene.add(swiatlo);

  const model = M.createModel();
  scene.add(model);

  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let nr = 0, ostatni = "";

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
  const pisz = () => {
    const o = M.odczyt(model);
    const s = opisStanu(t, o, j);
    if (s !== ostatni) { $("wnOdczyt").textContent = s; ostatni = s; }
    $("wnKrec").disabled = $("wnPusto").disabled = o.kreci;
    $("wnLehmann").checked = o.tryb === "lehmann";
  };
  const opis = () => {
    const p = trasa[nr][j];
    $("wnNrP").textContent = t.przystanek.replace("{n}", nr + 1).replace("{z}", trasa.length);
    $("wnTytul").textContent = p.t;
    $("wnTekst").textContent = p.o;
    $("wnSpis").replaceChildren(...trasa.map((s, i) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.textContent = s[j].t;
      b.setAttribute("aria-pressed", String(i === nr));
      b.addEventListener("click", () => wybierz(i));
      li.append(b); return li;
    }));
    $("wnWstecz").disabled = nr === 0;
  };
  const wybierz = (i, natychmiast = false) => {
    nr = i;
    const p = trasa[i];
    M.ustaw(model, { liczba: p.liczba, nastawa: p.nastawa, tryb: p.tryb, czesc: p.czesc, zawieszone: p.zawieszone }, natychmiast || ruchOgraniczony);
    $("wnNastawa").value = p.nastawa;
    if (p.obrot) M.krec(model, ruchOgraniczony);
    opis(); kadr(); pisz();
  };
  const nastawa = () => {
    const n = Math.round(+$("wnNastawa").value);
    const ok = n >= 0 && n <= 99999;
    $("wnBlad").hidden = ok;
    return ok ? n : null;
  };

  $("wnNastawa").addEventListener("change", () => { const n = nastawa(); if (n != null) { M.nastaw(model, n, ruchOgraniczony); pisz(); } });
  $("wnKrec").addEventListener("click", () => { const n = nastawa(); if (n == null) return; M.nastaw(model, n, true); M.krec(model, ruchOgraniczony); pisz(); });
  $("wnPusto").addEventListener("click", () => { $("wnNastawa").value = 0; M.nastaw(model, 0, ruchOgraniczony); M.krec(model, ruchOgraniczony); pisz(); });
  $("wnZeruj").addEventListener("click", () => { M.ustaw(model, { liczba: 0, nastawa: nastawa() ?? 0 }, ruchOgraniczony); pisz(); });
  $("wnLehmann").addEventListener("change", (e) => { M.tryb(model, e.target.checked ? "lehmann" : "leibniz"); pisz(); });
  $("wnWidokC").addEventListener("click", () => kadr(trasa[0].kamera, trasa[0].cel));
  $("wnWidokW").addEventListener("click", () => kadr(trasa[1].kamera, trasa[1].cel));
  $("wnWidokP").addEventListener("click", () => kadr(trasa[5].kamera, trasa[5].cel));
  $("wnDalej").addEventListener("click", () => wybierz((nr + 1) % trasa.length));
  $("wnWstecz").addEventListener("click", () => wybierz(Math.max(nr - 1, 0)));

  new ResizeObserver(() => { rozmiar(); kadr(); }).observe(pole);
  rozmiar();
  wybierz(0, true);

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (!document.hidden) { M.animuj(model, dt, ruchOgraniczony); pisz(); }
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, wybierz, model, M, get stan() { return { nr, ...M.odczyt(model) }; } };
}
