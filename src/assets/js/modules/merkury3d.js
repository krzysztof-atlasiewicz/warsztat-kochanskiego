// Model przestrzenny przejścia Merkurego 10 XI 1690: układ Słońce–Merkury–Ziemia,
// glob z granicą dnia nad Warszawą i tarcza Słońca z osią czasu. Rysujemy na
// płótnie 2D z własnym rzutem, bez biblioteki 3D. Dane (pozycje co minutę,
// odcinki orbit, maska lądów) leżą w osobnym pliku i pobieramy je dopiero
// po naciśnięciu „Uruchom model”, bo ważą ponad sto kilobajtów.
//
// Pozycje policzono z efemerydy JPL DE406 i procedur ERFA (IAU 2006/2000A) dla
// punktu 52,25°N, 21,00°E, 100 m. Kolumny wiersza opisuje pole „columns” w
// pliku danych; czasy to minuty od północy UT1, kolumna 1 to czas słoneczny
// prawdziwy w Warszawie.

const DANE = "/assets/dane/merkury-3d.json";
const TAU = Math.PI * 2;
const clip = (x, l, h) => Math.max(l, Math.min(h, x));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => a.map((v) => v / Math.hypot(...a));

const STYL = `
.me3d{--m-bg:#08121b;--m-panel:#0d1b27;--m-bd:#29404d;--m-text:#f4efe3;--m-dim:#b3c5cd;--m-g:#ffd08c;--m-ice:#97d9e7;--m-mono:ui-monospace,Consolas,monospace;color:var(--m-text);background:var(--m-bg);border-radius:12px;padding:12px;margin:1rem 0}
.me3d *{box-sizing:border-box}
.me3d .m-row,.me3d .m-actions,.me3d .m-modes,.me3d .m-tags,.me3d .m-foot,.me3d .m-playline,.me3d .m-controls,.me3d .m-numbers{display:flex;align-items:center;gap:8px}
.me3d .m-row,.me3d .m-foot,.me3d .m-playline{justify-content:space-between}
.me3d .m-board{display:grid;grid-template-columns:1.04fr 1fr;gap:12px}
.me3d section,.me3d .m-timeline{border:1px solid var(--m-bd);background:var(--m-panel);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
.me3d .m-row,.me3d .m-foot{padding:10px 12px;flex-wrap:wrap}
.me3d .m-row{border-bottom:1px solid var(--m-bd)}
.me3d h4{margin:0;font-size:1.1rem;color:var(--m-text)}
.me3d .m-actions,.me3d .m-modes,.me3d .m-tags,.me3d .m-controls{flex-wrap:wrap;gap:6px}
.me3d button,.me3d select{font:500 13px/1.3 system-ui,sans-serif;color:#d4e4eb;background:#142938;border:1px solid #4a6576;border-radius:8px;padding:7px 10px;cursor:pointer}
.me3d button:hover,.me3d select:hover{border-color:var(--m-ice);color:#fff}
.me3d button[aria-pressed=true]{color:var(--m-g);background:#392e24;border-color:#96754e}
.me3d button:focus-visible,.me3d select:focus-visible,.me3d input:focus-visible,.me3d canvas:focus-visible{outline:2px solid var(--m-g);outline-offset:-2px}
.me3d .m-world{position:relative;flex:auto;background:#06111b;min-height:clamp(300px,31vw,440px);overflow:hidden}
.me3d canvas{position:absolute;width:100%;height:100%;display:block;inset:0}
.me3d .m-orbit{cursor:grab;touch-action:none}.me3d .m-orbit:active{cursor:grabbing}
.me3d .m-hud,.me3d .m-status{position:absolute;pointer-events:none;color:var(--m-dim);font:12px/1.45 var(--m-mono)}
.me3d .m-hud{left:12px;bottom:10px;background:#07121cc9;border-radius:4px;padding:3px 4px}
.me3d .m-status{right:10px;top:10px;text-align:right;padding:3px 6px;background:#06121ccc;border-radius:4px}
.me3d .m-status.m-left{left:10px;right:auto;text-align:left}
.me3d .m-near{display:none;background:#07121ce8;padding:7px 10px;color:#ffdc9b;max-width:95%;bottom:9px;left:50%;transform:translateX(-50%);white-space:nowrap;font:500 12px system-ui,sans-serif}
.me3d .m-foot{border-top:1px solid var(--m-bd);font-size:13px;color:var(--m-dim)}
.me3d .m-foot label{display:inline-flex;align-items:center;gap:6px;cursor:pointer}
.me3d input{accent-color:var(--m-g);margin:0}
.me3d .m-foot strong{font-weight:550;color:var(--m-g)}
.me3d .m-timeline{margin-top:12px;padding:14px 16px;display:block}
.me3d .m-play{background:var(--m-g);color:#15212c;border-color:transparent;min-width:100px;font-weight:650}
.me3d .m-clock{font:normal clamp(24px,2.4vw,34px)/1 var(--m-mono);color:var(--m-g)}
.me3d .m-numbers{gap:14px}.me3d .m-clocktext,.me3d .m-notice{color:var(--m-dim);line-height:1.4;font-size:13px}
.me3d .m-notice{max-width:36%;text-align:right}
.me3d .m-track{margin:12px 3px 10px}.me3d .m-time{display:block;width:100%;height:22px}
.me3d .m-bounds{display:flex;justify-content:space-between;font:12px var(--m-mono);color:var(--m-dim);margin-top:3px;position:relative}
.me3d .m-bounds span:nth-child(2){position:absolute;left:54.13%;transform:translateX(-50%);white-space:nowrap}
.me3d .m-dates{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px}
.me3d .m-dates button{font-size:12px;padding:6px 3px;white-space:normal;height:100%}
.me3d .m-dates b{display:block;font:15px/1.5 var(--m-mono);margin-top:2px}
.me3d .m-dates .m-hist{border-style:dashed;color:var(--m-g)}
.me3d .m-compare{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;margin:14px 4px 4px;color:var(--m-dim);font-size:14px}
.me3d .m-compare p{margin:0}.me3d .m-compare b{color:var(--m-text)}
.me3d .m-tabs{display:none}
@media(max-width:900px){.me3d .m-board{grid-template-columns:1fr}.me3d .m-world{min-height:clamp(260px,68vw,420px)}.me3d .m-playline{flex-wrap:wrap}.me3d .m-dates{grid-template-columns:repeat(3,1fr)}.me3d .m-notice{width:100%;max-width:none;text-align:left}.me3d .m-compare{grid-template-columns:1fr}.me3d .m-scopecard{order:-1}.me3d[data-scena=scope] .m-orbitcard,.me3d[data-scena=orbit] .m-scopecard{display:none}.me3d .m-tabs{display:flex;gap:6px;margin:0 0 10px}.me3d .m-tabs button{flex:1;font-size:14px}}
@media(max-width:520px){.me3d{padding:8px}.me3d .m-actions button,.me3d .m-modes button{padding:7px 8px;font-size:12px}.me3d .m-dates button{font-size:11.5px}.me3d .m-bounds span:nth-child(2){font-size:10px}}
`;

function szkielet(T) {
  return `
<div class="m-tabs" role="group" aria-label="${T.widoki}"><button type="button" data-m-scena="orbit">${T.uklad}</button><button type="button" data-m-scena="scope" aria-pressed="true">${T.tarcza}</button></div>
<div class="m-board">
<section class="m-orbitcard">
<div class="m-row"><h4>${T.uklad}</h4>
<div class="m-actions"><button type="button" data-m-widok="globe">${T.ziemia}</button><button type="button" data-m-widok="side">${T.zBoku}</button><button type="button" data-m-widok="top">${T.zGory}</button><button type="button" data-m-widok="wide">${T.obieOrbity}</button><button type="button" data-m-widok="start" aria-label="${T.poczatkowy}" title="${T.poczatkowy}">↺</button></div></div>
<div class="m-world">
<canvas class="m-orbit" tabindex="0" aria-label="${T.orbitAria}"></canvas>
<div class="m-status m-left" data-m="dist"></div><div class="m-status" data-m="dist2"></div>
<div class="m-hud">${T.przeciagnij}</div>
</div>
<div class="m-foot"><button type="button" data-m="warsaw" hidden>${T.wrocNad}</button><label data-m="rlabel"><input type="checkbox" data-m="real">${T.wspolnaSkala}</label><span data-m="scale"></span></div>
</section>
<section class="m-scopecard">
<div class="m-row"><h4>${T.zWarszawy}</h4><div class="m-modes" role="group" aria-label="${T.powiekszenie}"><button type="button" data-m-zoom="1" aria-pressed="true">×1</button><button type="button" data-m-zoom="8">×8</button><button type="button" data-m-zoom="24">×24</button></div></div>
<div class="m-world">
<canvas class="m-scope" aria-label="${T.scopeAria}"></canvas>
<div class="m-status m-left" data-m="alt"></div><div class="m-status" data-m="size"></div>
<div class="m-hud m-near" data-m="near"></div>
</div>
<div class="m-foot"><div class="m-tags"><label><input type="checkbox" data-m="path">${T.torZObliczen}</label> <label><input type="checkbox" data-m="pointer" checked>${T.znacznik}</label></div><strong data-m="phase"></strong></div>
</section>
</div>
<div class="m-timeline">
<div class="m-playline">
<div class="m-numbers"><output class="m-clock" data-m="clock">08:45</output><div class="m-clocktext">${T.czasSloneczny}<br><span data-m="zulu"></span></div></div>
<div class="m-controls"><button type="button" class="m-play" data-m="play">${T.odtworz}</button><button type="button" data-m="all">${T.odPoczatku}</button>
<select aria-label="${T.szybkosc}" data-m="speed"><option value="0.5">×30</option><option value="1" selected>×60</option><option value="5">×300</option><option value="15">×900</option></select></div>
<div class="m-notice" data-m="notice" aria-live="polite"></div></div>
<div class="m-track"><input type="range" class="m-time" data-m="time" min="220" max="470" step="any" aria-label="${T.chwila}"><div class="m-bounds"><span>05:20</span><span>07:35 · ${T.horyzont}</span><span>09:30</span></div></div>
<div class="m-dates" data-m="dates"></div>
</div>
<div class="m-compare"><p>${T.porownajOpis}</p><button type="button" data-m="compare" aria-pressed="false">${T.porownaj}</button></div>`;
}

export default function init(root) {
  const T = JSON.parse(root.dataset.teksty);
  const start = root.querySelector("[data-m3-start]");
  const stan = root.querySelector("[data-m3-stan]");
  const miejsce = root.querySelector("[data-m3-scena]");
  start.addEventListener("click", async () => {
    start.disabled = true;
    stan.textContent = T.wczytuje;
    try {
      const data = await fetch(DANE).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
      if (!document.getElementById("me3d-styl")) {
        const s = document.createElement("style");
        s.id = "me3d-styl";
        s.textContent = STYL;
        document.head.append(s);
      }
      miejsce.innerHTML = szkielet(T);
      miejsce.classList.add("me3d");
      miejsce.dataset.scena = "scope";
      start.hidden = true;
      stan.textContent = "";
      uruchom(miejsce, data, T);
    } catch (e) {
      start.disabled = false;
      stan.textContent = T.blad;
      console.error("merkury3d", e);
    }
  });
}

function uruchom(root, data, T) {
  const $ = (n) => root.querySelector(`[data-m="${n}"]`);
  const orbit = root.querySelector(".m-orbit"), scopeEl = root.querySelector(".m-scope");
  const land = atob(data.land);
  const { rows, local: L, history: H, constants: K } = data, ev = { ...L, ...H };
  const liczba = (x, n = 1) => x.toLocaleString(T.locale, { minimumFractionDigits: n, maximumFractionDigits: n }).replace("-", "−");
  const sample = (t) => {
    const j = clip(Math.floor(t) - 220, 0, rows.length - 2);
    return rows[j].map((e, i) => e + (t - 220 - j) * (rows[j + 1][i] - e));
  };
  const clock = (t) => { const m = Math.round(t); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  let t = H.A, yaw = 1.29, tilt = 0.57, wide = false, zoom = 1, compare = false, running = false, then = 0, mode = "start", drag = null, anim = 0;
  let seed = 44551;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const stars = Array.from({ length: 350 }, () => [random(), random(), random() ** 3]);

  function circle(c, x, y, r, col, stroke = false) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (stroke) { c.strokeStyle = col; c.stroke(); } else { c.fillStyle = col; c.fill(); }
  }
  function buf(el) {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return null;
    const dpr = Math.min(3, Math.max(1.5, devicePixelRatio || 1));
    const a = Math.round(w * dpr), b = Math.round(h * dpr);
    if (a !== el.width || b !== el.height) { el.width = a; el.height = b; }
    const c = el.getContext("2d");
    c.setTransform(a / w, 0, 0, b / h, 0, 0); c.clearRect(0, 0, w, h);
    return [c, w, h];
  }
  function glow(c, x, y, r, colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach(([p, s]) => g.addColorStop(p, s));
    circle(c, x, y, r, g);
  }
  // Tekstura Słońca: pociemnienie brzegowe i drobne ziarno, wyłącznie poglądowe.
  function solarTexture() {
    const s = document.createElement("canvas"), n = (s.width = s.height = 1024), ctx = s.getContext("2d");
    const im = ctx.createImageData(n, n), d = im.data;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const rr = ((i + 0.5) * 2 / n - 1) ** 2 + ((j + 0.5) * 2 / n - 1) ** 2;
      if (rr > 1) continue;
      const a = Math.sqrt(1 - rr), k = (random() + random() - 1) * 11 + Math.sin(j * 0.094 + Math.cos(i * 0.063)) * 1.6, idx = 4 * (n * j + i);
      d[idx] = 208 + 67 * Math.sqrt(a) + k * 0.65; d[idx + 1] = 88 + 134 * a ** 0.72 + k; d[idx + 2] = 20 + 113 * a ** 1.5 + k; d[idx + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    return s;
  }
  const sun = solarTexture(), sphere = document.createElement("canvas");
  sphere.width = sphere.height = 108;

  // Kula Merkurego albo Ziemi oświetlona od Słońca; Ziemia z maską lądów
  // (siatka 720 × 360 bitów) obróconą o czas gwiazdowy chwili t.
  function body(c, o, x, y, r, axes, p) {
    if (o === 0) { glow(c, x, y, r * 3.1, [[0, "#ffb545cc"], [0.32, "#ff972960"], [0.54, "#fa871926"], [1, "#da621000"]]); c.drawImage(sun, x - r, y - r, 2 * r, 2 * r); return; }
    const target = r > 76 ? (running || drag ? 310 : 550) : 102;
    if (sphere.width !== target) sphere.height = sphere.width = target;
    const n = sphere.width, ctx = sphere.getContext("2d"), im = ctx.createImageData(n, n), d = im.data;
    const e = o === 2, light = unit(p).map((v) => -v), lv = axes.map((a) => dot(a, light)), rot = data.gst0 + TAU * 1.00273791 * t / 1440;
    const m = data.terrestrToEcliptic, B = axes.map((a) => [0, 1, 2].map((j) => a[0] * m[0][j] + a[1] * m[1][j] + a[2] * m[2][j]));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const a = (2 * i + 1) / n - 1, b = 1 - (2 * j + 1) / n;
      if (a * a + b * b > 1) continue;
      const f = Math.sqrt(1 - a * a - b * b), l = Math.max(0, lv[0] * a + lv[1] * b + lv[2] * f), q = 4 * (i + n * j), rim = (1 - f) ** 2;
      if (e) {
        const u = a * B[0][0] + b * B[1][0] + f * B[2][0], v = a * B[0][1] + b * B[1][1] + f * B[2][1], z = a * B[0][2] + b * B[1][2] + f * B[2][2];
        const lon = (Math.atan2(v, u) - rot) / TAU + 0.5, lat = Math.asin(clip(z, -1, 1)) / Math.PI;
        const k = Math.floor((lon - Math.floor(lon)) * 720) + 720 * clip(Math.floor((0.5 - lat) * 360), 0, 359);
        const lit = l > 0 ? 0.36 + 0.64 * Math.sqrt(l) : 0.17, isLand = land.charCodeAt(k >> 3) & (128 >> (k & 7));
        let color = isLand ? [165, 188, 144] : [33, 119, 178];
        if (Math.abs(lat) > 0.42) color = [214, 235, 239];
        d[q] = color[0] * lit + 63 * rim; d[q + 1] = color[1] * lit + 139 * rim; d[q + 2] = color[2] * lit + 174 * rim;
      } else {
        const g = (198 + 14 * Math.sin(i * j) + 9 * Math.cos(i * j * 0.033)) * (0.15 + 0.85 * Math.sqrt(l)) + 43 * rim;
        d[q] = g * 1.04; d[q + 1] = g; d[q + 2] = g * 0.94;
      }
      d[q + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
    c.drawImage(sphere, x - r, y - r, r * 2, r * 2);
  }

  let lng = 0, lat = 32;
  function globe(c, w, h, p) {
    const R = Math.min(w * 0.38, h * 0.407), cx = w * 0.5, cy = h * 0.5;
    const alpha = (lng + 21) * TAU / 360, phi = lat * TAU / 360, rot = data.gst0 + TAU * 1.00273791 * t / 1440;
    const [ca, sa, cp, sp] = [Math.cos(alpha + rot), Math.sin(alpha + rot), Math.cos(phi), Math.sin(phi)];
    const Bm = data.terrestrToEcliptic, ecl = (v) => Bm.map((k) => dot(k, v));
    const axes = [[-sa, ca, 0], [-sp * ca, -sp * sa, cp], [cp * ca, cp * sa, sp]].map(ecl);
    glow(c, cx, cy, R * 1.16, [[0, "#36659700"], [0.82, "#4381a45c"], [1, "#305d8700"]]);
    body(c, 2, cx, cy, R, axes, p.slice(14, 17));
    const point = (lo, la) => {
      const l = (lo - 21 - lng) * TAU / 360, b = la * TAU / 360, x = Math.cos(b) * Math.cos(l), z = Math.sin(b);
      return [cx + R * Math.cos(b) * Math.sin(l), cy - R * (cp * z - sp * x), cp * x + sp * z];
    };
    c.lineWidth = 0.6; c.strokeStyle = "#c2dfeb48";
    const geoLine = (a, b, st, fun) => {
      c.beginPath(); let last = false;
      for (let i = a; i <= b; i += st) { const [x, y, z] = fun(i); if (z >= 0) { last ? c.lineTo(x, y) : c.moveTo(x, y); } last = z >= 0; }
      c.stroke();
    };
    for (let i = -75; i <= 75; i += 15) geoLine(-180, 180, 2, (l) => point(l, i));
    for (let i = -180; i < 180; i += 15) geoLine(-90, 90, 2, (l) => point(i, l));
    const [x, y, z] = point(21, 52.25);
    if (z >= 0) {
      circle(c, x, y, 7, "#092335b0"); circle(c, x, y, 4.2, "#ffd174"); c.lineWidth = 1.3; circle(c, x, y, 7, "#ffe7ac", true);
      const dx = x > w * 0.65 ? -1 : 1, dy = y < 64 ? 1 : -1;
      c.lineWidth = 1.1; c.strokeStyle = "#ffe0a6"; c.beginPath(); c.moveTo(x + dx * 6, y + dy * 6); c.lineTo(x + dx * 22, y + dy * 22); c.stroke();
      c.textAlign = dx === 1 ? "left" : "right"; c.textBaseline = "middle"; c.lineJoin = "round"; c.font = "600 13px system-ui,sans-serif";
      c.lineWidth = 4; c.strokeStyle = "#092033"; c.fillStyle = "#ffdc96";
      c.strokeText(T.warszawa, x + dx * 25, y + dy * 22); c.fillText(T.warszawa, x + dx * 25, y + dy * 22);
    }
    $("scale").textContent = z < 0 ? T.poDrugiejStronie : p[2] < -0.27 ? T.tarczaPod : p[2] < 0.27 ? T.naHoryzoncie : T.tarczaNad;
    $("dist").innerHTML = `${T.warszawa}<br>${liczba(52.25, 2)}°N · 21°E`;
    $("dist2").innerHTML = `${T.wysokoscSlonca}<br>${liczba(Math.abs(p[2]) < 0.05 ? 0 : p[2])}°`;
  }

  function scene(p) {
    const b0 = buf(orbit);
    if (!b0) return;
    const [c, w, h] = b0;
    glow(c, w * 0.35, h * 0.45, w * 0.88, [[0, "#14283a"], [1, "#040c16"]]);
    for (const [a, b, f] of stars) { c.globalAlpha = 0.16 + f * 0.45; circle(c, a * w, b * h, 0.33 + f * 0.68, "#def4ff"); }
    c.globalAlpha = 1;
    $("warsaw").hidden = mode !== "globe";
    $("rlabel").style.display = mode === "globe" ? "none" : "inline-flex";
    if (mode === "globe") { globe(c, w, h, p); return; }
    const sy = Math.sin(yaw), cy = Math.cos(yaw), st = Math.sin(tilt), ct = Math.cos(tilt);
    const right = [cy, sy, 0], up = [-sy * st, cy * st, ct], eye = [sy * ct, -cy * ct, st], axes = [right, up, eye];
    const earth = p.slice(14, 17), mercury = p.slice(17, 20), origin = [0, 0, 0], center = wide ? origin : earth.map((v) => 0.48 * v);
    const scale = wide ? Math.min(0.44 * w, 0.4 * h) : Math.min(0.76 * w, 0.58 * h / (0.01 + Math.abs(dot(earth, up))));
    const screen = (v) => [w / 2 + scale * (dot(v, right) - dot(center, right)), h * 0.51 - scale * (dot(v, up) - dot(center, up)), dot(v, eye)];
    const trail = (pts, color) => {
      c.beginPath();
      pts.forEach((v, i) => { const [x, y] = screen(v); i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.strokeStyle = color; c.lineWidth = 1.1; c.stroke();
    };
    trail(data.earth, "#83c8ea96"); trail(data.mercury, "#dab48899");
    c.setLineDash([5, 5]); trail([earth, origin], "#fff4cad4"); c.setLineDash([]);
    const real = $("real").checked;
    const rr = real ? [K.sun_km, K.mercury_km, K.earth_km].map((v) => scale * v / K.au_km) : [0.106, 0.027, 0.063].map((v) => v * Math.min(w, h) * (wide ? 0.58 : 1));
    const points = [origin, mercury, earth].map((v, i) => ({ i, v, s: screen(v), r: rr[i] }));
    for (const { i, v, s: [x, y], r } of [...points].sort((a, b) => a.s[2] - b.s[2])) {
      if (real) { circle(c, x, y, Math.max(4, r + 2), ["#ffd994", "#ece2cf", "#8ed8eb"][i], true); if (r > 0.08) circle(c, x, y, r, "#ffd386"); }
      else body(c, i, x, y, r, axes, v);
    }
    c.font = "500 " + (w < 470 ? 12 : 14) + "px system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    const boxes = [];
    for (const { i, s: [x, y], r } of points) {
      const name = [T.slonce, T.merkury, T.ziemia][i], color = ["#ffda9d", "#e3dfd3", "#a6e2fc"][i], bw = c.measureText(name).width * 0.5 + 5;
      const dirs = i === 1 ? [-1, 1] : [1, -1];
      let best = 1e9, dx = x, dy = y;
      for (const a of dirs) for (const f of [0, 1, -1, 2, -2]) for (const n of [0, 1, 2, 3]) {
        const x0 = clip(x + f * (bw * 2 + 2), bw + 6, w - bw - 6), y0 = clip(y + a * (r + 21 + n * 19), 40, h - 40);
        let score = Math.abs(y - y0) + Math.abs(x - x0) * 0.68 + (a === dirs[0] ? 0 : 5);
        for (const [xx, yy, ww] of boxes) if (Math.abs(x0 - xx) < bw + ww && Math.abs(y0 - yy) < 20) score += 1000;
        for (const b of points) if (Math.abs(x0 - b.s[0]) < b.r + bw && Math.abs(y0 - b.s[1]) < b.r + 12) score += 600;
        if (score < best) { best = score; dx = x0; dy = y0; }
      }
      if (real || Math.abs(dx - x) > 5 || Math.abs(y - dy) > r + 24) {
        const u = Math.atan2(dy - y, dx - x);
        c.beginPath(); c.moveTo(x + Math.cos(u) * (r + 5), y + Math.sin(u) * (r + 5)); c.lineTo(dx, dy); c.lineWidth = 0.8; c.strokeStyle = color + "aa"; c.stroke();
      }
      boxes.push([dx, dy, bw]);
      c.lineWidth = 4; c.strokeStyle = "#06121d"; c.strokeText(name, dx, dy); c.fillStyle = color; c.fillText(name, dx, dy);
    }
    $("scale").textContent = real ? T.okregi : T.kulePowiekszone;
    $("dist").innerHTML = `${T.ziemiaMerkury}<br>${liczba(Math.hypot(...earth.map((v, i) => v - mercury[i])) * K.au_km / 1e6)} ${T.mlnKm}`;
    $("dist2").innerHTML = `${T.ziemiaSlonce}<br>${liczba(Math.hypot(...earth) * K.au_km / 1e6)} ${T.mlnKm}`;
    const km = wide ? 5e7 : 2e7, px = km / K.au_km * scale, y = h - 17, x = w - 16;
    c.beginPath();
    c.moveTo(x - px, y - 3); c.lineTo(x - px, y + 3); c.moveTo(x - px, y); c.lineTo(x, y); c.moveTo(x, y - 3); c.lineTo(x, y + 3);
    c.lineWidth = 1; c.strokeStyle = "#bad1db"; c.stroke();
    c.textAlign = "right"; c.font = "11px monospace"; c.fillStyle = "#bad1db"; c.fillText(`${km / 1e6} ${T.mlnKm}`, x, y - 12);
  }

  const A = sample(H.A), Bv = sample(H.B);
  function scope(p) {
    const bb = buf(scopeEl);
    if (!bb) return;
    const [c, w, h] = bb, z = zoom, R = Math.min(w - 69, h - 64) / 2 * z;
    let cx = w * 0.5, cy = h * 0.5;
    if (z > 1) {
      let fx = compare ? (A[4] + Bv[4]) / 2 : p[4], fy = compare ? (A[5] + Bv[5]) / 2 : p[5];
      if (!compare) {
        const anchor = z === 8 ? 0.212 : 0.275, span = z === 8 ? 0.075 : 0.019;
        fx = clip(anchor, p[4] - span, p[4] + span); fy = p[5] + (fx - p[4]) * 0.451;
      }
      if (!compare && Math.hypot(fx, fy) > 0.999) { const k = 0.999 / Math.hypot(fx, fy); fx *= k; fy *= k; }
      cx -= fx * R; cy += fy * R;
    }
    const xy = (row) => [cx + row[4] * R, cy - row[5] * R];
    const [mx, my] = xy(p), r = p[6] * R;
    const shade = c.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "#07101b"); shade.addColorStop(1, "#101923"); c.fillStyle = shade; c.fillRect(0, 0, w, h);
    if (z === 1) glow(c, cx, cy, R * 1.35, [[0, "#da842000"], [0.735, "#eb90212b"], [1, "#64220a00"]]);
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    c.fillStyle = "#e07e24"; c.fillRect(0, 0, w, h);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "medium"; c.drawImage(sun, cx - R, cy - R, 2 * R, 2 * R);
    if ($("path").checked && !compare) {
      c.setLineDash([5, 5]); c.strokeStyle = "rgba(114,55,18,.73)"; c.lineWidth = 1.3; c.beginPath();
      rows.forEach((row, i) => { const [x, y] = xy(row); i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.stroke(); c.setLineDash([]);
      const gap = Math.max(4, r * 1.35);
      c.save(); c.beginPath(); c.arc(mx, my, gap, 0, TAU); c.clip(); c.drawImage(sun, cx - R, cy - R, 2 * R, 2 * R); c.restore();
    }
    circle(c, mx, my, r, "#080e13");
    if (compare) {
      const v = t === H.A ? Bv : A, [x, y] = xy(v);
      c.lineWidth = 1.7; c.setLineDash([3, 3]); circle(c, x, y, v[6] * R, "#71391b", true); c.setLineDash([]);
      c.font = "600 13px monospace"; c.fillStyle = "#44250c"; c.textAlign = "center";
      for (const q of [A, Bv]) { const [qx, qy] = xy(q); c.fillText(clock(q[1]), qx, qy + (q === A ? r + 19 : -r - 11)); }
    }
    c.restore();
    if ($("pointer").checked && !compare && mx >= 3 && mx < w - 3 && my >= 3 && my < h - 3) {
      const rr = r + (z === 1 ? 8 : 9);
      c.lineWidth = 2.8; circle(c, mx, my, rr, "#fff6d8b8", true);
      c.lineWidth = 1.3; circle(c, mx, my, rr, "#5e3a23", true);
    }
    if (z === 1) {
      c.font = "12px monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#bfd2dd";
      [[T.N, 0, -1], [T.E, -1, 0], [T.W, 1, 0], [T.S, 0, 1]].forEach(([a, x, y], k) => { if (k !== 3 || p[2] > 0.27) c.fillText(a, cx + x * (R + 16), cy + y * (R + 16)); });
    } else if (!compare && (w > 500 || p[2] > 0.27)) {
      const y = h - 25, arc = z === 8 ? 40 : 15, len = R * arc / p[7];
      c.fillStyle = "#08121cde"; c.fillRect(w - 109, y - 24, 100, 41);
      c.strokeStyle = "#e4eef0"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(w - 59 - len / 2, y + 5); c.lineTo(w - 59 + len / 2, y + 5); c.stroke();
      c.font = "12px monospace"; c.textAlign = "center"; c.fillStyle = "#e4eef0"; c.fillText(arc + "″", w - 59, y - 4);
    }
    const below = p[2] < -p[7] / 3600, partial = !below && p[2] < p[7] / 3600;
    $("near").style.display = below || partial || compare ? "block" : "none";
    $("near").textContent = below ? T.podHoryzontem : partial ? T.przecinaHoryzont : compare ? T.obrys : "";
    $("alt").innerHTML = `${T.wysokosc}<br>${liczba(Math.abs(p[2]) < 0.05 ? 0 : p[2])}°`;
    $("size").innerHTML = `${T.srednicaMerkurego}<br>${liczba(2 * p[8], 2)}″`;
    $("phase").textContent = compare ? T.tosamoPole : t < L.I || t > L.IV ? T.pozaTarcza : t < L.II ? T.wejscie : t < L.III ? T.naTarczy : T.wyjscie;
    scopeEl.setAttribute("aria-label", `${T.rekonstrukcjaDla} ${clock(p[1])}. ${$("phase").textContent}. ${T.wysokoscSrodka} ${liczba(p[2])}°. ${below ? T.ponizej : ""}`);
  }

  const names = T.zdarzenia; // [id, etykieta, opis]
  function buttons(attr, val) {
    root.querySelectorAll(`button[data-m-${attr}]`).forEach((el) => el.setAttribute("aria-pressed", String(el.getAttribute(`data-m-${attr}`) === String(val))));
  }
  function render() {
    const p = sample(t);
    scene(p); scope(p);
    $("clock").textContent = clock(p[1]); $("zulu").textContent = clock(t) + " UT1"; $("time").value = t;
    $("time").setAttribute("aria-valuetext", `${clock(p[1])} ${T.czasuSlonecznego}`);
    const active = names.find(([id]) => Math.abs(t - ev[id]) < 0.001);
    $("notice").textContent = compare ? T.przelaczaj : active ? active[2] : p[2] < -p[7] / 3600 ? T.nieWidac : T.zObliczen;
    buttons("zdarzenie", active ? active[0] : ""); buttons("widok", mode); buttons("zoom", zoom); buttons("scena", root.dataset.scena);
    $("compare").textContent = compare ? T.zamknijPorownanie : T.porownaj;
    $("compare").setAttribute("aria-pressed", String(compare));
    $("path").disabled = $("pointer").disabled = compare;
  }
  function stop() { running = false; $("play").textContent = T.odtworz; cancelAnimationFrame(anim); if (mode === "globe") scene(sample(t)); }
  function step(now) {
    if (!running) return;
    if (then) t = Math.min(470, t + Math.min(0.12, (now - then) / 1000) * Number($("speed").value));
    then = now; render();
    if (t >= 470) { stop(); return; }
    anim = requestAnimationFrame(step);
  }
  function play() { compare = false; then = 0; running = true; $("play").textContent = T.pauza; if (t >= 470) t = 220; anim = requestAnimationFrame(step); }
  $("play").onclick = () => (running ? stop() : play());
  $("all").onclick = () => { stop(); compare = false; t = 220; zoom = 1; $("speed").value = "5"; render(); play(); };
  $("time").oninput = (e) => { stop(); compare = false; t = +e.target.value; render(); };
  $("time").onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault(); stop(); compare = false;
      t = clip(t + (["ArrowRight", "ArrowUp"].includes(e.key) ? 1 : -1), 220, 470); render();
    }
  };
  for (const [id, label, desc] of names) {
    const b = document.createElement("button");
    b.type = "button";
    b.append(label);
    const g = document.createElement("b"); g.textContent = clock(sample(ev[id])[1]); b.append(g);
    b.setAttribute("data-m-zdarzenie", id); b.title = desc;
    if (["A", "B", "est"].includes(id)) b.className = "m-hist";
    b.onclick = () => { stop(); t = ev[id]; if (!["A", "B"].includes(id)) { if (compare) zoom = 1; compare = false; } render(); };
    $("dates").append(b);
  }
  $("compare").onclick = () => {
    stop(); compare = !compare;
    if (compare) { if (t !== H.B) t = H.A; zoom = 24; root.dataset.scena = "scope"; } else zoom = 1;
    render();
  };
  root.querySelectorAll("button[data-m-zoom]").forEach((b) => (b.onclick = () => { compare = false; zoom = +b.getAttribute("data-m-zoom"); render(); }));
  root.querySelectorAll("button[data-m-widok]").forEach((b) => (b.onclick = () => {
    mode = b.getAttribute("data-m-widok"); wide = mode === "wide";
    if (mode === "globe") { lng = 0; lat = 32; render(); return; }
    [yaw, tilt] = ({ side: [0.845, 0], top: [0.845, Math.PI / 2], wide: [1.36, 1.01], start: [1.29, 0.57] })[mode];
    render();
  }));
  root.querySelectorAll("button[data-m-scena]").forEach((b) => (b.onclick = () => { root.dataset.scena = b.getAttribute("data-m-scena"); render(); }));
  for (const el of ["real", "path", "pointer"]) $(el).onchange = render;
  $("warsaw").onclick = () => { lng = 0; lat = 32; render(); };
  function turn(x, y) {
    if (mode === "globe") { lng += x * 57; lat = clip(lat - y * 57, -89, 89); scene(sample(t)); return; }
    mode = ""; yaw += x; tilt = clip(tilt + y, -Math.PI / 2, Math.PI / 2); buttons("widok", ""); scene(sample(t));
  }
  orbit.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; orbit.setPointerCapture(e.pointerId); };
  orbit.onpointermove = (e) => { if (drag) { turn((drag[0] - e.clientX) * 0.009, (drag[1] - e.clientY) * 0.008); drag = [e.clientX, e.clientY]; } };
  orbit.onlostpointercapture = orbit.onpointercancel = orbit.onpointerup = () => { drag = null; scene(sample(t)); };
  orbit.onkeydown = (e) => {
    const v = ({ ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] })[e.key];
    if (v) { e.preventDefault(); turn(...v); }
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  new ResizeObserver(() => render()).observe(root);
  render();
}
