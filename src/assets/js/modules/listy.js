// Przyrząd „Listy”: oś korespondencji z Leibnizem. Dane siedzą w atrybucie
// karty, żeby rysunek i tabela w zakładce „Skąd to wiemy” brały je z jednego
// pliku (src/_data/listy.json), a moduł niczego nie dopisywał od siebie.
export default function init(root) {
  // Skany brulionu z 1680 roku wczytują się dopiero po rozwinięciu.
  for (const d of document.querySelectorAll("details[data-brulion]")) {
    d.addEventListener("toggle", () => {
      const img = d.querySelector("img[data-obraz]");
      if (d.open && img && !img.getAttribute("src")) img.src = img.dataset.obraz;
    });
  }
  const karta = root.querySelector(".listy-karta");
  const LISTY = JSON.parse(karta.dataset.listy);
  const E = JSON.parse(karta.dataset.etykiety);
  const L = karta.dataset.jezyk === "pl" ? "Pl" : "En";
  const $ = (id) => root.querySelector(`#${id}`);
  let i = LISTY.findIndex((l) => l.rok > 1691);

  function wydanie(l) {
    if (l.status !== "aa") return E.tylkoLiteratura;
    const opis = `${E.aa} ${l.tom}, nr ${l.nr}, s. ${l.s}`;
    return l.url ? `<a href="${l.url}">${opis}</a> <small>(${E.druk}: ${l.druk})</small>` : opis;
  }
  function pokaz() {
    const l = LISTY[i];
    root.querySelectorAll("g.list").forEach((g) => g.setAttribute("aria-pressed", g.id === l.id ? "true" : "false"));
    $("lKier").textContent = E.kierunek[l.kier];
    $("lData").textContent = l["data" + L];
    $("lMiejsce").textContent = l["miejsce" + L];
    const t = l["tematy" + L];
    $("lTematy").textContent = t.length ? t.join("; ") : E.bezTematu;
    $("lWydanie").innerHTML = wydanie(l);
    $("lPoprzedni").disabled = i === 0;
    $("lNastepny").disabled = i === LISTY.length - 1;
  }
  root.querySelectorAll("g.list").forEach((g) => {
    const wybierz = () => { i = LISTY.findIndex((l) => l.id === g.id); pokaz(); };
    g.addEventListener("click", wybierz);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); wybierz(); } });
  });
  $("lPoprzedni").addEventListener("click", () => { if (i > 0) { i--; pokaz(); } });
  $("lNastepny").addEventListener("click", () => { if (i < LISTY.length - 1) { i++; pokaz(); } });
  pokaz();
}
