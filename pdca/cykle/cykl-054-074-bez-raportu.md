# Cykle 54–74 — prowadzone bez raportu

**Data notatki: 13 października 2026.**

Raportów za cykle od 54 do 74 w tym katalogu nie ma i nie zostaną odtworzone,
bo nigdy nie powstały. Cykle te prowadzono, opisując każdy z nich we wpisie do
rejestru decyzji (`src/pl/decyzje.md`), ale bez uruchamiania `pdca/cykl.mjs`,
który generuje raport i podnosi licznik w `pdca/stan.json`.

Skutek: licznik stał na **53**, a rejestr decyzji opisywał cykle do **74**.
Rozjazd trwał dwadzieścia jeden cykli i nie zauważyła go żadna kontrola, bo
żadna nie porównywała tych dwóch liczb. Zauważono go przy okazji czytania
`stan.json` w zupełnie innej sprawie.

**Co zrobiono w cyklu 75.** Licznik zrównano z rejestrem. Dołożono kontrolę
`numeracja`, która porównuje numer w stanie z ostatnim numerem cyklu
w rejestrze decyzji i zgłasza błąd, gdy się rozchodzą.

**Czego nie zrobiono i dlaczego.** Nie dopisano raportów wstecz. Raport cyklu
zawiera wynik kontroli i bramki z chwili jego uruchomienia; napisany po roku
byłby rekonstrukcją podaną jako zapis, a to jest dokładnie ten rodzaj zabiegu,
przed którym broni się reszta tego projektu. Brak jest brakiem i tak zostaje
opisany.

**Co to znaczy dla czytającego historię projektu.** Dla cykli 54–74 źródłem
opisu jest rejestr decyzji i komunikaty commitów, nie ten katalog. Numeracja
w obu miejscach jest spójna; brakuje wyłącznie maszynowego śladu z przebiegu.
