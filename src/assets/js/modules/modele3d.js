// Modele 3D na stronie Wahadła: dwa zegary Thureta sterowane prostym modelem
// chodu, wycieczki po każdym z nich i poglądowy żaglowiec, w którego kabinie
// wiszą te same dwa zegary. Biblioteka
// Three.js i pliki modeli ważą kilka megabajtów, więc nic nie wczytujemy,
// dopóki widz sam o to nie poprosi.

// Wycieczki: cel i położenie kamery w układzie modelu. Żaglowiec: +X rufa,
// −X dziób, +Y w górę; wnętrze oglądamy bez żagli, lin, masztów, dachu i
// ścian kabiny. Zegary: para w jednym pliku, sekundowy przy x = −0,35 m,
// półsekundowy przy x = +0,35 m, tarcza od strony +Z; „otwarte” odchyla
// drzwiczki (1) albo też tarczę (2), „bezTylu” zdejmuje tylną ściankę.
const WYCIECZKI = {
  okret: [
    { cel: [-1.1, 4.6, 0], kamera: [-13.6, 10.6, 17.8], wnetrze: false },
    { cel: [-6.4, 3.0, 0], kamera: [-14.2, 5.6, 8.4], wnetrze: false },
    { cel: [-1.4, 2.2, 0], kamera: [-7.4, 5.6, 5.2], wnetrze: false },
    { cel: [-1.6, 6.2, 0], kamera: [-6.4, 7.6, 19.5], wnetrze: false },
    { cel: [4.4, 3.3, 0], kamera: [11.6, 5.4, 7.4], wnetrze: false },
    { cel: [4.5, 2.95, 0], kamera: [1.7, 4.6, 3.2], wnetrze: true },
    { cel: [4.98, 2.85, -0.67], kamera: [3.25, 3.2, -0.25], wnetrze: true },
    { cel: [4.98, 3.05, 0.67], kamera: [3.75, 3.3, 1.0], wnetrze: true },
    { cel: [3.6, 2.57, 0.05], kamera: [1.55, 4.65, 2.65], wnetrze: true }
  ],
  sekundowy: [
    { cel: [-0.35, 0.62, 0], kamera: [0.22, 0.88, 2.05], otwarte: 0 },
    { cel: [-0.35, 1.055, 0.06], kamera: [-0.3, 1.08, 0.44], otwarte: 0 },
    { cel: [-0.35, 1.055, 0], kamera: [-0.02, 1.2, 0.52], otwarte: 1 },
    { cel: [-0.35, 1.055, 0], kamera: [-0.44, 1.1, 0.36], otwarte: 2 },
    { cel: [-0.35, 0.96, -0.03], kamera: [-0.27, 0.99, 0.3], otwarte: 2 },
    { cel: [-0.35, 1.153, -0.005], kamera: [-0.43, 1.158, 0.15], otwarte: 2 },
    { cel: [-0.35, 1.05, -0.05], kamera: [-0.16, 1.1, -0.3], otwarte: 0, bezTylu: true },
    { cel: [-0.35, 0.12, -0.05], kamera: [-0.12, 0.26, 0.42], otwarte: 0 }
  ],
  polsekundowy: [
    { cel: [0.35, 0.86, 0], kamera: [0.85, 1.02, 1.3], otwarte: 0 },
    { cel: [0.35, 1.055, 0.06], kamera: [0.4, 1.08, 0.44], otwarte: 0 },
    { cel: [0.35, 1.055, 0], kamera: [0.26, 1.1, 0.36], otwarte: 2 },
    { cel: [0.35, 1.153, -0.005], kamera: [0.27, 1.158, 0.15], otwarte: 2 },
    { cel: [0.35, 1.05, -0.05], kamera: [0.54, 1.1, -0.3], otwarte: 0, bezTylu: true },
    { cel: [0.35, 0.86, -0.05], kamera: [0.6, 0.95, 0.42], otwarte: 0 },
    { cel: [0.35, 0.66, 0], kamera: [0.95, 0.8, 1.0], otwarte: 0 }
  ]
};
const UKRYWANE_WE_WNETRZU = ["CanvasSails", "StandingAndRunningRigging", "MastsAndYards",
  "CabinRoof", "CabinStarboardWall", "CabinPortWall", "CabinFrontWall"];

const MODELE = {
  zegary: "/assets/modele/dwa_zegary_thureta.glb",
  okret: "/assets/modele/zaglowiec_zegary.glb"
};
// Który plik wczytuje każdy wybór i czyja jest wycieczka.
const PLIK = { zegary: "zegary", sekundowy: "zegary", polsekundowy: "zegary", okret: "okret" };
const TEKSTY_WYCIECZKI = { okret: "wycieczka", sekundowy: "wycieczkaS", polsekundowy: "wycieczkaP" };

export default function init(el) {
  const t = JSON.parse(el.dataset.teksty || "{}");
  const $ = (id) => el.querySelector(`#${id}`);
  let wybor = "zegary";
  let scena = null;

  for (const b of el.querySelectorAll("[data-m3d]")) {
    b.addEventListener("click", () => {
      wybor = b.dataset.m3d;
      for (const x of el.querySelectorAll("[data-m3d]")) x.setAttribute("aria-pressed", String(x === b));
      $("m3dOpis").textContent = t["opis_" + wybor] || "";
      $("m3dSterowanie").hidden = wybor !== "zegary";
      if (scena) scena.wczytaj(wybor);
      else $("m3dWycieczka").hidden = true;
    });
  }

  $("m3dStart").addEventListener("click", async () => {
    $("m3dStart").disabled = true;
    $("m3dStan").textContent = t.wczytywanie;
    try {
      if (!scena) scena = await zbuduj(el, t, $);
      await scena.wczytaj(wybor);
      $("m3dStart").hidden = true;
    } catch (e) {
      console.error("modele3d", e);
      $("m3dStan").textContent = t.blad;
      $("m3dStart").disabled = false;
    }
  });
}

async function zbuduj(el, t, $) {
  const { utworzScene } = await import("./scena3d.js");
  const { bindClockGLTF } = await import("./zegary/gltf-controller.js");
  const { createSimulation, LOCATIONS } = await import("./zegary/simulation.js");
  const { scene, loader, kadruj, lec, naKlatke, ruchOgraniczony } = await utworzScene($("m3dScena"), t.scenaOpis);

  const cache = {};
  let biezacy = null, zegary = null, nrPrzystanku = 0;
  const sim = createSimulation({ timeScale: 1 });
  let pauza = ruchOgraniczony;

  async function wczytaj(wybor) {
    const nazwa = PLIK[wybor];
    $("m3dStan").textContent = t.wczytywanie;
    if (!cache[nazwa]) cache[nazwa] = await loader.loadAsync(MODELE[nazwa]);
    const g = cache[nazwa];
    if (biezacy !== g.scene) { if (biezacy) scene.remove(biezacy); biezacy = g.scene; scene.add(biezacy); }
    // Oba pliki mają te same dwa zegary Thureta; wahadła prowadzi symulacja.
    if (!g.zegary) g.zegary = { seconds: bindClockGLTF(g.scene, { id: "seconds" }), halfseconds: bindClockGLTF(g.scene, { id: "halfseconds" }) };
    zegary = g.zegary;
    for (const [id, z] of Object.entries(zegary)) {
      z.group.visible = !(wybor === "sekundowy" && id === "halfseconds") && !(wybor === "polsekundowy" && id === "seconds");
      const tyl = z.group.getObjectByName(`${id}_case_back`);
      if (tyl) tyl.visible = true;
    }
    trasa = WYCIECZKI[wybor] || null;
    lista = t[TEKSTY_WYCIECZKI[wybor]] || [];
    model = wybor;
    $("m3dWycieczka").hidden = !trasa;
    for (const ol of el.querySelectorAll("[data-wycieczka]")) ol.hidden = ol.dataset.wycieczka !== wybor;
    $("m3dWnetrzeRzad").hidden = wybor !== "zegary";
    if (trasa) { nrPrzystanku = pamiec[wybor] || 0; przystanek(nrPrzystanku, true); }
    else { pokazWnetrze(); widokOkretu(false); kadruj(biezacy); }
    $("m3dStan").textContent = "";
    $("m3dPanel").hidden = false;
  }

  const pokazWnetrze = (o = $("m3dWnetrze").checked ? 2 : 0) => {
    if (!zegary || model === "okret") return;
    for (const z of Object.values(zegary)) z.setPresentation({ doorOpen: o ? 1 : 0, cutaway: o === 2 ? 1 : 0, exploded: 0 });
  };
  const widokOkretu = (wnetrze) => {
    const m = cache.okret?.scene;
    if (m && model === "okret") for (const n of UKRYWANE_WE_WNETRZU) { const o = m.getObjectByName(n); if (o) o.visible = !wnetrze; }
  };

  // ── wycieczki ──────────────────────────────────────────────────────────
  let trasa = null, lista = [], model = "zegary";
  const pamiec = {};
  function przystanek(i, odRazu = false) {
    nrPrzystanku = Math.max(0, Math.min(trasa.length - 1, i));
    pamiec[model] = nrPrzystanku;
    const p = trasa[nrPrzystanku], tekst = lista[nrPrzystanku] || {};
    const okret = model === "okret";
    widokOkretu(!!p.wnetrze);
    if (!okret) {
      pokazWnetrze(p.otwarte || 0);
      for (const [id, z] of Object.entries(zegary)) { const tyl = z.group.getObjectByName(`${id}_case_back`); if (tyl) tyl.visible = !p.bezTylu; }
    }
    $("m3dNr").textContent = String(t.przystanek || "").replace("{n}", nrPrzystanku + 1).replace("{z}", trasa.length);
    $("m3dTytul").textContent = tekst.t || "";
    $("m3dTekst").textContent = tekst.o || "";
    $("m3dWstecz").disabled = nrPrzystanku === 0;
    $("m3dDalej").disabled = nrPrzystanku === trasa.length - 1;
    for (const b of el.querySelectorAll(`[data-wycieczka="${model}"] [data-przystanek]`)) b.setAttribute("aria-pressed", String(Number(b.dataset.przystanek) === nrPrzystanku));
    const blisko = okret ? p.wnetrze : true;
    lec(p.cel, p.kamera, {
      odRazu, odsun: !okret || !p.wnetrze,
      near: okret ? (p.wnetrze ? 0.02 : 0.1) : 0.005, far: okret ? 400 : 30,
      minDistance: okret ? (blisko ? 0.35 : 3) : 0.05, maxDistance: okret ? (blisko ? 12 : 70) : 6
    });
  }
  $("m3dWstecz").addEventListener("click", () => przystanek(nrPrzystanku - 1));
  $("m3dDalej").addEventListener("click", () => przystanek(nrPrzystanku + 1));
  for (const b of el.querySelectorAll("[data-przystanek]")) b.addEventListener("click", () => przystanek(Number(b.dataset.przystanek)));

  const srodowisko = () => {
    const miejsce = $("m3dMiejsce").value;
    const temp = Number($("m3dTemp").value);
    $("m3dTempO").textContent = `${temp} °C`;
    sim.setEnvironment({ latitudeDeg: LOCATIONS[miejsce].latitudeDeg, tempC: temp });
    const s = sim.getState?.() || sim.step(0);
    const fmt = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1).replace(".", t.przecinek ? "," : ".") + " s";
    $("m3dChodS").textContent = fmt(s.clocks.seconds.errorPerDay);
    $("m3dChodP").textContent = fmt(s.clocks.halfseconds.errorPerDay);
  };
  $("m3dMiejsce").addEventListener("change", srodowisko);
  $("m3dTemp").addEventListener("input", srodowisko);
  // Przyspieszenie mnoży tylko czas modelu; chód zegarów liczy się dalej tak samo.
  $("m3dTempo").addEventListener("change", (e) => sim.setTimeScale(Number(e.target.value) || 1));
  $("m3dWnetrze").addEventListener("change", () => pokazWnetrze());
  const przyciskPauzy = () => { $("m3dPauza").textContent = pauza ? t.wznow : t.pauza; };
  $("m3dPauza").addEventListener("click", () => { pauza = !pauza; przyciskPauzy(); });
  przyciskPauzy();
  srodowisko();

  naKlatke((dt) => {
    if (!zegary) return;
    const s = sim.step(pauza ? 0 : dt);
    for (const [id, z] of Object.entries(zegary)) {
      const c = s.clocks[id];
      z.update({ phase: c.phase, amplitude: c.amplitudeRad, length: c.length, displaySeconds: 10 * 3600 + 8 * 60 + c.displaySeconds });
    }
  });

  return { wczytaj };
}
