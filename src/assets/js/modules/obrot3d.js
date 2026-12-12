// Modele 3D do strony „Obrót Ziemi”: góra z armatą (§ 19), glob (§ 22)
// i rzeka z rybą i perłą (§§ 15–17). Kochański, „Acta Eruditorum” 1685,
// s. 317–327. Krajobraz, postacie, prędkości i skale są naszą rekonstrukcją;
// moduły w katalogu obrot3d budują sceny w kodzie (bez plików GLB).
// Biblioteka three.js i modele wczytują się dopiero na prośbę czytelnika.

export const SCENY = ["eksperyment", "glob", "rzeka"];
export const CZAS = [7, 12, 8]; // sekundy jednego przebiegu, umowne

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let stan = null;
  $("o3Start").addEventListener("click", async () => {
    $("o3Start").disabled = true;
    $("o3Stan").textContent = t.wczytywanie;
    try {
      stan = await zbuduj(el, t, $);
      el.obrot3d = stan;
      $("o3Start").hidden = true;
      $("o3Stan").textContent = "";
    } catch (e) {
      console.error("obrot3d", e);
      $("o3Panel").hidden = true;
      $("o3Stan").textContent = t.blad;
      $("o3Start").disabled = false;
    }
  });
  return () => stan;
}

async function zbuduj(el, t, $) {
  const [THREE, { OrbitControls }, A, B, C, wycieczki] = await Promise.all([
    import("../vendor/three/three.module.js"),
    import("../vendor/three/OrbitControls.js"),
    import("./obrot3d/eksperyment.js"),
    import("./obrot3d/glob.js"),
    import("./obrot3d/rzeka.js"),
    fetch(t.plik).then((r) => r.json())
  ]);
  const moduly = [A, B, C], modele = [], trasy = SCENY.map((s) => wycieczki[s]);
  const j = t.jezyk === "en" ? "en" : "pl";
  const liczba = (x) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace(".", j === "en" ? "." : ",");

  $("o3Panel").hidden = false;
  const pole = $("o3Scena");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", t.scenaOpis);
  pole.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.005, 800);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.15;
  const sun = new THREE.DirectionalLight(0xffe6c6, 2.1);
  sun.position.set(-5, 9, 6);
  scene.add(new THREE.HemisphereLight(0xfffcf4, 0xb7c7d2, 1.66), sun);
  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let ix = 0, krok = 0, u = 0, wariant = "", uklad = "ryba", gra = false, g = null, reczny = false;
  const przystanek = () => trasy[ix][krok];

  const rozmiar = () => {
    const w = pole.clientWidth, h = Math.max(320, Math.round(w * 0.62));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };

  const kadr = () => {
    const { cel, kamera } = przystanek();
    controls.target.fromArray(cel);
    const skala = Math.max(1, (ix === 0 && krok === 0 ? 1.38 : ix === 2 && krok === 0 ? 1.21 : 1.04) / camera.aspect);
    camera.position.fromArray(kamera).sub(controls.target).multiplyScalar(skala).add(controls.target);
    controls.minDistance = 0.12; controls.maxDistance = [400, 33, 90][ix];
    controls.update();
  };

  const czesci = () => {
    for (const n of new Set(trasy[ix].flatMap((p) => p.ukryj))) {
      const o = g.getObjectByName(n);
      if (o) o.visible = !przystanek().ukryj.includes(n);
    }
  };

  const faza = (p) => {
    u = Math.min(1, Math.max(0, +p));
    if (ix === 2) moduly[2].setPhase(g, u, +wariant);
    else moduly[ix].setPhase(g, u, wariant);
    $("o3Faza").value = Math.round(u * 1000);
    $("o3FazaO").textContent = Math.round(u * 100) + " %";
    odczyt();
  };

  const odczyt = () => {
    let s;
    if (ix === 2) {
      const perla = g.getObjectByName("Pearl").position, ryba = g.getObjectByName("Fish").position;
      s = t.odczytRzeka.replace("{p}", liczba(perla.y / C.L)).replace("{z}", liczba((ryba.x - perla.x) / C.L));
    } else if (ix === 1) s = wariant === "kopernik" ? t.odczytGlob : t.odczytNiebo;
    else s = krok < 3 ? t.odczytGora : t.odczytTor;
    $("o3Odczyt").textContent = s;
  };

  const przycisk = (etykieta, wcisniety, klik) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = etykieta;
    b.setAttribute("aria-pressed", String(wcisniety));
    b.addEventListener("click", klik);
    return b;
  };

  const zmienWariant = (v) => {
    wariant = v; reczny = true; gra = false;
    if (ix === 0 && krok < 3) { krok = 3; czesci(); kadr(); }
    if (ix === 1) { reczny = false; B.setWidok(g, v); if (v === "ptolemeusz") { krok = 4; kadr(); } else if (krok >= 4) { krok = 0; kadr(); } }
    if (ix === 2 && (krok === 0 || krok === 1 || krok === 3)) { krok = 2; czesci(); kadr(); }
    faza(u); opis();
  };

  const opis = () => {
    el.querySelectorAll("[data-o3-scena]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.o3Scena === ix)));
    pole.dataset.scena = SCENY[ix];
    const warianty = t.warianty[ix];
    $("o3Warianty").setAttribute("aria-label", t.wariantOpis[ix]);
    $("o3Warianty").replaceChildren(...Object.entries(warianty).map(([k, v]) => przycisk(v, k === wariant, () => zmienWariant(k))));
    $("o3Uklad").hidden = ix !== 2;
    if (ix === 2) $("o3Uklad").replaceChildren(...Object.entries(t.uklady).map(([k, v]) => przycisk(v, k === uklad, () => {
      uklad = k; reczny = true; gra = false; C.setUklad(g, k); krok = 4; czesci(); kadr(); faza(u); opis();
    })));
    $("o3Znak").textContent = ix === 0 ? (krok < 3 ? t.znaki[0] : t.znaki[1]) : t.znaki[ix + 1];
    const p = przystanek()[j];
    if (reczny && ix !== 1) {
      $("o3NrP").textContent = t.porownaj;
      $("o3Tytul").textContent = warianty[wariant] + (ix === 2 ? " · " + t.uklady[uklad] : "");
      $("o3Tekst").textContent = ix === 2 ? t.porownajRzeka : t.porownajGora;
    } else {
      $("o3NrP").textContent = t.przystanek.replace("{n}", krok + 1).replace("{z}", trasy[ix].length);
      $("o3Tytul").textContent = p.t;
      $("o3Tekst").textContent = p.o;
    }
    $("o3Spis").replaceChildren(...trasy[ix].map((s, i) => {
      const li = document.createElement("li");
      li.append(przycisk(s[j].t, i === krok && !reczny, () => wybierz(ix, i)));
      return li;
    }));
    $("o3Wstecz").disabled = krok === 0;
    $("o3Dalej").textContent = krok === trasy[ix].length - 1 ? t.nastepnaScena : t.dalej;
    $("o3Graj").textContent = gra ? t.pauza : t.uruchom;
    $("o3Graj").setAttribute("aria-pressed", String(gra));
  };

  const wybierz = (i, k) => {
    if (g) scene.remove(g);
    ix = i; krok = k; reczny = false;
    g = modele[i] ??= moduly[i].createModel();
    scene.add(g);
    const p = przystanek();
    wariant = p.wariant; uklad = p.uklad || "ryba";
    gra = p.animacja && !ruchOgraniczony;
    if (ix === 1) B.setWidok(g, wariant);
    if (ix === 2) C.setUklad(g, uklad);
    czesci(); faza(p.faza ?? 0); kadr(); opis();
  };

  // W rzece zbliżenia na pysk ryby nie mieszczą całej drogi perły.
  const poszerzRzeke = () => {
    if (ix === 2 && (krok === 0 || krok === 3)) {
      krok = uklad === "brzeg" ? 4 : +wariant === 9 ? 1 : 2;
      czesci(); kadr(); opis();
    }
  };

  el.querySelectorAll("[data-o3-scena]").forEach((b) => b.addEventListener("click", () => wybierz(+b.dataset.o3Scena, 0)));
  $("o3Faza").addEventListener("input", (e) => {
    gra = false; poszerzRzeke();
    if (ix === 0 && krok < 3) { krok = 3; czesci(); kadr(); }
    faza(Number(e.target.value) / 1000); opis();
  });
  $("o3Graj").addEventListener("click", () => {
    poszerzRzeke();
    if (!gra && u === 1) faza(0);
    if (ix === 0 && krok < 3) { wybierz(0, 3); gra = true; } else gra = !gra;
    opis();
  });
  $("o3Dalej").addEventListener("click", () => (krok + 1 < trasy[ix].length ? wybierz(ix, krok + 1) : wybierz((ix + 1) % 3, 0)));
  $("o3Wstecz").addEventListener("click", () => wybierz(ix, Math.max(krok - 1, 0)));
  $("o3Kadr").addEventListener("click", kadr);

  new ResizeObserver(() => { rozmiar(); if (g) kadr(); }).observe(pole);
  rozmiar();
  wybierz(0, 0);

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.09, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (gra && !document.hidden) {
      faza(u + dt / CZAS[ix]);
      if (u >= 1) { gra = false; opis(); }
    }
    camera.near = Math.max(0.005, controls.getDistance() * 0.007);
    camera.updateProjectionMatrix();
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, wybierz, faza, get model() { return g; }, get stan() { return { ix, krok, u, wariant, uklad }; } };
}
