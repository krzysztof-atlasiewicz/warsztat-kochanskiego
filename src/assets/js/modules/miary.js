// Przyrząd „Miary uniwersalne”: dwie części rozprawy Kochańskiego
// „Mensurae universales magnitudinum ac temporum”, „Acta Eruditorum”,
// maj 1687, s. 259–266.
//
// Świeca i wahadło (część I, s. 261): drgnięcia płomienia świecy w spokojnym
// powietrzu mają być „ad sensum aequidiuturnae”; wahadło, którego jedno
// wahnięcie trwa cztery albo sześć takich drgnięć, daje miarę czasu
// i długości. Kochański nie podaje, ile trwa jedno drgnięcie — odstęp jest
// tu założeniem użytkownika. Długość wahadła prostego z czasu jednego
// wahnięcia t (pół okresu): L = g t² / π².
//
// Papier (część III, s. 263): paski długości pół stopy reńskiej, wycięte
// wzdłuż i w poprzek arkusza, po zmoczeniu wodą rzeczną wydłużyły się
// o podaną liczbę setnych części cala reńskiego. Liczby odczytane z obrazu
// strony 263, bo tekst rozpoznany maszynowo przekręca cyfry.

export const G = 9.80665;                 // m/s², przyspieszenie normalne
export const CAL_RENSKI_MM = 26.15;       // przyjęte: stopa reńska 313,8 mm / 12
export const POL_STOPY_SETNE = 600;       // pół stopy = 6 cali = 600 setnych

export const dlugoscWahadla = (t, g = G) => g * t * t / (Math.PI * Math.PI);

// [nazwa z druku, wzdłuż, w poprzek] — w setnych cala reńskiego.
export const PAPIERY = [
  ["Romana di Fuligno candida & solida", 10, 7],
  ["Hispanica Villalpandi in figura Congii Rom.", 10, 5],
  ["Eadem non nihil crassior", 10, 7],
  ["Florentina epistolaris", 13, 8],
  ["Genuensis cum tridentis insigni", 16, 9],
  ["Italica quaedam tenuissima, cum hasta", 17, 10],
  ["Gallica cum Cornu Tabellionis", 10, 9],
  ["Hollandica praecedentem mentita", 11, 8],
  ["Joachimicae Vallis in Bohemia", 20, 13],
  ["Comotoviensis in Bohem.", 14, 10],
  ["Uratislavien. in Silesia", 13, 10],
  ["Regalis crassa Bohemica", 14, 9],
  ["Dantiscana crassa cum Carpionis insigni", 9, 7],
  ["Italica Regalis vetusta", 10, 9],
  ["Alia crassis filamentis contexta", 13, 9.5]
];

export const przyrost = (setne) => ({
  mm: setne * CAL_RENSKI_MM / 100,
  procent: setne / POL_STOPY_SETNE * 100
});

const SVGNS = "http://www.w3.org/2000/svg";

// Obrazy w części „Papier” wczytują się dopiero, gdy widz tam zajrzy.
function wczytaj(img) {
  if (img && !img.getAttribute("src") && img.dataset.obraz) img.src = img.dataset.obraz;
}

export default function init(root) {
  const $ = (id) => root.querySelector(`#${id}`);
  const T = JSON.parse(root.querySelector("[data-mu]").dataset.mu);
  const liczba = (x, m = 1) => x.toFixed(m).replace(".", T.przecinek ? "," : ".");

  // ── przełącznik części ──
  const czesci = root.querySelectorAll("[data-mu-czesc]");
  for (const b of root.querySelectorAll("[data-mu-tryb]")) {
    b.addEventListener("click", () => {
      for (const x of root.querySelectorAll("[data-mu-tryb]")) x.setAttribute("aria-pressed", String(x === b));
      for (const c of czesci) c.hidden = c.dataset.muCzesc !== b.dataset.muTryb;
      if (b.dataset.muTryb === "papier") for (const f of root.querySelectorAll("[data-papier]:not([hidden]) img")) wczytaj(f);
      if (b.dataset.muTryb !== "swieca") zatrzymaj();
      if (b.dataset.muTryb === "papier") {
        wczytaj(root.querySelector("[data-mu-ogolne] img"));
        for (const im of root.querySelectorAll("#muGaleria img")) wczytaj(im);
      }
    });
  }

  // ── świeca i wahadło ──
  let tau = Number($("muTau").value);
  let ile = 4;
  const PIVOT = { x: 330, y: 40 }, SKALA = 300;   // 1 m = 300 jednostek, do 1 m

  function czas() { return ile * tau; }
  function przelicz() {
    const t = czas(), L = dlugoscWahadla(t);
    $("muTauO").textContent = `${liczba(tau, 3)} s`;
    $("muT").textContent = `${liczba(t, 3)} s`;
    $("muL").textContent = `${liczba(L * 100, 1)} cm`;
    $("muLc").textContent = liczba(L * 1000 / CAL_RENSKI_MM, 1);
    $("muLs").textContent = liczba(L / dlugoscWahadla(1), 3);
    $("muSkrot").hidden = L <= 1.15;
    rysujWahadlo(0);
  }
  function rysujWahadlo(kat) {
    const L = Math.min(dlugoscWahadla(czas()), 1.15) * SKALA;
    const x = PIVOT.x + L * Math.sin(kat), y = PIVOT.y + L * Math.cos(kat);
    const n = $("muNic"); n.setAttribute("x2", x); n.setAttribute("y2", y);
    const k = $("muKula"); k.setAttribute("cx", x); k.setAttribute("cy", y);
  }
  let rama = 0, start = 0;
  function klatka(teraz) {
    const s = (teraz - start) / 1000;
    rysujWahadlo(0.22 * Math.cos(Math.PI * s / czas()));
    // płomień drga raz na τ sekund: krótki skok wysokości na początku odstępu
    const faza = (s % tau) / tau;
    $("muPlomien").setAttribute("transform", `translate(110 200) scale(1 ${faza < 0.25 ? 1.18 : 1})`);
    $("muLicznik").textContent = String(Math.floor(s / tau) % ile + 1);
    rama = requestAnimationFrame(klatka);
  }
  function zatrzymaj() {
    if (rama) cancelAnimationFrame(rama);
    rama = 0;
    $("muStart").textContent = T.uruchom;
    $("muStart").setAttribute("aria-pressed", "false");
    $("muPlomien").setAttribute("transform", "translate(110 200)");
    rysujWahadlo(0);
  }
  $("muStart").addEventListener("click", () => {
    if (rama) return zatrzymaj();
    start = performance.now();
    $("muStart").textContent = T.zatrzymaj;
    $("muStart").setAttribute("aria-pressed", "true");
    rama = requestAnimationFrame(klatka);
  });
  $("muTau").addEventListener("input", () => { tau = Number($("muTau").value); przelicz(); });
  for (const b of root.querySelectorAll("[data-mu-ile]")) {
    b.addEventListener("click", () => {
      ile = Number(b.dataset.muIle);
      for (const x of root.querySelectorAll("[data-mu-ile]")) x.setAttribute("aria-pressed", String(x === b));
      przelicz();
    });
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) zatrzymaj(); });

  // ── papier: wykres słupkowy 15 próbek ──
  const g = $("muSlupki"), wybor = $("muPapier");
  const W = 12;  // jednostek viewBoksa na setną cala
  PAPIERY.forEach(([nazwa, dl, pop], i) => {
    const y = 10 + i * 26;
    const opt = document.createElement("option");
    opt.value = String(i); opt.textContent = `${i + 1}. ${nazwa}`;
    wybor.append(opt);
    const wiersz = document.createElementNS(SVGNS, "g");
    wiersz.dataset.i = String(i);
    wiersz.style.cursor = "pointer";
    const tlo = document.createElementNS(SVGNS, "rect");
    Object.entries({ x: 0, y: y - 3, width: 600, height: 24, fill: "transparent", class: "mu-tlo" }).forEach(([k, v]) => tlo.setAttribute(k, v));
    const nr = document.createElementNS(SVGNS, "text");
    Object.entries({ x: 22, y: y + 13, class: "t", "text-anchor": "end" }).forEach(([k, v]) => nr.setAttribute(k, v));
    nr.textContent = String(i + 1);
    const a = document.createElementNS(SVGNS, "rect");
    Object.entries({ x: 30, y, width: dl * W, height: 9, fill: "var(--sun)" }).forEach(([k, v]) => a.setAttribute(k, v));
    const b = document.createElementNS(SVGNS, "rect");
    Object.entries({ x: 30, y: y + 10, width: pop * W, height: 9, fill: "var(--verd)" }).forEach(([k, v]) => b.setAttribute(k, v));
    const opis = document.createElementNS(SVGNS, "text");
    Object.entries({ x: 290, y: y + 13, class: "t", "font-size": "12" }).forEach(([k, v]) => opis.setAttribute(k, v));
    opis.textContent = nazwa;
    wiersz.append(tlo, nr, a, b, opis);
    if (root.querySelector(`[data-papier="${i + 1}"]`)) {
      const k = document.createElementNS(SVGNS, "circle");
      Object.entries({ cx: 280, cy: y + 9, r: 3.5, fill: "var(--ink)" }).forEach(([q, v]) => k.setAttribute(q, v));
      wiersz.append(k);
    }
    wiersz.addEventListener("click", () => { wybor.value = String(i); pokazPapier(); });
    g.append(wiersz);
  });
  function pokazPapier() {
    const i = Number(wybor.value);
    // Zdjęcie znaku wodnego z tego ośrodka, jeśli mamy takie, które wolno pokazać.
    let jest = false;
    for (const f of root.querySelectorAll("[data-papier]")) {
      const ten = f.dataset.papier === String(i + 1);
      f.hidden = !ten;
      if (ten) { jest = true; if (!root.querySelector("[data-mu-czesc='papier']").hidden) f.querySelectorAll("img").forEach(wczytaj); }
    }
    for (const g of root.querySelectorAll("[data-galeria]")) g.setAttribute("aria-pressed", String(g.dataset.galeria === String(i + 1)));
    const brak = $("muBrakZnaku");
    if (brak) brak.hidden = jest;
    const [, dl, pop] = PAPIERY[i];
    for (const w of g.children) w.querySelector(".mu-tlo").setAttribute("fill", w.dataset.i === String(i) ? "var(--rule-soft)" : "transparent");
    const a = przyrost(dl), b = przyrost(pop);
    $("muWzdluz").textContent = `${liczba(dl, dl % 1 ? 1 : 0)} · ${liczba(a.mm, 2)} mm · ${liczba(a.procent, 1)} %`;
    $("muWpoprzek").textContent = `${liczba(pop, pop % 1 ? 1 : 0)} · ${liczba(b.mm, 2)} mm · ${liczba(b.procent, 1)} %`;
    $("muStosunekP").textContent = liczba(dl / pop, 2);
  }
  wybor.addEventListener("change", pokazPapier);
  // Galeria: wszystkie znaki naraz, każdy wybiera swój papier.
  const galeria = $("muGaleria");
  if (galeria) for (const f of root.querySelectorAll("[data-papier]")) {
    if (!f.querySelector("img")) continue; // papier 8: tylko odsyłacz, bez obrazu
    const nr = f.dataset.papier, b = document.createElement("button");
    b.type = "button"; b.dataset.galeria = nr;
    const im = document.createElement("img");
    im.alt = ""; im.dataset.obraz = f.querySelector("img").dataset.obraz;
    const pod = document.createElement("span");
    pod.textContent = (T.etykiety || {})[nr] || nr;
    b.append(im, pod);
    b.addEventListener("click", () => { wybor.value = String(Number(nr) - 1); pokazPapier(); f.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
    galeria.append(b);
  }
  wybor.value = "1";
  pokazPapier();
  przelicz();
}
