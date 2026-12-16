// Repertuar znaków serwisu i nazwy plików krojów. Osobny moduł bez zależności,
// bo korzysta z niego i generator krojów, i kontrola — a ta nie powinna
// wciągać biblioteki do obcinania fontów tylko po to, żeby policzyć pliki.

// Łacinka polska i angielska, cyfry, interpunkcja typograficzna oraz znaki
// działań używane w opisach. Znak „½" dopisany w cyklu 52: pada w cytacie
// z relacji Richera i cytatu nie wolno przepisać inaczej, niż stoi w druku. Kontrola „kroje" sprawdza, czy na zbudowanych
// Ligatury „Æ" i „æ" dopisane w cyklu 61 z tego samego powodu: tak stoi
// w tytule rozprawy Kochańskiego z 1685 roku i w nagłówku nad konstrukcją.
// Znak „ß" dopisany w cyklu 93: stoi w tytule książki Bechera z 1682 roku
// („Närrische Weißheit”), cytowanej w agendzie.
// Kontrola „kroje" sprawdza, czy na zbudowanych
// stronach nie pojawił się znak spoza tej listy.
export const ZNAKI = [
  " !\"#$%&'()*+,-./0123456789:;<=>?@",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`",
  "abcdefghijklmnopqrstuvwxyz{|}~",
  "ĄĆĘŁŃÓŚŹŻąćęłńóśźż",
  "č",
  "ÀÁÂÄÇÈÉÊËÎÏÔÖÙÛÜàáâäçèéêëîïôöùûü",
  "°±·×÷µ−≈≠≤≥½Ææß",
  "–—‘’‚“”„†‡…§¶",
  "←→↑↓π"
].join("");

export const KATALOG = "src/assets/fonts";
export const RODZINY = ["EBGaramond", "EBGaramond-Italic", "IBMPlexMono"];
export const ZAKRESY = ["latin", "latin-ext"];
export const PLIK_CSS = "src/assets/css/fonty.css";
// Spis wygenerowanych plików trafia do danych serwisu, żeby układ mógł
// zamówić wstępne pobranie krojów po nazwie z odciskiem treści.
export const PLIK_SPIS = "src/_data/kroje.json";

// Znaki spoza zakresów łacińskich fontsource nie mają glifów w żadnym z dwóch
// plików i renderują się krojem zastępczym. To świadoma zgoda, nie przeoczenie:
// idzie o pojedyncze symbole we wzorach i strzałki w nawigacji.
// Znak „θ” dopisany w cyklu 128: oznacza kąt linijki we wzorze przyrządu
// „Dwie średnie” i stoi wyłącznie w MathML.
// Znak minut kątowych „′” dopisany w cyklu 144: azymut ściany zegara
// wilanowskiego podajemy tak, jak zapisał go Przypkowski (3°28′).
// Znak sekund kątowych „″” dopisany w cyklu 148: odległości na tarczy Słońca
// w przyrządzie Merkury.
export const POZA_KROJEM = "π≈←→↑↓≠≤≥×÷±θ′″";
