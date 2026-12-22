const rejestr = {
  cyrkiel: () => import("./modules/cyrkiel.js"),
  rejs: () => import("./modules/rejs.js"),
  szyfr: () => import("./modules/szyfr.js"),
  gnomon: () => import("./modules/gnomon.js"),
  listy: () => import("./modules/listy.js"),
  perpetuum: () => import("./modules/perpetuum.js"),
  kwadraty: () => import("./modules/kwadraty.js"),
  srednie: () => import("./modules/srednie.js"),
  rownie: () => import("./modules/rownie.js"),
  obrot: () => import("./modules/obrot.js"),
  chiny: () => import("./modules/chiny.js"),
  maszyna: () => import("./modules/maszyna.js"),
  elipsa: () => import("./modules/elipsa.js"),
  miary: () => import("./modules/miary.js"),
  merkury: () => import("./modules/merkury.js"),
  merkury3d: () => import("./modules/merkury3d.js"),
  swieca3d: () => import("./modules/swieca3d.js"),
  obrot3d: () => import("./modules/obrot3d.js"),
  mirabilia3d: () => import("./modules/mirabilia3d.js"),
  maszyna3d: () => import("./modules/maszyna3d.js"),
  leibniz3d: () => import("./modules/leibniz3d.js"),
  wnetrze3d: () => import("./modules/wnetrze3d.js"),
  modele3d: () => import("./modules/modele3d.js"),
  perpetuum3d: () => import("./modules/perpetuum3d.js"),
  pierscien3d: () => import("./modules/pierscien3d.js"),
  zegar3d: () => import("./modules/zegar3d.js")
};

import("./zrodla.js").then((m) => m.default()).catch((e) => console.error("zrodla", e));
import("./zakladki.js").then((m) => m.default()).catch((e) => console.error("zakladki", e));
import("./dymki.js").then((m) => m.default()).catch((e) => console.error("dymki", e));
import("./filtr.js").then((m) => m.default()).catch((e) => console.error("filtr", e));
import("./przewijalne.js").then((m) => m.default()).catch((e) => console.error("przewijalne", e));

for (const el of document.querySelectorAll("[data-modul]")) {
  const nazwa = el.dataset.modul;
  const wczytaj = rejestr[nazwa];
  if (!wczytaj) continue;
  wczytaj()
    .then((m) => m.default(el))
    .catch((e) => degraduj(el, nazwa, e));
}

function degraduj(el, nazwa, e) {
  el.classList.add("bez-js");
  const p = document.createElement("p");
  p.className = "note uwaga";
  p.textContent = `Przyrząd „${nazwa}" nie uruchomił się w tej przeglądarce. Opis tekstowy poniżej pozostaje pełny.`;
  el.append(p);
  console.error(nazwa, e);
}
