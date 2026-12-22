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

// Przybliżona deklinacja Słońca dla dnia roku (1–365), wzór Coopera; dokładność
// około 1°, wystarczy do pokazania, jak suwak chodzi po moście.
export const deklinacjaDnia = (n) => 23.44 * Math.sin((2 * Math.PI * (284 + n)) / 365);
export const dzienRoku = (m, d) => [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d;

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
      el.dispatchEvent(new Event("pz-gotowe"));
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
  const godz = $("[data-pz-godzina]"), dzien = $("[data-pz-dzien]");
  let dekl = USTAWIENIE.dekl;
  const miesiace = t.miesiace || [];
  const pokaz = () => {
    const g = Number(godz.value), hh = Math.floor(g), mm = Math.round((g - hh) * 60);
    $("[data-pz-godzina-o]").textContent = `${hh}:${String(mm).padStart(2, "0")}`;
    const n = Number(dzien.value);
    let m = 1; while (m < 12 && dzienRoku(m + 1, 1) <= n) m++;
    $("[data-pz-dzien-o]").textContent = `${n - dzienRoku(m, 1) + 1} ${miesiace[m - 1] || m}`;
    const wynik = scena?.ustaw(g, dekl);
    if (wynik) {
      $("[data-pz-odczyt]").textContent = wynik.wysokosc > 0
        ? (t.odczyt || "").replace("{h}", wynik.wysokosc.toFixed(1).replace(".", t.przecinek ? "," : ".")).replace("{d}", dekl.toFixed(1).replace(".", t.przecinek ? "," : ".").replace("-", "−"))
        : t.podHoryzontem;
    }
  };
  godz.addEventListener("input", pokaz);
  dzien.addEventListener("input", () => { dekl = deklinacjaDnia(Number(dzien.value)); pokaz(); });
  $("[data-pz-chwila]").addEventListener("click", () => {
    godz.value = String(USTAWIENIE.godzina); dzien.value = String(dzienRoku(11, 10)); dekl = USTAWIENIE.dekl; pokaz();
  });
  el.addEventListener("pz-gotowe", pokaz);
}

async function zbuduj(el, t, $) {
  const { utworzScene } = await import("./scena3d.js");
  const { THREE, scene, loader, lec } = await utworzScene($("[data-pz-scena]"), t.scenaOpis);
  const g = await loader.loadAsync("/assets/modele/merkury_zegar_pierscieniowy.glb");
  scene.add(g.scene);
  const V = (a) => new THREE.Vector3(...a);
  const r0 = promien();
  // Most z podziałką, czopami i suwakiem obraca się wokół osi świata;
  // suwak dodatkowo przesuwa się wzdłuż osi do deklinacji Słońca.
  const most = new THREE.Group(), suwak = g.scene.getObjectByName("suwak");
  scene.add(most);
  const czesci = [];
  g.scene.traverse((o) => { if (/^(most_|dekl_)/.test(o.name) || o.name === "Cylinder" || o.name === "Cylinder.001") czesci.push(o); });
  for (const o of czesci) most.attach(o);
  if (suwak) most.attach(suwak);
  const suwak0 = suwak ? suwak.position.clone() : null;
  const os = V(r0.otworek).normalize().multiplyScalar(Math.sign(USTAWIENIE.dekl) || 1);
  const naRowniku = (s) => V(s).addScaledVector(os, -V(s).dot(os)).normalize();
  const plamka = new THREE.Mesh(new THREE.CircleGeometry(0.0013, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  scene.add(plamka);
  const linia = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V([0, 0, 0]), V([0, 0, 0]), V([0, 0, 0])]), new THREE.LineBasicMaterial({ color: 0xffd36b }));
  linia.visible = false;
  scene.add(linia);
  let pokazLinie = false, ostatni = r0;
  const ustaw = (godzina, dekl) => {
    const r = promien({ ...USTAWIENIE, godzina, dekl });
    most.quaternion.setFromUnitVectors(naRowniku(r0.slonce), naRowniku(r.slonce));
    if (suwak) suwak.position.copy(suwak0).add(V(r.otworek).sub(V(r0.otworek)).applyQuaternion(most.quaternion.clone().invert()));
    const widac = r.wysokosc > 0;
    plamka.visible = widac;
    plamka.position.copy(V(r.plamka).addScaledVector(V(r.plamka).normalize(), -0.0003));
    plamka.lookAt(0, 0, 0);
    linia.geometry.setFromPoints([V(r.otworek).addScaledVector(V(r.slonce), 0.12), V(r.otworek), V(r.plamka)]);
    linia.visible = pokazLinie && widac;
    ostatni = r;
    return r;
  };
  ustaw(USTAWIENIE.godzina, USTAWIENIE.dekl);
  WIDOKI.plamka = () => ({ cel: ostatni.plamka, kamera: V(ostatni.plamka).multiplyScalar(0.5).add(V([0, 0.014, 0])).add(V(ostatni.slonce).cross(V([0, 1, 0])).normalize().multiplyScalar(-0.012)).toArray() });
  const widok = (k, odRazu = false) => {
    const w = typeof WIDOKI[k] === "function" ? WIDOKI[k]() : WIDOKI[k];
    lec(w.cel, w.kamera, { odRazu, near: 0.001, far: 5, minDistance: 0.02, maxDistance: 1.2, odsun: k === "calosc" });
  };
  widok("calosc", true);
  return { widok, ustaw, promien: (on) => { pokazLinie = on; linia.visible = on && ostatni.wysokosc > 0; } };
}
