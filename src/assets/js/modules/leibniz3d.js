// Model 3D do strony „Maszyna rachunkowa”: maszyna Leibniza z zewnątrz według
// ryciny i opisu w „Theatrum arithmetico-geometricum” Leupolda (Lipsk 1727),
// rozdział X, § 41–42, tablica VIII, figura I. Moduł maszyna3d/leibniz.js
// buduje maszynę w kodzie (bez pliku GLB). Biblioteka three.js wczytuje się
// dopiero na prośbę czytelnika.

const cyfry = (n) => String(Math.floor(Math.abs(n))).split("").map(Number);
const grupuj = (n, j) => (j !== "en" && n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, j === "en" ? "," : " "));

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let stan = null;
  $("lbStart").addEventListener("click", async () => {
    $("lbStart").disabled = true;
    $("lbStan").textContent = t.wczytywanie;
    try {
      stan = await zbuduj(el, t, $);
      el.leibniz3d = stan;
      $("lbStart").hidden = true;
      $("lbStan").textContent = "";
    } catch (e) {
      console.error("leibniz3d", e);
      $("lbPanel").hidden = true;
      $("lbStan").textContent = t.blad;
      $("lbStart").disabled = false;
    }
  });
  return () => stan;
}

// Opis stanu maszyny słowami: położenie wózka, kołek, okienka i ile cyfr mnożnika zostało.
export function opisStanu(t, o, a, b, zrobione, j = "pl") {
  const dl = cyfry(b).length;
  const kolek = o.kolek == null ? t.bezKolka : t.kolek.replace("{k}", o.kolek);
  let s = t.stan.replace("{p}", o.s + 1).replace("{kolek}", kolek).replace("{w}", grupuj(o.wynik, j));
  if (zrobione >= dl && !o.kreci) s += " " + t.gotowe.replace("{a}", grupuj(a, j)).replace("{b}", grupuj(b, j)).replace("{z}", grupuj(a * b, j));
  else if (!o.kreci) s += " " + t.dalej.replace("{n}", dl - zrobione);
  return s;
}

async function zbuduj(el, t, $) {
  const [THREE, { OrbitControls }, { RoomEnvironment }, M, trasa] = await Promise.all([
    import("../vendor/three/three.module.js"),
    import("../vendor/three/OrbitControls.js"),
    import("../vendor/three/RoomEnvironment.js"),
    import("./maszyna3d/leibniz.js"),
    fetch(t.plik).then((r) => r.json())
  ]);
  const j = t.jezyk === "en" ? "en" : "pl";

  $("lbPanel").hidden = false;
  const pole = $("lbScena");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", t.scenaOpis);
  pole.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = 0.06; controls.maxDistance = 2;
  controls.enableDamping = true; controls.dampingFactor = 0.15;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();
  const swiatlo = new THREE.DirectionalLight(0xfff0d8, 2.1);
  swiatlo.position.set(-0.5, 1, 0.8);
  scene.add(swiatlo);

  const maszyna = M.createModel();
  scene.add(maszyna);

  const ruchOgraniczony = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let nr = 0, a = 1709, b = 365, zrobione = 0, ostatni = "";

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
    const x = Math.round(+$("lbA").value), y = Math.round(+$("lbB").value);
    const ok = M.dopuszczalne(x, y) && x >= 1;
    $("lbBlad").hidden = ok;
    return ok ? { a: x, b: y } : null;
  };
  const pisz = () => {
    const o = M.odczyt(maszyna);
    const s = opisStanu(t, o, a, b, zrobione, j);
    if (s !== ostatni) { $("lbOdczyt").textContent = s; ostatni = s; }
    $("lbKrec").disabled = o.kreci || zrobione >= cyfry(b).length;
  };
  const opis = () => {
    const p = trasa[nr][j];
    $("lbNrP").textContent = t.przystanek.replace("{n}", nr + 1).replace("{z}", trasa.length);
    $("lbTytul").textContent = p.t;
    $("lbTekst").textContent = p.o;
    $("lbSpis").replaceChildren(...trasa.map((s, i) => {
      const li = document.createElement("li"), btn = document.createElement("button");
      btn.type = "button"; btn.textContent = s[j].t;
      btn.setAttribute("aria-pressed", String(i === nr));
      btn.addEventListener("click", () => wybierz(i));
      li.append(btn); return li;
    }));
    $("lbWstecz").disabled = nr === 0;
  };
  const wybierz = (i, natychmiast = false) => {
    nr = i;
    const p = trasa[i];
    a = p.a; b = p.b;
    $("lbA").value = a; $("lbB").value = b;
    M.ustaw(maszyna, { a: p.a, s: p.s, wynik: p.wynik, kolek: p.kolek, czesc: p.czesc }, natychmiast || ruchOgraniczony);
    if (p.obrot) M.obroc(maszyna, p.obrot, ruchOgraniczony);
    zrobione = p.obrot ? p.s + 1 : p.zrobione;
    opis(); kadr(); pisz();
  };
  const nastaw = () => {
    const l = liczby();
    if (!l) return;
    a = l.a; b = l.b; zrobione = 0;
    M.ustaw(maszyna, { a, s: 0, wynik: 0, kolek: null }, ruchOgraniczony);
    pisz();
  };
  const krec = () => {
    const cb = cyfry(b).reverse();
    if (zrobione >= cb.length || M.odczyt(maszyna).kreci) return;
    const o = M.odczyt(maszyna);
    M.ustaw(maszyna, { a, s: zrobione, wynik: o.wynik, kolek: cb[zrobione] }, ruchOgraniczony);
    M.obroc(maszyna, cb[zrobione], ruchOgraniczony);
    zrobione++;
    pisz();
  };

  $("lbNastaw").addEventListener("click", nastaw);
  $("lbA").addEventListener("change", nastaw);
  $("lbB").addEventListener("change", nastaw);
  $("lbKrec").addEventListener("click", krec);
  $("lbWidokC").addEventListener("click", () => kadr(trasa[0].kamera, trasa[0].cel));
  $("lbWidokO").addEventListener("click", () => kadr(trasa[1].kamera, trasa[1].cel));
  $("lbWidokT").addEventListener("click", () => {
    const x = 0.302 - M.KROK * M.odczyt(maszyna).s;
    kadr([x + 0.013, 0.095, 0.13], [x, 0.07, 0.04]);
  });
  $("lbDalej").addEventListener("click", () => wybierz((nr + 1) % trasa.length));
  $("lbWstecz").addEventListener("click", () => wybierz(Math.max(nr - 1, 0)));

  new ResizeObserver(() => { rozmiar(); kadr(); }).observe(pole);
  rozmiar();
  wybierz(0, true);

  let poprzedni = performance.now();
  renderer.setAnimationLoop((teraz) => {
    const dt = Math.min(0.1, (teraz - poprzedni) / 1000);
    poprzedni = teraz;
    if (!document.hidden) { M.animuj(maszyna, dt, ruchOgraniczony); pisz(); }
    controls.update();
    renderer.render(scene, camera);
  });

  return { THREE, scene, camera, controls, renderer, wybierz, model: maszyna, M, get stan() { return { nr, a, b, zrobione, ...M.odczyt(maszyna) }; } };
}
