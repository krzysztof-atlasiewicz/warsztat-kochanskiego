---
tytul: Rejestr decyzji, archiwum
layout: layouts/base.njk
jezyk: pl
para: decyzje-archiwum
tylkoJeden: true
permalink: /pl/decyzje/archiwum/
---
# Rejestr decyzji: cykle do 89

Wcześniejsza część [rejestru decyzji](/pl/decyzje/), od pierwszego dnia do cyklu 89. Wpisy są przeniesione bez zmian; rejestr podzielono, gdy w jednym kawałku przekroczył budżet wagi strony, cykle 60–79 przeniesiono tu 18 grudnia 2026 roku, a cykle 80–89 22 grudnia 2026 roku, z tego samego powodu.

<div class="filtr-decyzji" data-filtr-decyzji data-merytoryczne="7,15,17,20,23,39,49,51,52,53,54,57,58,59,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,77,78,79,81,82,83,84,85,86,87,88,89" hidden>
<button type="button" data-tryb="wszystkie" aria-pressed="true">Wszystkie</button>
<button type="button" data-tryb="merytoryczne" aria-pressed="false">Tylko merytoryczne</button>
<span class="licznik" data-licznik aria-live="polite"></span>
</div>

---


## 2026-09-14 — Odwrócenie kolejności faz

**Decyzja:** publikujemy wersję demonstracyjną 0.9 przed przeprowadzeniem kwerend źródłowych.

**Uzasadnienie:** działający serwis jest mocniejszym argumentem w rozmowie z instytucją niż opis zamiaru, a kwerenda prowadzona po zbudowaniu modelu ma konkretną listę parametrów zamiast pytania o wszystko.

**Skutek:** wprowadzenie widocznego oznaczenia statusu wersji, agendy badawczej jako pełnoprawnej sekcji serwisu oraz publicznego rejestru zmian od pierwszego dnia. Przyjęcie trzech nowych ryzyk wizerunkowych, opisanych w planie projektu.

---

## 2026-09-14 — Teza o charakterze warsztatowym konstrukcji cyklometrycznej

**Decyzja:** pozostaje oznaczona jako interpretacja, nie jako ustalenie.

**Uzasadnienie:** Kochański nigdzie nie uzasadnia tak konstrukcji wprost. Teza jest nasza.

**Skutek:** pozycja A4 agendy badawczej; zastrzeżenie widoczne w module cyrkla.

---

## 2026-09-14 — Zakres wykonany w cyklu 2

**Decyzja:** wykonano pełen zakres fazy A możliwy bez rozstrzygnięć merytorycznych, zgodnie z regulaminem prac przygotowawczych.

**Zrobione:** wydzielenie przyrządów do wspólnych partiali i oddzielenie warstwy tekstowej od znaczników; pełna wersja angielska czterech przyrządów i agendy; biografia z jawnie zaznaczonymi rozbieżnościami dat; publiczny rejestr zmian założony przed pierwszą zmianą; wersje osadzalne wszystkich przyrządów w obu językach; ścieżka prowadzona między przyrządami; dwie nowe kontrole automatyczne (parzystość językowa, obecność wersji osadzalnych) i odpowiadające im warunki bramki GA8 i GA9; testy dymne uruchamiające realne moduły na zbudowanych stronach.

**Nie zrobione i nie do zrobienia bez decyzji kierownika projektu:** GA1 i GA2. Tłumaczenie angielskie jest roboczym przekładem wymagającym redakcji przez tłumacza znającego terminologię chronometrii; pozycje agendy w wersji angielskiej pozostają po polsku.

**Skutek:** bramka GA ma spełnione wszystkie siedem warunków automatycznych i dwa otwarte warunki ludzkie. Publikacja pozostaje zablokowana.

## 2026-09-14 — Cykl 3: naprawa jedenastu braków technicznych

**Decyzja:** przed przekazaniem serwisu redaktorowi merytorycznemu usunięto braki wykryte w audycie własnym.

**Najważniejsze ustalenie:** kontrola budżetu wydajności mierzyła wyłącznie wagę pliku HTML i przechodziła, podczas gdy strona gnomonu zaciągała w rzeczywistości 418 kB. Kontrola węższa niż jej deklaracja jest gorsza niż jej brak. Kontrola mierzy teraz wszystkie zasoby faktycznie ładowane przez stronę, po kompresji; biblioteka efemeryd jest minifikowana przy budowaniu (402 → 107 kB, po kompresji 43 kB), a najcięższa strona zamyka się w 50 kB.

**Pozostałe naprawy:** strona 404 i mapa witryny (deklarowane w konfiguracji, nieistniejące); skrypt audytu dostępności odwołujący się do nieistniejącej mapy; kontrola parzystości językowej rozszerzona z samych przyrządów na wszystkie strony, z wymogiem jawnego deklarowania wyjątków; usunięcie strony sierocej dublującej agendę; `hreflang` między wersjami; odciski treści i nagłówki cache; słownik dopuszczalnych statusów agendy; poziom ostrzeżeń dla kontroli nieblokujących.

**Przeniesienie:** rejestr decyzji z `pdca/` do `src/pl/decyzje.md` i publikacja pod `/pl/decyzje/`. Nazywaliśmy go publicznym, a nie był publikowany.

**Nienaprawione świadomie:** pliki krojów EB Garamond i IBM Plex Mono nie są osadzone w repozytorium. Kontrola `kroje` zgłasza to jako ostrzeżenie przy każdym cyklu i nie pozwala o tym zapomnieć.

## 2026-09-14 — Cykl 4: lokalizacja rejestru pytań

**Decyzja:** pytania otwarte przestają być osobną listą ogólną, a stają się blokami osadzonymi dokładnie tam, gdzie dotyczą.

**Uzasadnienie:** rejestr trzymany wyłącznie na osobnej stronie wymagał od czytelnika, żeby sam skojarzył ogólne pytanie z konkretnym twierdzeniem. Deklaracja uczciwości działa tylko wtedy, gdy zastrzeżenie stoi przy rzeczy, której dotyczy.

**Skutek:** każda pozycja zyskała pole `dotyczy` — dokładne wskazanie elementu, którego kwestionuje — oraz listę miejsc zamiast listy modułów, dzięki czemu pytanie o rozbieżność dat trafiło na oś czasu w biografii, a nie do przyrządów. Powiązanie jest dwustronne: rejestr odsyła do miejsca, miejsce do rejestru. Kontrola `agenda` wymaga teraz, by pozycja była faktycznie osadzona w każdym zadeklarowanym miejscu i w każdej wersji językowej, oraz wyłapuje osadzone pytania nieistniejące w rejestrze.

## 2026-09-14 — Cykl 5: środowisko robocze pod WSL

**Decyzja:** projekt dostaje własną procedurę uruchomieniową dla Windows z WSL 2, z diagnostyką środowiska i poleceniami skróconymi do jednego słowa.

**Uzasadnienie:** pętla PDCA ma rytm tygodniowy i musi być tania w uruchomieniu. Jeśli obrót cyklu wymaga przypominania sobie sekwencji poleceń, przestanie się odbywać.

**Rozstrzygnięcie techniczne:** projekt ma leżeć w systemie plików Linuksa, nie na `/mnt/c`. Różnica szybkości jest kilkunastokrotna, a serwer roboczy na dysku Windows gubi zmiany w plikach. Skrypt instalacyjny odmawia działania z `/mnt/`, zamiast pozwolić na cichy, wolny tryb pracy.

**Skutek:** `bin/wsl-setup.sh` (idempotentny instalator), `bin/lekarz.sh` (diagnostyka, która nic nie zmienia), `Makefile`, `.gitattributes` wymuszające LF, `WSL.md`. Podgląd stał się poleceniem repozytorium zamiast doraźnego skryptu.

## 2026-09-14 — Cykl 6: próba zimnego startu

**Decyzja:** procedura uruchomieniowa została przejrzana na czystej kopii archiwum, tak jak zrobi to osoba otrzymująca projekt po raz pierwszy.

**Przebieg:** rozpakowanie, `bin/wsl-setup.sh`, `make lekarz`, `make test`, `make podglad`, `make start`, `make czysc` — wszystko bez błędu. Serwer odpowiada na wszystkich sprawdzanych adresach, łącznie z wersją osadzalną, mapą witryny i stroną 404.

**Znaleziony brak:** archiwum nie zawierało `package-lock.json`, więc pierwsza instalacja pobierała wersje zależności z bieżącego stanu rejestru zamiast z zapisanego. Instalacja nieodtwarzalna to w projekcie o dziesięcioletnim horyzoncie poważniejsza wada niż brak funkcji. Plik został dołączony do repozytorium, dzięki czemu `bin/wsl-setup.sh` używa ścieżki `npm ci`.

## 2026-10-08 — Cykl 7: rejestr źródeł i automatyczne odnośniki

**Decyzja:** wzmianki o drukach źródłowych są podlinkowane automatycznie, z jednego rejestru, a kontrola wymusza, by żadna wzmianka nie została bez odnośnika.

**Ustalone źródło:** [*Acta Eruditorum*](https://archive.org/details/s1id13206510/page/394/mode/2up) 1685 — skan egzemplarza Wellcome Library w Internet Archive, Public Domain Mark 1.0, odnośnik otwiera się na stronie 394. Rozprawa Kochańskiego zajmuje strony 394–398 tomu 4. Egzemplarz ma odnotowany błąd paginacji w dalszej części tomu, więc otwarcie trzeba jeszcze sprawdzić wzrokowo.

**Znalezione przy okazji:** Henryk Fukś, równoległy tekst łaciński z przekładem angielskim i przypisami (*Antiquitates Mathematicae* 9:31–65, 2015, preprint na arXiv). To gotowa warstwa transkrypcji, której w projekcie brakowało. Wpisana do rejestru ze statusem licencji „do ustalenia" — nie wykorzystujemy jej, dopóki warunki nie będą znane.

**Zasada:** pozycja bez ustalonego skanu renderuje się jako zwykły tekst, nie jako odnośnik. [*Technica curiosa*](https://archive.org/details/gri_pgasparissch00scho) nie ma jeszcze zlokalizowanego skanu i pozostaje tekstem — pozycja A2 agendy.

## 2026-10-08 — Cykl 8: konfiguracja wdrożenia pod kontrolą

**Zdarzenie:** nadpisanie katalogu projektu nowym archiwum skasowało ustawienia, które istniały wyłącznie na maszynie roboczej — deklarację domeny własnej, datę zgodności i adres serwisu. Wdrożenie przeszło, ale pod adresem roboczym `workers.dev`, a mapa witryny wskazywała adres zastępczy.

**Drugi błąd, w poprawce:** klucze `workers_dev` i `preview_urls` dopisane na koniec pliku trafiły do tabeli `[assets]`, bo w TOML klucz po nagłówku tabeli należy do niej. Wrangler zgłosił to jako nieznane pola, a wyłączenie adresu roboczego zadziałało tylko dlatego, że taka jest wartość domyślna — konfiguracja nie deklarowała niczego.

**Wniosek:** ustawienia wdrożenia nie mogą istnieć wyłącznie na jednej maszynie. Wszystkie trafiły do repozytorium.

**Skutek:** kontrola `wdrozenie` sprawdza, czy `workers_dev` i `preview_urls` są wyłączone i stoją na poziomie głównym pliku, czy zadeklarowana jest domena własna, oraz czy adres w danych serwisu zgadza się z domeną wdrożenia. Ta ostatnia zgodność jest sednem — to jej brak sprawił, że mapa witryny wskazywała gdzie indziej, niż serwis stoi. Kontrola ma test negatywny: klucz umieszczony w złej tabeli zostaje wykryty.

## 2026-10-08 — Cykl 9: poprawki modułu cyrkla

**Uwagi z przeglądu wdrożonej strony i ich rozstrzygnięcia:**

Odnośnik do skanu wyprowadzał czytelnika z serwisu. Skan otwiera się teraz w okienku nad stroną, z paskiem opisu bibliograficznego i odsyłaczem do pełnej wersji w nowej karcie. Odnośnik pozostał zwykłym odnośnikiem — bez skryptu, przy otwarciu w nowej karcie i przy kliknięciu środkowym przyciskiem działa jak dotąd. Zasady bezpieczeństwa treści rozszerzono o ramkę z archive.org i o nic więcej.

Rysunek konstrukcji zajmował ułamek dostępnego pola. Układ współrzędnych powiększono dwukrotnie, a następnie skadrowano do samej zawartości: ramka 595 na 378 obejmuje rysunek z marginesem od dziewięciu do dwudziestu jednostek, czyli wypełnienie 94 procent w obu osiach. Powiększenie bez kadrowania nie wystarczyło — zostawało puste pole nad rysunkiem, bo pierwotna ramka była wyższa niż cokolwiek, co się w niej znajdowało.

Przycisk „Dalej" na ostatnim kroku sugerował ciąg dalszy. Oba przyciski są teraz wygaszane na krańcach.

Wzory zapisane znakiem pierwiastka łamały się w składzie. Przeszły na MathML, obsługiwany natywnie przez przeglądarki, bez zewnętrznej biblioteki.

**Uzupełnienie treści:** brakowało wyprowadzenia wzoru z konstrukcji. Dodano pięciokrokowe wyprowadzenie w obu językach, zwijane, z jawnym zastrzeżeniem, że rachunek jest nasz — Kochański podał konstrukcję i wynik, nie tę algebrę.

## 2026-10-08 — Cykl 10: znak graficzny

**Decyzja:** znakiem serwisu jest sama konstrukcja Kochańskiego sprowadzona do trzech elementów — okrąg styczny do prostej i odcinek biegnący od szczytu okręgu do punktu na tej prostej.

**Uzasadnienie:** znak ma działać przy szesnastu pikselach, więc nie może przedstawiać cyrkla, zegara ani portretu. Okrąg, prosta i odcinek to dokładnie to, o czym jest cały serwis: zamiana krzywej na długość, którą da się odmierzyć. Czytelne w rozmiarze zakładki, a dla kogoś, kto widział moduł cyrkla, rozpoznawalne jako jego streszczenie.

**Wykonanie:** jedno źródło w SVG, z wariantem dla ciemnego motywu. Warianty rastrowe — PNG 32 i 180 oraz ICO z osadzonym PNG — powstają przy każdym budowaniu ze źródła, więc znak i jego odbitki nie mogą się rozejść. Pliki rastrowe nie wchodzą do repozytorium, bo są wytwarzane.

**Skutek:** kontrola `ikony` sprawdza obecność czterech plików i podpięcie znaku na każdej zbudowanej stronie, łącznie z wersjami osadzalnymi. Warunek bramki GA13.

## 2026-10-08 — Cykl 11: wzory w opisie tekstowym

**Decyzja:** opis tekstowy przyrządu, czyli równoważnik dla osób niekorzystających z rysunku, też przechodzi na MathML.

**Uzasadnienie:** zapis znakiem pierwiastka łamał się w składzie, a czytnik ekranu odczytywał go jako pojedynczy znak, nie jako działanie. Równoważnik tekstowy, który jest gorzej czytelny niż to, co zastępuje, mija się z celem.

**Skutek:** kontrola `wzory` zgłasza każdy znak pierwiastka pozostały w gotowej stronie poza elementami MathML. Ma test negatywny: celowo wstawiony znak zostaje wykryty, również w wersji osadzalnej. Warunek bramki GA14.

## 2026-10-08 — Cykl 12: szyfr jako narzędzie dwukierunkowe

**Decyzja:** moduł szyfru przestaje być pokazem jednego zapisu, a staje się działającym narzędziem — szyfruje i odszyfrowuje dowolny tekst, łamie zapis bez znajomości klucza i pozwala przesłać komuś sam szyfrogram odnośnikiem.

**Uzasadnienie:** dotychczasowa wersja pozwalała wyłącznie obrócić pierścień i odsłonić jedno przygotowane zdanie. Użytkownik oglądał metodę, zamiast jej użyć — a cała koncepcja serwisu opiera się na tym, że najpierw się próbuje, potem czyta.

**Co doszło merytorycznie:** łamanie przez analizę częstości liter, z profilami dla polskiego, angielskiego i łaciny w pisowni klasycznej. To nie jest gadżet, tylko puenta modułu: szyfr przesuwający daje się złamać bez zgadywania, więc nie służył trwałemu ukryciu wynalazku, lecz zabezpieczeniu pierwszeństwa do chwili ujawnienia. Odnośnik przenosi zapis, ale nie klucz — ta asymetria jest sednem całej praktyki.

**Granica rekonstrukcji bez zmian:** nadal nie wiemy, jakiego rodzaju zapisu Kochański faktycznie użył. Pozycja A2 agendy pozostaje otwarta, a jej opis uściślono: narzędzie zostanie, zmieni się tylko zapis, który wczytuje.

**Testy:** osiem nowych, w tym złamanie zapisu łacińskiego z 1664 roku oraz tekstów polskiego i angielskiego. Łącznie 36.

## 2026-10-08 — Cykl 13: pamięć podręczna modułów

**Zdarzenie:** po wdrożeniu nowego narzędzia szyfrującego tarcza pozostawała pusta, a pola nie reagowały na pisanie. Nic się nie uruchamiało i nie pojawiał się żaden komunikat.

**Przyczyna:** moduły ładowane leniwie nie mają odcisku treści w adresie, bo importuje je kod, nie znacznik w HTML. Dostawały jednak godzinną pamięć podręczną. Przeglądarka pobierała świeży dokument i świeży moduł przyrządu, ale stary moduł obliczeniowy — bez funkcji, których nowy przyrząd od niego wymaga. Import nie przechodzi wtedy na etapie wiązania, więc moduł nie wykonuje ani jednej instrukcji i zabezpieczenie w loaderze, które miało wyświetlić komunikat, też nie zdąża zadziałać.

**Rozstrzygnięcie:** długa pamięć podręczna przysługuje wyłącznie plikom pobieranym z odciskiem treści w adresie — arkuszom stylów, krojom i modułowi startowemu. Reszta kodu jest sprawdzana przy każdym wejściu.

**Skutek:** kontrola `pamiec` porównuje reguły z pliku nagłówków z tym, jak strony faktycznie pobierają zasoby, i zgłasza każdy plik oznaczony jako niezmienny, a pobierany bez odcisku. Ma test negatywny. Warunek bramki GA15.

## 2026-10-08 — Cykl 14: zachodzące reguły nagłówków

**Zdarzenie:** po poprawce moduł startowy otrzymywał nagłówek `public, no-cache, public, max-age=31536000, immutable` — dwie sprzeczne dyrektywy naraz.

**Przyczyna:** przy kilku pasujących wzorcach Cloudflare skleja nagłówki, zamiast pozwolić bardziej szczegółowej regule nadpisać ogólniejszą. Reguła dla `/assets/js/*` i osobna dla `/assets/js/bootstrap.js` zachodziły na siebie.

**Rozstrzygnięcie:** żadne dwie reguły nie mogą obejmować tego samego pliku. Moduł startowy traci długą pamięć podręczną — waży poniżej kilobajta, więc sprawdzanie go przy wejściu nic nie kosztuje, a brak wyjątku usuwa całą klasę takich pomyłek.

**Skutek:** kontrola `pamiec` wykrywa teraz również zachodzące wzorce, nie tylko brak odcisku treści. Test negatywny: przywrócenie usuniętej reguły zostaje zgłoszone.

## 2026-10-08 — Cykl 15: skan Technica curiosa i czytelność szyfru

**Odnalezione źródło:** pełny skan tomu *Technica curiosa* z 1664 roku, egzemplarz Getty Research Institute w Internet Archive, domena publiczna. Wzmianki o dziele są teraz podlinkowane tak samo jak „Acta Eruditorum", a skan otwiera się w okienku nad stroną.

**Poprawka faktograficzna:** dotąd podawaliśmy miejsce wydania jako Würzburg. Schott tam pracował, ale druk ukazał się w Norymberdze. Poprawione na obu stronach modułu.

**Uściślenie pozycji A2:** pytanie przestaje brzmieć „gdzie znaleźć skan", a zaczyna „na której stronie tego skanu zaczyna się księga IX i jaką postać ma w niej zapis szyfrowy". Kwerenda zrobiła się węższa i wykonalna.

**Czytelność mechanizmu — trzy zmiany:**

Pasek odwzorowania pod tarczą pokazuje tę samą tarczę rozwiniętą w linię: górny wiersz to litery wiadomości, dolny litery zapisu. Kolumny liter faktycznie występujących w wiadomości są wyróżnione, a kliknięcie kolumny podświetla tę parę również na tarczy i wypisuje ją słownie. Dotąd związek między obracanym pierścieniem a tekstem w polach nie był widoczny wcale.

Przyciski dostały opisy w dymkach — co dokładnie robią i, w przypadku odnośnika, czego nie przenoszą.

Dodano rozwijany wykład „jak to odszyfrować bez klucza", liczony na bieżąco z wpisanego zapisu, nie na przykładzie: liczba liter, najczęstsza litera zapisu, najczęstsza litera języka, wynikający z nich pierwszy kandydat, ranking trzech najlepszych obrotów z ocenami i odczyt.

**Rzecz, której nie ukrywamy:** przy zapisie z 1664 roku pierwszy kandydat wskazuje obrót 25, a prawidłowy jest 12. Pojedyncza litera myli przy krótkim tekście, ocena całego odczytu już nie. Wykład dopisuje to zdanie sam, kiedy kandydat przegrywa — metoda pokazana wraz z jej zawodnością uczy więcej niż metoda pokazana wyłącznie na przykładzie, w którym akurat działa.

## 2026-10-08 — Cykl 16: tarcza obracana wprost

**Decyzja:** suwak pod tarczą znika. Pierścień obraca się przez chwycenie go wskaźnikiem, przewinięcie kółkiem myszy albo strzałkami po ustawieniu na nim kursora klawiaturą.

**Uzasadnienie:** suwak był obcym elementem w przyrządzie, który z definicji jest kołem. Obracanie poziomego paska, żeby obrócić tarczę, wymagało od użytkownika przekładu, którego tu nie powinno być.

**Dostępność:** tarcza ma rolę suwaka, wartość i opis słowny aktualizowany przy każdym ruchu, więc czytnik ekranu zapowiada „przekręcony o dwanaście pozycji" zamiast odczytywać liczbę bez kontekstu. Obsługa strzałkami, PageUp i PageDown, Home i End. Ani jedna funkcja nie wymaga myszy.

**Forma:** tarcza przeszła na konwencję przyrządu warsztatowego — mosiężna oprawa z radełkowaną krawędzią, grawerowana płyta z czterema wkrętami, podziałka między literami, gilosz pod piastą, wskazówka na ruchomym pierścieniu pokazująca, o ile jest przekręcony. Litery zapisu w kroju szeryfowym, litery wiadomości kursywą — różnica pierścieni jest teraz widoczna bez czytania opisu. Paleta reaguje na ciemny motyw.

**Rzecz do zapamiętania przy renderowaniu podglądów:** rasteryzator nie rozwiązuje zmiennych CSS w atrybutach, więc obrazek wychodzi czarny, dopóki nie podstawi się wartości wprost. Nie jest to usterka serwisu, tylko pułapka narzędzia.

## 2026-10-08 — Cykl 17: kwerenda w skanie Technica curiosa (pozycja A2)

**Co ustalono.** Księga IX „Mirabilia Chronometrica" zaczyna się na stronie drukowanej 620 i sięga mniej więcej strony 720; w skanie odpowiada temu strona około 748. Odnośnik na stronie modułu otwiera się teraz dokładnie w tym miejscu. Znany jest też pełny spis jedenastu rozdziałów księgi, od rodzajów mechanizmów i wahadeł po horometry wieczne.

**Czego nie udało się potwierdzić, i to jest ważniejsze.** Przeszukanie pełnego tekstu tego egzemplarza nie znalazło w księdze IX ani zapisu szyfrowego, ani konstrukcji wahacza magnetycznego. Spis rozdziałów księgi IX nie zawiera niczego o kryptografii — jedyny taki rozdział w całym dziele to księga VII, rozdział VI, „De Cryptographia, seu occulta scriptione", strona 542. Jedyna wzmianka o magnesie w księdze chronometrycznej dotyczy ukrytego magnesu przesuwającego wskaźnik po podziałce, nie wahacza regulującego bieg zegara. Nazwisko Kochańskiego nie pada w rozpoznanym tekście ani razu.

**Waga tego ustalenia.** Twierdzenie ze strony modułu — że Kochański podał w księdze IX konstrukcję wahaczy magnetycznych w postaci zaszyfrowanej — nie znajduje potwierdzenia w źródle, do którego sami odsyłamy. Nie jest obalone: rozpoznanie tekstu siedemnastowiecznego druku jest mocno zniekształcone, więc brak trafień nie dowodzi nieobecności. Ale od tej chwili jest to twierdzenie zawieszone, nie oparte.

**Co z tym robimy.** Pozycja A2 przechodzi w stan „w toku" i zostaje rozdzielona: pierwsza część pytania jest rozstrzygnięta, druga przeformułowana na „czy zapis w ogóle jest w księdze IX". Ustalenia są publikowane w agendzie, żeby czytelnik widział stan wiedzy, a nie tylko pytanie. Treść modułu pozostaje bez zmian do decyzji redaktora merytorycznego — poprawianie twierdzenia historycznego nie jest czynnością, którą wolno wykonać przy okazji kwerendy.

**Następny krok:** przejrzenie wzrokowe stron 620–720 skanu. Tego nie da się zrobić wyszukiwaniem pełnotekstowym.

## 2026-10-08 — Cykl 18: moduł rejsu przestaje być zagadką

**Zarzut:** z modułu w ogóle nie wynikało, o co chodzi. Słusznie — brakowało w nim przesłanki, bez której reszta jest zbiorem wykresów bez tematu.

**Dodana przesłanka.** Wstęp stawia teraz problem wprost: szerokość geograficzną wyznaczysz z wysokości Słońca, długości nie wyznaczysz z niczego na niebie. Potrzebny jest zegar pokazujący godzinę portu wyjścia, a skoro Ziemia obraca się o 360 stopni na dobę, każda sekunda błędu zegara to ćwierć minuty łuku. Bez tego zdania wykres błędu w kilometrach nie znaczył nic.

**Osie przestały być anonimowe.** Pionowa mówi „o ile kilometrów pomylisz pozycję", pozioma ma podziałkę dni z nazwami portów, pasek szerokości geograficznej dostał własny opis i własną skalę, a próg nagrody ma podpis przy linii. Nad wykresem legenda z próbkami kolorów zamiast dwóch słów wrzuconych w róg.

**Linijka pozycji.** Nowy pasek pokazuje rzecz, która dotąd była wyłącznie liczbą w tabelce: gdzie naprawdę jest okręt, gdzie stawia go każdy z zegarów i jak wąskie jest pole dokładności, za które wyznaczono nagrodę. Przy wyłączonej kompensacji to pole jest ledwie widoczną kreską przy zerze — i to jest właściwa puenta, nie wada rysunku.

**Rachunek krok po kroku**, na bieżących liczbach: sekundy rozbieżności, przeliczenie na stopnie, długość stopnia na aktualnej szerokości, kilometry, porównanie z progiem. Ta sama konwencja co w module szyfru.

**Rejs się odbywa.** Przycisk przewija 64 dni, a suwak startuje na końcu trasy, nie na dniu zerowym — dotąd użytkownik widział na wejściu same zera i nie miał powodu niczego dotykać.

**Dymki** przy każdej nastawie i każdym odczycie.

## 2026-10-09 — Cykl 19: moduł rejsu jako zestaw przyrządów

**Zmiana podejścia.** Dane liczbowe zastąpiono przyrządami, z których każdy ma własny nagłówek i zdanie wyjaśniające, co pokazuje i dlaczego to istotne. Moduł przestaje być tabelą z wykresem, a staje się pokładem okrętu.

**Rejs osadzony w rzeczywistych datach.** Richer wyszedł z La Rochelle 8 lutego 1672 i dobił do Kajenny 22 kwietnia — siedemdziesiąt cztery doby, nie sześćdziesiąt cztery, jak zakładał dotychczasowy model. Kartka kalendarza pokazuje faktyczną datę każdej doby.

**Karta kursowa zamiast liczby kilometrów.** Czarny punkt to rzeczywiste położenie okrętu, kółka to pozycje wyliczone z każdego z zegarów. Przesunięcie następuje wyłącznie wzdłuż równoleżnika i to jest sedno: szerokość geograficzną wyznacza się ze Słońca, więc błąd zegara nie rusza jej wcale. Kierunek przesunięcia też nie jest dowolny — zegar spóźniony każe nawigatorowi sądzić, że jest bliżej Europy, niż jest naprawdę.

**Przyrządy.** Termometr słupkowy, dwa wskaźniki tarczowe dobowej odchyłki w konwencji mosiężnej oprawy, z podziałką zagęszczoną przy zerze, żeby małe wartości pozostały czytelne. Galeon z zegarem wahadłowym w nadbudówce rufowej, pokazanym w przekroju; wysokość fali i przechył pokładu reagują na nastawę stanu morza, który dostał też nazwy stanów zamiast samych stopni.

**Tempo przewijania jako nastawa**, nie stała w kodzie. Poprzednia wartość była zgadywanką.

**Usterka znaleziona przy okazji:** oś obrotu okrętu i wahadła wskazywała punkt ze starego rysunku, przez co okręt kołysał się wokół miejsca poza własnym kadłubem i wyglądał, jakby się przewracał. Poprawione razem z przebudową.

## 2026-10-09 — Cykl 20: trasa, źródło Richera i obsługa

**Znalezione źródło pierwotne.** Jean Richer opisał wyprawę sam: *Observations astronomiques et physiques faites en l'isle de Caïenne*, wydane w pamiętnikach Akademii Królewskiej Nauk. Skan jest w Internet Archive, w domenie publicznej. To stąd pochodzi obserwacja, od której zaczyna się moduł — wahadło sekundowe musiało być w Kajennie krótsze niż w Paryżu. Moduł powołuje się teraz na relację bezpośrednio, tak samo jak cyrkiel na „Acta Eruditorum", a szyfr na *Technica curiosa*.

**Nowa pozycja agendy A7:** skan nie ma rozpoznanego tekstu, więc nie da się go przeszukać i nie wiemy, na której stronie jest ta obserwacja ani jaką dokładnie wartość skrócenia podał Richer. Do przejrzenia wzrokowo, jak księga IX.

**Trasa przestała być odcinkiem.** Rejs biegnie teraz łamaną przez wody iberyjskie, Wyspy Kanaryjskie i Wyspy Zielonego Przylądka, a stamtąd pasatem na zachód — tak jak żeglowano w tym kierunku w XVII wieku. Pozycja w danej dobie wynika z przebytej drogi, nie z różnicy szerokości, a temperatura z szerokości, nie z numeru doby. Skutek jest merytoryczny, nie tylko graficzny: przez pierwsze trzy tygodnie okręt schodzi na południe powoli, więc i błąd narasta wolniej, a potem przyspiesza.

**Zastrzeżenie bez zmian:** trasa jest odtworzona z praktyki żeglarskiej epoki, nie z dziennika pokładowego, i tak jest podpisana pod kartą.

**Kontury wybrzeży** wykreślone z kilkunastu punktów — Zatoka Biskajska, Iberia, wybrzeże Afryki Zachodniej z wybrzuszeniem gwinejskim, Gujany i ujście Amazonki, plus Kanary i Wyspy Zielonego Przylądka. Orientacyjne i tak podpisane.

**Tempo przewijania** przeszło na skalę wykładniczą: od trzech minut dwunastu sekund do trzynastu sekund na cały rejs, domyślnie minuta czterdzieści pięć. Poprzednia skala była i za szybka, i za ciasna.

**Suwaki i pola wyboru** dostały mosiężną prowadnicę i radełkowany guzik, w tej samej konwencji co tarcza szyfrowa i wskaźniki. Pozostały natywnymi polami formularza, więc obsługa klawiaturą i czytnikiem ekranu jest nietknięta.

## 2026-10-09 — Cykl 21: karta kursowa na rzeczywistej linii brzegowej

**Zarzut był słuszny:** kontury kreślone z kilkunastu punktów z pamięci wyglądały karykaturalnie i w serwisie, który przy każdym twierdzeniu podaje źródło, były obcym ciałem.

**Rozwiązanie:** linia brzegowa pochodzi z danych Natural Earth, w domenie publicznej, pobieranych jako zależność i przetwarzanych przy budowaniu. Skrypt przycina je do okna karty, rzutuje tą samą odwzorowaniem co reszta mapy, odrzuca kontury ledwie muskające ramkę i przerzedza punkty bliższe niż dwa piksele. Z jedenastu tysięcy punktów zostaje trzydzieści cztery kontury i trzydzieści dziewięć kilobajtów ścieżki, czyli dwanaście po kompresji — mieści się w budżecie wagi strony z dużym zapasem.

**Dane pochodne nie wchodzą do repozytorium.** Plik z konturami powstaje przy każdym budowaniu, tak samo jak zminifikowana biblioteka efemeryd i warianty znaku graficznego.

**Stylizacja kartograficzna:** morze w odcieniu papieru, ląd w ochrze z grawerowaną kreską brzegu i miękkim cieniem wzdłuż niej, nazwy portów i podziałki w szeryfowej kursywie zamiast w kroju maszynowym, podziałka sześciuset mil morskich w pustym polu oceanu, róża wiatrów z rumbami. Reszta — trasa, pozycja rzeczywista i dwie wyliczone z zegarów — bez zmian.

## 2026-10-09 — Cykl 22: ściana zegarowa zamiast wykresu cienia

**Zarzut był słuszny:** moduł gnomonu pokazywał pusty prostokąt z trzema krzywymi i podawał obok trzy liczby. Nie było widać ani Słońca, ani pręta, ani tego, dlaczego z jednego cienia wychodzą trzy różne godziny. Nazwy „zegar włoski" i „zegar babiloński" padały bez wyjaśnienia, czym są.

**Zamiast jednej tarczy — trzy.** Zachowany zegar wilanowski to kompozycja trzech niezależnych tarcz i tak jest teraz narysowany: po lewej godziny włoskie, pośrodku równe, po prawej babilońskie, każda z własną siatką linii, własnym prętem i własnym wieńcem cyfr. Ten sam cień pada na trzy siatki i daje trzy odczyty. Wcześniejszy rysunek odwzorowywał tylko jedną rachubę, co notka historyczna wytykała od początku jako błąd prototypu.

**Linie godzinne liczone, nie rysowane.** Dla każdej godziny — równej, włoskiej i babilońskiej — ślad cienia wyznaczany jest przy zmiennej deklinacji Słońca, od przesilenia do przesilenia. Linie godzin równych wychodzą dokładnie proste, co zgadza się z geometrią; włoskie i babilońskie odchylają się od prostej o ułamek piksela, bo wschód i zachód liczymy z poprawką na refrakcję i promień tarczy słonecznej. Test sprawdza jedno i drugie.

**Najważniejsza kontrola:** cień musi leżeć na tej linii, której numer podaje odczyt. Rysunek i liczby pochodzą z dwóch różnych rachunków — siatka z modelu analitycznego, położenie Słońca z biblioteki efemeryd — więc mogłyby się rozjechać bez żadnego widocznego objawu. Test mierzy odległość punktu cienia od linii o numerze równym odczytowi dla jedenastu par data–godzina; największa odchyłka wynosi 0,74 piksela na tarczy szerokiej stu sześćdziesięciu.

**Słońce i promień.** Nad ścianą stoi Słońce, od niego biegnie kropkowany promień przez pręt tarczy środkowej aż do końca cienia — trzy punkty leżą na jednej prostej, bo Słońce rysowane jest na tym samym promieniu, na którym leży cień. Odległość jest umowna i tak podpisana; kierunek jest prawdziwy. Boczne tarcze dostają równoległe odcinki promienia, bo promienie słoneczne są równoległe.

**Odczyty milkną, gdy ściana jest w cieniu.** Wcześniej liczby stały przy tarczy, na której nic nie było widać: rano w czerwcu Słońce jest już wysoko, ale na północ od linii wschód–zachód, więc ściana południowa pozostaje nieoświetlona. Teraz trzy odczyty tarczowe pokazują wtedy kreskę z adnotacją, a czas słoneczny i rozbieżność z zegarem mechanicznym — które nie zależą od cienia — liczą się dalej.

**Data i godzina dostały przyrządy:** kartka kalendarza z datą oraz długością dnia i nocy, bo właśnie długość dnia jest tym, co godziny włoskie i babilońskie mierzą; obok mosiężna tarcza zegara mechanicznego z cyframi rzymskimi i dwiema wskazówkami.

**„Co to?" doczekało się odpowiedzi.** Każdy z trzech odczytów ma teraz akapit mówiący, od czego liczy się ta rachuba i komu była do czego potrzebna, a osobna nota tłumaczy, po co jednej ścianie trzy naraz. Wyjaśnienie rozbieżności z zegarem mechanicznym zostało poprawione: wymieniało równanie czasu i poprawkę na długość geograficzną, ale pomijało godzinę czasu letniego, przez co podana liczba nie zgadzała się z odczytem przez pół roku.

**Dwa nowe źródła w rejestrze:** artykuł muzealny Hanny Widackiej z fotografią zachowanego zegara oraz artykuł Wojciecha Fijałkowskiego w „Studia Wilanowskie" XI (1989) — jedyne znane nam opracowanie naukowe poświęcone wprost pracy Kochańskiego w Wilanowie. Fotografia nie jest na wolnej licencji, więc zostaje odnośnik bez osadzenia.

**Pozycja A6 przeszła w stan „w toku".** Opis muzealny mówi o złotym kłosie zboża, nie o kosie, co przemawia za jednym z dwóch wariantów — ale opiera się na jednym ujęciu fotograficznym i nie nazywa postaci Chronosem. Pytanie zostaje otwarte, ustalenia dopisane.

**Nowa pozycja agendy A8:** co właściwie zawiera artykuł Fijałkowskiego. Muzeum udostępnia skan, ale bez rozpoznanego tekstu — trzeci już przypadek w tym projekcie, po księdze IX i relacji Richera, gdy źródło jest w zasięgu ręki, a mimo to wymaga ludzkich oczu.

## 2026-10-09 — Cykl 23: artykuł Fijałkowskiego przeczytany, zegar nastawiany koronką

**Skan doczytany wzrokowo.** Artykuł Wojciecha Fijałkowskiego ze „Studia Wilanowskie" XI nie ma rozpoznanego tekstu, więc strony przekonwertowano na obraz i odczytano. To dwie strony tekstu (40–41) i dwie tablice. O zegarze słonecznym nie mówi ani słowa i ani razu nie wymienia Heweliusza — atrybucji zegara nie rozstrzyga.

**Rozstrzyga natomiast rzecz dla tego modułu ważniejszą:** Kochański „was in charge of compasses and clocks for the palace" — zawiadywał pałacowymi kompasami i zegarami — a także był, według Fijałkowskiego, głównym autorem programu ideowego dekoracji elewacji i wnętrz. Fijałkowski przytacza to za monografią Juliusza Starzyńskiego. Pierwsze zdanie weszło na stronę z odnośnikiem; drugie wiąże się z pozycją A6, bo przemawia za tym, że warstwa ikonograficzna zegara jest pomysłem Kochańskiego, nie samego sztukatora.

**Dwie pozycje agendy ruszyły z miejsca.** A8 przeszła w stan „w toku" z sześcioma ustaleniami i jednym nowym tropem: monografia Starzyńskiego. A5 również — artykuł podaje rok przybycia na dwór 1677, czyli czwartą datę, której nie było w żadnym ze sprawdzonych dotąd opracowań. Pytanie zostało odpowiednio przeredagowane.

**Odnośniki bez osadzenia otwierają się w osobnej karcie.** Dotąd skan z ustalonym osadzeniem otwierał się w okienku nad stroną, a źródło bez osadzenia — w tym samym oknie, co wyrzucało czytelnika z przyrządu. Teraz skrót szablonowy dokłada takim odnośnikom `target="_blank"`.

**Data: osobno dzień, osobno miesiąc.** Suwak od 1 do 365 zastąpiły dwa pola wyboru, jak w zwykłym formularzu. Po zmianie miesiąca lista dni skraca się do jego długości, a wybrany dzień jest przycinany — 31 stycznia po przejściu na luty staje się 28 lutego. Rok modelowy jest nieprzestępny i tak jest policzony.

**Zegar nastawia się koronką.** Zamiast suwaka stoi zegarek kieszonkowy z uchem, kabłąkiem i radełkowaną koronką. Czas zmienia się przez pokręcenie koronką albo obrót samej tarczy — pełny obrót to godzina, więc tym samym ruchem dostaje się nastawienie zgrubne i dokładne. Koronka jest polem typu „slider" z obsługą strzałek, Page Up i Page Down oraz Home i End, i melduje czytnikowi ekranu bieżącą godzinę.

**Rozbieżność przeniesiona na tarczę.** Zegar mechaniczny, czas słoneczny prawdziwy i różnica między nimi nie stoją już w osobnej tabelce obok. Tarcza nosi dwie pary wskazówek — ciemne dla zegara, kreskowane mosiężne dla Słońca — zielony łuk między wskazówkami godzinowymi i okienko z liczbą minut. Podpis pod ilustracją powtarza te trzy wartości tekstem, z próbkami kresek, żeby odczyt nie zależał wyłącznie od koloru.

**Przycisk analemmy dostał wyjaśnienie,** czym analemma w ogóle jest — osobnym akapitem pod przyciskiem, powiązanym z nim przez `aria-describedby`, a nie tylko dymkiem opisującym, co przycisk robi.

**Usterka wyłapana przy okazji:** pola wyboru powstawały w kodzie przez `createElementNS` w przestrzeni nazw SVG, więc przeglądarka tworzyła elementy, które wyglądały jak `option`, ale nie były opcjami listy. Listy były puste, a przyrząd cicho pokazywał 0 stycznia. Stąd nowy test składania numeru dnia z miesiąca i dnia miesiąca.

## 2026-10-09 — Cykl 24: odczyty pod tarczami, lata przestępne w modelu

**Zarzut merytoryczny był trafny.** Model liczył położenie Słońca z numeru dnia w roku, przyjmując rok nieprzestępny. Wychodziły z tego dwie rzeczy: 29 lutego nie dało się w ogóle wybrać, a data kalendarzowa nie była datą, tylko numerem porządkowym. Przyrząd liczy teraz z rzeczywistej daty — rok, miesiąc, dzień — bez pośrednictwa numeru dnia, a rokiem modelowym jest przestępny 2028.

**Zarzut rozbrojony liczbą, nie zapewnieniem.** Ta sama data kalendarzowa wypada w cyklu czteroletnim nieco inaczej względem przesileń. Zmierzyliśmy ile: w okolicach równonocy deklinacja Słońca różni się o około 0,14 stopnia w każdą stronę, wschód i zachód o niecałą minutę, a cień przesuwa się o mniej niż grubość wykreślonej linii; w przesileniach rozrzut jest praktycznie zerowy. Liczby weszły do uwagi pod przyrządem, a test pilnuje, żeby rozrzut deklinacji nie przekroczył ćwierci stopnia — gdyby model kiedyś zaczął liczyć inaczej, kontrola zawiedzie, zamiast cicho rozminąć się z opisem.

**Odczyty zeszły pod tarcze.** Osobna sekcja z trzema kartami zniknęła. Każda tarcza na ścianie ma teraz pod sobą dwie linijki: nazwę rachuby wraz z punktem, od którego liczy — „godziny włoskie — od zachodu”, „godziny równe — od północy”, „godziny babilońskie — od wschodu” — i bieżący odczyt w barwie tej tarczy. Nazewnictwo jest przez to jednolite; wcześniej ta sama rachuba nazywała się raz „zegarem włoskim”, raz „godzinami włoskimi”.

**Wyjaśnienia zostały dymkami.** Trzy akapity o tym, czym jest każda rachuba, siedzą w znaczniku `title` całej tarczy, więc pojawiają się po najechaniu i nie zajmują miejsca w układzie strony. Odczyt, który nie ma pokrycia w cieniu, pokazuje zamiast liczby powód — „ściana w cieniu” albo „po zachodzie Słońca” — kursywą, mniejszym stopniem.

**Przełącznik analemmy stoi przy ścianie,** bo to na ścianie analemma się rysuje. Jest mosiężną dźwignią w konwencji pozostałych przyrządów, zadeklarowaną jako `role="switch"` ze stanem `aria-checked`, z dymkiem opisującym działanie i akapitem wyjaśniającym, czym analemma jest.

**Pozycja A8 przeredagowana.** Pierwotne pytanie — co zawiera artykuł Fijałkowskiego — jest już odpowiedziane. Zostaje to, co nadal otwarte: skąd pochodzi przypisanie zegara Heweliuszowi i czy monografia Starzyńskiego mówi o nim więcej.

## 2026-10-09 — Cykl 25: zakładki zamiast długiej strony

**Zarzut był słuszny:** żeby dojść do przyrządu, trzeba było przewinąć wstęp, przypisy, dwie uwagi i trzy ramki z pytaniami. Interesująca część leżała w środku, a nie na wierzchu.

**Strona przyrządu ma teraz trzy zakładki:** Przyrząd, Skąd to wiemy, Pytania otwarte. Przyrząd otwiera się jako pierwszy i stoi tuż pod tytułem. Proza, źródła, zastrzeżenia modelu i opis tekstowy zeszły do drugiej zakładki, pytania agendy do trzeciej, z licznikiem przy nazwie. Dotyczy to wszystkich czterech przyrządów w obu językach, nie samego gnomonu.

**Bez skryptu nic nie znika.** Karty są zwykłymi sekcjami dokumentu; skrypt dopiero je zwija i dopiero wtedy odsłania pasek zakładek, żeby nie zostawić martwych przycisków. Przy wyłączonym skrypcie każda karta ma własny nagłówek i wszystkie trzy są widoczne jedna pod drugą — treść nigdy nie wypada z dokumentu, więc wyszukiwarka i czytnik ekranu widzą całość. Pasek obsługuje strzałki, Home i End.

**Pytania przestały być przepisywane ręcznie.** Dotąd strona wymieniała je po identyfikatorach w nagłówku i jeszcze raz w treści, przez co strona wahadła deklarowała jedno pytanie, a osadzała dwa. Teraz lista bierze się wprost z rejestru po polu „miejsca", a licznik przy zakładce liczy to samo. Jedno źródło prawdy zamiast trzech.

**Rejestr pytań ma osobny odnośnik** na początku trzeciej zakładki — do pełnej agendy wszystkich przyrządów.

**Opis tekstowy przyrządu zwinięty** do rozwijanej sekcji w zakładce „Skąd to wiemy". Nie może być samym dymkiem: to równoważnik tekstowy dla czytnika ekranu i dla przeglądarki bez skryptu, więc musi zostać w dokumencie jako tekst.

**Dymki rachub działają na dotyku.** Znacznik `title` w SVG nie pojawia się na ekranie dotykowym i bywa przeoczony myszą, więc wyjaśnienie trafiło do stałego pola pod ścianą, zapalanego najechaniem na tarczę, najechaniem na jej nazwę, dotknięciem albo klawiaturą. Trzy nazwy rachub stoją pod ścianą jako zwykłe przyciski, w barwach swoich tarcz.

**Podpisy pod tarczami skrócone** do samej nazwy, bo wersja z dopiskiem „— od zachodu" nachodziła na sąsiednie tarcze. Punkt, od którego liczy się rachuba, przeniósł się do dymka i do nazwy w przycisku. Z paska przełącznika analemmy zniknął dopisek, który sklejał się z jego nazwą.

## 2026-10-09 — Cykl 26: jeden pulpit zamiast dwóch plansz

**Zarzut:** „Który to dzień i która godzina" oraz „Ściana, pręt i cień" były dwiema osobnymi planszami, a obok kartki kalendarza i zegarka ziało puste pole, podczas gdy objaśnienia leżały pod spodem, oderwane od tego, co objaśniają.

**Zakładka „Przyrząd" to teraz jeden pulpit.** W górnym rzędzie trzy kolumny: kartka kalendarza z polami daty, zegarek kieszonkowy z odczytami, a w wolnym polu po prawej — objaśnienia, które dotąd stały pod spodem: jak nastawia się czas, jak czyta się cień i czym jest zegar mechaniczny w tym modelu. Pod rzędem ściana z trzema tarczami na pełnej szerokości, a pod nią stopka pulpitu: po lewej nazwy rachub z polem wyjaśnienia, po prawej przełącznik analemmy z własnym. Całość w jednej ramce na tle płyty, żeby czytało się jako jeden przyrząd, a nie trzy luźne kawałki.

**Akapit „Dlaczego Słońce nie zgadza się z zegarem" zszedł do zakładki „Skąd to wiemy".** To wyjaśnienie, nie przyrząd; zostawiony na końcu pulpitu rozbijał go na dwie części.

**Ściana przewija się w poziomie na wąskim ekranie.** Przy czterystu pikselach rysunek zmalałby do nieczytelnych cyfr; zachowuje więc minimalną szerokość sześciuset dwudziestu pikseli i przesuwa się palcem, zamiast kurczyć się do nieczytelności.

## 2026-10-09 — Cykl 27: Słońce jako uchwyt, opis tekstowy w narracji

**Słońce stało się uchwytem czasu.** Można je złapać i przesunąć po niebie — godzina idzie za nim, wskazówki zegarka obracają się, cienie wędrują po trzech tarczach. Działa to dlatego, że kierunek, z którego pada światło, jest monotoniczną funkcją godziny, więc da się go odwrócić: z położenia kursora odczytujemy kąt, a z kąta godzinę. Odwracanie jest osobną funkcją w warstwie obliczeniowej i ma dwa testy: jeden sprawdza, że z kierunku cienia odzyskuje się godzinę, z której ten cień powstał, drugi — że kierunek faktycznie maleje monotonicznie przez cały dzień, bo bez tego odwracanie byłoby wieloznaczne.

**Opis tekstowy przyrządu przestał być zwijaną sekcją.** Wszedł w narrację zakładki „Skąd to wiemy" jako zwykły akapit, zaraz po wprowadzeniu. Nie jest już ani dodatkiem na końcu strony, ani schowkiem — czyta się jak reszta tekstu, a nadal pełni funkcję równoważnika dla czytnika ekranu i dla przeglądarki bez skryptu. Dotyczy wszystkich czterech przyrządów w obu językach.

**Dymki zostały tylko przy tarczach.** Rząd trzech przycisków pod ścianą zniknął; wyjaśnienie rachuby zapala się od najechania na samą tarczę albo jej dotknięcia, a nazwy pod tarczami dostały kropkowane podkreślenie, żeby było widać, że coś się pod nimi kryje.

**Uwaga o latach przestępnych zeszła do dymka przy kalendarzu** — tam, gdzie wybiera się datę, a nie na końcu strony. Żeby nie zniknęła dla czytnika ekranu i dla dotyku, jej treść została równocześnie wpisana do opisu tekstowego przyrządu, który od tego cyklu jest widoczny w narracji.

## 2026-10-09 — Cykl 28: pulpit na stronie wahadła

**Zarzut:** strona wahadła była sześcioma planszami jedna pod drugą — kalendarz, okręt, karta, przyrządy, wykres, odczyty. Suwaki stały z dala od tego, czym sterują, galeon zajmował pustą szeroką wstęgę, a cztery odczyty lądowały na samym dole, oderwane od wszystkiego.

**Ten sam pulpit co w gnomonie.** W górnym rzędzie trzy kolumny: kartka kalendarza z suwakami dnia i tempa oraz przyciskiem odbicia, galeon ze stanem morza i kompensacją sprężyny, a w wolnym polu po prawej objaśnienia — co pokazuje okręt, co karta i co przyrządy pokładowe. Pod rzędem karta kursowa na pełnej szerokości, pod nią termometr z dwoma wskaźnikami i cztery odczyty, na końcu wykres narastania błędu z legendą i rachunkiem. Całość w jednej ramce, jak w gnomonie.

**Nagłówki sekcji zniknęły,** bo ich treść przeszła do objaśnień po prawej albo do podpisów. Zostało jedno śródtytułowanie przed wykresem, żeby oddzielić narastanie błędu od bieżącego stanu.

**Karta i wykres przewijają się w poziomie** na wąskim ekranie, tak samo jak ściana w gnomonie.

**Kolumny pulpitu dostały górne ograniczenie szerokości.** Przy trzech kolumnach ustawionych na zawartość dwie pierwsze zabierały całe miejsce, a trzecia wychodziła poza obszar tekstu. Teraz pierwsza ma najwyżej dziewiętnaście znaków szerokości, a dwie pozostałe dzielą resztę po równo.

## 2026-10-09 — Cykl 29: kroje pisma zamiast ostrzeżenia

**Ostrzeżenie wisiało od pierwszego cyklu:** serwis był zaprojektowany na EB Garamond i IBM Plex Mono, ale plików krojów nigdy nie było, więc chodził na krojach zastępczych, a kontrola `kroje` zgłaszała to za każdym razem. Ostrzeżenie, które nic nie zmienia, przestaje być czytane — więc albo kroje wchodzą, albo kontrola wylatuje.

**Weszły kroje.** Źródłem są pakiety `@fontsource/eb-garamond` i `@fontsource/ibm-plex-mono` — oba na licencji SIL OFL, instalowane przez `npm install`, więc nic nie trzeba pobierać ręcznie.

**Obcięte do repertuaru znaków serwisu.** Pełne pliki ważą razem ponad sto kilobajtów, czyli dwie trzecie budżetu strony; po obcięciu do polskiej i angielskiej łacinki z interpunkcją typograficzną zostaje pięćdziesiąt sześć. Repertuar jest zapisany w jednym miejscu i to on, a nie przypadek, decyduje, co w kroju jest.

**Budżet musiał nauczyć się liczyć kroje.** Kontrola wagi sumowała tylko zasoby wymienione w HTML, a kroje pobiera arkusz stylów — czyli pięćdziesiąt sześć kilobajtów przechodziło jej obok nosa. Teraz zagląda do arkuszy i dolicza to, po co sięgają. Najcięższa strona, gnomon, waży po tej zmianie 131 kB przy budżecie 150: zapasu zostało dziewiętnaście kilobajtów i trzeba o tym pamiętać przy kolejnych przyrządach.

**Nazwy plików niosą odcisk treści,** bo nagłówki każą trzymać kroje rok w pamięci podręcznej. Bez odcisku zmiana repertuaru znaków byłaby dla zwracających się przeglądarek niewidoczna przez rok. Kontrola pamięci podręcznej też się tego nauczyła: dotąd uznawała wyłącznie odcisk w adresie (`?v=`), teraz akceptuje również odcisk w nazwie i sprawdza, że każdy zasób pobierany z arkusza jakiś ma.

**Kontrola `kroje` przestała być ostrzeżeniem i zatrzymuje cykl.** Sprawdza trzy rzeczy: że arkusz deklaracji istnieje, że każdy plik, po który sięga, leży na miejscu i ma odcisk w nazwie, oraz — to najważniejsze — że na zbudowanych stronach nie pojawił się znak spoza repertuaru. Wszystkie trzy przypadki zostały wywołane celowo i każdy zawiódł tak, jak miał: obcy znak wstawiony na próbę do nagłówka został zgłoszony z podaniem strony i punktu kodowego. Samego znaku nie przytaczam, bo kontrola — słusznie — uznałaby ten wpis za usterkę.

**Świadome ustępstwo:** π, ≈ i strzałki nie mają glifów w zakresach łacińskich fontsource i renderują się krojem zastępczym. Lista takich znaków jest wypisana w kodzie, żeby nie wyglądała na przeoczenie.

## 2026-10-09 — Cykl 30: pulpit wahadła ściśnięty w pionie

**Przyrządy stanęły po bokach karty.** Termometr po lewej, oba wskaźniki jeden pod drugim po prawej — zamiast rzędu pod mapą, który dokładał dwieście pikseli wysokości i oddalał odczyty od tego, czego dotyczą.

**Wykres wszedł w puste pole** pod kalendarzem i okrętem, obok kolumny objaśnień. Górny rząd pulpitu był dotąd wysoki na tyle, ile liczy kolumna tekstu, a pod kalendarzem i statkiem ział pusty prostokąt. Teraz mieści się w nim narastanie błędu; strona skróciła się o kolejne kilkaset pikseli. Napisy na wykresie są odpowiednio większe, bo rysunek stoi w węższym polu.

**Pasek czterech odczytów zniknął.** Powtarzał to, co i tak pokazują przyrządy: temperaturę z termometru i błąd pozycji każdego z zegarów. Odczyty przeniosły się pod przyrządy, z których wynikają — kilometry pod wskaźnik tego zegara, który je generuje — a szerokość geograficzna pod kartę kursową, bo to karta ją pokazuje.

**Usterka układu przy okazji:** blok objaśnień z narzuconym wierszem siatki wskakiwał na pierwszą kolumnę i wypychał kalendarz na prawo. Rozmieszczenie wszystkich czterech bloków jest teraz podane wprost, zamiast liczyć na rozpływ.

Strona wahadła waży po tych zmianach 110 kB przy budżecie 150 — zapasu jest czterdzieści kilobajtów, dwa razy więcej niż na stronie gnomonu.

## 2026-10-09 — Cykl 31: instrukcje obsługi zeszły do dymków

**Dwa akapity instrukcji zniknęły z kolumny objaśnień.** „Jak nastawić czas" jest teraz dymkiem samego zegarka — tam, gdzie się go nastawia. „Jak czytać ścianę" trafiło do pola objaśnień jako jego treść domyślna: dopóki kursor nie stoi na żadnej tarczy, pole mówi, że Słońce jest uchwytem i jak wodzić wzrokiem po linii do cyfry; po najechaniu na tarczę ustępuje miejsca jej rachubie. Instrukcja obsługi przyrządu nie jest już osobnym tekstem do przeczytania, tylko odpowiedzią na to, gdzie akurat patrzysz.

**Pole objaśnień przeniosło się do górnego rzędu,** w wolne miejsce obok zegarka, razem z przełącznikiem analemmy. Dotąd stało pod ścianą i dokładało dwa osobne pasy. Pulpit ma przez to trzy kolumny zamiast trzech kolumn i stopki.

**Uwaga o czasie urzędowym** została zwykłym zdaniem pod rzędem nastawników — to nie instrukcja obsługi, tylko zastrzeżenie do modelu, więc nie powinna chować się w dymku.

**Powtórzenie usunięte:** podpis pod ścianą namawiał do najechania na tarczę, co teraz mówi samo pole objaśnień.

## 2026-10-09 — Cykl 32: jeden mechanizm dymków zamiast pól tekstowych

**Pola objaśnień zniknęły ze stron.** Opis, jak czytać ścianę, i opis analemmy nie są już akapitami zajmującymi miejsce w układzie — zapalają się jako dymki nad tym, czego dotyczą: nad ścianą i nad przełącznikiem. Tak samo opisy trzech rachub: znikły z pola pod ścianą i wracają jako dymek przy tarczy.

**Dymek jest własny, nie systemowy.** Znacznik `title` jest mały, pojawia się z opóźnieniem, nie działa na ekranie dotykowym i gaśnie przy najmniejszym ruchu. Nowy jest czytelnym polem tekstu szerokim na trzydzieści cztery znaki, zapalanym najechaniem, dotknięciem albo klawiaturą, gaszonym klawiszem Escape. Obsługa jest delegowana na cały dokument, więc wystarczy dodać atrybut `data-dymek` — korzystają z tego oba przebudowane przyrządy.

**Dymki się zagnieżdżają.** Ściana ma swój, każda tarcza na niej własny; dymek bierze się z najbliższego przodka, który go ma, więc zejście z tarczy wraca do objaśnienia ściany zamiast gasić wszystko. Przewinięcie strony przesuwa dymek za elementem i gasi go dopiero, gdy element wyjedzie poza okno.

**Pole chwytu tarczy obejmuje cały jej blok** — kartusz, podpis i odczyt — zamiast samych kresek. Dymek przestał być czuły na to, czy kursor trafił akurat w linię.

**Uwaga o dostępności:** dymek bywa jedyną drogą do tych objaśnień, więc każdy element z `data-dymek` jest osiągalny klawiaturą i niesie tę samą treść w atrybucie `aria-description`. Pełny opis przyrządu pozostaje w narracji zakładki „Skąd to wiemy", więc nic nie zależy wyłącznie od najechania myszą.

## 2026-10-09 — Cykl 33: pulpit gnomonu dociągnięty do ręki

**Legenda zegarka zeszła pod przełącznik analemmy.** Trzy odczyty — godzina mechaniczna, słoneczna i różnica między nimi — stały dotąd w podpisie pod zegarkiem i rozpychały środkową kolumnę w dół. Teraz tworzą jedną kolumnę z przełącznikiem, po prawej stronie pulpitu, gdzie i tak było puste miejsce. Zegarek odzyskał swoją wysokość, a trzy liczby stoją jedna pod drugą, czytelne jak legenda mapy.

**Dymek Słońca zapala się przy Słońcu.** Objaśnienie, że Słońce jest uchwytem do przesuwania czasu, wisiało dotąd na całej ścianie i pojawiało się gdzieś pod nią — daleko od rzeczy, której dotyczyło. Słońce ma teraz własny dymek i własne, niewidoczne pole chwytu o promieniu trzydziestu punktów, więc trafia się w nie bez celowania. Przy okazji dymki dużych obszarów — ściany, mapy — idą za kursorem zamiast czepiać się środka elementu: dla pola wyższego niż 240 punktów albo szerszego niż 420 punktów punktem zaczepienia jest kursor.

**Podpisy tarcz zeszły o osiem punktów niżej,** odczyty o tyle samo. „Godziny włoskie", „równe" i „babilońskie" dotykały dotąd ramki kartusza. Pole chwytu tarczy urosło razem z nimi, żeby dymek dalej obejmował podpis i odczyt.

**Kartka kalendarza jest dłuższa o trzydzieści punktów** i ma kreskę rozdzielającą datę od długości dnia i nocy. Przy dacie dwucyfrowej liczba nachodziła dotąd na wiersz „dzień / noc".

**Wybór dnia i miesiąca wrócił na kartkę.** Dwa pola stoją bezpośrednio pod nią, na wspólnej mosiężnej listwie przyklejonej do jej dolnej krawędzi, bez podpisów — nazwy pól niosą `aria-label` i dymek. Dotąd były osobnym rzędem pod kalendarzem i czytało się je jak formularz obok przyrządu, a nie jak jego część.

**Układ pulpitu ma od tego cyklu własne testy** (58 zamiast 52): legenda musi stać po przełączniku w tym samym bloku, oba pola daty muszą siedzieć na kartce i mieć nazwę dostępną wraz z dymkiem, a Słońce po złożeniu przyrządu musi nieść dymek i pole chwytu. Trzy rzeczy, które najłatwiej rozjechać następną poprawką arkusza stylów.

## 2026-10-09 — Cykl 34: kartka równa zegarkowi, pola wyboru na niej

**Kartka kalendarza była wciśnięta w kwadrat.** Reguła `flex:0 0 150px` w kolumnowym układzie zginanym ustawia nie szerokość, lecz wysokość — kartka dostawała sto pięćdziesiąt punktów wysokości zamiast szerokości, a rysunek chował się w tym kwadracie pomniejszony, z pustymi pasami po bokach. Po poprawce kartka ma szerokość stu pięćdziesięciu punktów i wysokość dwustu dwudziestu czterech, czyli dokładnie tyle co zegarek obok. Ten sam błąd dusił kartkę na stronie wahadła; tam też zniknął.

**Pola wyboru dnia i miesiąca leżą na kartce,** w polu odciętym kreską nad jej dartym dolnym brzegiem — nie pod nią, nie obok niej. Dotąd były listwą doklejoną do dolnej krawędzi i dalej czytały się jak osobny formularz. Teraz data jest jedną rzeczą: wielka liczba, długość dnia i nocy, a pod nimi dwa pola, którymi się ją zmienia.

**Zastrzeżenie o czasie urzędowym** zeszło spod rzędu nastawników do trzeciej kolumny, pod legendę zegarka, oddzielone od niej cienką kreską. To komentarz do tych właśnie trzech liczb — godziny mechanicznej, słonecznej i rozbieżności — a nie do całego pulpitu. Trzy kolumny kończą się teraz na tej samej wysokości, z dokładnością do sześciu punktów.

**Wysokości pilnuje test** (62 zamiast 58): czyta proporcje obu viewBoksów z gotowej strony i szerokości z arkusza stylów, przelicza je na punkty i wymaga, żeby kartka i zegarek różniły się o mniej niż punkt. Sprawdzono, że potrafi zawieść — przy starym viewBoksie zgłasza różnicę 23,4 punktu. Drugi nowy test pilnuje, że zastrzeżenie o czasie urzędowym stoi w kolumnie objaśnień, pod legendą.

## 2026-10-09 — Cykl 35: data na kartce jest polem wyboru

**Nazwa miesiąca i wielka liczba dnia to teraz same nastawniki.** Dotąd kartka pokazywała datę rysowanym tekstem, a zmieniało się ją dwoma polami doklejonymi niżej — to samo czytało się dwa razy, w dwóch miejscach. Oba znaczniki `text` zniknęły; w ich miejsce weszły dwa znaczniki `select` położone dokładnie tam, gdzie stał napis: miesiąc w nagłówkowym pasie nad mosiężną kreską, dzień w wielkim polu pod nią. Wielkość pisma bez zmian — jedenaście punktów szeryfowego grotesku w nagłówku, pięćdziesiąt w liczbie dnia.

**Nastawnik ma wyglądać jak kartka, nie jak formularz:** tło przezroczyste, bez obwódki, z drobnym rysowanym trójkątem przy prawej krawędzi i kropkowanym podkreśleniem pod liczbą dnia. Trójkąt ma stałe siedem punktów szerokości niezależnie od stopnia pisma, więc przy pięćdziesięciopunktowej liczbie nie puchnie razem z nią.

**Usterka specyficzności przy okazji:** reguła wspólna `.pola-daty select` (klasa plus typ) wygrywała z regułami szczegółowymi `.pole-miesiaca` i `.pole-dnia` (sama klasa), więc obwódka i tło nie dawały się nadpisać. Rozwiązane podniesieniem szczegółowych do `select.pole-…`, nie zaś przez `!important`.

**Sprawdzono działanie, nie tylko wygląd:** po przestawieniu na luty lista dni ma dwadzieścia dziewięć pozycji, 29 lutego daje się wybrać, długość dnia schodzi z 16 godz 46 min na 10 godz 51 min, a czas słoneczny prawdziwy z 11:22 na 12:12. Test pilnuje, że dzień i miesiąc są polami wyboru i że nie został po nich żaden osobny napis.

## 2026-10-09 — Cykl 36: data nastawiana bębenkiem, bez rozwijanej listy

**Rozwijana lista wypadła z kartki.** Pole `select` przy pięćdziesięciopunktowej liczbie rozwijało systemową listę trzydziestu jeden pozycji wysoką na cały ekran — obce ciało w przyrządzie i zasłonięcie całej planszy. Datę nastawia się teraz dwoma bębenkami: walec obraca się o jedną pozycję, przez okienko widać wartość bieżącą i po skrawku sąsiednich, a przy prawej krawędzi stoją dwa drobne groty. Krawędzie walca są radełkowane tym samym rysunkiem co koronka zegarka, więc oba nastawniki mówią jednym językiem.

**Bębenek chodzi na cztery sposoby:** przeciągnięciem w pionie (jedna pozycja na dziesięć punktów), kółkiem myszy, kliknięciem w górną albo dolną połowę okienka i z klawiatury — strzałki po jednej pozycji, Page Up / Page Down po pięć, Home i End na krańce. Dla czytnika ekranu jest to `spinbutton` z wartością bieżącą, zakresem i opisem.

**Pola `select` zostają w dokumencie,** schowane dopiero wtedy, gdy skrypt zbuduje bębenki. Bez skryptu kartka pokazuje dwa zwykłe pola wyboru pod spodem i data dalej daje się ustawić; bębenki są wzbogaceniem, nie warunkiem działania. Są też nośnikiem stanu — bębenek nie trzyma własnej liczby, tylko obraca `selectedIndex` i rozsyła zdarzenie `change`, więc reszta przyrządu nie wie o zmianie sposobu nastawiania.

**Sprawdzono ruch, nie tylko wygląd:** dwa naciśnięcia strzałki w dół przestawiają dzień z 21 na 23, strzałka w górę na bębenku miesiąca cofa z maja na kwiecień i skraca dzień z 16 godz 46 min na 16 godz 07 min, kółko myszy przesuwa o jedną pozycję. Test wymaga, żeby oba bębenki były `spinbutton`ami osiągalnymi klawiaturą, miały odczytaną wartość i pokazywały trzy wartości naraz — bieżącą i dwie sąsiednie.

## 2026-10-09 — Cykl 37: dziesięć poprawek czytelności na czterech stronach

**Gnomon — groty po lewej, bez dymka, bez obwódki.** Dwa daszki stoją teraz po lewej stronie każdego bębenka i są jego rodzeństwem w rysunku, nie dzieckiem. Niosą nowy atrybut `data-bez-dymka`, który zasłania dymki przodków: objaśnienie kartki nie wyskakuje już nad grotem i nie zasłania tego, w co się celuje. Mechanizm jest ogólny — każdy drobny element sterujący może się tak wypisać z dymka. Bębenek miesiąca stracił ramkę, tło i radełkowanie: w nagłówkowym pasie kartki wystarczy sam obracany napis, bo pas i tak jest odcięty mosiężną kreską.

**Szyfr — instrukcja obok nastawy.** Akapit o chwytaniu pierścienia stał pod tarczą i dokładał kolejny pas do przewijania. Teraz zajmuje wolne pole po prawej od tarczy, w tej samej planszy; poniżej 52 rem wraca pod spód.

**Wahadło — podpis ustępuje portowi.** W La Rochelle i w Kajennie podpis „tu jesteś" lądował na nazwie portu i czytało się z tego zdanie, którego nikt nie napisał. Podpis znika, gdy pozycja jest bliżej niż dwadzieścia sześć punktów od portu — nazwa portu mówi to samo i dokładniej.

**Wahadło — wykres wkreślony w kartę.** Osobny wykres narastania błędu zniknął z pulpitu. Te same dwa przebiegi są teraz dwoma śladami na karcie kursowej: dla każdej doby do bieżącej punkt, w którym okręt *myślałby*, że jest. Wykres błędu pozycji ma sens na mapie, a nie obok niej — odchylenie widać jako odległość, a nie jako wysokość słupka. Strona straciła przy tym cały jeden pas o wysokości ponad trzystu punktów.

**Wahadło — koło sterowe.** „Odbij od brzegu" nie jest już wierszem pod suwakami, tylko kołem sterowym stojącym między kalendarzem a okrętem, który ma ruszyć. Przy najechaniu obraca się o czterdzieści pięć stopni, o ile użytkownik nie prosił o ograniczenie ruchu.

**Wahadło — dymek termometru.** Termometr nie pokazuje pogody, tylko temperaturę wynikającą z szerokości geograficznej: 9,8 °C na wysokości La Rochelle, 27,8 °C u Kajenny, liniowo pomiędzy. Dotąd nigdzie tego nie było napisane, a to właśnie ta liczba napędza błąd obu zegarów.

**Cyrkiel — zakładka „Konstrukcja".** Cyrkiel nie jest przyrządem do nastawiania, tylko konstrukcją geometryczną, więc pierwsza zakładka nazywa się tak, jak to, co w niej stoi. Układ strony przyrządu przyjmuje teraz własną nazwę pierwszej zakładki z nagłówka strony.

**Cyrkiel — wyprowadzenie wzoru stoi otworem.** Pięciokrokowy rachunek był schowany w elemencie rozwijanym. Nie ma powodu go chować: to trzon zakładki „Skąd to wiemy", a nie dodatek. Zostaje zwykłą sekcją z nagłówkiem.

**Osiemnaście nowych testów** (80 zamiast 64) — po jednym na każdą z poprawek, w obu językach: groty stoją po lewej i nie przepuszczają dymka, kliknięcie grotu przestawia dzień, osobnego wykresu nie ma a ślady na karcie są dwa, podpis „tu jesteś" znika w porcie i wraca na pełnym morzu, koło sterowe stoi na drugim miejscu w rzędzie nastawników, termometr ma niepusty dymek, pierwsza zakładka cyrkla nazywa się „Konstrukcja" a wyprowadzenie nie jest rozwijane, instrukcja pierścienia siedzi w jednym polu z tarczą.

## 2026-10-09 — Cykl 38: oznaczenia tłumaczą się same, zakładki nie skaczą

**Każde oznaczenie ma teraz dymek mówiący, co dokładnie znaczy na tej stronie.** Chipy „źródło", „interpretacja", „model współczesny", „geometria uproszczona" i „rekonstrukcja" były enigmatyczne: widać było, że coś orzekają, ale nie było skąd wiedzieć co. Objaśnienia nie wnoszą nowych twierdzeń — powtarzają zastrzeżenie, które i tak stoi na stronie, i wskazują pozycję agendy, pod którą rzecz jest otwarta (A1 dla deklinacji ściany wilanowskiej, A2 dla zapisu szyfrowego, A4 dla uzasadnienia konstrukcji cyklometrycznej, A7 dla strony w relacji Richera).

**Zakładki przestały skakać.** Karty są różnej wysokości — „Pytania otwarte" mieszczą się w ćwiartce tego, co zajmuje przyrząd — więc przy przełączeniu strona nagle się kurczyła, widok podskakiwał i wyglądało to jak mignięcie. Teraz, póki karty stoją jeszcze jedna pod drugą, mierzymy wszystkie i zadajemy każdej wysokość najwyższej; miara wraca po zmianie szerokości okna i po załadowaniu wszystkich przyrządów. Wysokość dokumentu przy przełączaniu trzech zakładek: cyrkiel 1550 punktów przy każdej, wahadło 2020, szyfr 1714, gnomon 1706 — rozrzut zero. Kosztem jest puste pole pod krótszymi kartami; uznano je za mniejszą dolegliwość niż podskakujący widok.

## Do rozstrzygnięcia — oznaczenie „źródło" na każdej stronie

**Zarzut:** chip „źródło" stoi na wszystkich czterech stronach przyrządów, więc niczego nie odróżnia. Oznaczenie, które nigdy nie jest nieobecne, nie niesie informacji.

**Zarzut jest trafny co do formy,** ale usunięcie oznaczenia statusu wersji jest zmianą merytoryczną i nie wprowadza się jej bez decyzji. Trzy możliwości do wyboru przez kierownika projektu:

1. **Zostawić i nazwać źródło.** Zamiast „źródło" chip mówi, z czego: „Acta Eruditorum 1685", „Technica curiosa", „relacja Richera", „literatura wilanowska". Wtedy każda strona ma inny napis i chip znowu coś znaczy. Wymaga rozstrzygnięcia A2 i A7, bo dwa z czterech źródeł nie są jeszcze potwierdzone.
2. **Zostawić parę, przebudować drugi człon.** Chip „źródło" pozostaje jako stała część oznaczenia, a drugi mówi wprost, co jest nasze — na wzór pary „co ze źródła / co nasze". Zmiana wyłącznie redakcyjna, do wykonania od ręki.
3. **Usunąć chip „źródło",** zostawiając tylko oznaczenie tego, co dopowiedziane. Najprostsze i najkrótsze, ale strona przestaje wtedy twierdzić wprost, że cokolwiek opiera się na przekazie z epoki — a to jest twierdzenie, które chcemy wypowiadać.

**Rekomendacja:** wariant 2 teraz, wariant 1 po zamknięciu A2 i A7. Wariant 3 odradzany: osłabia oznaczenie statusu, a zysk jest tylko wizualny.

## 2026-10-09 — Cykl 39: para oznaczeń czyta się jako zdanie

**Rozstrzygnięcie kierownika projektu: wariant 2** z pozycji „do rozstrzygnięcia" otwartej w cyklu 38. Chip „źródło" zostaje jako stały człon pary, drugi mówi wprost, co jest nasze.

**Pierwszy człon brzmi teraz „ze źródła"** zamiast „źródło" — ta sama treść, ale napis jest początkiem zdania, a nie etykietą pudełka. Na każdej stronie jest ten sam i taki ma być: mówi, że część tego, co widać, opiera się na przekazie z epoki, a nie że ta strona jest pod tym względem wyjątkowa.

**Drugi człon nazywa dopowiedzenie i na każdej stronie nazywa co innego:** „nasze: interpretacja celu" przy cyrklu, „nasze: uproszczona geometria" przy gnomonie, „nasze: dzisiejszy model błędu" przy wahadle, „nasze: rekonstrukcja metody" przy szyfrze. Dotąd stały tam słowa „interpretacja", „geometria uproszczona", „model współczesny" i „rekonstrukcja" — każde z nich orzekało coś o stronie, ale żadne nie mówiło, o czym mówi. Dymki z cyklu 38 zostają bez zmian i podają szczegóły wraz z pozycją agendy.

**Żadne oznaczenie nie zostało usunięte ani osłabione.** Typy `zrodlo` i `rekonstrukcja` są te same, zastrzeżenia w treści stron nietknięte, kontrola `oznaczenia` przechodzi. Zmiana jest redakcyjna: ta sama rzecz powiedziana tak, żeby dało się ją przeczytać.

**Test pilnuje kształtu pary** (89 testów bez zmian co do liczby, trzy nowe warunki w istniejącym): pierwszy chip musi być oznaczeniem źródła i brzmieć „ze źródła" albo „from the source", drugi musi zaczynać się od „nasze:" albo „ours:" i mieć dalszy ciąg. Sprawdzono też, że drugie człony są różne na wszystkich czterech stronach — bo gdyby były takie same, wróciłby dokładnie ten zarzut, od którego cała rzecz się zaczęła.

## 2026-10-09 — Cykl 40: przełącznik języka jak na stronie głównej fundacji

**Zamiast listy dwóch języków — jeden nastawnik.** Dotąd w szyldzie stały obok siebie „polski" i „English", z czego jedna pozycja zawsze oznaczała stronę, na której się właśnie jest. Teraz stoi tam jeden element: na stronie polskiej „ENGLISH", na angielskiej „POLSKI" — grotesk maszynowy, wersaliki, światło międzyliterowe 0,12 em, cienka obwódka, po najechaniu patyna. Dokładnie tak, jak na stronie głównej fundacji; oba serwisy mają od tego ten sam szyld.

**U nas jest to odnośnik, nie guzik.** Na stronie głównej fundacji przełączenie języka podmienia teksty w miejscu, więc musi być guzikiem. Warsztat ma dla każdej wersji osobne adresy, więc przełącznik jest zwykłym odnośnikiem z `hreflang` — działa bez skryptu, da się otworzyć w nowej karcie i wpisać do zakładek. Wygląda tak samo, zachowuje się jak odnośnik, bo nim jest.

**Cel odnośnika bez zmian:** nadal prowadzi na stronę główną drugiej wersji językowej, nie na odpowiednik bieżącej strony. Przejście z gnomonu po polsku na gnomon po angielsku wymaga jeszcze jednego kliknięcia — to osobna sprawa, do zrobienia przy okazji, bo każda strona ma już klucz `para` wiążący ją z odpowiednikiem.

**Cztery nowe testy** (93 zamiast 89): na stronie przyrządu i na stronie głównej, w obu wersjach, przełącznik ma być dokładnie jeden, nazywać język docelowy, prowadzić pod właściwy adres i nieść `hreflang`.

## 2026-10-10 — Cykl 41: strona nie podskakuje przy przejściu między przyrządami

**Przyczyna:** bez skryptu wszystkie trzy karty stoją jedna pod drugą — i tak ma być, to wersja awaryjna. Ale pasek zakładek chował się dotąd dopiero wtedy, gdy moduł dopisał mu klasę `gotowe`, a karty znikały dopiero wtedy, gdy ten sam moduł ustawił im `hidden`. Między pierwszym rysunkiem a startem modułu strona stała więc w pełnej, trzykrotnej wysokości, po czym kurczyła się do jednej karty. Przy cyrklu było to **1014 punktów** w dół, przy wahadle 125, przy gnomonie 126. Widz czytał to jako podskok treści do góry.

**Poprawka to jeden wiersz w nagłówku dokumentu:** skrypt nadający korzeniowi klasę `js`, wykonywany przed pobraniem arkusza. Arkusz wie od pierwszej klatki, że skrypt działa, więc sam chowa karty poza pierwszą i sam pokazuje pasek zakładek. Moduł zakładek nie zmienia już wysokości strony — tylko przejmuje sterowanie tym, co arkusz ustawił.

**Przy okazji zamieniono kolejność w module:** klasa `gotowe` dopisuje się przed pomiarem wysokości kart, nie po nim. Inaczej arkusz chowałby mierzone karty i wyrównanie z cyklu 38 mierzyłoby same zera.

**Skok wysokości dokumentu między pierwszym rysunkiem a stanem ustalonym** — przed poprawką i po niej: cyrkiel −1014 → +1, wahadło −125 → −69, szyfr −32 → +46, gnomon −126 → −46. Reszta to już same przyrządy dorysowujące się po starcie modułów; kilkadziesiąt punktów nie czyta się jako podskok.

**Trzy nowe testy** (96 zamiast 93): arkusz musi mieć obie reguły wiążące widok z obecnością skryptu, a wiersz nadający klasę `js` musi stać w nagłówku i przed arkuszem — bo postawiony po nim nie zdąży.

## 2026-10-10 — Cykl 42: naprawa po cyklu 41 — pasek zakładek nie może zależeć od wiersza w nagłówku

**Usterka zgłoszona natychmiast po wdrożeniu:** na wszystkich czterech stronach zniknął pasek zakładek i został sam nagłówek pierwszej karty — „Konstrukcja" przy cyrklu, „Przyrząd" przy pozostałych.

**Przyczyna leży w poprzednim cyklu.** Reguła `html:not(.js) .zakladki{display:none}` wiązała widoczność paska z wierszem nadającym korzeniowi klasę `js`, dopisanym w nagłówku dokumentu. Dokument i arkusz leżą jednak w pamięci podręcznej niezależnie od siebie: kto miał stronę sprzed wdrożenia, a arkusz pobrał nowy — bo arkusz niesie odcisk treści w adresie i zmiana wymusiła pobranie — dostawał nowy arkusz ze starym dokumentem. Stary dokument nie ma tego wiersza, więc reguła chowała pasek na zawsze. Moduł zakładek dopisywał `gotowe`, ale to już niczego nie odwracało.

**Lekcja ogólna:** reguła arkusza nie może wymagać, żeby dokument był tej samej wersji. Każdy warunek oparty o klasę `js` musi psuć się w stronę zachowania sprzed poprawki, nigdy w stronę pustej strony.

**Układ reguł po naprawie.** Widoczność paska zależy wyłącznie od tego, czy moduł wystartował — `.zakladki:not(.gotowe){display:none}`, dokładnie jak przed cyklem 41. Wiersz z klasą `js` daje już tylko przyspieszenie: `html.js .zakladki:not(.gotowe){display:flex;visibility:hidden}` sprawia, że pasek zajmuje swoje miejsce od pierwszej klatki, choć jeszcze go nie widać, a dwie dalsze reguły chowają w tym czasie karty poza pierwszą i ich nagłówki. Przy starym dokumencie żadna z nich nie działa i wracamy do zachowania sprzed poprawki: pasek pojawia się po starcie modułu.

**Sprawdzono trzy przypadki, nie jeden.** Nowy dokument z nowym arkuszem: trzy zakładki widoczne, jedna karta, skok wysokości 1 punkt przy cyrklu, 46 przy wahadle, 29 przy szyfrze, 48 przy gnomonie. Stary dokument (wiersz `js` wycięty z dziewiętnastu plików) z nowym arkuszem: trzy zakładki widoczne, jedna karta — usterka nie występuje. Całkiem bez skryptu: paska nie ma, trzy karty stoją jedna pod drugą, każda ze swoim nagłówkiem.

**Test pilnuje teraz tego, co zawiodło** (97 zamiast 96): arkusz nie może mieć żadnej reguły chowającej pasek przy braku klasy `js`, musi mieć regułę wiążącą pasek z gotowością modułu i musi chować nagłówki kart dopiero wtedy, gdy pasek je zastąpi.

## 2026-10-10 — Cykl 43: dwa źródła migania — pasek zakładek i pole wyników cyrkla

**Pasek zakładek mrugał na każdej stronie.** Po cyklu 42 zajmował swoje miejsce od pierwszej klatki, ale był niewidoczny (`visibility:hidden`) aż do startu modułu — więc zamiast podskoku widać było puste pole, które po chwili zapełniało się napisami. Pasek jest w dokumencie w całości, z pierwszą zakładką już zaznaczoną, więc nie ma powodu go chować: pokazuje się od razu, a moduł tylko przejmuje nad nim sterowanie. Przez kilkadziesiąt milisekund kliknięcie nie zadziała — to wymiana lepsza niż mrugnięcie przy każdym przejściu.

**Pole wyników cyrkla rosło o sto pięćdziesiąt punktów.** Suwak promienia i trzy odczyty odsłaniają się dopiero na piątym kroku konstrukcji, ale były dotąd chowane przez `display:none`, więc przejście z kroku czwartego na piąty wydłużało stronę. Teraz pole jest przygaszone, nie usunięte: trzyma swoje miejsce od pierwszej klatki i tylko staje się widoczne. Wysokość dokumentu na wszystkich pięciu krokach: 1648 punktów, bez wyjątku.

**Opis kroku rezerwuje dwa wiersze.** Przy czterech pierwszych krokach mieścił się w jednym, przy piątym łamał się na dwa — stąd jeszcze siedem punktów ruchu, teraz zero.

**Powtórny pomiar wysokości kart po załadowaniu przyrządów może już tylko dołożyć, nie odebrać.** Strona, którą widz ma przed oczami, nie kurczy się pod nim; zmniejszyć wolno dopiero przy zmianie szerokości okna, bo to i tak nowy układ. Kosztem bywa kilkadziesiąt punktów pustego pola na dole.

**Skok wysokości dokumentu między pierwszym rysunkiem a stanem ustalonym:** cyrkiel 1 punkt (było 149 po samej poprawce kroków), wahadło −46, szyfr 45, gnomon −22. Reszta to przyrządy dorysowujące własną treść poniżej pierwszego ekranu.

**Trzy nowe testy** (100 zamiast 97): moduł cyrkla nie może chować pola wyników przez `hide`, arkusz musi mieć regułę przygaszania i rezerwację miejsca od pierwszej klatki, a w dokumencie pole musi nadal nieść klasę `hide` — żeby bez skryptu pozostało schowane, a nie świeciło martwym suwakiem.

## 2026-10-10 — Cykl 44: miganie przy przechodzeniu między przyrządami to była podmiana kroju

**Zmierzono klatka po klatce, zamiast zgadywać.** Próbka co odrysowanie, przez dwie i pół sekundy od wejścia na stronę, z położeniem paska zakładek, karty, rysunku przyrządu i ścieżki na dole. Wynik był ten sam na każdej z czterech stron: około setnej milisekundy *wszystko* przesuwało się o punkt albo dwa naraz. To nie przyrządy — to chwila, w której przeglądarka zamienia pismo zapasowe na EB Garamond. Każdy wiersz na stronie drgał jednocześnie i właśnie to czytało się jako mignięcie.

**Dwie poprawki naraz.** Kroje są zamawiane z góry, w nagłówku dokumentu, zanim przeglądarka dojdzie do arkusza (`rel="preload"`, wszystkie sześć plików, z nazwami niosącymi odcisk treści branymi z nowego spisu `src/_data/kroje.json`, który wypisuje skrypt obcinający). Do tego `font-display` zmienione ze `swap` na `optional`: jeśli krój nie zdąży na pierwszy rysunek, strona zostaje przy piśmie zapasowym do końca tego wejścia, zamiast przerysowywać się w połowie. Pierwsze nie gwarantuje, drugie gwarantuje — razem dają zwykle właściwe pismo od razu, a nigdy dwóch pism po sobie.

**Pasek odwzorowania w szyfrze rezerwuje wysokość.** Moduł wypełnia go literami dopiero po starcie i strona rosła wtedy o czterdzieści trzy punkty; wiersz pary liter o kolejne trzy.

**Ruch układu po wejściu na stronę, przed poprawką i po niej** (największe przesunięcie dowolnego z czterech punktów pomiarowych): cyrkiel 21 punktów → 0, wahadło 70 → 0, szyfr 46 → 2, gnomon 22 → 0. Na gnomonie nie rusza się już nic.

**Trzy nowe testy** (103 zamiast 100): arkusz krojów nie może zawierać `font-display:swap` i musi mieć sześć deklaracji `optional`, każda strona musi zamawiać z góry sześć plików kroju z poprawnym `crossorigin`, a pasek szyfru i wiersz pary liter muszą rezerwować wysokość.

## 2026-10-10 — Cykl 45: resztki ruchu zmierzone przyrządem, nie okiem

**Zmieniono narzędzie pomiaru.** Dotąd porównywaliśmy wysokość dokumentu w dwóch chwilach, co pokazuje sumę, ale nie mówi, co się rusza. Teraz czyta się wprost wskaźnik niestabilności układu, który przeglądarka liczy sama i podaje wraz z elementami, które drgnęły, i o ile. Pomiar prowadzony przy zimnej pamięci podręcznej i dławionym łączu — tak, jak to wygląda w oknie prywatnym, a nie przy nagrzanym serwerze.

**Trzy znalezione źródła, wszystkie tej samej natury:** element, który przed startem modułu zajmuje inną wysokość niż po nim.

1. **Pola wyboru daty na gnomonie.** Przed złożeniem bębenków stały pod kartką w pełnej okazałości, a klasa chowająca je pojawiała się dopiero wtedy, gdy moduł skończył pracę. Kolumna kalendarza kurczyła się wówczas o dwadzieścia cztery punkty i cała ściana poniżej podskakiwała. Teraz ustępują bębenkom od pierwszej klatki.
2. **Odczyt stanu morza na wahadle.** „5° · lekka fala" łamie się w wąskiej kolumnie na trzy wiersze, a przed startem modułu stoi tam kreska w jednym. Rząd rósł o szesnaście punktów. Zarezerwowano trzy wiersze.
3. **Pasek przewijania.** Strona, która w pierwszej chwili mieści się w oknie, a po dorysowaniu przyrządu już nie, dostaje pasek w locie: szerokość treści maleje o kilkanaście punktów i cały tekst łamie się na nowo. Miejsce na pasek jest teraz rezerwowane zawsze, także w przewijanym w poziomie polu ściany.

**Wskaźnik niestabilności układu po poprawkach:** cyrkiel 0, wahadło 0, szyfr 0, gnomon 0,0005 bez wskazania konkretnego elementu. Próg uznawany za dobry to 0,1 — jesteśmy dwieście razy poniżej na najgorszej ze stron.

## 2026-10-10 — Cykl 46: strzały z łuku po bokach bębenków

**Daszki ustąpiły strzałom.** Dwa groty jeden pod drugim po lewej stronie okienka czytały się jak pasek przewijania. Teraz po bokach każdego bębenka stoi strzała: w lewo poprzednia wartość, w prawo następna — „← czerwca →" i „← 20 →". Rysunek jest strzałą z łuku: drzewce, grot i lotki, kreślone tym samym mosiądzem co koronka i radełka. Przyrząd ma mówić językiem warsztatu, nie paska przewijania.

**Obsługa bez zmian:** strzały niosą `data-bez-dymka`, więc objaśnienie kartki nie wyskakuje nad tym, w co się celuje, a pole chwytu obejmuje dwadzieścia cztery na dwadzieścia punktów wokół każdej. Przeciąganie, kółko i klawiatura działają jak dotąd.

**Test sprawdza, że strzała jest strzałą:** jedna po lewej stronie okienka, druga po prawej, a każda ma drzewce, grot i lotki. Dotąd warunek mówił tylko, że groty stoją po lewej — po zmianie układu przechodziłby dalej, nic nie znacząc.

## 2026-10-10 — Cykl 47: polityka bezpieczeństwa treści unieważniła poprawkę z cyklu 41

**Usterka tłumaczy pięć cykli chodzenia w kółko.** Od cyklu 41 w nagłówku każdej strony stał jeden wiersz skryptu nadający dokumentowi klasę `js`; na niej oparte były wszystkie reguły mające ustawić układ od pierwszej klatki — pasek zakładek, karty poza pierwszą, pole wyników cyrkla, pola wyboru daty na gnomonie. Polityka bezpieczeństwa treści serwisu ma jednak `script-src 'self'`, która blokuje skrypty wpisane wprost w stronę. Wiersz nie wykonywał się **na serwerze**, choć u nas, przy podglądzie bez tej polityki, wykonywał się bez zarzutu. Wszystkie pomiary wychodziły więc czysto, a na wdrożonym serwisie strona dalej skakała dokładnie tak jak przed poprawką.

**Rzecz wyszła przypadkiem:** przeglądarka odmówiła wykonania wklejki pomiarowej w konsoli, podając tę samą dyrektywę. Dopiero wtedy stało się jasne, że ten sam zakaz dotyczy naszego wiersza w nagłówku.

**Poprawka:** wiersz przeniesiony do osobnego pliku `/assets/js/wczesnie.js`, pobieranego w nagłówku. Czterysta bajtów, z tego samego serwisu, więc polityka go przepuszcza; nagłówki pamięci podręcznej dla `/assets/js/*` każą go sprawdzać przy każdym wejściu, więc nie zestarzeje się po cichu.

**Nowa kontrola automatyczna `polityka`** (czternasta): czyta politykę z `_site/_headers` i sprawdza, że zbudowane strony nie zawierają niczego, czego ta polityka nie przepuści — skryptu wpisanego wprost w stronę, atrybutu `style` w znaczniku, skryptu spoza serwisu — oraz że sama polityka nie zmiękła o `'unsafe-inline'`. Sprawdzono, że kontrola potrafi zawieść: po przywróceniu wiersza w nagłówku zgłasza wszystkie dziewiętnaście stron.

**Lekcja ogólna, trzecia tego rodzaju w ciągu jednego wieczoru:** podgląd lokalny nie jest serwisem. Różni je polityka bezpieczeństwa treści, nagłówki pamięci podręcznej i opóźnienia sieci — i każda z tych trzech rzeczy po kolei dała usterkę niewidoczną w próbach. Odtąd kontrola automatyczna czyta `_headers` i konfrontuje je z tym, co faktycznie stoi na stronach.

## 2026-10-10 — Cykl 48: strzały w obrębie kartki, wzór nie rozpycha wiersza

**Strzały wychodziły poza kartkę.** Przy odstępie siedemnastu punktów od okienka i długości dwudziestu sięgały poza krawędź papieru — wyglądało to, jakby ktoś je przykleił obok kalendarza, a nie na nim. Skrócone do czternastu punktów i przysunięte do jedenastu od okienka; oba bębenki mają teraz jednakową szerokość osiemdziesięciu czterech punktów, więc strzały stoją w jednej osi, szesnaście punktów od brzegu kartki z każdej strony. Test wymaga, żeby pole chwytu każdej strzały mieściło się w kartce z zapasem dziesięciu punktów.

**Obniżenie tekstu w piątym kroku cyrkla** miało przyczynę, której nie widać w wysokości akapitu: wiersz z pierwiastkiem jest naturalnie wyższy. Wzór na długość odcinka BD — pierwiastek z różnicy czterdziestu trzecich i dwóch pierwiastków z trzech, pomnożony przez promień — ma trzydzieści cztery punkty wysokości przy wierszu liczącym dwadzieścia siedem, więc wstawiony w zdanie rozpychał wiersz i tekst osiadał niżej niż w krokach bez wzoru. Akapit miał stałą wysokość — stąd kontrola geometrii nic nie pokazywała — ale pismo w nim wędrowało. Wzór zmniejszony do 0,82 wysokości pisma i opuszczony o 0,26 mieści się w wierszu: pierwszy wiersz zaczyna się w tym samym miejscu co przy kroku czwartym, co do punktu.

**Nauka z tego pomiaru:** wysokość bloku to za mało. Przy ruchu „delikatnym" trzeba mierzyć prostokąty wierszy wewnątrz bloku, nie sam blok.

## 2026-10-10 — Cykl 49: akapit o przyrządach bocznych zniknął, zastrzeżenie zostało

**Trzy zdania z kolumny objaśnień usunięte.** Mówiły, co pokazuje termometr i co pokazują dwa wskaźniki — a termometr ma już własny dymek, który mówi to samo dokładniej, wraz z tym, skąd bierze się pokazywana temperatura.

**Jedna rzecz z tego akapitu nie była nigdzie indziej:** że podziałka wskaźników jest zagęszczona przy zerze, żeby małe odchyłki były widoczne. To zastrzeżenie do odczytu, nie opis — igła w połowie tarczy nie znaczy połowy zakresu. Wędruje więc na same wskaźniki, jako ich dymek, razem ze zdaniem o tym, co igła mierzy.

**Test pilnuje, że zastrzeżenie nie zginęło:** każdy z trzech przyrządów bocznych musi mieć niepusty dymek, a wśród nich musi paść zdanie o zagęszczeniu podziałki przy zerze — w obu wersjach językowych. Bez tego następne porządkowanie tekstu wyniosłoby je razem ze śmieciami.

## 2026-10-10 — Cykl 50: sześć zgłoszeń z listy do zrobienia

**Koło sterowe ginęło bezpowrotnie.** Moduł podmieniał całą zawartość przycisku na napis, więc po odbiciu od brzegu rysunek koła znikał i zostawał sam tekst. Przełącznik ma teraz dwa stany i jeden kształt: koło sterowe przy postoju, kotwica w drodze, zawsze w tym samym miejscu pulpitu. Podmieniamy wyłącznie napis i `aria-pressed`; oba rysunki mają tę samą ramkę, więc przełączenie nie rusza układu. Obraca się przy najechaniu tylko koło — kotwica ma wisieć spokojnie. Test nie dopuszcza już nadpisywania zawartości przycisku.

**Odczyty błędu w kolorach swoich śladów.** „5958 km" przy wahadle jest mosiężne jak jego ślad na karcie, „3759 km" przy sprężynie — patynowe. Dwie liczby w jednym kolorze nie mówiły, która do którego zegara należy.

**Legenda kolorów pod mapą usunięta.** Po poprzedniej poprawce powtarzała to, co mówią same odczyty i końcówki śladów na karcie.

**Biografia weszła w rząd przyrządów** jako piąta pozycja paska, z latami życia 1631–1700 w miejscu, w którym przyrządy mają swój rok. Dotąd była drobnym odnośnikiem w stopce — a jest tym samym rodzajem wejścia do serwisu. Odnośnik ze stopki usunięty, żeby się nie dublował.

**Szyld mówi w języku strony.** Tytuł serwisu był jeden dla obu wersji, więc na `/en/` stało „Warsztat Kochańskiego". Rozdzielony na wersje językowe; brzmienie angielskie — „Kochański's Workshop" — wzięte z nagłówka tamtejszej strony głównej, gdzie stało od początku. Zmiana nazwy własnej wymaga jednego wiersza w `src/_data/site.js`.

**Strona główna rozbudowana z trzech zdań do pięciu akapitów.** Co każdy przyrząd właściwie robi i że liczy naprawdę, a nie odtwarza nagrania; na czym polega para oznaczeń i gdzie szukać tego, czego nie wiemy; czym jest tu biografia; co znaczy wersja demonstracyjna i jak osadzić przyrząd u siebie. Żadnego nowego twierdzenia historycznego — wszystko, co pada o Kochańskim, stoi już na stronach przyrządów albo w życiorysie.

**Przy okazji dwa teksty dogonione po cyklu 39:** stopka i pasek wersji opisywały oznaczenia starym słownikiem („rekonstrukcja", „interpretacja"), choć chipy mówią od tamtej pory „ze źródła" i „nasze: …". Teraz brzmią zgodnie.

**Siedem nowych testów** (113 zamiast 106).

## 2026-10-10 — Cykl 51: kwerenda A7 rozstrzygnięta, trzy poprawki w przyrządach

**A7: strona i wartość ustalone z samej relacji Richera.** Kierownik projektu dostarczył skan tomu VII pamiętników Akademii. Obserwacja stoi na **stronie 320**, w rozdziale X, artykule I, zatytułowanym *De la longueur du Pendule à secondes de temps*. Richer pisze, że miara wahadła sekundowego odmierzona w Kajennie na żelaznym pręcie, przywieziona do Francji i porównana z paryską, okazała się krótsza o **jedną linię i ćwierć**; długość paryską podaje jako 3 stopy 8 i pół linii. Zaznacza też, że obserwację powtarzano przez dziesięć pełnych miesięcy, kilka razy w tygodniu. Paginacja druku zaczyna się na stronie 233, więc w tym skanie strona 320 leży na osiemdziesiątej dziewiątej karcie.

Zapis źródła uzupełniony o strony i o wskazanie rozdziału; pozycja A7 przeniesiona na „w toku" z pełnymi ustaleniami. **Pozycja nie została zamknięta, a liczby nie trafiły na stronę przyrządu** — zamknięcie pozycji agendy i wprowadzenie twierdzenia historycznego należą do kierownika projektu. Po jego decyzji obie rzeczy mogły wejść w następnym cyklu.

**Zatrzymanie rzuca kotwicę tam, gdzie okręt stoi.** Dotąd każde naciśnięcie koła sterowego przestawiało dzień rejsu na zero, więc zatrzymanie w połowie Atlantyku i ponowne ruszenie odsyłało okręt do La Rochelle. Teraz rejs idzie dalej od miejsca postoju; od początku zaczyna tylko wtedy, gdy okręt dobił już do Kajenny.

**Wyspy Kanaryjskie pełną nazwą** w opisie trasy, zamiast „Kanary".

**Szyfr zaczyna od pustego pola wiadomości.** Przy pierścieniu nastawionym na zero „odszyfrowanie" przepisywało zapis znak w znak i obok siebie stały dwa identyczne ciągi — wyglądało to na usterkę, a było tautologią. Pole wiadomości stoi teraz puste, z podpowiedzią mówiącą wprost, co zrobić: przekręcić pierścień i złamać zapis albo wpisać własny tekst. Od pierwszego ruchu — pokrętła albo klawiatury — pola pracują dwukierunkowo, jak dotąd: wpis w wiadomość szyfruje, wpis w zapis odszyfrowuje. Przywrócenie zapisu z 1664 roku wraca do stanu wyjściowego, razem z pustym polem.

**Siedem nowych testów** (120 zamiast 113). Przy okazji dwie kontrole automatyczne złapały wpis do rejestru: francuski tytuł rozdziału wpisany w pole fraz kazałby rejestrowi pytań linkować do samego siebie, a znak ułamka „pół" nie mieści się w obciętym kroju. Oba poprawione w rejestrze, nie przez rozszerzanie repertuaru.

## 2026-10-10 — Cykl 52: liczba Richera na stronie, kwerenda A2 z niespodzianką

**Wartość z relacji Richera wpisana do zakładki „Skąd to wiemy".** Decyzja kierownika projektu. Miarę wahadła sekundowego odmierzono w Kajennie na żelaznym pręcie, przywieziono do Francji i porównano z paryską: kajeńska okazała się krótsza o jedną linię i ćwierć, czyli około 2,8 mm, przy paryskiej długości 3 stóp 8½ linii. Oryginalne brzmienie podane przy polskim tekście, z numerem strony. Odnośnik do skanu otwiera się teraz na karcie osiemdziesiątej dziewiątej, czyli na stronie drukowanej 320.

**Znak „½" dopisany do repertuaru krojów.** Pada w cytacie ze źródła, a cytatu nie wolno przepisać inaczej, niż stoi w druku. To jedyny powód, dla którego repertuar rośnie.

**A2: zapis szyfrowy odnaleziony — i okazał się czym innym, niż zakładaliśmy.** Kierownik projektu dostarczył pełny skan *Technica curiosa* z rozpoznanym tekstem. Ustalenia:

1. **Zapis jest i stoi na stronie 692**, w Propositio XXXI księgi IX, zatytułowanej „Horometrum ACCURATUM Portatile cum Perpendiculo, vel aliter construere".
2. **Ma postać anagramu, nie szyfru podstawieniowego.** Autor pisze wprost: „en habet artificium, Cryptographicè per Anagramma propositum, nec difficulter eruendum, si Typotheta & Oedipus servent easdem litteras", po czym podaje dwadzieścia jeden liter w siedmiu trójkach: R G T, T C O, MME, RIP, NAE, INS, ATE.
3. **Nie dotyczy wahaczy magnetycznych.** Ukrywa sposób wykonania dokładnego przenośnego zegara wahadłowego. Magnetyzm pada dopiero w następnym zdaniu i jako porównanie: mechanizm chodzi na pierścieniach przegubowych, „jak lampy toczące się po posadzce bez rozlania oliwy albo busole w przyrządach astronomicznych".
4. **Autor zapisu nie jest w księdze nazwany.** Cała księga IX relacjonuje prace bezimiennego „Amicusa" — tak zaczyna się jej część pierwsza na stronie 620 i tak wraca w całym wywodzie. Utożsamienie Amicusa z Kochańskim pochodzi z opracowań, nie z druku.
5. **Przy okazji znaleziono drugi zapis szyfrowy**, w księdze VIII na stronach 587–588. Korespondent przesłał Schottowi swój sąd o cudzej kwadraturze koła „in fine cryptographico velamine", literami „gptaramtasy rcepegnik Xacperdiq". Schott podaje tam także rozwiązanie: odrzucić pierwszą i ostatnią literę każdego wyrazu, a z pozostałych sylab czytać po jednej z każdej trójki, zaczynając od ostatniej — wychodzi „dignitas (sive Axioma) perperam accepta", czyli „aksjomat źle wzięty".

**Dwie rzeczy do rozstrzygnięcia przez kierownika projektu, obie merytoryczne.** Pierwsza: zapis źródła przypisuje księgę IX Kochańskiemu, a druk mówi wyłącznie o bezimiennym Amicusie — czy skorygować przypisanie. Druga: moduł odtwarza szyfr przesuwający, podczas gdy w dziele stoją anagram i metoda odrzucania skrajnych liter; zapis z księgi VIII ma w druku i zadanie, i rozwiązanie, więc dałby się pokazać w całości. Obu nie rozstrzyga się bez decyzji kierownika projektu.

**Kontrola „zrodla" porównuje teraz adres samego skanu, bez wskazania strony.** Odnośnik otwierany na stronie 692 i odnośnik do całego tomu prowadzą do tego samego egzemplarza, a starsze wpisy w rejestrze mają prawo wskazywać tom. Wzmocnienia ani osłabienia w tym nie ma — zmienia się to, co porównujemy, nie to, czego wymagamy.

**Cztery nowe testy** (124 zamiast 120).

## 2026-10-10 — Cykl 53: rozbieżności wypisane zamiast przepisane

**Rozstrzygnięcie kierownika projektu: opisać jako rozbieżności, nie przebudowywać modułu.** Przekaz z opracowań i treść druku rozchodzą się w czterech miejscach i tak to teraz stoi na stronie szyfru, w zakładce „Skąd to wiemy", pod osobnym nagłówkiem. Rozbieżność jest tu ciekawsza niż gładka opowieść i serwis nie ma powodu jej zacierać.

**Zdanie otwierające przestało być twierdzeniem serwisu.** Dotąd strona mówiła wprost, że Kochański zamieścił w księdze IX konstrukcję wahaczy magnetycznych w postaci zaszyfrowanej. Teraz mówi, że tak podają opracowania — i że od tego przekazu zaczął się moduł. Zdanie nie znika, zmienia się jego status: z ustalenia na relację cudzego ustalenia.

**Zastrzeżenie pod tarczą nazywa wprost, czego moduł nie odtwarza:** ani anagramu ze strony 692, ani zapisu ze stron 587–588. Dotąd mówiło tylko, że nie wiemy, jakiego zapisu Kochański użył — a teraz wiemy, co stoi w druku, i trzeba było to powiedzieć.

**Zapis źródła opisuje rozbieżność w przypisaniu, zamiast ją przesądzać:** pole autora mówi, że księgę IX opracowania przypisują Kochańskiemu, a w druku mowa wyłącznie o bezimiennym Amicusie.

**A2 i A7 zamknięte**, obie decyzją kierownika projektu, z ustaleniami kwerendy w agendzie. To pierwsze dwie pozycje agendy zamknięte od założenia rejestru. Zostają otwarte A1, A3, A4 oraz w toku A5, A6, A8.

**Trzy nowe testy** (127 zamiast 124): wykaz rozbieżności musi stać na stronie w obu wersjach, razem z numerami stron i cytowanymi słowami; zdanie o Kochańskim musi być oznaczone jako przekaz opracowań; obie pozycje agendy muszą nieść wskazanie, czyja była decyzja. Bez tego następne porządkowanie tekstu wyniosłoby wykaz razem ze śmieciami — tak jak o mało nie stało się z zastrzeżeniem o zagęszczonej podziałce w cyklu 49.

## 2026-10-10 — Cykl 54: rejestr pytań otwartych doprowadzony do stanu serwisu

**Zakładka „Pytania otwarte” pokazywała pozycje zamknięte.** Filtr `pytaniaMiejsca` nie patrzył na status, więc na stronie szyfru jedyną wymienioną pozycją było zamknięte A2, a licznik strony wahadła liczył zamknięte A7. Czytelnik widział pytanie otwarte tam, gdzie odpowiedź już była — dokładnie ten rodzaj fałszu, przed którym serwis go ostrzega. Filtr rozdzielono na dwa zbiory: otwarte wchodzą jako karty, zamknięte jednym wierszem „Rozstrzygnięte tutaj” z odnośnikiem do rejestru. Odfiltrowanie nie jest wymazaniem; ślad zostaje, bo ślad jest tu treścią.

**Karta pytania idzie teraz za statusem.** Pozycja zamknięta, gdyby ją gdzieś osadzić wprost, dostaje nagłówek „Pytanie rozstrzygnięte”, znak wykrzyknika zamiast znaku zapytania, zieleń zamiast słonecznego akcentu i czas przeszły w polu skutku. Dotąd szablon znał tylko jeden wariant i głosił „co się zmieni” o rzeczy, która już się zmieniła.

**Strona rejestru dzieli się na „Otwarte i w toku” oraz „Rozstrzygnięte”**, każda sekcja z licznikiem. Wstęp przestał twierdzić, że wszystkie wymienione pytania pozostają otwarte — to było nieprawdą od chwili zamknięcia A2 i A7, czyli od poprzedniego cyklu. Nowy wstęp mówi wprost, dlaczego pozycje rozstrzygnięte zostają na liście w całości, razem z tym, czego się spodziewaliśmy przed sięgnięciem do źródła.

**Cztery zdezaktualizowane pola „co się zmieni”.** A2 i A7 przepisano w czasie przeszłym na to, co faktycznie się zmieniło — strona 692, anagram, przedmiot niemagnetyczny i bezimienny Amicus przy A2; strona 320 i „une ligne & un quart” przy A7. A4 odwoływało się do słownika oznaczeń porzuconego w cyklu 39 („interpretacja albo źródło”), teraz mówi o oznaczeniach „ze źródła” i „nasze: interpretacja celu”, jakie na stronie faktycznie stoją. A6 zapowiadało zmianę „warstwy ikonograficznej modułu gnomonu”, której w module nie ma i mieć nie będzie — rysunek celowo nie odtwarza stiuku; pole mówi teraz o zdaniu o medalionie w zakładce „Skąd to wiemy”.

**Dymek przy oznaczeniu „ze źródła” na stronie wahadła twierdził, że strony pomiaru „jeszcze nie ustalono”.** Ustalono ją w poprzednim cyklu. Dymek podaje teraz stronę 320 i wartość. Dymek gnomonu wymienia obie części pozycji A1: deklinację ściany i typ wskazówki.

**A1 dostało ustalenia — metodę, nie odpowiedź.** Pięć punktów: kolejność rozstrzygania (najpierw typ wskazówki, bo deklinacja zmierzona dla złego modelu jest bezużyteczna), sposób ustalenia typu wskazówki ze zdjęcia i dokumentacji, pomiar deklinacji z danych geodezyjnych z nazwanymi dokładnościami (ortofotomapa ±0,5°, obrysy EGiB i BDOT10k ±0,2°) i wprost wykluczonym kompasem magnetycznym, próg przydatności ±1° oraz to, że do rozstrzygnięcia model zostaje przy ścianie południowej i pręcie prostopadłym. Pozycja pozostaje otwarta: metoda nie jest odpowiedzią, a zamknięcie należy do kierownika projektu.

**Kontrola „agenda” umie teraz odróżnić jedno od drugiego.** Dotąd wymagała od każdej pozycji karty na stronie i tylko tego. Teraz wymaga karty od pozycji otwartej, zabrania karty pozycji zamkniętej i wymaga od niej śladu z odnośnikiem do rejestru. Wymagań nie ubyło — doszło trzecie, a drugie jest nowym zakazem. Sprawdzono, że kontrola upada po usunięciu samego śladu.

**Czterdzieści cztery nowe testy w nowym pliku `tests/rejestr.test.js`** (171 zamiast 127): słownik statusów, obowiązek ustaleń przy pozycji zamkniętej, czas przeszły w jej polu skutku, wskazanie daty i podstawy rozstrzygnięcia, zgodność licznika zakładki z liczbą pozycji otwartych na każdej z ośmiu stron, obecność śladu po pozycji zamkniętej i obecność karty przy każdej otwartej, a na stronie rejestru — kompletność listy, dwie sekcje z licznikami i wstęp, który nie kłamie. Sprawdzono, że dwanaście z nich upada po zmianie statusu jednej pozycji.

**Dlaczego to jest wpis merytoryczny, a nie porządkowy.** Rejestr pytań otwartych jest tu obietnicą: że czego nie wiemy, trzymamy osobno i nazywamy wprost. Rejestr, który rozmija się ze stanem wiedzy, tę obietnicę unieważnia — i robi to tym skuteczniej, im bardziej serwis się nią chwali. Rozminięcie przeżyło cały cykl, w którym czternaście kontroli i sto dwadzieścia siedem testów zgłosiło sprawność; zauważył je człowiek. Stąd kontrola i testy, nie samo poprawienie tekstu.

## 2026-10-10 — Cykl 55: skok przy przełączaniu zakładek zgaszony bez pustego papieru

**Poprzednie rozwiązanie leczyło nie tę rzecz.** Zgłoszenie brzmiało „strona podskakuje", więc w cyklach 42–47 zrównaliśmy wysokości wszystkich trzech kart przyrządu: każda dostawała wysokość najwyższej, więc przełączenie nie zmieniało wysokości dokumentu. Skok zgasł. Cena wyszła przy pomiarze w przeglądarce, w dwóch szerokościach:

| strona | zakładka | treść | wysokość nadana |
|---|---|---|---|
| szyfr, 390 pkt | Pytania otwarte | 118 pkt | 2224 pkt |
| wahadło, 390 pkt | Pytania otwarte | 368 pkt | 2255 pkt |
| szyfr, 390 pkt | Przyrząd | 1202 pkt | 2224 pkt |
| szyfr, 1280 pkt | Pytania otwarte | 118 pkt | 962 pkt |

Dwa zdania na telefonie dostawały dziewiętnaście ekranów pustego papieru. Na stronie szyfru najwyższa była karta „Skąd to wiemy", więc dopełnienie brał też sam przyrząd — tysiąc punktów pustki pod przyrządem, który się skończył.

**Właściwa przyczyna skoku.** Pasek zakładek stoi w dokumencie nad kartami, więc podmiana karty nie rusza go z miejsca. Ruch miał jedno źródło: karta krótsza od poprzedniej skracała dokument poniżej bieżącego przewinięcia, a przeglądarka dociągała przewinięcie do nowego dna. Widzowi nie przeszkadza zmiana wysokości dokumentu — przeszkadza mu, że to, na co patrzy, ucieka. Wyrównywaliśmy wysokość, choć problemem było przewinięcie.

**Teraz dopełniamy wyłącznie niedobór** — tyle, ile brakuje, żeby bieżące przewinięcie zostało w mocy, i tylko karcie właśnie pokazanej. Przy widoku od góry, czyli w najczęstszym przypadku, nie dokładamy ani jednego punktu. Dopełnienie wraca, gdy widz przewinie na tyle w górę, że jego oddanie nie może już niczego dociągnąć, oraz przy każdej zmianie szerokości okna, bo stare dopełnienie opisuje dokument, którego już nie ma.

**Pułapka po drodze: „scrollHeight" ma dolną granicę.** Ta miara nigdy nie podaje mniej niż wysokość okna, więc przy krótkiej karcie zgłaszała dokument wyższy, niż jest naprawdę, niedobór wychodził za mały i na szerokim ekranie zostawało 64 punkty skoku. Dno treści bierzemy teraz z prostokąta `document.body`, który mówi prawdę także wtedy, gdy treść jest niższa od okna. Drugą odmianę tego samego błędu miał warunek oddania dopełnienia: liczony przez dno widoku nie zaskakiwał nigdy na stronie szyfru na szerokim ekranie, bo karta nie wypełnia tam nawet jednego widoku — dopełnienie zostawało na stałe. Warunek pyta teraz o to, co dokument wytrzyma bez dopełnienia.

**Pomiar po poprawce**, dla czterech stron w dwóch szerokościach, przy sześciu przełączeniach w obie strony: skok 0 punktów w każdym przypadku, dopełnienie 0 punktów przy widoku od góry, dopełnienie oddane po powrocie na górę. Przedtem pomiar dawał od 619 do 2256 punktów nadanej wysokości na każdej stronie bez względu na przewinięcie.

**Dziewięć nowych testów** (176 zamiast 167 po odjęciu testu zniesionego): brak dopełnienia przy widoku od góry, dopełnienie równe dokładnie niedoborowi, dopełnienie tylko dla karty czynnej, oddanie po przewinięciu w górę, oddanie na górze także gdy treść jest niższa od okna, brak rezerwacji przy pierwszym wywołaniu oraz odporność na dolną granicę „scrollHeight". Zniesiony został test, który wymagał starego zachowania — stwierdzał, że każda karta ma wysokość najwyższej, czyli dokładnie to, co dziś uznajemy za wadę. Sprawdzono, że cztery z nowych testów upadają po powrocie do mylącej miary.

**Co z tego wynika na przyszłość.** Objaw został opisany trafnie, a mimo to trzy cykle leczyły co innego: „strona podskakuje" przeczytaliśmy jako „zmienia się wysokość", a znaczyło „ucieka mi widok". Pomiar w przeglądarce przyszedł po, nie przed — i to on pokazał koszt. Następny raz, gdy zgłoszenie dotyczy ruchu na stronie, pomiar idzie pierwszy, w dwóch szerokościach, i obejmuje nie tylko objaw, ale i cenę lekarstwa.

## 2026-10-10 — Cykl 56: trzy wady ergonomiczne, każda zmierzona przed i po

Wady wyszły z przeglądu, który poprzedził cykl 55: serwis podano lokalnie i obejrzano przeglądarką w dwóch szerokościach, 1280 i 390 punktów. Żadnej z trzech nie widziała dotąd żadna kontrola, bo wszystkie czternaście pilnuje treści, nie formy.

**Mosiądz nie przechodził kontrastu w trybie jasnym.** Barwa `--sun` dawała 3,83 na papierze i 4,37 na płycie przy progu 4,5 dla zwykłego tekstu — a nie jest ozdobą: to kolor cyfr godzin włoskich na ścianie (12,5 pkt), oznaczenia „nasze” (11,6 pkt) i nagłówka pytania otwartego (12,2 pkt), czyli najmniejszego tekstu w serwisie. Przyciemniona do `#765B26` daje 4,91 i 5,61. Tryb ciemny był w porządku (6,87 i 6,16) i został bez zmian.

**Obwódka sterowników była praktycznie niewidoczna.** `--rule` dawał 1,72 na papierze przy progu 3,0 dla granic elementów sterujących, a to obwódka każdego guzika, pola tekstowego szyfru, listy wyboru i przełącznika języka: guzik wyglądał jak tekst, dopóki nie najechało się na niego kursorem. Zamiast przyciemniać `--rule` i pogrubiać tym wszystkie kreski w serwisie, doszła osobna barwa `--rule-ster` — 3,19 w trybie jasnym, 3,12 w ciemnym. Linijka na papierze ma być cicha; krawędź sterownika musi być widoczna. To dwie różne rzeczy i mają teraz dwie różne barwy.

**Groty wyboru daty miały 19 × 19 punktów** na telefonie, przy wymaganych 24 i wygodnych 44 — najtrudniejszy do trafienia sterownik w serwisie, a zarazem główny nastawnik daty w gnomonie. Pole chwytu rozepchnięto do krawędzi okienka bębenka i ani jednostki dalej, bo zachodząc na bębenek odbierałoby mu ciągnięcie i obrót kółkiem. Przy okazji kartka kalendarza rośnie na wąskim ekranie ze 150 do 190 punktów: tam kolumny pulpitu i tak stoją jedna pod drugą, więc kartka nie musi się już równać wysokością z zegarkiem, a każdy punkt jej szerokości powiększa groty. Wynik: **43 × 52 punkty na telefonie**, 34 × 41 na szerokim ekranie. Przełącznik języka urósł z 26 do 31 punktów wysokości — powyżej progu 24, ale wciąż poniżej wygodnych 44; to zostaje do rozważenia.

**Ściana była na telefonie obcięta i nie mówiła, że się przewija.** Widoczne 280 punktów z 620, krawędź ucięta ostro — a ucięty rysunek wygląda jak rysunek skończony. Doszedł moduł `przewijalne.js`, wspólny dla ściany i karty kursowej: cieniuje tę krawędź, po której jeszcze coś jest, i ustawia widok na środku, bo w środku stoi rzecz najważniejsza, a lewy brzeg ściany to samo niebo. Z tarczy godzin równych widać teraz **100 procent zamiast 27**, a z każdej z dwóch pozostałych około połowy. Bez skryptu zostaje zwykłe, ostre cięcie — klasy nadaje moduł po pomiarze zapasu.

**Czwarta wada, znaleziona przy pomiarze, nie w przeglądzie.** Pole przewijane miało `scrollbar-gutter:stable`, a przy samym `overflow-x:auto` przeglądarka liczy drugą oś jak `auto` — rezerwowała więc 15 punktów szerokości na pionowy pasek, który w tym polu nigdy się nie pojawi. Na telefonie to 15 z 295 punktów pola. Gorzej: zapas liczony jako `scrollWidth − clientWidth` wychodził o te 15 punktów większy od tego, co da się rzeczywiście przewinąć, więc prawa krawędź cieniowała się nawet wtedy, gdy nic już po prawej nie było. Druga oś jest teraz wyłączona wprost, a pole zyskało 15 punktów widocznej szerokości. Wady nie dałoby się zauważyć bez przewinięcia pola do końca i sprawdzenia, co się wtedy dzieje z klasami — żaden przegląd wzrokowy jej nie łapie.

**Dwadzieścia cztery nowe testy w nowym pliku `tests/ergonomia.test.js`** (200 zamiast 176): kontrast liczony wzorem z normy dla `--sun`, `--verd`, `--ink-soft` i `--rule-ster` na obu tłach i w obu trybach — barwy czytane z arkusza, nie przepisywane, żeby test upadał po zmianie arkusza, a nie po zapomnieniu o aktualizacji testu; obecność barwy sterownika na czterech sterownikach; cieniowanie obu krawędzi i obu naraz; brak rezerwacji na pasek; nadawanie klas po pomiarze; ustawienie widoku na środku i zabezpieczenie przed przesunięciem widoku pod ręką widza; szersza kartka na wąskim ekranie. Sprawdzono, że przywrócenie starego mosiądzu wywala dwa testy, a usunięcie `overflow-y:hidden` — jeden.

**Przebudowany też jeden stary test.** Pilnował strzał bębenka przez położenie prostokąta chwytu i przez to nie pozwalał tego prostokąta powiększyć: każde powiększenie wyglądało dla niego jak przesunięcie strzały. Rysunek strzały i jej pole chwytu to dwie różne rzeczy i mierzy się je teraz osobno — pierwsze przez drzewce, drugie przez rozmiar, nienachodzenie na okienko bębenka i nienachodzenie pól obu bębenków na siebie.

**Czego ten cykl nie ruszył.** Zostają dwie rzeczy z przeglądu, obie świadomie: odnośnik „Przejdź do treści” jest po polsku także w wersji angielskiej, bo siedzi w szablonie poza słownikiem; i dwa akcenty niosą cztery znaczenia — `--verd` to naraz „ze źródła”, godziny babilońskie, odnośnik i pozycja rozstrzygnięta. To drugie nie jest usterką do poprawienia, a decyzją projektową: przestawia znaczenia, nie wygląd, i wymaga rozstrzygnięcia kierownika projektu.

## 2026-10-11 — Cykl 57: usterki wahadła, kalendarze i nowa kategoria objaśnień

**Odczyt tempa łamał się brzydko.** „1 min 45 s" nie mieściło się w polu i jednostka schodziła sama do drugiego wiersza. Dwie zmiany: twarda spacja wiąże liczbę z jednostką, więc wiersz nie może się między nimi złamać, a pole urosło z 4,6 do 5,8 rem. Przy okazji pierwsza kolumna pulpitu rejsu urosła z 14–16 do 16–18 rem — bez tego suwak dnia kurczył się do pięćdziesięciu punktów i nie dawał się przeciągnąć.

**Odczyt stanu morza miał samotną kropkę.** „14° · sztorm" łamało się tam, gdzie wypadło, i separator zostawał na końcu wiersza. Liczba i nazwa to i tak dwie różne rzeczy — pierwsza jest odczytem, druga nazwą przedziału, w który odczyt wpada — więc stoją teraz w dwóch wierszach bez separatora. Spacja na końcu pierwszego wiersza nie rysuje się, ale czytnik ekranu czyta dzięki niej „pięć stopni, lekka fala", a nie „pięć stopnilekka fala".

**Skala wzburzenia nie mówiła, czym jest.** Teraz mówi, i mówi też, czyja jest: przechył pokładu od poziomu w stopniach, cztery nazwy co 3,5 stopnia, sztorm powyżej 10,5 — **skala nasza, nie historyczna**. Bez tego zdania stopnie wyglądały na zaczerpnięte skądś z epoki.

**Zastrzeżenie o zgubionym impulsie spychało stronę.** Pojawiało się powyżej jedenastu stopni i przesuwało kartę kursową oraz wszystko pod nią w dół — pod ręką widza, który właśnie przesuwał suwak. Trzyma teraz miejsce zawsze, tą samą metodą co opis kroku cyrkla. Pomiar po poprawce: przesunięcie mapy 0 punktów, zmiana wysokości strony 0 punktów.

**Kartka kalendarza i zegarek urosły razem**, ze 150 × 224 na 180 × 269 i z 200 × 224 na 240 × 269 — w tej samej proporcji, bo stoją w jednym rzędzie i mają kończyć się na tej samej wysokości. Na wąskim ekranie kartka rośnie do 200 punktów. Przy okazji groty wyboru daty, poprawione w cyklu 56, urosły jeszcze raz: 41 × 50 na szerokim ekranie i 45 × 55 na telefonie.

**Wiersze o długości dnia i nocy dotykały ramki kartki.** „dzień: 14 godz 21 min" to dwadzieścia jeden znaków pisma o stałej szerokości, czyli przy jedenastu punktach 139 ze 140 jednostek wnętrza — zostawało pół jednostki luzu. Dziesięć punktów daje po dziewiętnaście punktów luzu z każdej strony przy szerokiej kartce i po dwadzieścia jeden przy wąskiej.

**Trzy rodzaje odnośnika dają się teraz odróżnić wzrokiem.** Dotąd odnośnik do skanu i odnośnik do tekstu u wydawcy wyglądały identycznie, a zachowywały się inaczej: pierwszy otwiera się w okienku nad stroną, drugi w nowej karcie. Stąd pytanie, czemu artykuł Widackiej „nie otwiera się jak PDF-y". **Odpowiedź jest techniczna i nie da się jej obejść bez cofnięcia zabezpieczenia**: okienko to ramka, a polityka bezpieczeństwa treści dopuszcza w ramkach wyłącznie Archive; dodatkowo większość serwisów wydawniczych i tak zabrania osadzania swoich stron u obcych. Zamiast osłabiać politykę — czego pilnuje kontrola `polityka` — rozróżniliśmy odnośniki: skan ma kreskę ciągłą, tekst u wydawcy kropkowaną ze strzałką wyjścia, a tytuł każdego mówi wprost, gdzie się otworzy.

**Objaśnienie jako osobna kategoria, decyzją kierownika projektu.** Odnośnik do encyklopedii mówi, **czym jest** rzecz wspomniana w zdaniu — kim był Huygens, co to perpetuum mobile, czym jest wahacz — a nie **czym to zdanie jest poparte**. To nie jest źródło i celowo nie trafia do rejestru źródeł: serwis stoi na rozróżnieniu „co ze źródła, co nasze", a wpuszczenie encyklopedii do rejestru rozmyłoby je do zera. Objaśnienia mają własny skrótowiec `objasnij`, własną barwę, znak zapytania zamiast strzałki i zakaz wstępu do rejestru.

**Piętnasta kontrola, `objasnienia`**, pilnuje tej granicy z obu stron: żaden adres encyklopedii nie wejdzie do rejestru źródeł, żadne objaśnienie nie poprowadzi w głąb serwisu ani nie otworzy się bez `noopener`, i żaden odnośnik nie będzie naraz źródłem i objaśnieniem. Sprawdzono, że kontrola upada po dopisaniu Wikipedii do rejestru.

**Objaśnienia wprowadzone w biografii i na stronie wahadła**: Akademia Wileńska, wahacz, Heweliusz, Leibniz, Teplice, perpetuum mobile, Huygens i włos balansowy — po sześć na stronę biografii w każdej wersji językowej, każde prowadzące do encyklopedii we własnym języku strony. **Nie wprowadzono** objaśnień przy wykładach we Florencji, Pradze, Ołomuńcu, Würzburgu i Moguncji: nazwa uczelni w każdym z tych miast jest twierdzeniem historycznym i wymaga podstawy, a nie domysłu. To zostaje jako kwerenda.

**Dwa dymki w tekście zamiast zdań w nawiasie.** Wariant tytułu „Mirabilia chronometrica" był dotąd osobnym zdaniem kursywą w pozycji osi; teraz jest objaśnieniem przy samym tytule. Przy dacie śmierci doszło ostrzeżenie, że czeskie Teplice bywają mylone z Cieplicami Śląskimi-Zdrój pod Jelenią Górą.

**Zdanie o porażkach** brzmi teraz: „serwis bez nich byłby apologią i ubrązawianiem postaci, a nie opisem pracy" — po angielsku „would be hagiography". Poprzednie „przechwałką" mówiło o tonie, nowe nazywa gatunek, w który taki serwis by się osunął.

**Trzydzieści sześć nowych testów** (236 zamiast 200), w tym nowy plik `tests/objasnienia.test.js`: rejestr źródeł bez encyklopedii, trzy rodzaje odnośnika rozróżnialne w arkuszu, objaśnienie nie w barwie źródła, każde objaśnienie z `target`, `noopener` i niepustym tytułem, żaden odnośnik nie jest naraz jednym i drugim, tytuł źródła zapowiada miejsce otwarcia, skan ma adres osadzenia a tekst u wydawcy go nie ma, wersja polska prowadzi do polskiej encyklopedii a angielska do angielskiej, i zdanie o porażkach w obu wersjach. W `tests/ergonomia.test.js` doszły testy odczytów wahadła i kartki, w tym rachunek, czy wiersze dnia i nocy mieszczą się w ramce z zapasem.

**Czego ten cykl nie ruszył i dlaczego.** Adresy encyklopedii wpisano bez sprawdzenia, bo kontener roboczy nie ma dostępu do sieci — **sprawdzenie wykonuje kierownik projektu przed wdrożeniem**, jednym poleceniem odpytującym wszystkie adresy naraz. Zostają też: strony prawne i informacja o prywatnym charakterze projektu, mapa miejsc i zakładki w biografii, dymek o hrabinie opiekującej się Kochańskim w ostatnich miesiącach, nazwy uczelni, pierwsza korespondencja z Leibnizem i jej skan, podstawa dla sprężyny z 1672 roku oraz sprawdzenie, dokąd prowadzi odnośnik do „Acta Eruditorum". Wszystkie wymagają kwerendy albo decyzji, nie są więc pracą na formie.

**Uzupełnienie tego samego dnia: dwa z ośmiu adresów encyklopedii nie istniały.** Sprawdzenie wykonane przez kierownika projektu dało `404` dla „Balans (zegarmistrzostwo)" i „Włos (zegarmistrzostwo)". Oba adresy wpisano z pamięci, bez sprawdzenia: nazwy wyglądały na prawdopodobne, bo polska Wikipedia opatruje wiele haseł dopiskiem w nawiasie. Właściwe hasła to po prostu **Balans** („regulator chodu w zegarach i zegarkach mechanicznych, odpowiednik wahadła w zegarze wahadłowym") i **Sprężyna spiralna**, która opisuje włos jako „element regulatora balansowego zegarka". Pięć adresów angielskich zwróciło `429` — to ograniczenie częstości po stronie Wikipedii, nie brak strony, i wymaga powtórzenia z przerwami.

**Stąd szesnasta kontrola, `odnosnikiSprawdzone`, i rejestr `sprawdz/objasnienia-sprawdzone.json`.** Każdy adres objaśnienia musi stać w rejestrze razem z datą, kiedy ktoś potwierdził, że istnieje. Adres nieobecny w rejestrze jest zgłaszany jako nieprzejrzany; adres w rejestrze, którego już nikt nie używa, też, żeby wykaz nie puchł. Kontrola ma status **ostrzeżenia, nie błędu** — i to jest w niej rzecz najważniejsza. Nie umie rozstrzygnąć sprawy sama, bo kontener roboczy nie ma dostępu do sieci, więc nie ma prawa zatrzymywać budowania. Ma za to prawo nie dać o sobie zapomnieć: wdrażać z nieprzejrzanym adresem nie wolno. To pierwsza kontrola w serwisie, która nie orzeka, tylko przypomina, że orzeczenie należy do człowieka.

**Czego się z tego uczymy.** Osiem adresów wpisano z pamięci, w środowisku, które nie ma dostępu do sieci, opatrując je wyłącznie ostrzeżeniem w tekście. Ostrzeżenie w tekście znika po przeczytaniu; kontrola zostaje. Każda rzecz, której nie da się sprawdzić na miejscu, ma od teraz zostawiać po sobie ślad w kontrolach, a nie w zdaniu skierowanym do czytelnika.

**Wszystkie szesnaście adresów potwierdzone tego samego dnia.** Powtórne sprawdzenie pięciu angielskich, tym razem z dwusekundową przerwą między zapytaniami i z własną nazwą klienta, dało `200` dla każdego — pierwsze `429` było rzeczywiście ograniczeniem częstości. Rejestr nie ma już pozycji oczekujących, ostrzeżenie zgasło i szesnasta kontrola świeci na zielono. Przy okazji wniosek praktyczny: sprawdzając wiele adresów naraz, daje się przerwę i nazywa klienta, bo inaczej odpowiedź mówi o tempie zapytań, a nie o stanie stron.

**Cztery kolejne testy** (240 zamiast 236): każdy sprawdzony adres z datą, żaden naraz sprawdzony i oczekujący, każdy oczekujący z podanym powodem, i żaden adres na stronach nieznany rejestrowi — czyli dopisany bez jakiejkolwiek próby sprawdzenia.

## 2026-10-11 — Cykl 58: odnośniki, ruch morza i decyzja redakcyjna o rejestrze

**Decyzja kierownika projektu: strony serwisu nie opisują narzędzi, którymi je zrobiono.** Rejestr decyzji mówi, co i dlaczego zmieniono, a nie czyją ręką. Sześć zdań przepisano bezosobowo — „nie wprowadza się jej bez decyzji" zamiast wskazywania wykonawcy, „Rekomendacja" zamiast rekomendacji czyjejś. **Reguły, które te zdania niosły, zostają co do joty**: pozycji agendy nie zamyka się bez rozstrzygnięcia kierownika projektu, zmiany merytorycznej nie wprowadza się bez decyzji. Zmienia się podmiot zdania, nie jego treść — i tylko w tym, co czyta czytelnik. Siedemnasta kontrola, `redakcja`, pilnuje tego na zbudowanych stronach i wyłącza spod reguły `robots.txt`, gdzie „User-agent" jest nazwą pola protokołu, nie wzmianką o narzędziu.

**Znak zapytania przy objaśnieniach zdjęty.** Pytajnik doklejony do słowa czytał się jako wątpliwość co do rzeczy, nie jako zapowiedź objaśnienia: „Heweliuszem?" wyglądało na podanie Heweliusza w wątpliwość. Kreskowane podkreślenie w barwie przygaszonej wystarczy, żeby odróżnić objaśnienie od źródła, które ma kreskę kropkowaną w zieleni.

**Dziesięć nowych objaśnień** w biografii i po jednym na obu stronach gnomonu: pałac w Wilanowie, Jan III Sobieski, Kaspar Schott, wahadło zegarowe, sprężyna regulująca, wahacz kołowy, zegar morski, wahacz magnetyczny w zdaniu o ślepej uliczce, oraz Heweliusz — ten ostatni dlatego, że nazwisko było podlinkowane w biografii, a w gnomonie stało gołe. **Kaspar Schott nie ma hasła po polsku**, więc na stronie polskiej odnośnik prowadzi do angielskiego i mówi o tym wprost w swoim tytule. Zasada jest taka: czytelnik dostaje hasło w swoim języku, a jeśli go nie ma — zostaje uprzedzony, zanim kliknie. Test tego pilnuje.

**Pole „co się zmieni" przy A1 tłumaczy wreszcie, o czym mowa.** Dotąd brzmiało „Geometrię krzywych przesileń i równonocy w module gnomonu" i nie mówiło nic komuś, kto nie wie, czym są te krzywe. Teraz mówi: tory, po których czubek cienia przebiega w najdłuższy i najkrótszy dzień roku, oraz prosta dla 21 marca i 23 września — a ich kształt zależy od obu niewiadomych naraz.

**Morze przestało stać w miejscu.** Okręt kołysał się na nieruchomej wodzie. Fale przesuwają się teraz pod nim o dokładnie jeden swój okres i wracają na początek, więc przeskok jest niewidoczny: po przesunięciu rysunek nakłada się sam na siebie. Rysują się z zapasem osiemdziesięciu jednostek z lewej, czyli większym niż przesunięcie, inaczej z prawej odsłoniłaby się pusta woda. Tempo idzie za stanem morza — od dziewięciu sekund na okres przy gładkiej wodzie do około dwóch i pół przy sztormie — i cały ruch stoi pod osłoną zgody na animacje.

**Suwak stanu morza miał trzydzieści cztery punkty.** W wąskiej kolumnie okrętu etykieta i odczyt zjadały całą szerokość i na suwak zostawał kikut, którego nie dawało się przeciągnąć. Zamiast ściskać go dalej, wiersz łamie się: suwak ma zagwarantowane osiem firetów, a odczyt schodzi pod niego i dosuwa się do prawej krawędzi. Wynik: **137 punktów na szerokim ekranie i 191 na telefonie** zamiast 34, a wszystkie trzy odczyty rejsu stoją w jednej pionowej linii. Odczyty są przy tym wyśrodkowane w swojej zarezerwowanej wysokości — dotąd tekst siedział u góry pola i wyglądał, jakby uciekł nad suwak.

**Szerokość kartki kalendarza stoi teraz w jednej zmiennej.** Rysunek brał ją z jednej reguły, a blok, w którym rysunek stoi, z drugiej; rozjechane dawały rysunek szerszy od swojego pola. Przy okazji mosiężna kreska pod nazwą miesiąca jest wsunięta o czternaście jednostek od obu krawędzi papieru — dotąd biegła od brzegu do brzegu.

**Dziewięć nowych adresów czeka na sprawdzenie** i siedemnasta kontrola o tym przypomina. Zasada z cyklu 57 zadziałała od pierwszego razu: adresy dopisano od razu do wykazu oczekujących, a nie do zdania skierowanego do czytelnika.

**Papier kartki odsunięty od krawędzi rysunku.** Zaczynał się dziesięć jednostek od brzegu, czyli jedenaście punktów na ekranie, i kartka wyglądała na dosuniętą do krawędzi. Zamiast przesuwać kilkadziesiąt współrzędnych z osobna, cała zawartość jest zmniejszona wokół środka o jedną siódmą, a sama kartka o tyle samo szersza — **papier ma więc tę samą wielkość co przedtem, a marginesu przybyło z jedenastu do dwudziestu sześciu punktów**. Zegarek urósł razem z kartką, bo oba kończą się na tej samej wysokości, i rząd nadal stoi równo: 209 × 312 i 279 × 312. Groty daty nie ucierpiały — 40 × 49 na szerokim ekranie i 45 × 54 na telefonie.

**Dwadzieścia pięć adresów objaśnień potwierdzonych**, żaden nie czeka. Siedemnasta kontrola świeci na zielono.

**Testy liczą teraz własność, nie liczbę.** Dotychczasowy test szerokości kartki wymagał dokładnie 180 i 200 punktów, więc każda zmiana rozmiaru kazała go przepisać — a test, który się przepisuje przy każdej zmianie, przestaje czegokolwiek pilnować. Nowe sprawdzają, że kartka na wąskim ekranie jest szersza niż na szerokim, i liczą rzeczywisty margines papieru ze skali, viewBoksu i szerokości kartki, zgłaszając go w punktach. Sprawdzono, że test upada po zmianie skali na 0,98 i podaje wtedy 10,7 punktu.

**Siedem nowych testów** (246 zamiast 240): przesunięcie fal równe ich okresowi, zapas rysunku większy niż przesunięcie, tempo zależne od stanu morza i ruch pod osłoną zgody, szerokość kartki brana przez obie reguły z tej samej liczby, rejestr decyzji bez wzmianek o narzędziach — z osobnym sprawdzeniem, czy razem ze słowem nie zniknęła sama reguła, którą to słowo niosło — oraz dwa testy kartki opisane wyżej.

## 2026-10-11 — Cykl 59: jawność repozytorium zapisana, nazewnictwo rozciągnięte na kod źródłowy

**Pytanie, które nie miało odpowiedzi w rejestrze: dlaczego repozytorium jest publiczne.** Założenie o jego jawności padło w rozmowie jako fakt, choć nikt go wcześniej nie sprawdził ani nie zapisał — w dokumentach projektu słowo „publiczny" odnosiło się dotąd wyłącznie do stron serwisu: rejestru decyzji, rejestru zmian i agendy. Sprawdzenie potwierdziło, że repozytorium jest publiczne, ale potwierdzenie przyszło po twierdzeniu, a nie przed nim. **Wpis powstaje po fakcie i tak jest nazwany**: decyzja wynikała z domyślnego ustawienia przy zakładaniu, a nie z rozstrzygnięcia.

**Rozstrzygnięcie kierownika projektu: repozytorium zostaje publiczne i metoda zostaje opisana.** Serwis buduje wiarygodność na jawności sposobu pracy — rejestry, agenda, kontrole automatyczne — a otwarty kod jest tego przedłużeniem. Dokument określający, czego nie wolno zmienić bez decyzji, nie jest przy tej postawie czymś do ukrycia; jest dowodem, że granica między formą a treścią została spisana, zanim stała się potrzebna.

**Druga część rozstrzygnięcia: nazewnictwo z cyklu 58 obejmuje także repozytorium.** Decyzja o tym, że strony nie opisują narzędzi, zatrzymywała się dotąd na granicy `_site`. W publicznym repozytorium leżał tymczasem dokument nazywający wykonawcę już w tytule. Plik nosi teraz nazwę `pdca/zakres-prac.md` i mówi o rodzajach prac, nie o tym, kto je wykonuje. **Żadna reguła nie wypadła** — zakaz zamykania pozycji agendy, zakaz zmiany twierdzeń historycznych, zakaz osadzania bez licencji, zasada nadrzędna o traktowaniu wątpliwości jako treści, kryteria zatrzymania. Doszła jedna, wyniesiona z cyklu 57: adresu zewnętrznego nie wpisuje się bez potwierdzenia, że istnieje.

**Czego ta zmiana nie robi.** Nie udaje, że prace w projekcie wykonuje wyłącznie człowiek. Regulamin mówi wprost, że obowiązuje tak samo przy pracy ręcznej, jak przy zautomatyzowanej, i ma na ten temat osobny akapit na końcu. Różnica jest taka, że wiąże ze względu na **rodzaj zmiany**, a nie ze względu na wykonawcę — gdyby wiązał inaczej, pierwsza zmiana wprowadzona w nowy sposób wypadłaby spod niego. Przemilczenie byłoby czymś innym niż decyzja redakcyjna i test tego pilnuje osobno.

**Czterdzieści osiem raportów cyklu przepisanych.** Każdy zawierał to samo zdanie z szablonu. Nowe brzmienie — „Pozycji agendy nie zamyka się bez decyzji kierownika projektu, wnoszonej wpisem do rejestru decyzji" — niesie ten sam zakaz. Szablon w `pdca/cykl.mjs` zmieniony, więc kolejne raporty powstają już w nowym brzmieniu.

**Kontrola `redakcja` sięga teraz repozytorium, nie tylko stron.** Sprawdza teksty — dokumentację, regulamin, raporty cyklu, szablony — oraz **nazwy plików**, bo nazwa mówi swoje, zanim ktoś plik otworzy. Nie sięga kodu, gdzie nazwy są identyfikatorami, a nie wypowiedzią projektu, i nie sięga samego pliku kontroli, który z natury rzeczy musi te słowa wymienić, żeby ich pilnować. Obie granice są świadome i obie zapisane w komentarzu przy kontroli. Sprawdzono, że kontrola upada i po dopisaniu zdania do dokumentacji, i po samym przywróceniu dawnej nazwy pliku.

**Dwa nowe testy** (248 zamiast 246): regulamin prac bez nazwy wykonawcy w treści i w nazwie pliku, z osobnym sprawdzeniem, że cztery kluczowe reguły przetrwały przepisanie i że dokument nie przemilcza istnienia automatyzacji; oraz przegląd wszystkich tekstów w repozytorium.

**Czego ten wpis nie rozstrzyga.** Commity sprzed przepisania historii nadal leżą na serwerze GitHuba — nieosiągalne przez żadną gałąź, ale dostępne dla kogoś, kto zna skrót. Usunięcie ich wymaga prośby do pomocy technicznej GitHuba albo założenia repozytorium od nowa. Przy publicznym repozytorium jest to różnica realna, nie teoretyczna, i zostaje do rozstrzygnięcia.

---
## 2026-10-11 — Cykl 60: pulpit rejsu przestawiony na jedną listwę nastawników

**Zgłoszenie dotyczyło estetyki, ale wada była układowa.** Każdy suwak wisiał pod swoim rysunkiem, a rysunki mają różne wysokości: kartka kalendarza 248 punktów, okręt 138. Suwak dnia i tempa zaczynały się więc 248 punktów od góry rzędu, a suwak stanu morza 146 — trzy sterowniki na dwóch poziomach, każdy wyglądający na przypadkowo doczepiony do sąsiedniego obrazka. Do tego nastawniki pod kartką były od niej szersze, więc kolumna miała dwie różne szerokości.

**Próba poprawiania tego po kawałku nie wyszła i warto zapisać dlaczego.** Wyrównanie przez dosunięcie grup do dołu rzędu niczego nie dało: grupa okrętu zawiera oprócz suwaka jeszcze pole wyboru i zastrzeżenie, więc jest wyższa, i jej suwak zaczyna się wyżej mimo wspólnej dolnej krawędzi. **Trzech suwaków w kolumnach o różnej zawartości nie da się ustawić w jednej linii żadnym wyrównaniem** — trzeba zmienić układ, a nie dociskać go regułami.

**Nowy układ: rysunki osobno, nastawniki osobno.** Rząd górny to kartka, koło sterowe, okręt i objaśnienie — same rysunki i tekst. Pod nimi, za cienką kreską, listwa z trzema nastawnikami w trzech równych kolumnach. Pole wyboru kompensacji i zastrzeżenie o zgubionym impulsie idą pod listwą na całą jej szerokość. Wszystkie trzy suwaki stoją teraz na jednej wysokości i mają po 287 punktów długości zamiast 78, 78 i 137.

**W każdym nastawniku nazwa stoi po lewej, wartość po prawej, suwak pod nimi na całą szerokość kolumny.** To naprawia drugą wadę z poprzedniego cyklu: łamanie wiersza odsuwało wartość pod suwak, przez co liczba przestawała się czytać jako nastawa, a zaczynała jako osobny odczyt stojący nie wiadomo przy czym. Nad suwakiem i przy jego prawym końcu wartość jest tam, gdzie zatrzymuje się wzrok po przesunięciu guzika w prawo.

**Trzy kolumny podane wprost, bo nastawniki są trzy.** Pierwsza wersja używała automatycznego dopasowania liczby kolumn i na szerokim ekranie mieściła czwartą, zostawiając puste miejsce obok ostatniego suwaka. Zwężanie opisuje osobna reguła przy wąskim oknie — trzy razy jedenaście firetów nie mieści się na telefonie i strona dostawała pasek przewijania w poziomie. Obie rzeczy wyszły z pomiaru po zmianie, nie z oględzin.

**Trzy nowe testy** (251 zamiast 248): wszystkie trzy nastawniki w listwie i żadnego w rzędzie rysunków; nazwa, wartość i suwak na swoich miejscach w siatce; trzy kolumny przy szerokim oknie i płynne zwężenie przy wąskim. Ostatni test rozróżnia reguły zwykłe od tych z zapytań o szerokość po wcięciu w arkuszu — cięcie arkusza na pierwszym zapytaniu o 58 firetów trafiało nie tam, gdzie trzeba, bo takich zapytań jest w arkuszu kilka.

## 2026-10-11 — Cykl 61: A4 rozstrzygnięta — cel warsztatowy stoi w druku, przeciwstawienie było nasze

**Pytanie A4 brzmiało, czy Kochański uzasadniał konstrukcję cyklometryczną względami warsztatowymi.** Odpowiedź jest twierdząca i mocniejsza, niż zakładaliśmy: mówi o tym w czterech miejscach rozprawy, a w jednym nazywa narzędzie po imieniu. Kwerenda w skanie [„Acta Eruditorum”](https://archive.org/details/s1id13206510/page/394/mode/2up) z sierpnia 1685, strony 394–398.

**Cytaty odczytane z obrazu strony, nie z warstwy tekstowej skanu.** Rozpoznanie pisma myli się tu systematycznie: nagłówek, od którego wszystko zależy, podaje jako „QKAUUIC/E RATIONES CYCLOMETRtCM?”. W druku stoi **GRAMMICÆ RATIONES CYCLOMETRICÆ**. Gdybyśmy poprzestali na warstwie tekstowej, albo przeoczylibyśmy znalezisko, albo wpisali na stronę słowo, którego w druku nie ma.

**Co mówi źródło.** Tytuł rozprawy na stronie 394: *Observationes Cyclometricæ, ad facilitandam Praxin accommodatæ* — przystosowane do ułatwienia praktyki. Akapit otwierający: *ad investiganda compendia quaedam Cyclometrica, Praxibus mechanicis utilia, idque tam in Numeris, quam Lineis*. Nagłówek nad samą konstrukcją, strona 397: *GRAMMICÆ RATIONES CYCLOMETRICÆ, Ad Usus Mechanicos*. Dopisek na stronie 398: *adjungam alteram Praxin Linearem Mechanicorum Circino opportunissimam* — nader dogodną dla cyrkla mechaników.

**Najmocniejsze zdanie jest ostatnie.** *Istam Praxin in Majoribus Circulis potissimum locum habere, in parvis aciem oculorum effugere, quoad particulam, postremo addendam* — ta praktyka ma miejsce głównie przy większych okręgach, przy małych ostatnia dokładana cząstka umyka ostrości oka. Kochański rozważa granicę dokładności w kategoriach tego, co warsztat jest w stanie wykreślić przy danej wielkości koła. To dokładnie pytanie, które zadaje suwak promienia w module — z tą różnicą, że moduł odpowiada w mikrometrach, a on w tym, co widać.

**Rozbieżność, którą ta kwerenda wyprostowała.** Serwis mówił, że przybliżenie zaprojektowano „do wykonania cyrklem, **a nie do rachunku**”. Tego przeciwstawienia w rozprawie nie ma. Kochański podaje jedno i drugie — *tam in Numeris, quam Lineis* — trzy z pięciu stron zajmują stosunki arytmetyczne, z których 113 do 355 zaleca wprost *in Praxi*, a samą konstrukcję dowodzi rachunkiem: *Demonstratur calculo Trigonometrico*. Pierwsza połowa naszego zdania okazała się słuszna i źródłowa, druga — nasza i nietrafna. **Zdanie prostujące zostaje na stronie**, bo samo zniknięcie tezy wyglądałoby na ciche wycofanie się z niej; pilnuje tego osobny test.

**A4 zamknięta decyzją kierownika projektu.** Oznaczenie „nasze: interpretacja celu” znika — cel nie jest już naszą interpretacją. Para oznaczeń zostaje, bo zostaje też nasze dopowiedzenie, tylko inne: **„nasze: rachunek błędu”**, czyli mikrometry przy tarczy zegara i setki metrów przy promieniu Ziemi. Kochański podaje odchyłkę w ułamkach średnicy; przeliczenie jej na dzisiejsze jednostki i na dowolny promień jest nasze.

**Ligatury Æ i æ dopisane do repertuaru kroju**, z tego samego powodu co „½” w cyklu 52: tak stoi w druku, a cytatu nie wolno przepisać inaczej. **Greckie słowo musiało natomiast zniknąć** — poza literą π kroje serwisu nie mają greckich glifów, więc etymologia „grammicae” jest teraz podana słowami. Kontrola „kroje” wyłapała obie rzeczy, w tym grekę w ustaleniach rejestru, o której sam bym zapomniał.

**Siedem nowych testów** (258 zamiast 251): oba języki niosą słowa autora z numerami stron 394, 397 i 398; oznaczenie nie twierdzi już tego, co druk prostuje — przy czym sama fraza wolno, żeby padła w zdaniu prostującym, i tylko tam pada; sprostowanie musi stać na stronie; para oznaczeń nie rozpadła się; ligatury są w repertuarze. Pierwsza wersja testu zakazywała frazy w całym dokumencie i upadała na własnym sprostowaniu — zakaz zawężono do oznaczenia, bo to tam fraza była twierdzeniem, a nie wzmianką.

**Zostają otwarte A1 i A3**, w toku A5, A6, A8. To pierwsza pozycja agendy rozstrzygnięta nie przez stwierdzenie, że źródło milczy, lecz przez znalezienie w nim zdania wprost na temat.

## 2026-10-11 — Cykl 62: zabytek osobno, model osobno — trzy wskazówki zamiast jednego pręta

**Kwerenda zaczęła się od A1, a najważniejsze znalazła obok.** Szukając typu wskazówki zegara wilanowskiego, trafiliśmy na drugi tekst muzealny: Barbara Milewska-Waźbińska, *„Godzina za godziną niepojęcie chodzi”*, Pasaż Wiedzy, 2010. Opisuje on wszystkie trzy tarcze z osobna — i rozstrzyga dwie rzeczy, z których żadnej nie szukaliśmy.

**Po pierwsze: podział na trzy rachuby zyskał źródło, którego nie miał.** Zdanie o trzech tarczach — godziny równe pośrodku, włoskie po lewej liczone od ostatniego zachodu, babilońskie po prawej liczone od wschodu — stało na stronie od początku **bez żadnego przypisu**, a dwa cytowane tam opracowania o tym nie mówią. Artykuł potwierdza je co do joty, z kierunkami liczenia włącznie. To był cichy dług: twierdzenie o zabytku bez podstawy, na stronie, której osią jest rozróżnienie między tym, co ze źródła, a tym, co nasze.

**Po drugie: zegar nie ma pręta.** „W prawym kłos służący jednocześnie za wskazówkę środkowego zegara”; „Wskazówki dwóch bocznych zegarów trzymają putta”. Każda z trzech tarcz ma własną wskazówkę i każda jest elementem rzeźbiarskim. Tymczasem strona mówiła: „Jedno Słońce, **jeden pręt, jeden cień** — i trzy różne godziny, zależnie od tego, na którą siatkę ten cień padnie”. To opis naszego modelu, postawiony w akapicie opisującym zabytek, i w tej roli sprzeczny ze źródłem.

**Rozstrzygnięcie kierownika projektu: granica między zabytkiem a modelem przebiega także między akapitami, nie tylko między oznaczeniami.** Akapit otwierający mówi teraz o zabytku i tylko o nim: trzy tarcze z odnośnikiem do opracowania, a po nich zdanie o wskazówkach będących częścią rzeźby. Zdanie o jednym pręcie i jednym cieniu przeniosło się do zastrzeżenia o modelu, które nazywa teraz **trzy uproszczenia naraz**: ścianę dokładnie południową, jeden pręt w miejsce trzech rzeźbionych wskazówek i rysunek bez stiuku. Oznaczenie „nasze: uproszczona geometria” wymienia te same trzy rzeczy, a oznaczenie „ze źródła” mówi wprost, że ze źródła pochodzi i sam zegar, i podział na rachuby.

**A1 pozostaje otwarta, ale pytanie trzeba przeformułować.** „Pręt prostopadły czy biegunowy” nie ma dla tego obiektu sensu: wskazówki są trzy i żadna nie jest prętem. Pytanie brzmi teraz, czym geometrycznie jest każda z nich — punktem rzucającym cień czy krawędzią rzucającą linię — a dopiero potem jaka jest deklinacja ściany. Artykuł nie podaje ani jednego, ani drugiego i wpis w rejestrze źródeł mówi o tym wprost, bo wiedza o tym, czego źródło **nie** zawiera, oszczędza następnej kwerendzie drogi.

**Przy okazji posunęły się A6 i A8.** Ten sam artykuł jest drugim, niezależnym od Widackiej świadectwem, że postać trzyma kłos, a nie kosę — i jedynym, które ją nazywa: to **Saturn**, nie Chronos. Artykuł Widackiej przypisuje z kolei zegar współpracy z Heweliuszem wprost, co lokalizuje przypisanie z A8 w konkretnym opracowaniu, choć samo opracowanie nie podaje tam przypisu. Obie rzeczy zapisano w ustaleniach, statusów nie ruszono.

**Siedem nowych testów** (265 zamiast 258): opis zabytku wymienia kłos, Saturna i putta, a nie zawiera już zdania o jednym pręcie; zastrzeżenie nazywa trzy uproszczenia; akapit o trzech tarczach ma odnośnik do źródła; wpis w rejestrze istnieje, nie jest osadzany i mówi, czego źródło nie podaje. Testy dzielą dokument na część przed zastrzeżeniem i po nim, bo właśnie tamtędy przebiega granica, której pilnują.

## 2026-10-11 — Cykl 63: serwis mówi, czyj jest

**Rozstrzygnięcie: na razie to prywatny projekt badawczy, nie przedsięwzięcie instytucji.** Fundacja jest w planach, nie w rejestrze, i do czasu jej powstania serwis się nią nie zasłania. To ten sam zakaz, który obowiązuje przy twierdzeniach o przeszłości: nie powołujemy się na to, czego nie da się sprawdzić.

**Dlaczego to w ogóle musi stać na stronie.** Rozróżnienie „ze źródła” i „nasze” jest osią całego serwisu, a drugi jego człon nie znaczy nic, dopóki czytelnik nie wie, kto jest tym „my”. Instytucja uwiarygodnia się szyldem i tego pytania nie dostaje. Projekt prywatny musi odpowiedzieć wprost — i powiedzieć, co ma zamiast recenzenta. Ma rejestry: każda decyzja merytoryczna z datą i uzasadnieniem, każde pytanie bez odpowiedzi pod własnym numerem w agendzie. Nowa sekcja „Kto za tym stoi” mówi dokładnie to, a nie buduje powagi, której nie ma.

**Drugi akapit tej sekcji dotyczy cudzej pracy.** Serwis korzysta z opracowań Muzeum Pałacu Króla Jana III i innych instytucji — odsyła do nich i nie przejmuje materiałów, na które nie ma licencji. Zdanie stoi tam, bo czytelnik ma wiedzieć, na czyjej pracy to stoi, zanim zapyta o to ktoś inny. Kończy się zaproszeniem do sprostowań, bo rejestry są właśnie po to.

**Stopka niesie jedno zdanie o autorze na każdej stronie**, nie tylko na głównej — ktokolwiek trafi w głąb serwisu z wyszukiwarki, zobaczy je bez cofania się.

**Cztery nowe testy** (269 zamiast 265): obie wersje językowe nazywają charakter projektu i autora; informacja stoi także w stopce; i — osobno — **żadna ze stron nie powołuje się na fundację**. Ten ostatni test jest zakazem, nie wymogiem: ma upaść w dniu, w którym ktoś wpisze nieistniejący jeszcze podmiot, i zostanie zniesiony dopiero wtedy, gdy podmiot powstanie.

**Co to zmienia w kolejności prac.** Nawiązanie współpracy z muzeum wymagało wcześniej rozstrzygnięcia, czyim głosem serwis przemawia — instytucja, która dostaje odnośnik, sprawdza najpierw, kto za tym stoi, a strona milczała na ten temat. Teraz nie milczy, więc pismo do muzeum przestaje być zablokowane.

## 2026-10-11 — Cykl 64: zaproszenie dostaje adres

**Rozstrzygnięcie kierownika projektu: `kontakt@adamandy.pl` w wersji polskiej, `office@adamandy.pl` w angielskiej.** Sekcja „Kto za tym stoi” kończyła się od wczoraj zaproszeniem do sprostowań i nie podawała, gdzie je wysłać. Serwis obiecuje ślad każdej poprawki, a zamykał do siebie drogę — zaproszenie bez adresu jest gestem, nie zaproszeniem.

**Adres jest adresem w domenie, nie twierdzeniem o podmiocie.** `adamandy.pl` należy do kierownika projektu; skrzynka pocztowa w tej domenie nie powołuje się na fundację i nie mówi, że istnieje. Zakaz z poprzedniego cyklu obowiązuje nadal i test, który go pilnuje, przechodzi bez zmian — bo na stronie nie pojawiło się ani słowo o podmiocie, tylko ciąg znaków z kropką i małpą.

**Oba adresy stoją w `src/_data/site.js`, nie w szablonach.** Regulamin i polityka prywatności (pozycja B-1) będą ich potrzebowały z mocy prawa, a dwa adresy wpisane ręcznie rozjeżdżają się po pierwszej zmianie — i to się nie rzuca w oczy, bo każda ze stron z osobna wygląda wtedy poprawnie. Zmiana w jednym miejscu, test pilnuje obu wersji i tego, że żaden szablon nie wpisuje adresu wprost.

**Odnośnik jest zwykłym `mailto:`, bez zasłaniania adresu skryptem.** Zasłonięcie działa tylko przy włączonym skrypcie, a serwis ma bez skryptu zostawać czytelnym dokumentem — adres ukryty tą metodą zniknąłby dokładnie tym czytelnikom, którzy najczęściej czytają bez skryptu. Koszt jest znany i przyjęty: adres na stronie publicznej zbiera spam. Zysk jest ten, że zaproszenie do sprostowań prowadzi dokądś przy każdym sposobie czytania.

**Pięć nowych testów** (274 zamiast 269): każda z dwóch stron podaje swój adres i ma go widocznego w treści, a nie tylko w atrybucie; adres stoi w danych serwisu i w żadnym szablonie; **żadna strona nie podaje adresu poza domeną `adamandy.pl`** i **żadna nie zaprasza do sprostowań bez podania adresu**. Dwa ostatnie to zakazy, nie wymogi, i oba sprawdzono na próbę: podstawienie obcego adresu — w odnośniku i osobno w samym akapicie, bez odnośnika — oraz usunięcie odnośnika przy zachowanym zaproszeniu psują je tak, jak mają psuć. Pierwszy z nich pilnuje rzeczy nieodwracalnej — adres prywatny wklejony tu przez pomyłkę zostaje w sieci i nie da się go odwołać wdrożeniem poprawki.

**Czego ten cykl nie sprawdził i sprawdzić nie może.** Czy obie skrzynki odbierają pocztę. Środowisko robocze nie ma dostępu do sieci, więc jest to dokładnie ten sam rodzaj braku, co przy adresach encyklopedii w cyklu 57: wpisu, którego nikt nie sprawdził, nie wolno wdrażać. Sprawdzeniem jest wiadomość próbna wysłana przez człowieka pod oba adresy — przed wdrożeniem, nie po.

## 2026-10-11 — Cykl 65: kontrola pyta, skąd to wiadomo

**Sprostowanie do poprzedniego wpisu.** Cykl 64 zapowiadał wiadomość próbną pod oba adresy **przed** wdrożeniem. Dla `kontakt@adamandy.pl` tak było; dla `office@adamandy.pl` próba wypadła po wdrożeniu. Oba adresy odbierają, rzecz skończyła się dobrze, ale rejestr ma mówić, jak było, a nie jak było zaplanowane.

**Powód tego cyklu: siedemnaście kontroli i żadna nie pytała o rzecz najprostszą.** Pilnowały oznaczeń, statusów, odsyłaczy, wagi stron, krojów pisma i polityki bezpieczeństwa. Żadna nie pytała, skąd wiadomo to, co strona mówi. W cyklu 62 okazało się, że zdanie o trzech rachubach zegara wilanowskiego stało na stronie od pierwszego dnia bez żadnej podstawy — i znaleziono je przypadkiem, szukając czegoś innego. Serwis, którego osią jest podział na to, co ze źródła, i to, co nasze, nie może zostawiać tej granicy przypadkowi.

**Pierwszy pomysł odrzucono po zmierzeniu, nie po namyśle.** „Każdy akapit mówiący o zabytku ma mieć przypis" brzmi słusznie, dopóki się nie policzy: na dziesięciu stronach jest 76 akapitów, z czego 64 nie mają odnośnika do źródła, bo opierają się na przypisie z sąsiedniego zdania albo mówią o układzie strony, a nie o przeszłości. Kontrola zgłaszająca 64 usterki zostaje zignorowana po tygodniu i jest gorsza niż jej brak.

**Kształt przyjęty: znamiona zamiast reguły.** Kontrola rozpoznaje ślady, które twierdzenie o przeszłości zwykle za sobą zostawia — datę roczną, numer strony w cudzej książce, cytat łaciński, nazwisko osoby z epoki lub badacza, odwołanie do rozprawy. Akapit z takim śladem, bez własnego przypisu i spoza bloku oznaczonego jako nasze dopowiedzenie, trafia na listę do przejrzenia. Zgłoszeń jest 27, nie 64.

**Kluczem jest odcisk treści akapitu, nie jego numer.** Człowiek orzeka raz, na czym dany akapit stoi, i zapis trafia do `sprawdz/pokrycie-przejrzane.json`. Przeredagowany akapit traci akceptację i wraca do przejrzenia, bo przejrzano **tamto brzmienie**, a nie to miejsce w dokumencie. To jest ta część, która właściwie pracuje; reszta tylko liczy. Ten sam wzorzec co przy rejestrze sprawdzonych adresów, bo problem jest tej samej natury: maszyna nie rozstrzyga, człowiek rozstrzyga raz, wynik się zapisuje.

**Osiemnasta kontrola jest ostrzeżeniem, nie błędem.** Rozpoznanie jest zgrubne z założenia, więc nie ma prawa zatrzymywać budowania — ma za to prawo nie dać o sobie zapomnieć, a wdrażać z nieprzejrzanym akapitem nie wolno. Rejestr jest dziś pusty, więc wdrożenie jest do czasu przeglądu zablokowane regułą tego projektu. Nic nie czeka na wdrożenie, więc nic to nie kosztuje.

**Próg czułości sprawdzono na jedynym znanym przypadku, zamiast go założyć.** Akapit sprzed cyklu 62 odczytano z historii repozytorium: niósł rok „1684" i nie miał przypisu, więc zostałby zgłoszony. Gdyby się okazało, że nie niesie żadnego z rozpoznawanych śladów, trzeba by rozszerzyć kontrolę przed napisaniem jednej linijki. Jest to zapisane jako test, żeby czułość nie opadła później niepostrzeżenie.

**Osiem nowych testów** (282 zamiast 274). Jeden z nich znalazł usterkę w samym liczeniu odcisku: zamiana znacznika na spację zostawiała odstęp przed kropką, więc pochylenie ostatniego słowa zdania unieważniałoby akceptację. Poprawiono normalizację, nie test. Dwa zachowania rejestru sprawdzono osobno na próbę: wpis ucisza akapit, a wpis o akapicie, którego już nie ma w tym brzmieniu, zostaje zgłoszony.

## 2026-10-13 — Cykl 66: pozycja A9 — twarz, której nie znamy

**Strona biografii nie pokazuje twarzy, bo żadnej nie znamy.** Zwykłe przeszukanie sieci nie znalazło portretu ani ryciny z podobizną Kochańskiego; hasła encyklopedyczne, biografie muzealne i dwa opracowania Bogdana Lisiaka obywają się bez wizerunku i żadne nie wspomina, by jakiś istniał. **To brak znaleziska, nie dowód nieistnienia** — i dopóki tego nie rozstrzygnięto, brak jest naszym brakiem, a nie faktem o przeszłości. Stąd nowa pozycja agendy **A9**, widoczna na stronie biografii.

**Rozważano i odrzucono zastąpienie wizerunku anonimowym przedstawieniem zegarmistrza z epoki.** Oznaczenie „nasze” działa przy zdaniu, bo zdanie czyta się słowami i etykieta stoi obok. Przy twarzy nie działa: czytelnik nie zapamiętuje podpisu, zapamiętuje twarz, i po tygodniu cudza podobizna jest w jego głowie podobizną Kochańskiego. To ta sama cicha podmiana twierdzenia, przed którą broni się regulamin prac — tylko skuteczniejsza, bo obraz omija etykietę. Serwis, który prowadzi jawne rejestry niewiedzy, ma tu do dyspozycji obraz mocniejszy niż cudza twarz: brak, który nazywa sam siebie.

**Reguła kwerendy: szukamy opublikowanej identyfikacji, nie podobieństwa.** Postać w stroju duchownego na scenie dworskiej z lat osiemdziesiątych XVII wieku pasuje do kilkunastu osób tego dworu naraz. Wskazanie jej jako Kochańskiego byłoby naszym domysłem postawionym w miejscu twierdzenia o przeszłości — i to w formie, której czytelnik nie sprawdza. Wynikiem kwerendy jest albo identyfikacja z podaniem, kto i na jakiej podstawie ją postawił, albo stwierdzenie, że nikt jej nie postawił.

**Wynik przeczący jest wynikiem.** Jeżeli standardowe opracowanie o jezuitach w Polsce nie podaje wizerunku, a katalogi malarstwa wilanowskiego nie identyfikują żadnej postaci jako Kochańskiego, pozycja zamyka się jako nierozstrzygalna, z wykazem sprawdzonych miejsc — a pusta rama dostaje podpis stanowczy zamiast ostrożnego.

**Przy okazji, rzecz osobna: twierdzenie o perpetuum mobile zyskało podstawę.** W przeglądzie z 11 października zapisano je jako akapit bez źródła i podejrzewano, że może być zlaniem alchemii z poszukiwaniem ruchu wiecznego. Drugie opracowanie tych samych autorów — Bogdan Lisiak, Monika Szabłowska-Zaremba, „Matematyk i konstruktor zegarów”, „Forum Akademickie” 2007 — mówi wprost, że w Cieplicach pracował nad perpetuum mobile. Twierdzenie jest do obronienia; brakuje mu przypisu, nie prawdziwości. Podejrzenie było przedwczesne i tak się je tutaj odnotowuje.

**Druga nowa pozycja, A10: data śmierci.** Przy czytaniu tego samego artykułu wyszło, że oś czasu podaje 17 maja 1700, a artykuł 19 maja. Obie daty krążą po literaturze i żadna ze stron nie mówi, skąd ją bierze. Daty nie zmieniono — to twierdzenie o przeszłości i wymaga rozstrzygnięcia, nie poprawki redakcyjnej. Rozstrzyga zapis zgonu, nie opracowanie: nekrolog prowincji zakonnej albo metryka parafii w Cieplicach. Do tego czasu wiersz osi ma mówić o dwóch datach, tak jak wiersz o przybyciu na dwór.

**Obie pozycje mają wspólną cechę, którą warto nazwać.** Ani jednej, ani drugiej nie znaleziono przez kontrolę ani przez plan — obie wyszły przy czytaniu opracowania szukanego w zupełnie innej sprawie. Kwerenda źródłowa zwraca najwięcej tam, gdzie się jej nie zamawiało, i to jest argument za czytaniem opracowań w całości, a nie wyłącznie pod zadane pytanie.

## 2026-10-13 — Cykl 67: list z 1685 roku obala dwa nasze wnioski

**Rozstrzygnięcie kierownika projektu: Amicus to Kochański, a zapis szyfrowy dotyczy magnetyzmu.** Oba wnioski stoją na jednym tekście, którego ta strona wcześniej nie czytała: liście Kochańskiego do redakcji „Acta Eruditorum” z 8 sierpnia 1685, ogłoszonym w części wrześniowej rocznika pod tytułem [*Novum genus Perpendiculi pro Horologiis Rotatis portatilibus*](https://archive.org/details/s1id13206510/page/428/mode/2up), strony 428–433. To ten sam skan rocznika, który serwis odsyłał dotąd na stronę 394 przy konstrukcji cyklometrycznej — tylko otwarty dalej.

**Co strona twierdziła i dlaczego to było błędne.** Kwerenda w druku Schotta z 1664 roku ustaliła cztery rozbieżności z przekazem opracowań i wypisała je jako własne ustalenia. Dwie z nich upadły:

- *„Nie dotyczy wahaczy magnetycznych"*. Tytuł Propositio XXXI kończy się słowami *vel aliter*, „albo inaczej", a anagram mówi, jak inaczej. Kochański podaje w liście klucz: rozmieścić dwadzieścia jeden punktów i wpisywać znaki co trzeci wolny, licząc od pierwszego. Zastosowany do liter wydrukowanych u Schotta daje **per magnetis tractionem** — przez przyciąganie magnesu. Rachunek powtórzono u siebie i zapisano jako test; kolejność miejsc wychodzi 3, 6, 9, 12, 15, 18, 21, 4, 8, 13, 17, 1, 7, 14, 20, 10, 19, 11, 5, 16, 2.
- *„Utożsamienie Amicusa z Kochańskim pochodzi z opracowań, nie z druku"*. Pochodzi z druku: Kochański pisze o księdze IX *„qui totus a me in gratiam Auctoris id flagitantis conscriptus fuerat”* — że całą napisał on sam, dla autora, który go o to usilnie prosił. Jest to oświadczenie własne, nie świadectwo niezależne, i strona mówi o tym wprost. Ale to różnica między drukiem z epoki a późniejszym opracowaniem, czyli dokładnie ta, którą serwis stawiał odwrotnie.

**Sekcja przestała być listą zarzutów wobec opracowań.** Nosi teraz tytuł mówiący, że dwa z czterech punktów rozstrzygnął sam autor — i że rozstrzygnął je przeciwko nam. Pomyłka została na stronie razem z naprawą, bo serwis, który prowadzi jawne rejestry, nie może wycierać własnych wniosków po cichu. Przekaz opracowań, który ta strona podważała, okazał się trafny.

**A2 pozostaje zamknięta.** Pytanie pozycji dotyczyło tego, czy zapis szyfrowy jest w księdze IX i jaką ma postać — i na to odpowiedź się nie zmieniła. Zmieniły się dwa wnioski uboczne, zapisane w ustaleniach wraz z datą i podstawą.

**Osiem nowych testów** (292 zamiast 284). Cztery odtwarzają klucz: długość ciągu, wynik `PER MAGNETIS TRACTIONEM`, kolejność dwudziestu jeden miejsc i obecność słowa `MAGNETIS` w odczycie. To testy wartości historycznej — gdy zaczną nie przechodzić, znaczy to, że zmienił się odczyt druku albo rozumienie klucza, a nie że popsuł się kod. Cztery kolejne są zaporami: obie wersje językowe mają powoływać się na list z 1685 i nie mogą wrócić do żadnego z dwóch obalonych zdań. Jeden test istniejący przestawiono na nowe brzmienie nagłówka, zamiast go obchodzić.

**Nowy wpis w rejestrze źródeł.** *Novum genus Perpendiculi*, strony 428–433, z odczytem warstwy tekstowej skanu i bez kolacji obrazów — i tak to zapisano. Wpis odnotowuje też, że ten sam tekst datuje pomysł regulatora magnetycznego na 1659 rok, a sprężynę osobno na około 1672. To jest podstawa do poprawki wiersza osi czasu w biografii i do zamknięcia A3, które czeka na osobne rozstrzygnięcie.

## 2026-10-13 — Cykl 68: rok 1659 wraca na swoje miejsce

**Rozstrzygnięcie kierownika projektu: wiersz „1659" na osi czasu i zdanie o pierwszeństwie na stronie rejsu były błędne i zostały zastąpione.** Podstawą jest relacja samego Kochańskiego, przeczytana u nas: *Novum genus Perpendiculi pro Horologiis Rotatis portatilibus*, „Acta Eruditorum" 1685, s. 428–433, z listu do redakcji datowanego 8 sierpnia 1685.

**Rok 1659 dotyczy wahadła magnetycznego, nie sprężyny.** W druku stoi: *„NOvum appello Perpendiculum istud Magneticum… tametsi illud a me fuerit excogitatum Moguntiae anno Sal. 1659"* — nowym nazywam to wahadło magnetyczne, choć obmyśliłem je w Moguncji w roku 1659. Sprężyna jest w tym samym tekście datowana osobno: *„Consimilis quoque casus me circa annum 1672 deduxerat ad utilitatem elateris"*. Wiersz „ok. 1672" był więc trafny od początku; błędny był wyłącznie wiersz „1659".

**Twierdzenia o pierwszeństwie nie da się utrzymać, bo autor sam się go wyrzeka.** Strona rejsu głosiła, że propozycja padła „szesnaście lat przed balansem ze spiralą Huygensa". Tymczasem w tym samym akapicie, w którym opisuje obie obserwacje, Kochański pisze: *„Quae non idcirco percenseo, ut horum inventorum laudem in me transferre velim"* — przytaczam to nie po to, bym chwałę tych wynalazków przeniósł na siebie. Zdanie o szesnastu latach usunięto i zastąpiono tym cytatem. Serwis przypisywał postaci zasługę, której ona sama się zrzekła, i to jest najgorszy rodzaj ubrązowienia: taki, który obraca się przeciw samemu opisywanemu.

**Dwie poprawki drobniejsze w tym samym wierszu osi.** Wykonanie autor datuje na 1667 rok we Florencji i pisze *„spectandum exhibui"* — wystawił do oglądania, a nie ofiarował. Odbiorcą jest Ferdynand II, wielki książę Toskanii, a nie „Ferdynand Medyceusz" bez liczby.

**Czego świadomie nie wzięto.** Ten sam list zawiera zdanie, że autor dostrzegł przydatność zwykłego wahadła *„antequam quidquam inaudivissem, illud a Cl. Hugenio ad idem applicatum fuisse"* — zanim cokolwiek usłyszał o zastosowaniu go przez Huygensa. Jest to twierdzenie o kolejności dowiedzenia się, nie o pierwszeństwie wynalazku, i dotyczy wahadła, nie sprężyny. Pominięto je świadomie: akapit, który w jednym miejscu wykreśla jedno pierwszeństwo i podaje drugie, zostawia czytelnika z mętlikiem.

**Osiem nowych testów** (300 zamiast 292), z czego sześć to zapory. Wiersz „1659" musi mówić o wahadle magnetycznym i nie może wymieniać sprężyny; obie strony rejsu mają przytaczać wyrzeczenie się zasługi; żadna z czterech stron nie może wrócić do „szesnastu lat przed". Dwie zapory sprawdzono na próbę — podstawienie sprężyny do wiersza 1659 i wstawienie zdania o pierwszeństwie psują je tak, jak mają psuć.

**A3 pozostaje otwarta do decyzji kierownika projektu.** Odpowiedź na pytanie pozycji — czego dotyczyła propozycja z 1659 roku — jest w ustaleniach wraz z cytatami i granicą odczytu: przeczytano warstwę tekstową skanu, bez kolacji obrazów stron. Dla zdania ciągłego to wystarcza, ale status zamyka kierownik projektu, nie kontrola.

**Granica, która zostaje.** Pozycja GA2 bramki — „żadne twierdzenie o pierwszeństwie bez zastrzeżenia" — była naruszona od pierwszego dnia i nie zauważyła tego żadna kontrola. Znalazł to dopiero przegląd pokrycia źródłami z cyklu 65, i to nie wprost: kontrola zgłosiła akapit bez przypisu, a dopiero czytanie źródła pokazało, że rzecz jest gorsza niż brak przypisu.

## 2026-10-13 — Cykl 69: siedemnaście akapitów przejrzanych, osiem zostaje

**Rozstrzygnięcie kierownika projektu: siedemnaście z dwudziestu pięciu zgłoszeń kontroli pokrycia źródłami zamknięto wpisem do rejestru.** Dzielą się na dwie grupy i żadna z nich nie wymagała kwerendy — wymagała tylko tego, żeby ktoś popatrzył i orzekł.

**Grupa pierwsza, siedem zgłoszeń: zdania o serwisie, nie o przeszłości.** „Biografia jest tu warstwą poboczną", „Nie są to ilustracje do tekstu", „Tarcza poniżej jest narzędziem, nie pokazem". Złapały się na nazwisku albo na roczniku stojącym w zdaniu o układzie strony lub o obsłudze przyrządu. Kontrola jest zgrubna z założenia i takie trafienia są wliczone w jej cenę.

**Grupa druga, dziesięć zgłoszeń: opierają się na źródle wskazanym wyżej na tej samej stronie.** Trzy akapity cyrkla i trzy kompasu cytujące strony 394 i 397 — na „acta-1685". „Richer podaje liczbę" w obu wersjach — na „richer-1729". Akapit o drugim zapisie szyfrowym z księgi VIII — na „technica-curiosa".

**Przy tym ostatnim maszyna podpowiedziała źle i warto to zapisać.** Automat wskazywał jako najbliższy przypis powyżej „acta-1685-perpendiculum", bo wpis ten dołożono dzień wcześniej. Podstawą akapitu jest jednak druk Schotta, nie list Kochańskiego. Sąsiedztwo nie jest podstawą i rejestr mówi o tym wprost przy obu wersjach językowych.

**Nowy test broni rejestru przed uciszeniem.** Każdy wpis musi podawać, na czym akapit stoi, i kto to orzekł — a powód krótszy niż dwadzieścia znaków test odrzuca. Bez tego rejestr dałoby się wyciszyć samym wklejeniem odcisków, co byłoby obejściem kontroli zamiast jej spełnienia. Sprawdzono na próbę: powód „bo tak" psuje test.

**Zostaje osiem zgłoszeń, czyli cztery twierdzenia w dwóch wersjach językowych.** Każde wymaga osobnej decyzji, bo każde jest innego rodzaju:

1. Akapit o ostatnich latach łączy trzy twierdzenia: poszukiwania perpetuum mobile, ślepą uliczkę zegarka z wahaczem magnetycznym i to, że zegar morski nigdy nie powstał. Pierwsze ma wskazaną podstawę. Drugie prawdopodobnie też, w druku z 1687 roku, którego nie mamy w rejestrze. Trzecie jest twierdzeniem przeczącym.
2. „Przez czterdzieści lat wracał do jednego pytania" — teza serwisu podana jako fakt; rzecz do oznaczenia, nie do uźródłowienia.
3. „Na kompensację trzeba było czekać do Harrisona" — żadne z naszych źródeł o Harrisonie nie mówi.
4. „Szyfr miał zabezpieczyć pierwszeństwo do chwili, w której autor zechce je ujawnić" — przypisanie intencji, znowu w sprawie pierwszeństwa.

**Przy liczeniu tej grupy popełniono pomyłkę wartą odnotowania.** Wieczorem zapisano, że w grupie zostają dwa twierdzenia. Zostały cztery: akapit o celu szyfru przeoczono, a akapit o ostatnich latach policzono jako jedno twierdzenie, choć niesie trzy. Pomyłka wzięła się z liczenia z pamięci zamiast z odczytania akapitów w całości — ta sama przyczyna, dla której w ogóle powstała ta kontrola.

## 2026-10-13 — Cykl 70: teza przestaje udawać fakt, domysł ustępuje czynności

**Rozstrzygnięcie kierownika projektu: dwa z czterech pozostałych twierdzeń zamknięto, każde inaczej.** Oba były bez podstawy, ale z różnych powodów i leczy się je różnie.

**Teza serwisu nazwana jako nasza.** Strona główna otwierała się zdaniem „Adam Adamandy Kochański przez czterdzieści lat wracał do jednego pytania…". Arytmetyka się broni — od Moguncji po Cieplice jest czterdzieści kilka lat — ale „wracał do jednego pytania" to nasze odczytanie jego pracy, nie jego słowa ani cudze ustalenie. Zdanie brzmi teraz: **„Ten serwis czyta pracę Adama Adamandego Kochańskiego jako czterdzieści lat wracania do jednego pytania"**. Nie traci siły, a przestaje udawać cudzą własność. To ta sama operacja, którą serwis wykonuje przy każdym przyrządzie oznaczeniem „nasze" — tyle że wpisana w zdanie, bo akapit wprowadzający nie ma miejsca na znacznik.

**Domysł o intencji zastąpiony czynnością z datą.** Strona szyfru twierdziła: „Dla Kochańskiego i jego korespondentów szyfr miał nie ukryć wynalazku na zawsze, tylko zabezpieczyć pierwszeństwo do chwili, w której autor zechce je ujawnić". Przypisywaliśmy mu intencję, której nikt nie poświadcza. Tymczasem wiadomo coś lepszego i od wczoraj mamy na to źródło: **klucz do własnego zapisu ujawnił sam, dwadzieścia jeden lat po druku Schotta, w liście z 1685 roku**. Zdanie podaje teraz tę czynność z przypisem, a wniosek o tym, jak długo taki sposób zabezpieczania mógł wystarczać, czytelnik wyciąga sam.

**Różnica między tymi dwiema naprawami jest warta zapamiętania.** Pierwszego twierdzenia nie dało się uźródłowić, bo jest nasze — i wtedy jedyną uczciwą drogą jest powiedzieć, że jest nasze. Drugie dało się zastąpić faktem, i wtedy oznaczanie domysłu byłoby gorsze niż jego usunięcie: po co pisać „sądzimy, że", skoro można napisać, co się wydarzyło i kiedy.

**Akapity szyfru wypadły z listy kontroli całkiem**, bo dostały własny przypis. Akapity wprowadzające zostały w niej, z nowym odciskiem i wpisem mówiącym, że teza jest nazwana w samym zdaniu. Rejestr przejrzanych ma dziewiętnaście wpisów, zgłoszeń zostaje **cztery**: Harrison i akapit o ostatnich latach, w dwóch wersjach językowych.

**Cztery nowe testy** (305 zamiast 301), wszystkie zapory. Akapit wprowadzający musi mówić „ten serwis czyta"; strona szyfru nie może wrócić do domysłu o intencji i musi podawać fakt, który go zastąpił.

## 2026-10-13 — Cykl 71: ostatnie dwa twierdzenia, bramka otwarta

**Rozstrzygnięcie kierownika projektu: oba pozostałe twierdzenia zamknięte, kontrola pokrycia źródłami schodzi do zera.**

**Zamiast oceny — to, co autor napisał sam.** Akapit „Czego ta oś nie mówi" twierdził, że zegarek z wahaczem magnetycznym był ślepą uliczką. To była nasza ocena bez podstawy. Tymczasem Kochański **wylicza wady swojego wahadła magnetycznego sam, w tym samym artykule, w którym je ogłasza** — na stronie 431 rocznika 1685. Blaszka stalowa zakrywająca magnes przyspiesza albo opóźnia chód. Byle większy kawałek żelaza przy zegarku — *„lamina, gladius, claves"* — odciąga siłę magnesu i zegar zwalnia; autor nazywa to wprost *alterum incommodum*. I nie wątpi, że samo położenie magnesu względem biegunów ma znaczenie, bo *„telluris, tanquam grandis magnetis"* — Ziemia jest wielkim magnesem. Akapit podaje teraz to, z przypisem, zamiast wyroku.

**Twierdzenie przeczące przeniesione do stanu naszej wiedzy.** „Zegar morski nigdy nie powstał" brzmi teraz: *zegara morskiego jego konstrukcji nie znamy*. Mówi czytelnikowi to samo, a nie udaje, że przeszukaliśmy świat.

**Perpetuum mobile dostało przypis.** Nowy wpis w rejestrze źródeł: Bogdan Lisiak i Monika Szabłowska-Zaremba, „Matematyk i konstruktor zegarów", „Forum Akademickie" 2007. Opracowanie, nie źródło pierwotne, i tak jest opisane — podaje wprost, że po wyjeździe do Cieplic w 1695 roku Kochański pracował nad perpetuum mobile.

**Harrison wycięty.** Zdanie „Na kompensację trzeba było czekać do Harrisona, dziewięćdziesiąt lat po propozycji Kochańskiego" niosło liczbę, której żadne nasze źródło nie podpiera, i dotyczyło osoby, której serwis poza tym nie opisuje. Dziewięćdziesiąt lat od czego — od pomysłu z 1659 czy od spostrzeżenia z 1672? Przy tej nieokreśloności liczba nic nie ważyła. Pierwsza część zdania została, bo jest prawdziwa i **pokazuje ją sam przyrząd**.

**Przy okazji znaleziono lukę w kontroli i to jest ważniejsze od samej poprawki.** Harrison przetrwał wycięcie — w dymku przy przełączniku kompensacji, w obu wersjach językowych. Kontrola `pokrycieZrodlami` czyta akapity w szablonach stron i **nie ogląda napisów interfejsu**: dymków, etykiet, równoważników tekstowych. Twierdzenie o przeszłości schowane w `title` przechodzi przez nią bez śladu. Napis poprawiono — mówi teraz, że kompensacja jest naszym dopowiedzeniem do modelu, bo zegar z epoki takiego układu nie miał — ale **sama luka zostaje otwarta i warto ją zamknąć osobnym cyklem**.

**Potwierdziło się zastrzeżenie o paginacji.** Wpis rejestru źródeł dla relacji z 1685 ostrzega, że egzemplarz ma błąd paginacji i otwarcie odnośnika trzeba sprawdzać wzrokowo. Nagłówek strony 431 odczytuje się w warstwie tekstowej jako „451". Zastrzeżenie nie było formalnością.

**Sześć nowych testów** (311 zamiast 305), wszystkie zapory: oba życiorysy mają cytować wyliczenie wad za autorem i nie mogą wrócić do oceny ani do twierdzenia przeczącego, a na stronach rejsu nazwisko Harrisona nie może pojawić się nigdzie — łącznie z napisami interfejsu, bo właśnie tam przetrwało.

**Kontrola pokrycia źródłami zgłasza zero akapitów. Wdrożenie jest odblokowane po raz pierwszy od cyklu 64.**

## 2026-10-13 — Cykl 72: kontrola zagląda tam, gdzie przeżył Harrison

**Kontrola pokrycia źródłami czyta teraz także napisy interfejsu** — dymki i tytuły w szablonach, równoważniki tekstowe oraz napisy wspólne z pliku danych. Powód jest konkretny: w cyklu 71 wycięto ze strony rejsu zdanie o Harrisonie, a ono przeżyło wycięcie w atrybucie `title` przy przełączniku kompensacji, w obu wersjach językowych. Twierdzenie o przeszłości nie staje się mniej twierdzeniem przez to, że siedzi w dymku.

**Przy pisaniu testu wyszło, że luka była głębsza, niż ją wczoraj opisano.** Wpis cyklu 71 mówi, że kontrola nie oglądała napisów. To prawda, ale nie cała prawda: **tego dymka nie złapałaby nawet patrząc**. Zdanie „na kompensację trzeba było czekać do Harrisona, dziewięćdziesiąt lat później" nie zawiera ani roku zapisanego cyfrą, ani żadnego nazwiska z naszej listy — bo lista nazwisk jest zamknięta i obejmuje osoby, o których już wiemy. **Twierdzenie o kimś nowym przechodziło przez tę kontrolę bez śladu.**

**Stąd nowe znamię: odstęp czasu zapisany słownie.** „Dziewięćdziesiąt lat", „szesnaście lat", „ninety years" — twierdzenie o odstępie między zdarzeniami jest twierdzeniem o przeszłości niezależnie od tego, czy liczba stoi cyfrą, czy słowem. Znamię nie dołożyło ani jednego zgłoszenia do bieżącej treści, bo zdania, dla którego powstało, już nie ma. Jest zaporą na przyszłość, nie zaległością.

**Czego to nie naprawia i trzeba powiedzieć wprost.** Zamknięta lista nazwisk nadal jest zamknięta. Jeżeli ktoś wpisze do serwisu twierdzenie o osobie spoza niej i nie poda przy tym ani roku, ani odstępu, ani cytatu łacińskiego — kontrola to przepuści. Rozpoznawanie dowolnych nazwisk dałoby się zrobić, ale kosztem fałszywych trafień przy każdej nazwie miejscowości i każdym tytule. Granica zostaje opisana, nie zamaskowana.

**Wydobywanie napisów wydzielono do osobnych funkcji**, żeby dało się je sprawdzić testem na przykładzie, a nie tylko na bieżącej treści serwisu. Trzy nowe testy (314 zamiast 311): dymek z twierdzeniem ma być wydobyty i zgłoszony; napis wspólny ma być wydobyty razem ze swoją nazwą, bo bez niej zgłoszenie jest nieczytelne; zwykła instrukcja obsługi ma nie być zgłaszana. Pierwszy z nich odtwarza dokładnie ten dymek, który przeżył wycięcie.

**Jedenaście zgłoszeń czeka na przegląd** — sześć różnych napisów w dwóch wersjach językowych, wszystkie w pliku danych. Dopóki nie zostaną przejrzane, wdrożenie jest zablokowane. Nic nie czeka w kolejce, bo cykle 65–71 wdrożono przed chwilą.

## 2026-10-13 — Cykl 73: jedenaście napisów przejrzanych, kontrola znów na zerze

**Rozstrzygnięcie kierownika projektu: dziewięć napisów zamknięto wpisem do rejestru, jeden poprawiono.** Były to zgłoszenia kontroli rozszerzonej w poprzednim cyklu na napisy interfejsu — sześć różnych tekstów w dwóch wersjach językowych.

**Opisy rejsu Richera** opierają się na „richer-1729", przypisanym na stronie, na której stoją. **Etykieta przycisku „Wczytaj zapis z 1664"** wskazuje druk, do którego moduł się odnosi; sam zapis na tarczy jest rekonstrukcją oznaczoną jako nasza. **Zdanie o zegarze urzędowym** samo mówi, że jest naszym punktem odniesienia, więc nie udaje twierdzenia o przeszłości. **Opis serwisu** w wersji angielskiej odsyła do czterech przyrządów, z których każdy ma własne oznaczenia i źródła.

**Jeden z tych napisów wart jest osobnej wzmianki.** Dymek przy przycisku mówi: „Wstawia zapis odtwarzający ten, który Kochański ukrył w księdze IX z 1664 roku". To prawdziwe twierdzenie — ale **do wczoraj stało bez żadnej podstawy**, przez rok, w miejscu, którego żadna kontrola nie oglądała. Podstawę ma od cyklu 67: Kochański pisze w liście z 1685 roku, że całą księgę IX napisał sam, a wahadło magnetyczne było tam *indicatum sub facili steganographia*. Rejestr odsyła teraz do obu źródeł.

**Jedno zdanie ucięto zamiast wpisywać.** Opis rozbieżności czasu kończył się słowami: „godzina czasu letniego — wynalazek XX-wieczny, którego Kochański nie znał". Reszta napisu to rachunek, który moduł wykonuje: równanie czasu, długość geograficzna Wilanowa, przesunięcie strefowe. Ten człon był twierdzeniem o przeszłości bez źródła i **wpisanie go do rejestru z powodem „wiadomo powszechnie" otworzyłoby furtkę, przez którą przeszłoby wszystko**. Był ozdobnikiem; moduł działa bez niego, a czytelnik i tak wie swoje, skoro zdanie wyżej mówi, że zegar urzędowy jest naszym punktem odniesienia. Zapora w testach pilnuje, żeby nie wrócił.

**Osiemnaście kontroli bez zastrzeżeń, 315 testów, rejestr przejrzanych ma 28 wpisów.** Wdrożenie odblokowane.

## 2026-10-13 — Cykl 74: regulamin i polityka prywatności

**Pozycja B-1 wykonana.** Cztery nowe strony — `/pl/regulamin/`, `/pl/prywatnosc/`, `/en/terms/`, `/en/privacy/` — wpięte w stopkę w obu wersjach językowych. Przy okazji stopka angielska dostała odnośniki do źródeł i rejestru zmian, których dotąd nie miała; miała je tylko polska.

**Polityka prywatności mogła powiedzieć rzecz, której mało kto może powiedzieć uczciwie, i sprawdzono to przed napisaniem.** Serwis nie ustawia ciasteczek i nie zapisuje niczego w pamięci przeglądarki — przeszukanie kodu nie znalazło ani jednego odwołania do `localStorage`, `sessionStorage` ani `document.cookie`. Nie ma analityki, kont ani formularzy.

**Ważniejsze: wczytanie strony nie powoduje żadnego połączenia z serwerem trzecim.** Sprawdzono to w zbudowanych stronach: nie ma w nich ani jednej ramki wstawionej na stałe. Ramka ze skanem powstaje dopiero w obsłudze kliknięcia i znika przy zamknięciu okna. Dopóki czytelnik nie kliknie w skan, archiwum nie wie o jego obecności. Polityka bezpieczeństwa treści wymusza to po stronie przeglądarki, bo dopuszcza ramki wyłącznie z jednego adresu. Gdyby tego nie sprawdzić, naturalne byłoby napisanie „serwis nie zbiera danych" i przemilczenie osadzeń — a osadzenie jest połączeniem i czytelnik ma prawo wiedzieć, kiedy ono następuje.

**Rozstrzygnięcie kierownika projektu dotyczące korespondencji: nadawca poprawki nie trafia do rejestru z nazwiska, chyba że sam o to poprosi.** Rejestry tego serwisu są jawne, więc rzeczowe zgłoszenie trafia do rejestru decyzji albo do agendy — ale zapisuje się w nich ustalenie i jego podstawę, nie nadawcę. Kto pisze do nieznajomego z uwagą, nie spodziewa się trafić pod nazwiskiem do publicznego dokumentu. Serwis, który prowadzi jawne rejestry, nie może robić tego cudzym kosztem — i byłoby to tym bardziej rażące, że ta sama strona chwali się polityką prywatności akapit wyżej. Podziękowanie z nazwiska zawsze można dodać później, za zgodą; odwrotnie się nie da.

**Regulamin mówi, czego serwis o sobie nie obiecuje, i mówi to mocniej niż zwykła klauzula.** Nie obiecuje, że jest wolny od błędów — przeciwnie, zakłada, że błędy w nim są, i wskazuje rejestry jako dowód, że się je naprawia. Przywołuje wprost przypadek, w którym twierdzenie stało na stronie miesiącami, zanim ktoś sięgnął do druku i okazało się nietrafne, bo to jest prawda o tym serwisie, a nie hipoteza.

**Skany należą do instytucji, nie do serwisu**, i regulamin kieruje do nich po zgodę. Osadzanie przyrządów na cudzych stronach jest dozwolone pod jednym warunkiem: osadzenie nie może usuwać oznaczeń „ze źródła" i „nasze". Bez nich przyrząd twierdzi więcej, niż wolno mu twierdzić.

**Dwa akapity trafiły do rejestru przejrzanych** — zdanie opisujące, czym serwis jest, w obu wersjach. Nazwisko Kochańskiego pada w nim jako temat strony, nie jako twierdzenie o przeszłości.

**Osiem nowych testów** (323 zamiast 315). Polityka ma wymieniać ciasteczka, pamięć przeglądarki i połączenie z archiwum; ma zawierać obietnicę nieujawniania nadawcy — ta akurat jest zaporą wokół decyzji, a nie wokół sformułowania. Regulamin ma mówić, czyje są skany i że serwis nie obiecuje bezbłędności. Obie strony mają być wpięte w stopkę.

**Zastrzeżenie, które należy się czytelnikowi tego rejestru:** teksty obu stron opisują stan faktyczny serwisu i zostały napisane po sprawdzeniu go w kodzie, a nie na podstawie wzorca. Nie są opinią prawną i nie zastępują jej tam, gdzie byłaby potrzebna.

## 2026-10-13 — Cykl 75: A3 zamknięta, licznik zrównany z rejestrem

**Rozstrzygnięcie kierownika projektu: pozycja A3 zamknięta.** Pytanie brzmiało, czy propozycja z 1659 roku dotyczyła sprężyny spiralnej regulującej balans, czy innego rozwiązania. Odpowiedź dała relacja samego autora — *Novum genus Perpendiculi*, „Acta Eruditorum" 1685, s. 428–433, z listu do redakcji z 8 sierpnia 1685. Rok 1659 dotyczy pomysłu wahadła magnetycznego obmyślonego w Moguncji; sprężyna jest w tym samym tekście datowana osobno, na około 1672; twierdzenia o pierwszeństwie wobec Huygensa nie da się utrzymać, bo autor sam się go wyrzeka. Strony poprawiono w cyklu 68, status zamknięto dziś.

**Granica odczytu zapisana razem z rozstrzygnięciem:** przeczytano warstwę tekstową skanu rocznika, bez kolacji obrazów stron. Dla zdania ciągłego to wystarcza; gdyby chodziło o tabelę albo rysunek, nie wystarczyłoby.

**Licznik cykli zrównany z rejestrem i dołożona kontrola, która tego pilnuje.** Plik `pdca/stan.json` stał na 53, a rejestr decyzji opisywał cykle do 74. Rozjazd trwał **dwadzieścia jeden cykli** i nie zauważyła go żadna z osiemnastu kontroli, bo żadna nie porównywała tych dwóch liczb. Wyszedł przy okazji czytania pliku stanu w zupełnie innej sprawie — tak samo jak większość znalezisk tego dnia.

Nowa, **dziewiętnasta kontrola `numeracja`** porównuje numer w stanie z ostatnim numerem cyklu w rejestrze i zgłasza **błąd**, nie ostrzeżenie: to liczba deterministyczna, bez miejsca na ludzki osąd. Numer cyklu pada w komunikatach commitów i w publicznym rejestrze, więc rozjechanie się tych dwóch zapisów nie jest drobiazgiem porządkowym — znaczy, że ślad pracy i jej opis mówią co innego.

**Czego świadomie nie zrobiono: nie dopisano raportów wstecz.** Raport cyklu zawiera wynik kontroli i bramki z chwili uruchomienia. Napisany po fakcie byłby rekonstrukcją podaną jako zapis — dokładnie tym zabiegiem, przed którym broni się reszta tego projektu. Zamiast tego w `pdca/cykle/` stoi notatka mówiąca wprost, że cykli 54–74 nie raportowano, dlaczego liczby się rozeszły i gdzie szukać ich opisu. **Brak jest brakiem i tak został opisany.**

**Przy okazji odnotowano, że pozycja G-2 ma odpowiedź.** Gospodarzem pobytu Kochańskiego w Cieplicach był hrabia Clary-Aldringen, a założenie, że opiekowała się nim osobna hrabina, zostało wycofane. Serwis nigdzie o hrabinie nie mówi, więc nie ma czego poprawiać — była to pozycja kwerendy, nie twierdzenie na stronie.

**Dwa nowe testy** (325 zamiast 323): kontrola numeracji ma wykrywać rozjazd i ma przepuszczać zgodność.

## 2026-12-03 — Cykl 76: wdrożenie z repozytorium

**Serwis wdraża się z repozytorium, nie z komputera.** Dotąd każdą wersję publikowano poleceniem wydanym ręcznie na jednej maszynie, po przeklejeniu wyników kontroli. Od tego cyklu wdrożenie prowadzi automat w GitHub Actions: startuje po zielonym przebiegu kontroli na gałęzi `main` i publikuje **dokładnie ten commit, który je przeszedł** — nie stan czyjegoś katalogu roboczego.

**Wdrożenie kończy się sprawdzeniem, które potrafi zawieść.** Paczka wdrożeniowa dostaje plik `/wersja.txt` z identyfikatorem commita, a automat po publikacji pyta domenę, co serwuje. Inny identyfikator albo jego brak to błąd, nie sukces. Sama odpowiedź 200 niczego nie dowodzi: serwis odpowiadał 200 także wtedy, gdy stała na nim poprzednia wersja.

**Sekret Cloudflare zna tylko krok wdrożenia.** Przebieg kontroli, uruchamiany przy każdym wypchnięciu, nie dostaje go wcale.

**Przy okazji naprawiono audyt dostępności, który kończył się błędem nie z winy stron.** Przeglądarka używana przez `pa11y-ci` nie uruchamiała się na maszynie GitHuba (piaskownica jądra), więc przebieg `build` był czerwony we wszystkich 71 przebiegach od 8 października 2026, choć strony przechodziły audyt. Nikt tego nie zauważył, bo wdrożenie nie zależało od tego przebiegu. Konfiguracja audytu przeniesiona do `.pa11yci.json`; pięć stron, zero błędów. Bez tej naprawy automat nie wdrożyłby niczego — i słusznie, bo czerwony przebieg ma blokować.

**Ręczne `npm run deploy` zostaje jako droga awaryjna**, opisana w README.

## 2026-12-03 — Cykl 77: strona „Metoda” i filtr rejestru

**Rozstrzygnięcie kierownika projektu z 3 grudnia 2026: rejestr decyzji dzieli się na dwie warstwy, a żaden wpis nie znika.** Pierwsza to nowa strona [Metoda](/pl/metoda/): pięć reguł, według których serwis rozstrzyga twierdzenia, i pięć przypadków, w których te reguły zadziałały — pierwszeństwo wobec Huygensa, wnioski strony szyfru, cel warsztatowy konstrukcji cyklometrycznej, liczba w dymku i ocena wahadła magnetycznego. Każdy przypadek stoi na tym samym przypisie, na którym stoi poprawka w przyrządzie. Druga warstwa to ten rejestr, w całości.

**Powód: dowód metody tonął w kronice warsztatu.** Rejestr urósł do ponad dwudziestu czterech tysięcy słów i był najdłuższym tekstem serwisu, dłuższym niż wszystkie przyrządy razem. Większość wpisów opisuje wygląd i kod — kroje, miganie, bębenki — a czytelnik szukający, jak serwis obchodzi się z twierdzeniami, musiał przez nie przejść.

**Filtr „tylko merytoryczne”.** Nad rejestrem stoi przełącznik, który zostawia wpisy zmieniające twierdzenie, źródło albo regułę redakcyjną — 33 z 79, licząc ten. Lista tych wpisów stoi w treści strony, nie w kodzie, żeby klasyfikacja była jawna. Bez skryptu przełącznik się nie pokazuje i strona wyświetla całość.

**Dwa akapity strony Metoda czekają na wpis do rejestru przejrzanych.** Kontrola pokrycia źródłami zgłasza je, bo niosą nazwisko, odstęp czasu i odwołanie do tekstu. Oba opisują historię serwisu, nie przeszłość, ale to orzeka kierownik projektu, nie automat.

**Siedem nowych testów** (332 zamiast 325): Metoda prowadzi do rejestru, jej przykłady mają przypisy, przy wzmiance o pierwszeństwie stoi wyrzeczenie się go przez autora, stopka prowadzi do Metody, a lista filtru wskazuje wyłącznie cykle obecne w rejestrze.

## 2026-12-03 — Cykl 78: ścieżka „W dziesięć minut”

**Rozstrzygnięcie kierownika projektu z 3 grudnia 2026: serwis ma trzy wejścia — dla czytelnika, który jest tu pierwszy raz, dla nauczyciela i dla badacza.** Ten cykl buduje pierwsze z nich. Strona [W dziesięć minut](/pl/w-10-minut/) prowadzi przez cztery przyrządy, po jednym zadaniu w każdym, a strona główna kieruje do niej zaraz pod pierwszym akapitem.

**Powód: nowy czytelnik dostawał cztery pulpity bez opowieści, która je łączy.** Biografia jest celowo poboczna, a przyrządy są osobnymi narzędziami. Ścieżka niczego nie zastępuje: mówi, od czego zacząć i co zrobić w każdym przyrządzie.

**Każde zadanie kończy się zdaniem, co w przyrządzie jest nasze.** Rachunek błędu w metrach, uproszczona trasa rejsu, szyfr przesuwający zamiast anagramu, ściana dokładnie południowa. Twierdzenia o przeszłości stoją na tych samych przypisach co w przyrządach; ścieżka nie wnosi żadnego nowego.

**Trzy nowe testy** (335 zamiast 332): ścieżka prowadzi do czterech przyrządów, każde zadanie nazywa to, co nasze, a strona główna prowadzi do ścieżki. Drugi test zadziałał od razu: zadanie przy szyfrze w pierwszym brzmieniu nie mówiło, że tarcza jest naszą rekonstrukcją.

## 2026-12-03 — Cykl 79: karty „Na lekcję”

**Drugie z trzech wejść: dla nauczyciela.** Strona [Na lekcję](/pl/na-lekcje/) ma cztery karty, po jednej do każdego przyrządu. Każda podaje cel, trzy zadania z odpowiedziami i kod osadzenia. Ścieżka „W dziesięć minut” i strona główna prowadzą do kart.

**Odpowiedzi liczbowe policzono tym samym modelem, który liczy w przyrządach,** a nie osobno, żeby uczeń zobaczył na ekranie te same wartości co w kluczu. Jedna z odpowiedzi pokazuje słabość samego modelu: słowo KOT zaszyfrowane z przesunięciem 7 łamie się błędnie, bo trzy litery to za mało dla analizy częstości. To zostaje w karcie jako zadanie, nie jako usterka.

**Karty nie wnoszą twierdzeń o przeszłości poza tymi, które stoją w przyrządach,** i przy każdej odpowiedzi opartej na naszym modelu mówią, że model jest nasz: dzisiejszy wzór na grawitację, porównanie z grubością kreski, ściana dokładnie południowa.

**Sprostowanie do cyklu 77.** Wpis mówił, że dwa akapity strony Metoda czekają na wpis do rejestru przejrzanych. Nie czekają: oba przeredagowano tak, że nie niosą już znamion twierdzenia o przeszłości (zamiast przytoczonej liczby lat jest opis, co strona podawała, a zamiast „opracowania” stoi „literatura”). Treść przypadków się nie zmieniła. Rejestr przejrzanych nie dostał nowych wpisów.

**Od tego cyklu kierownik projektu zatwierdził scalanie i wdrażanie kolejnych etapów koncepcji po zielonych kontrolach,** bez osobnej zgody na każdą stronę. Warunki ludzkie bramki GA i korespondencja z instytucjami zostają przy nim.

## 2026-12-03 — Cykl 80: „Metoda” po angielsku

**Strona [Method](/en/method/) jest przekładem strony Metoda,** z tymi samymi pięcioma regułami, pięcioma przypadkami i tymi samymi przypisami. Angielska stopka prowadzi do niej, a obie wersje są teraz parą językową, więc przełącznik języka działa w obie strony.

**Rejestr decyzji zostaje po polsku.** Strona angielska mówi to wprost przy pierwszym odsyłaczu do rejestru. Przekład dwudziestu czterech tysięcy słów kroniki nie byłby wart kosztu, a dowód metody stoi w pięciu przypadkach, które przełożono w całości.

**Przekład nie wnosi twierdzeń,** których nie ma po polsku. Dwa nowe testy (341): angielska strona ma pięć przypadków z przypisami i cytat, w którym autor wyrzeka się pierwszeństwa, a stopka prowadzi do niej.

## 2026-12-03 — Cykl 81: pierwszeństwo, którego nikt nie sprawdził

**Ze strony szyfru wypadło zdanie, że księga IX dzieła Schotta to „pierwszy systematyczny wykład zegarmistrzostwa w Europie”.** To twierdzenie o pierwszeństwie, a bramka GA2 dopuszcza takie tylko z zastrzeżeniem. Zdanie stało przy przypisie do samej [*Technica curiosa*](https://archive.org/details/gri_pgasparissch00scho/page/n826/mode/2up), a książka nie może poświadczyć, że jest pierwsza: do tego trzeba przeglądu tego, co było przed nią. Takiego przeglądu serwis nie ma. Zostało to, co widać w druku: księga IX jest wykładem zegarmistrzostwa. Tak samo w wersji angielskiej.

**Znalezione przy przeglądzie pod GA2,** czyli przy szukaniu w tekstach stron słów „pierwszy”, „przed”, „wynalazek” i ich angielskich odpowiedników. Kontrola pokrycia źródłami tego zdania nie zgłaszała, bo miało przypis. Przypis był jednak do czegoś innego niż samo pierwszeństwo. To ta sama luka, którą opisuje strona Metoda: kontrola sprawdza, czy podstawa jest, a nie, czy podpiera akurat to zdanie.

**Pełna lista miejsc do przejrzenia pod GA2** trafia do kierownika projektu jako materiał do autorecenzji. Pozostałe trafienia to wzmianki o dawnym twierdzeniu o Huygensie, opisane jako usunięte, oraz słowa „pierwszy” w znaczeniu niezwiązanym z pierwszeństwem.

## 2026-12-03 — Cykl 82: korespondencja z Leibnizem kończy się w 1698 roku

**Biografia mówiła „1691–1700” o wznowionej korespondencji z Leibnizem. Rok 1700 nie miał podstawy.** Kwerenda w akademickim wydaniu pism i listów Leibniza, przygotowana pod przyrząd „Listy”, pokazała, że ostatni znany list Kochańskiego do Leibniza nosi datę 11 czerwca 1698 roku (t. I,15, nr 410), a ostatni list Leibniza do niego 19 (29) maja 1698 roku. Spisy treści tomów z roku 1700 Kochańskiego nie wymieniają. Teraz stoi 1691–1698, z przypisem do tomu I,15, który jest w otwartym repozytorium na licencji CC BY-NC 4.0.

**Około dwudziestoletnia przerwa się zgadza:** pierwsza seria to cztery listy Kochańskiego z Pragi z lat 1670–1671, a pierwszy list po przerwie napisał on sam, 9 listopada 1691. Tego zdania nie zmieniono. Przegląd nie objął jeszcze tomu I,16 (od października 1698), więc późniejszy list nie jest wykluczony; to zostaje zapisane przy źródle.

**Inwentarz listów** (37 pozycji, 32 sprawdzone w spisach treści wydania, 5 tylko z literatury) jest materiałem roboczym przyrządu „Listy” i trafi do serwisu razem z nim.

## 2026-12-03 — Cykl 83: przyrząd „Listy”

**Piąty przyrząd z zamkniętej listy sześciu, zgodnie z rozstrzygnięciem kierownika projektu z 3 grudnia 2026: najpierw korespondencja z Leibnizem.** Strona [Listy](/pl/listy/) pokazuje na osi lat trzydzieści siedem listów: u góry pisane przez Kochańskiego, u dołu przez Leibniza, z pasem przerwy między serią praską a serią z lat dziewięćdziesiątych. Kliknięcie punktu albo przyciski pokazują, kto pisał, kiedy, skąd, o czym i gdzie list stoi w wydaniu. Wersja angielska pod [/en/letters/](/en/letters/).

**Dane siedzą w jednym pliku** (`src/_data/listy.json`) i z niego powstają zarówno punkty na osi, jak i tabela w zakładce „Skąd to wiemy”, czytelna bez skryptu. Daty stoją w dwóch postaciach: tak, jak je wydrukowano w wydaniu (ze starym i nowym stylem, np. „8./18. Januar 1692”, i z niepewnością oznaczoną przez wydawców), oraz po polsku, według nowego stylu.

**Trzydzieści dwa listy stoją w spisach treści wydania akademickiego, pięć zna tylko przegląd Dicksteina z 1896 roku.** Te pięć to punkty puste. Tom, w którym powinny stać (I,14), nie dał się otworzyć. Sprawa stoi w agendzie jako A11, razem z tym, że edycja z 2019 roku liczy 39 listów, a przyrząd 37.

**Tematy są naszym skrótem,** oznaczonym jako nasze. Ułożono je ze wstępów wydawców i z literatury, nie z lektury listów. Przy dziewiętnastu listach temat zostaje nieustalony i przyrząd mówi to wprost, zamiast zgadywać.

**Miejsca pisania z lat dziewięćdziesiątych** (Warszawa do sierpnia 1695, Teplice od grudnia 1695) podaje Dickstein; w wydaniu ich nie sprawdzano.

**Przy okazji zmieniło się zdanie na stronie głównej:** „cztery przyrządy powyżej” na „pięć przyrządów”. Ten akapit stał w rejestrze przejrzanych i po zmianie brzmienia wraca do przejrzenia przez kierownika projektu. Do tego czasu kontrola pokrycia źródłami zgłasza go jako ostrzeżenie.

**Dziewięć nowych testów i dwa poprawione** (350): dane idą w kolejności dat, każdy list z wydania ma tom, numer, stronę i odnośnik, list spoza wydania nie ma numeru, ostatni list w wydaniu to list z 11 czerwca 1698, między 1672 a 1691 nie ma żadnego listu, każdy list jest punktem i wierszem tabeli. Test paska przyrządów liczy teraz pięć przyrządów i biografię.

## 2026-12-03 — Cykl 84: przyrząd „Perpetuum mobile”; rejestr decyzji podzielony na dwie części

**Decyzja:** dochodzi szósty przyrząd, „Perpetuum mobile”, z trzema projektami ruchu wiecznego: koło z ciężarami na przegubach, pochylnia z magnesem i młyn ze śrubą Archimedesa. Koło liczy się na liczbach z opisu markiza Worcester z 1663 roku (wynalazek nr 56: czterdzieści ciężarów po pięćdziesiąt funtów, koło o średnicy czternastu stóp), cytowanego z transkrypcji Text Creation Partnership. Pochylnię i młyn omawia Wilkins w 1648 roku; serwis go streszcza, a nie cytuje, bo tekst odczytano z zaszumionej warstwy tekstowej skanu.

**Uzasadnienie:** koncepcja przewidziała perpetuum mobile jako przyrząd etapu drugiego. O maszynie samego Kochańskiego z lat teplickich żadne ze źródeł serwisu nic nie mówi poza samym faktem, który podaje opracowanie Lisiaka; dlatego przyrząd pokazuje projekty, które w jego czasach krążyły w druku, i mówi to wprost w zakładce „Skąd to wiemy”. Modele są oznaczone jako nasze: liczą dzisiejszą mechaniką to, co autorzy opisali słowami. Każdy przegrywa z powodu, który podawali już autorzy z epoki: w kole momenty obu stron różnią się o mniej niż dwa procent i na obrocie dają pracę zerową; magnes dość silny, by wciągnąć kulę, trzyma ją przy otworze; śruba nie podnosi więcej wody, niż spadło na koło. Testy pilnują tych trzech wyników, a nie liczb wpisanych na sztywno.

**Skutek:** nowe wpisy w wykazie źródeł (Worcester 1663, Wilkins 1648), pozycja A12 w agendzie (kolacja Wilkinsa z obrazem stron, maszyna Solskiego u Schotta, list Kochańskiego z 18 kwietnia 1696 roku), zdanie wstępu strony głównej mówi o sześciu przyrządach. Rejestr decyzji w jednym kawałku przekroczył budżet wagi strony, więc wpisy do cyklu 59 przeniesiono bez zmian na osobną stronę archiwum; obie części prowadzą do siebie, a każda ma własny filtr wpisów merytorycznych. Przy trzech wzmiankach o drukach, których pierwsze odesłanie do skanu zostało w archiwum, dodano odnośnik w obecnej części.

## 2026-12-03 — Cykl 85: karty „Na lekcję” dla Listów i Perpetuum mobile

**Decyzja:** strona „Na lekcję” ma sześć kart zamiast czterech. Karta do Listów jest lekcją historii o krytyce źródła: liczenie listów, najdłuższa przerwa w zachowanej korespondencji i różnica między listem wydanym a znanym z literatury. Karta do Perpetuum mobile jest lekcją fizyki o pracy, momencie siły i zasadzie zachowania energii.

**Uzasadnienie:** koncepcja przewidziała karty dla wszystkich przyrządów. W karcie do Listów odpowiedź na pytanie o przerwę mówi wprost, że luka w zachowanym zbiorze nie dowodzi milczenia; tego oś nie rozstrzyga. W karcie do Perpetuum mobile próg siły magnesu podano na umownej skali przyrządu i tak go nazwano.

**Skutek:** wszystkie liczby w odpowiedziach sprawdza test na danych i modelu przyrządów: 37 listów (24 i 13), pięć listów tylko z literatury, przerwa około dwudziestu lat, praca około 950 J, 42 i 32 procent wody, próg magnesu 32.

## 2026-12-03 — Cykl 86: przegląd korespondencji z 1896 roku już nie „pierwszy”

**Decyzja:** w zakładce „Skąd to wiemy” przyrządu „Listy” przegląd korespondencji Kochańskiego z Leibnizem z 1896 roku nie jest już nazywany pierwszym, tylko ogłoszonym w 1896 roku. Tak samo w wersji angielskiej.

**Uzasadnienie:** przegląd stron pod kątem twierdzeń o pierwszeństwie (bramka GA2) znalazł to słowo jako ostatnie bez pokrycia. Żeby nazwać przegląd pierwszym, trzeba wiedzieć, co ogłoszono przed nim, a takiego zestawienia serwis nie ma. Sam przypis poświadcza tylko, że przegląd istnieje i co podaje.

**Skutek:** na stronach serwisu nie zostało twierdzenie o pierwszeństwie bez zastrzeżenia. Jedyne, które stoi, dotyczy wahadła i stoi razem z wyrzeczeniem się pierwszeństwa przez samego autora.

## 2026-12-03 — Cykl 87: warunek GA2 spełniony; wstęp strony głównej przejrzany

**Rozstrzygnięcie kierownika projektu: warunek GA2 bramki wydania jest spełniony.** Warunek brzmi: żadne twierdzenie o pierwszeństwie bez zastrzeżenia. Podstawą jest przegląd stron polskich i angielskich pod kątem słów o pierwszeństwie; trzy takie twierdzenia poprawiono wcześniej (cykle 68, 81 i 86), a jedyne, które zostało, stoi na stronie wahadła razem z wyrzeczeniem się pierwszeństwa przez samego autora.

**Rozstrzygnięcie kierownika projektu: wstęp strony głównej stoi bez przypisu.** Akapit zmienił się tylko w liczbie przyrządów, z pięciu na sześć, i tak jak w poprzednim brzmieniu jest naszym odczytaniem pracy Kochańskiego, nazwanym w samym zdaniu. Orzeczenie wpisano dla wersji polskiej i angielskiej, a wpisy dla poprzedniego brzmienia usunięto.

**Skutek:** z warunków ludzkich bramki otwarty zostaje tylko GA1, akceptacja całości tekstu przez redaktora merytorycznego, zamykana jawną autorecenzją. Oznaczenie wersji demonstracyjnej zostaje na stronach do zamknięcia GA1.

## 2026-12-03 — Cykl 88: wersja 1.0

**Rozstrzygnięcie kierownika projektu: warunek GA1 bramki wydania jest spełniony.** Warunek brzmi: redaktor merytoryczny zaakceptował całość tekstu. Projekt nie ma zewnętrznego redaktora, więc kierownik projektu postanowił zamknąć go jawną autorecenzją. Przygotowano do niej listę czternastu stron z tym, na co zwrócić uwagę przy każdej, oraz wykaz znanych słabych miejsc. Kierownik projektu potwierdził GA1 i GA2 3 grudnia 2026 roku słowami: „Potwierdzam GA1 i GA2”.

**Decyzja:** serwis wychodzi z wersji demonstracyjnej 0.9 jako wersja 1.0. Linia statusu na każdej stronie zostaje, bo wymaga jej warunek GA5, ale mówi teraz o wersji 1.0 i o tym, że części oznaczone jako nasze są rekonstrukcją i mogą się zmienić. Tak samo zmieniono zdanie na stronie głównej i w regulaminie. Rejestr zmian dostał wpis o wersji 1.0.

**Uzasadnienie:** kierownik projektu postanowił wcześniej, że oznaczenie wersji demonstracyjnej schodzi dopiero po zamknięciu GA1. Wszystkie piętnaście warunków bramki jest teraz spełnionych. Pytania otwarte z agendy nie blokują wydania, bo każde stoi przy stronie, której dotyczy.

**Skutek:** wersja 1.0 na wszystkich stronach. Następne w koncepcji: etap 4 (Wilanów, fundacja, biogram dla Patrona) oraz pytania otwarte A10, A11 i A12, do których potrzebny jest dostęp do skanów.

## 2026-12-03 — Cykl 89: Wilkins cytowany z obrazu stron

**Decyzja:** w zakładce „Skąd to wiemy” przyrządu „Perpetuum mobile” trzy streszczenia z Wilkinsa zastąpiono cytatami ze stronami: zarzut wobec pochylni z magnesem (s. 262), uznanie koła z ciężarami za złudne i rachunek, z którego wychodzi równowaga obu stron (s. 271–272), oraz wynik próby młyna ze śrubą (s. 288). Tak samo w wersji angielskiej.

**Uzasadnienie:** dotąd tekst znany był tylko z zaszumionej warstwy tekstowej skanu, więc serwis streszczał zamiast cytować. Teraz porównano go z obrazem stron 258–262, 268–273 i 288 egzemplarza Wellcome Collection. Streszczenia zgadzały się z drukiem co do sensu. Doprecyzowano jedno: przy pochylni Wilkins pisze, że silny magnes przyciągnie kulę do siebie i nie pozwoli jej wpaść w otwór, a nie, że zatrzyma ją przy otworze.

**Skutek:** wpis Wilkinsa w wykazie źródeł podaje, które strony porównano. Pozycja A12 agendy przechodzi w stan „w toku”: zostają maszyna Solskiego u Schotta i list Kochańskiego z 18 kwietnia 1696 roku.
