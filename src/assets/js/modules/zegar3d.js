// Model 3D zegara słonecznego na stronie Gnomon. Widz ustawia datę i godzinę,
// Słońce staje tam, gdzie liczy je astronomy-engine, a cień nodusów pada na
// siatki linii policzone z tych samych nodusów. Wycieczka prowadzi po zegarze.
import {
  MIEJSCE, ZD, NODUS_SRODKOWY, NODUS_LEWY, NODUS_PRAWY, TARCZE, enuZAzymutu, lokalnyZENU,
  swiatZENU, swiatZLokalnego, cienPunktu, wewnatrz
} from "./zegar3d-geometria.js";

const ROK = 2027;
// Przystanki w układzie ściany (x w prawo, y w górę, z ku ogrodowi), metry.
// slonce: miesiąc (0–11), dzień i godzina słoneczna; zegarowa: godzina w Warszawie
// zamiast słonecznej; dzien: animacja dnia.
export const TRASA = [
  { cel: [-3, 4.6, -2], kamera: [13, 3.2, 27], slonce: [5, 21, 10] },
  { cel: [0, 6.6, 0], kamera: [0, 5.2, 10.5], slonce: [5, 21, 11] },
  { cel: [0.1, 7.15, 0.3], kamera: [0.7, 6.7, 3.0], slonce: [5, 21, 11] },
  { cel: [0, 6.45, 0.3], kamera: [-1.9, 5.7, 2.9], slonce: [5, 21, 12] },
  { cel: [0, 6.15, 0], kamera: [0, 5.75, 4.0], slonce: [2, 21, 7.5], dzien: true },
  { cel: [0, 6.15, 0], kamera: [0, 5.75, 4.0], slonce: [11, 21, 12] },
  { cel: [-2.35, 6.0, 0], kamera: [-2.1, 5.6, 3.5], slonce: [8, 23, 14] },
  { cel: [0, 6.2, 0], kamera: [0.9, 5.6, 4.3], slonce: [10, 3, null], zegarowa: 12 }
];

const dzienRoku = (m, d) => Math.round((Date.UTC(ROK, m, d) - Date.UTC(ROK, 0, 1)) / 864e5) + 1;
const zDniaRoku = (n) => { const d = new Date(Date.UTC(ROK, 0, n)); return [d.getUTCMonth(), d.getUTCDate()]; };

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let scena = null;
  $("z3Start").addEventListener("click", async () => {
    $("z3Start").disabled = true;
    $("z3Stan").textContent = t.wczytywanie;
    try {
      scena = await zbuduj(el, t, $);
      el.zegar3d = scena;
      $("z3Start").hidden = true;
      $("z3Stan").textContent = "";
    } catch (e) {
      console.error("zegar3d", e);
      $("z3Stan").textContent = t.blad;
      $("z3Start").disabled = false;
    }
  });
  return () => scena;
}

async function zbuduj(el, t, $) {
  const [{ utworzScene }, { zbudujModel, dodajRzezby }, A, { stanNieba }] = await Promise.all([
    import("./scena3d.js"), import("./zegar3d-model.js"), import("../lib/astronomy.js"), import("./gnomon.js")
  ]);
  // Napisy sceny i wycieczki przychodzą dopiero po kliknięciu: strona bez
  // uruchomionego modelu ich nie potrzebuje.
  const odp = await fetch(t.plik);
  if (!odp.ok) throw new Error(`napisy modelu: ${odp.status}`);
  Object.assign(t, await odp.json());
  $("z3Spis").replaceChildren(...t.wycieczka.map((w, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.dataset.przystanekZ3 = String(i); b.setAttribute("aria-pressed", "false"); b.textContent = w.t;
    li.append(b); return li;
  }));
  const { THREE, scene, camera, controls, renderer, lec, naKlatke, ruchOgraniczony } = await utworzScene($("z3Scena"), t.scenaOpis);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const model = zbudujModel(THREE);
  const rozmiarCienia = renderer.capabilities.maxTextureSize >= 4096 ? 4096 : 2048;
  model.slonce.shadow.mapSize.set(rozmiarCienia, rozmiarCienia);
  scene.add(model.swiat);
  await dodajRzezby(THREE, model.dekoracja);
  const niebo = new THREE.Color();
  scene.background = niebo;
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  const OBS = new A.Observer(MIEJSCE.fi, MIEJSCE.lambda, 110);
  const przecinek = (x, n = 0) => x.toFixed(n).replace(".", t.przecinek ? "," : ".");
  const hhmm = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

  const stan = { dzien: dzienRoku(5, 21), minuty: 12 * 60, gra: false, punkty: false, nr: 0 };

  // Godzina zegarowa w Warszawie, przy której czas słoneczny wynosi sol.
  function zSlonecznego(m, d, sol) {
    let h = sol + 1;
    for (let i = 0; i < 4; i++) h += sol - stanNieba(ROK, m, d, h).rowne;
    return h;
  }

  function ustawSlonce() {
    const [m, d] = zDniaRoku(stan.dzien);
    const s = stanNieba(ROK, m, d, stan.minuty / 60);
    const czas = A.MakeTime(s.data);
    const eq = A.Equator(A.Body.Sun, czas, OBS, true, true);
    const hor = A.Horizon(czas, OBS, eq.ra, eq.dec, "normal");
    const enu = enuZAzymutu(hor.azimuth, hor.altitude);
    const w = swiatZENU(enu);
    const nad = hor.altitude > 0;
    model.slonce.position.set(w[0] * 40, 5 + w[1] * 40, w[2] * 40);
    const swiatlo = nad ? Math.min(1, hor.altitude / 6) : 0;
    model.slonce.intensity = 3.0 * swiatlo;
    if (hemi) hemi.intensity = 0.08 + 0.17 * Math.min(1, Math.max(0, (hor.altitude + 6) / 20));
    scene.environmentIntensity = 0.18 + 0.2 * swiatlo;
    niebo.setRGB(0.42 + 0.2 * swiatlo, 0.58 + 0.18 * swiatlo, 0.72 + 0.16 * swiatlo).multiplyScalar(0.35 + 0.65 * Math.min(1, Math.max(0, (hor.altitude + 8) / 18)));
    renderer.toneMappingExposure = 0.72 + 0.18 * swiatlo;
    // Punkty cienia liczone wprost z geometrii (do porównania z cieniem).
    const lok = lokalnyZENU(enu);
    const oswietlona = nad && lok[2] > 0;
    [NODUS_SRODKOWY, NODUS_LEWY, NODUS_PRAWY].forEach((n, i) => {
      const q = oswietlona ? cienPunktu(n, lok) : null;
      const z = model.znaczniki[i];
      z.visible = !!(stan.punkty && q && wewnatrz(q, TARCZE[i].pole));
      if (q) z.position.set(q[0], q[1], ZD + 0.004);
    });
    const zp = (x) => (x == null ? "—" : hhmm(x));
    $("z3Data").textContent = `${d} ${t.miesiace[m]} ${ROK}`;
    $("z3Czas").textContent = hhmm(stan.minuty / 60);
    $("z3Sloneczny").textContent = nad ? hhmm(s.rowne) : "—";
    $("z3Wloskie").textContent = nad ? zp(s.wloskie) : "—";
    $("z3Babilonskie").textContent = nad ? zp(s.babilonskie) : "—";
    $("z3Wysokosc").textContent = `${przecinek(hor.altitude, 1)}°`;
    $("z3Komunikat").textContent = !nad ? t.nocą : !oswietlona ? t.zaSciana : "";
    $("z3Dzien").value = String(stan.dzien);
    $("z3Godzina").value = String(stan.minuty);
  }

  function przystanek(i, odRazu = false) {
    stan.nr = Math.max(0, Math.min(TRASA.length - 1, i));
    const p = TRASA[stan.nr];
    const [m, d, sol] = p.slonce;
    stan.dzien = dzienRoku(m, d);
    stan.minuty = Math.round((p.zegarowa ?? zSlonecznego(m, d, sol)) * 60);
    graj(!!p.dzien && !ruchOgraniczony);
    ustawSlonce();
    $("z3Nr").textContent = String(t.przystanek || "").replace("{n}", stan.nr + 1).replace("{z}", TRASA.length);
    $("z3Tytul").textContent = t.wycieczka[stan.nr]?.t || "";
    $("z3Tekst").textContent = t.wycieczka[stan.nr]?.o || "";
    $("z3Wstecz").disabled = stan.nr === 0;
    $("z3Dalej").disabled = stan.nr === TRASA.length - 1;
    for (const b of el.querySelectorAll("[data-przystanek-z3]")) b.setAttribute("aria-pressed", String(Number(b.dataset.przystanekZ3) === stan.nr));
    const daleko = stan.nr === 0;
    lec(swiatZLokalnego(p.cel), swiatZLokalnego(p.kamera), { odRazu, near: daleko ? 0.3 : 0.1, far: 160, minDistance: 0.6, maxDistance: 60 });
  }

  function graj(tak) {
    stan.gra = tak;
    $("z3Graj").textContent = tak ? t.zatrzymaj : t.odtworz;
    $("z3Graj").setAttribute("aria-pressed", String(tak));
  }

  $("z3Wstecz").addEventListener("click", () => przystanek(stan.nr - 1));
  $("z3Dalej").addEventListener("click", () => przystanek(stan.nr + 1));
  for (const b of el.querySelectorAll("[data-przystanek-z3]")) b.addEventListener("click", () => przystanek(Number(b.dataset.przystanekZ3)));
  $("z3Dzien").addEventListener("input", (e) => { stan.dzien = Number(e.target.value); ustawSlonce(); });
  $("z3Godzina").addEventListener("input", (e) => { stan.minuty = Number(e.target.value); graj(false); ustawSlonce(); });
  $("z3Graj").addEventListener("click", () => graj(!stan.gra));
  $("z3Teraz").addEventListener("click", () => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Warsaw", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" });
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
    stan.dzien = dzienRoku(Number(p.month) - 1, Number(p.day));
    stan.minuty = Number(p.hour) * 60 + Number(p.minute);
    graj(false); ustawSlonce();
  });
  $("z3Punkty").addEventListener("click", () => {
    stan.punkty = !stan.punkty;
    $("z3Punkty").setAttribute("aria-pressed", String(stan.punkty));
    ustawSlonce();
  });

  // Animacja dnia: godzina słoneczna biegnie z prędkością godziny na sekundę.
  naKlatke((dt) => {
    if (!stan.gra || !dt) return;
    stan.minuty += dt * 60;
    if (stan.minuty > 22 * 60) stan.minuty = 4 * 60;
    ustawSlonce();
  });

  $("z3Wycieczka").hidden = false;
  $("z3Panel").hidden = false;
  przystanek(1, true);
  return { przystanek, stan, ustawSlonce, model, THREE, scene, renderer, camera, controls };
}
