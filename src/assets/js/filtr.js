// Filtr rejestru decyzji: „wszystkie” albo „tylko merytoryczne”.
//
// Rejestr opisuje dwa rodzaje decyzji jednym ciągiem: te, które zmieniają
// twierdzenie, źródło albo regułę redakcyjną, i te, które dotyczą wyglądu
// i kodu. Czytelnik szukający dowodu metody ginął w drugich. Filtr niczego
// nie usuwa: bez skryptu strona pokazuje całość, a ze skryptem domyślnie też.
//
// Lista merytorycznych stoi w atrybucie na stronie, nie w tym pliku, żeby
// klasyfikacja była widoczna w treści rejestru i zmieniała się razem z nim.
// Wpisy bez numeru cyklu (pierwsze decyzje i pozycje „do rozstrzygnięcia”)
// są zawsze merytoryczne.
export default function init() {
  const pole = document.querySelector("[data-filtr-decyzji]");
  if (!pole) return;
  const merytoryczne = new Set(
    pole.dataset.merytoryczne.split(",").map((s) => Number(s.trim())).filter(Boolean)
  );

  const tresc = pole.closest("main") || document;
  const wpisy = [];
  for (const h of tresc.querySelectorAll("h2")) {
    const czesci = [h];
    let el = h.nextElementSibling;
    while (el && el.tagName !== "H2") { czesci.push(el); el = el.nextElementSibling; }
    const m = h.textContent.match(/[Cc]ykl[u]?\s+(\d+)/);
    const meryt = !m || merytoryczne.has(Number(m[1]));
    wpisy.push({ czesci, meryt });
  }

  const ileMeryt = wpisy.filter((w) => w.meryt).length;
  const przyciski = pole.querySelectorAll("button[data-tryb]");
  const licznik = pole.querySelector("[data-licznik]");

  const ustaw = (tryb) => {
    for (const w of wpisy)
      for (const el of w.czesci) el.hidden = tryb === "merytoryczne" && !w.meryt;
    for (const b of przyciski) b.setAttribute("aria-pressed", String(b.dataset.tryb === tryb));
    if (licznik) licznik.textContent = tryb === "merytoryczne"
      ? `${ileMeryt} z ${wpisy.length} wpisów`
      : `${wpisy.length} wpisów`;
  };

  for (const b of przyciski) b.addEventListener("click", () => ustaw(b.dataset.tryb));
  pole.hidden = false;
  ustaw("wszystkie");
}
