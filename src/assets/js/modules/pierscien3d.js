// Model 3D zegara pierścieniowego na stronie Merkurego: wiszący zegar
// słoneczny z dwóch pierścieni, którym Kochański odczytał czas 10 listopada
// 1690 roku (Acta Eruditorum, Supplementa t. II, 1696, s. 277). Plik GLB jest
// nieruchomy, ustawiony na szerokość 52°15′, deklinację Słońca −17,15°
// i 8:45 czasu słonecznego prawdziwego. Promień i plamkę światła liczymy
// tutaj z tych samych liczb, którymi zbudowano model.

const STOPIEN = Math.PI / 180;
export const USTAWIENIE = { fi: 52.25, dekl: -17.15, godzina: 8.75, rRownika: 0.068 };

// Wektory w układzie Blendera (x wschód, y północ, z zenit), potem do glTF
// (x, z, −y). Zwraca otworek w moście i plamkę na pierścieniu równika.
export function promien({ fi, dekl, godzina, rRownika } = USTAWIENIE) {
  const f = fi * STOPIEN, d = dekl * STOPIEN, h = (godzina - 12) * 15 * STOPIEN;
  const S = [0, -Math.sin(f), Math.cos(f)], E = [1, 0, 0], P = [0, Math.cos(f), Math.sin(f)];
  const kombi = (a, x, b, y) => x.map((v, i) => a * v + b * y[i]);
  const u = kombi(-Math.cos(h), S, Math.sin(h), E);
  const otworek = P.map((v) => v * rRownika * Math.tan(d));
  const plamka = u.map((v) => v * rRownika);
  const slonce = kombi(Math.cos(d) * Math.cos(h), S, -Math.cos(d) * Math.sin(h), E).map((v, i) => v + Math.sin(d) * P[i]);
  const wysokosc = Math.asin(slonce[2]) / STOPIEN;
  const gl = ([x, y, z]) => [x, z, -y];
  return { otworek: gl(otworek), plamka: gl(plamka), slonce: gl(slonce), wysokosc };
}

const WIDOKI = {
  calosc: { cel: [0, 0.01, 0], kamera: [0.17, 0.09, 0.32] },
  plamka: null
};

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (s) => el.querySelector(s);
  let scena = null;
  $("[data-pz-start]").addEventListener("click", async () => {
    const b = $("[data-pz-start]");
    b.disabled = true;
    $("[data-pz-stan]").textContent = t.wczytywanie;
    try {
      scena = await zbuduj(el, t, $);
      b.hidden = true;
      $("[data-pz-stan]").textContent = "";
      $("[data-pz-panel]").hidden = false;
    } catch (e) {
      console.error("pierscien3d", e);
      $("[data-pz-stan]").textContent = t.blad;
      b.disabled = false;
    }
  });
  for (const w of el.querySelectorAll("[data-pz-widok]")) {
    w.addEventListener("click", () => {
      if (!scena) return;
      scena.widok(w.dataset.pzWidok);
      for (const x of el.querySelectorAll("[data-pz-widok]")) x.setAttribute("aria-pressed", String(x === w));
    });
  }
  $("[data-pz-promien]").addEventListener("change", (e) => scena?.promien(e.target.checked));
}

async function zbuduj(el, t, $) {
  const { utworzScene } = await import("./scena3d.js");
  const { THREE, scene, loader, lec } = await utworzScene($("[data-pz-scena]"), t.scenaOpis);
  const g = await loader.loadAsync("/assets/modele/merkury_zegar_pierscieniowy.glb");
  scene.add(g.scene);
  const r = promien();
  const V = (a) => new THREE.Vector3(...a);
  // Plamka: mały świecący krążek tuż przed wewnętrzną powierzchnią równika.
  const naZewnatrz = V(r.plamka).normalize();
  const plamka = new THREE.Mesh(new THREE.CircleGeometry(0.0013, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  plamka.position.copy(V(r.plamka).addScaledVector(naZewnatrz, -0.0003));
  plamka.lookAt(new THREE.Vector3(0, 0, 0));
  scene.add(plamka);
  // Promień od Słońca przez otworek do plamki.
  const odSlonca = V(r.otworek).addScaledVector(V(r.slonce), 0.12);
  const linia = new THREE.Line(new THREE.BufferGeometry().setFromPoints([odSlonca, V(r.otworek), V(r.plamka)]), new THREE.LineBasicMaterial({ color: 0xffd36b }));
  linia.visible = false;
  scene.add(linia);
  // Kamera patrzy na plamkę z wnętrza zegara, z boku mostu, lekko z góry.
  WIDOKI.plamka = { cel: r.plamka, kamera: V(r.plamka).multiplyScalar(0.5).add(V([0, 0.014, 0])).add(V(r.slonce).cross(V([0, 1, 0])).normalize().multiplyScalar(-0.012)).toArray() };
  const widok = (k, odRazu = false) => {
    const w = WIDOKI[k];
    lec(w.cel, w.kamera, { odRazu, near: 0.001, far: 5, minDistance: 0.02, maxDistance: 1.2, odsun: k === "calosc" });
  };
  widok("calosc", true);
  return { widok, promien: (on) => { linia.visible = on; } };
}
