# Plan etapu 1: Rdzeń, system wtyczek, rysowanie, tło, multimedia

| Pole | Wartość |
|---|---|
| Status planu | **ZATWIERDZONY** (2026-11-01, właściciel) |
| Wersja dokumentacji | 1.1 |
| Data utworzenia | 2026-11-01 |
| Gałąź | `etap-1` |
| Wersja po zamknięciu | `v0.1.0` |

**Zasady planu**
- ID może być realizowane w kilku krokach. Status `ZAIMPL.` dostaje dopiero w kroku, w którym spełnione są wszystkie jego kryteria (kolumna „Krok” w sekcji 1 wskazuje ten krok).
- Od kroku 1.5 (zapis lekcji) każdy nowy rodzaj elementu musi mieć test zapisu i odczytu (round-trip) oraz obsługę cofania. To kryterium dziedziczone, niepowtarzane przy każdym ID.
- Parametry domyślne z tabeli D (sekcja 7) wymagają zatwierdzenia razem z planem.

## 1. Zakres
Etap 1 obejmuje 73 wymagania (sekcja 10 dokumentacji: PLAT, WEJ, WAR, RYS, TLO, OBS, MM, UI, DAN, INT, NF). Lista zgodna z `docs/MACIERZ.md`. Wykluczenia WYK-01–05 obowiązują i są sprawdzane przez audytora.

| ID | Wymaganie (skrót) | Krok |
|---|---|---|
| PLAT-01 | Windows | 1.0 → 1.14 |
| PLAT-02 | Linux | 1.0 → 1.14 |
| PLAT-03 | Android | 1.0 → 1.14 |
| WEJ-01 | Tablet z Androidem i rysikiem | 1.4 |
| WEJ-02 | Tablet graficzny | 1.4 |
| WEJ-03 | Ekran dotykowy | 1.4 |
| WEJ-04 | Mysz i klawiatura | 1.4 |
| WEJ-05 | Nacisk, nachylenie, gumka rysika | 1.4 |
| WEJ-06 | Odrzucanie dotyku dłoni | 1.4 |
| WAR-01 | Wiele warstw nałożonych | 1.2 |
| WAR-02 | Ukrywanie/pokazywanie | 1.3 |
| WAR-03 | Blokowanie | 1.3 |
| WAR-04 | Kolejność | 1.3 |
| WAR-05 | Przezroczystość | 1.3 |
| WAR-06 | Izolacja warstw | 1.2 → 1.6 (P16) |
| WAR-07 | Wybór instalowanych warstw | 1.13 |
| WAR-08 | Dodawanie bez reinstalacji | 1.13 |
| WAR-09 | Instalacja z pliku | 1.13 |
| WAR-10 | Katalog online | 1.13 |
| WAR-11 | Niezależne wersje i aktualizacje | 1.13 |
| WAR-12 | Stabilne API wtyczek | 1.2 → 1.13 |
| RYS-01 | Pióro z naciskiem | 1.4 |
| RYS-02 | Zakreślacz | 1.4 |
| RYS-03 | Gumka: cała kreska | 1.6 |
| RYS-04 | Gumka: fragment | 1.6 |
| RYS-05 | Figury | 1.7 |
| RYS-06 | Linijka | 1.7 |
| RYS-07 | Ekierka | 1.7 |
| RYS-08 | Kątomierz | 1.7 |
| RYS-09 | Cyrkiel | 1.7 |
| RYS-10 | Układ współrzędnych | 1.7 |
| RYS-11 | Oś liczbowa | 1.7 |
| RYS-12 | Wskaźnik laserowy | 1.6 |
| RYS-13 | Tekst | 1.6 |
| RYS-14 | Zaznaczanie i edycja | 1.6 |
| TLO-01 | Jednolity kolor | 1.8 |
| TLO-02 | Przezroczyste (Windows/Linux) | 1.10 |
| TLO-03 | Przezroczyste (Android) | 1.10 |
| TLO-04 | Kratka | 1.8 |
| TLO-05 | Linie | 1.8 |
| TLO-06 | Papier milimetrowy | 1.8 |
| TLO-07 | Układ współrzędnych | 1.8 |
| TLO-08 | Własny obraz | 1.8 |
| OBS-01 | Nieskończone płótno | 1.8 |
| OBS-02 | Tryb stron | 1.8 |
| MM-01 | PNG, JPG, SVG, GIF | 1.9 |
| MM-02 | MP4 | 1.9 |
| MM-03 | MP3, WAV | 1.9 |
| MM-04 | PDF | 1.9 |
| MM-05 | YouTube | 1.10 |
| MM-06 | Transformacje | 1.9 |
| MM-07 | Sterowanie odtwarzaniem | 1.9 |
| MM-08 | Rysowanie po multimediach | 1.9 |
| MM-09 | Zrzut fragmentu ekranu | 1.10 |
| UI-01 | Język PL/EN | 1.0 → 1.11 |
| UI-02 | Motywy | 1.0 → 1.11 |
| UI-03 | Szybki pasek | 1.12 |
| UI-04 | Skróty klawiszowe | 1.12 |
| UI-05 | Tryb standardowy | 1.12 |
| UI-06 | Tryb prezentacji | 1.12 |
| UI-07 | Jeden ekran | 1.12 |
| UI-08 | Dwa monitory | 1.12 |
| DAN-01 | Zapis lekcji | 1.5 |
| DAN-02 | Autozapis | 1.5 |
| DAN-03 | Cofanie/ponawianie | 1.3 |
| DAN-04 | Eksport PDF | 1.11 |
| DAN-05 | Eksport PNG | 1.11 |
| INT-01 | Udostępnianie ekranu | 1.12 |
| NF-01 | GPL-3.0, licencje | 1.0 → 1.14 |
| NF-02 | Wydania na GitHubie | 1.14 |
| NF-03 | Płynność na sprzęcie docelowym | 1.14 |
| NF-04 | Brak opóźnienia rysowania | 1.4 |
| NF-05 | Offline | 1.14 |

**Zadania techniczne**

| Zadanie | Służy | Krok |
|---|---|---|
| T1 Szkielet Tauri 2 + Svelte 5 + TypeScript (strict) + Vite, monorepo pnpm | PLAT-01–03 | 1.0 |
| T2 Lint i formatowanie: ESLint (z regułami granic modułów), Prettier, svelte-check, clippy, rustfmt | WAR-12, wszystkie | 1.0 |
| T3 Testy: Vitest (jednostkowe), Playwright (frontend z atrapą API Tauri), cargo test, test dymny aplikacji przez tauri-driver | wszystkie | 1.0 |
| T4 CI GitHub Actions: kontrole + build Windows, Linux, Android przy każdym pushu | PLAT-01–03 | 1.0 |
| T5 Automatyczna kontrola licencji w CI (license-checker, cargo-deny) | NF-01 | 1.0 |
| T6 Infrastruktura tłumaczeń i motywów (tokeny kolorów) | UI-01, UI-02 | 1.0 |
| T7 Prototypy ryzyk technicznych (sekcja 6) z wnioskami w ADR | TLO-02, TLO-03, MM-02, MM-05, MM-09, WEJ-02, NF-04 | 1.1 |
| T8 Dokumentacja API wtyczek w `docs/api/` | WAR-12 | 1.2 → 1.13 |
| T9 Wtyczka testowa (fixture) do testów API i instalacji | WAR-06, WAR-08–12 | 1.2, 1.13 |
| T10 Instrumentacja wydajności i benchmarki | NF-03, NF-04 | 1.4, 1.14 |
| T11 Repozytorium GitHub, sekrety CI, klucz podpisu Androida (wymaga właściciela) | NF-02 | 1.14 |

## 2. Kryteria akceptacji
**[A]** test automatyczny, **[R]** test ręczny (numery testów ręcznych w sekcji 5).

### Platformy
**PLAT-01 Windows**
- K1 [A] CI buduje instalator NSIS (.exe) i MSI dla Windows x64 przy każdym pushu na `etap-1`.
- K2 [R] Instalacja i uruchomienie na Windows 10 i 11 x64; wszystkie testy ręczne oznaczone „Win” zaliczone (R01).

**PLAT-02 Linux**
- K1 [A] CI buduje AppImage i .deb (baza Ubuntu 22.04).
- K2 [R] Uruchomienie na dystrybucji właściciela (P12); testy ręczne „Lin” zaliczone (R02).

**PLAT-03 Android**
- K1 [A] CI buduje APK (arm64-v8a) i przechodzi testy jednostkowe części Kotlin/Rust.
- K2 [R] Instalacja na tablecie właściciela z Androidem w wersji minimalnej (P12) lub nowszej; testy ręczne „And” zaliczone (R03).

### Wejście
**WEJ-01 Tablet z Androidem i rysikiem**
- K1 [A] Potok wejścia rozpoznaje `pointerType` pen / touch / mouse i kieruje zdarzenia do aktywnego narzędzia (testy na zdarzeniach syntetycznych).
- K2 [R] Na tablecie z Androidem rysik rysuje kreskę bez przerw i skoków przy szybkim pisaniu (R10; test zastępczy według P33).

**WEJ-02 Tablet graficzny**
- K1 [R] Tablet graficzny na Windows i Linux rysuje z naciskiem; przyciski rysika działają zgodnie z D4 (R11). Test na jednym dowolnym tablecie Wacom; na Windows z włączoną opcją Windows Ink w sterowniku (P32).

**WEJ-03 Ekran dotykowy**
- K1 [A] Jeden palec rysuje aktywnym narzędziem, dopóki w sesji nie użyto rysika (D4).
- K2 [A] Dwa palce: przesuwanie i powiększanie (pinch), bez rysowania.
- K3 [R] Ekran dotykowy tabletu z Androidem: rysowanie, gesty (R12). Dotyk na Windows opisany w dokumentacji wydania (krok 1.14) jako niesprawdzony na prawdziwym urządzeniu, chyba że R12 wykonano także na nim (P23).

**WEJ-04 Mysz i klawiatura**
- K1 [A] Lewy przycisk używa narzędzia; kółko przewija; Ctrl + kółko powiększa; środkowy przycisk lub Spacja + przeciągnięcie przesuwa widok.
- K2 [A] Każde narzędzie etapu jest dostępne i używalne bez rysika i ekranu dotykowego (test e2e myszą).

**WEJ-05 Nacisk, nachylenie, gumka rysika**
- K1 [A] Przy nacisku 1,0 grubość kreski pióra wynosi ≥ 2× grubości przy nacisku 0,25.
- K2 [A] Urządzenie bez nacisku (mysz, stała wartość 0,5) rysuje kreską o grubości nominalnej.
- K3 [A] Zdarzenie z końcówki gumki (`buttons & 32`) przełącza na gumkę na czas kontaktu i wraca do poprzedniego narzędzia.
- K4 [A] Nachylenie zgodnie z D2.
- K5 [R] Nacisk i gumka rysika na tablecie Android i tablecie graficznym (R10, R11; Android: test zastępczy według P33).

**WEJ-06 Odrzucanie dotyku dłoni**
- K1 [A] Zdarzenia touch są ignorowane do rysowania, gdy rysik jest w kontakcie, w zasięgu (hover) albo do 500 ms od jego ostatniego zdarzenia.
- K2 [A] Po pierwszym użyciu rysika w sesji pojedynczy palec nie rysuje (tylko gesty), zgodnie z D4.
- K3 [R] 1 minuta pisania na tablecie z dłonią opartą o ekran: 0 przypadkowych kresek (R13; test zastępczy według P33).

### System warstw
**WAR-01 Wiele warstw**
- K1 [A] Dokument przechowuje uporządkowaną listę warstw; renderowanie odpowiada kolejności (test z trzema warstwami: tło, multimedia, rysunkowa).
- K2 [A] Elementy wszystkich widocznych warstw są wyświetlane jednocześnie, wspólnie przesuwane i powiększane.
- K3 [A] Liczba instancji warstw jednego typu zgodnie z odpowiedzią P3.

**WAR-02 Ukrywanie/pokazywanie**
- K1 [A] Ukryta warstwa nie jest renderowana i nie przyjmuje wejścia.
- K2 [A] Stan widoczności jest zapisywany w lekcji.

**WAR-03 Blokowanie**
- K1 [A] Na zablokowanej warstwie żadne narzędzie nie tworzy, nie zmienia ani nie usuwa elementów (test każdego narzędzia warstwy).
- K2 [A] Panel warstw pokazuje stan blokady; stan zapisywany w lekcji.

**WAR-04 Kolejność**
- K1 [A] Zmiana kolejności przyciskami i przeciąganiem w panelu warstw zmienia kolejność renderowania.
- K2 [A] Stan zapisywany w lekcji; obsługa cofania zgodnie z D12.

**WAR-05 Przezroczystość**
- K1 [A] Suwak 0–100 % (krok 5 %) zmienia krycie całej warstwy.
- K2 [A] Stan zapisywany w lekcji; obsługa cofania zgodnie z D12.

**WAR-06 Izolacja warstw**
- K1 [A] Gumka (oba tryby) i zaznaczanie na warstwie rysunkowej nie zmieniają danych warstw tła i multimediów (porównanie serializacji przed i po).
- K2 [A] Narzędzie działa wyłącznie na aktywnej warstwie swojego typu. API nie daje wtyczce dostępu do zapisu danych innej warstwy (próba kończy się błędem).
- K3 [A] Wyjątek we wtyczce nie zatrzymuje programu: warstwa zostaje oznaczona jako uszkodzona, pozostałe działają, dane warstwy nie są tracone przy zapisie.

**WAR-07 Wybór instalowanych warstw**
- K1 [A] Przy pierwszym uruchomieniu kreator wyboru warstw (zgodnie z P1), z opisami warstw.
- K2 [A] Ustawienia → Warstwy: włączanie, wyłączanie i odinstalowanie warstw (z wyjątkiem obowiązkowych, P2).
- K3 [A] Lekcja zawierająca warstwę niezainstalowaną otwiera się, warstwa jest oznaczona „brak wtyczki” z propozycją instalacji, a jej dane zostają zachowane przy zapisie.

**WAR-08 Dodawanie bez reinstalacji**
- K1 [A] Zainstalowana warstwa jest dostępna w bieżącej sesji bez restartu programu i bez reinstalacji.

**WAR-09 Instalacja z pliku**
- K1 [A] Instalacja z pakietu `.tablica-warstwa`: walidacja manifestu, zgodności wersji API i struktury; błędny pakiet daje czytelny komunikat i nic nie instaluje.
- K2 [A] Przed instalacją z pliku pojawia się ostrzeżenie o niezweryfikowanym źródle (P14).
- K3 [A] Odinstalowanie usuwa pliki wtyczki, nie usuwa danych w lekcjach.

**WAR-10 Katalog online**
- K1 [A] Katalog pobiera indeks z repozytorium GitHub (adres z P13, konfigurowalny), pokazuje nazwę, opis, wersję i stan (zainstalowana / dostępna aktualizacja).
- K2 [A] Instalacja i aktualizacja jednym kliknięciem; suma SHA-256 pakietu jest weryfikowana z indeksem, niezgodność przerywa instalację.
- K3 [A] Brak internetu: komunikat w katalogu, reszta programu działa.

**WAR-11 Niezależne wersje**
- K1 [A] Manifest każdej warstwy zawiera wersję SemVer i wymaganą wersję API.
- K2 [A] Aktualizacja jednej warstwy nie zmienia plików innych warstw.
- K3 [A] Lekcja zapisuje wersje użytych wtyczek; nowsza wersja wtyczki migruje dane starszej (hook `migrate`) i ma test migracji.
- K4 [A] Sprawdzanie dostępnych aktualizacji zgodnie z D13.

**WAR-12 Stabilne API wtyczek**
- K1 [A] API v1 jest opisane w `docs/api/` (dokumentacja generowana z typów + przewodnik „Jak napisać warstwę”).
- K2 [A] Warstwy wbudowane (rysunkowa, tło, multimedia) korzystają wyłącznie z pakietu `@tablica/plugin-api`; reguła lint blokuje inne importy z rdzenia.
- K3 [A] Wtyczka testowa napisana wyłącznie według dokumentacji API rejestruje narzędzie, panel, skrót, tłumaczenia, serializację i polecenia cofania; testy przechodzą.
- K4 [A] Wtyczka z niezgodną wersją główną API nie jest ładowana; użytkownik dostaje komunikat.

### Warstwa rysunkowa
**RYS-01 Pióro**
- K1 [A] Grubość kreski zależy od nacisku zgodnie z WEJ-05.
- K2 [A] Wybór koloru: paleta ≥ 12 kolorów + dowolny kolor (hex/próbnik); grubość: ≥ 5 wartości gotowych + suwak 1–50 px.
- K3 [A] Kreska jest wygładzana (algorytm obrysu z naciskiem); test porównawczy z wzorcem obrazu.
- K4 [R] Pisanie odręczne jest czytelne i płynne na każdej platformie (R10–R12).

**RYS-02 Zakreślacz**
- K1 [A] Krycie 40 %, stała grubość (bez nacisku), nakładające się fragmenty jednej kreski nie ciemnieją.
- K2 [A] Tryb mieszania „multiply”: tekst i kreski pod zakreśleniem pozostają czytelne (test obrazu).

**RYS-03 Gumka: cała kreska**
- K1 [A] Dotknięcie kreski gumką usuwa całą kreskę (tolerancja trafienia 8 px ekranu).
- K2 [A] Jedno przeciągnięcie gumką = jedna operacja cofania, niezależnie od liczby usuniętych kresek.

**RYS-04 Gumka: fragment**
- K1 [A] Gumka wycina część kreski pod sobą; pozostałe fragmenty stają się niezależnymi kreskami.
- K2 [A] Rozmiar gumki: ≥ 3 wartości gotowe.
- K3 [A] Cofnięcie przywraca oryginalną kreskę.

**RYS-05 Figury**
- K1 [A] Linia, strzałka (grot na jednym lub obu końcach), prostokąt, okrąg/elipsa, wielokąt (wierzchołki kliknięciami, zamknięcie kliknięciem w pierwszy punkt lub dwuklikiem).
- K2 [A] Shift: przyciąganie kątów co 15°, kwadrat, koło.
- K3 [A] Kolor i grubość konturu, wypełnienie (brak / kolor).
- K4 [A] Figura po narysowaniu ma uchwyty edycji wierzchołków i rozmiaru.

**RYS-06 Linijka**
- K1 [A] Podziałka w cm i mm zgodnie z D14, skalowana z powiększeniem.
- K2 [A] Przesuwanie i obracanie (uchwyt, dwa palce), z wyświetlaniem kąta; Shift: obrót co 15°.
- K3 [A] Kreska pióra prowadzona w odległości < 20 px od krawędzi przyciąga się do krawędzi i jest prosta.
- K4 [A] Wstawianie i chowanie przyrządu nie zmienia dokumentu (przyrząd nie jest elementem lekcji).

**RYS-07 Ekierka**
- K1 [A] Dwa warianty: 45°-45°-90° i 30°-60°-90°, z podziałką wzdłuż przyprostokątnych.
- K2 [A] Przesuwanie i obracanie jak RYS-06 K2; rysowanie wzdłuż każdej krawędzi jak RYS-06 K3.

**RYS-08 Kątomierz**
- K1 [A] Kątomierz 180° z podziałką co 1°, przesuwanie i obracanie.
- K2 [A] Pomiar kąta: dwa przeciągane ramiona, odczyt z dokładnością do 1°.
- K3 [A] Rysowanie łuku piórem wzdłuż krawędzi kątomierza.

**RYS-09 Cyrkiel**
- K1 [A] Ustawienie środka (nóżka) i promienia (rozwarcie) z odczytem promienia w cm.
- K2 [A] Obrót cyrkla rysuje łuk lub pełny okrąg aktualnym kolorem i grubością pióra.

**RYS-10 Układ współrzędnych**
- K1 [A] Wstawiany obiekt: osie X i Y, podziałka z etykietami, zakres regulowany (domyślnie −10…10), opcjonalna siatka, opisy osi edytowalne.
- K2 [A] Obiekt można przesuwać i skalować (RYS-14).

**RYS-11 Oś liczbowa**
- K1 [A] Zakres i krok podziałki regulowane, etykiety liczbowe.
- K2 [A] Zaznaczanie punktów i przedziałów z końcami otwartymi/zamkniętymi (D15).

**RYS-12 Wskaźnik laserowy**
- K1 [A] Ślad zanika płynnie po czasie z D1; nie trafia do dokumentu ani historii cofania.
- K2 [A] Ślad jest widoczny w trybie prezentacji i w oknie tablicy w trybie dwóch monitorów.

**RYS-13 Tekst**
- K1 [A] Kliknięcie tworzy pole tekstowe; obsługa polskich znaków i klawiatury ekranowej Androida.
- K2 [A] Rozmiar czcionki, kolor, pogrubienie, kursywa.
- K3 [A] Dwuklik / podwójne stuknięcie otwiera ponowną edycję.

**RYS-14 Zaznaczanie i edycja**
- K1 [A] Zaznaczanie kliknięciem, prostokątem i lassem; Shift dodaje do zaznaczenia.
- K2 [A] Przesuwanie, skalowanie (uchwyty; Shift = proporcjonalnie) i usuwanie (Delete / przycisk).
- K3 [A] Każda operacja to jeden krok cofania.
- K4 [A] Zaznaczanie działa na kreskach, figurach, tekście, układzie współrzędnych i osi liczbowej aktywnej warstwy.

### Tło i obszar tablicy
**TLO-01 Jednolity kolor**
- K1 [A] Dowolny kolor tła (paleta + hex/próbnik); kolor tła i kolor linii wzoru (TLO-04–07) ustawiane niezależnie.
- K2 [A] Ustawienie zapisywane w lekcji (zakres: lekcja / strona zgodnie z D16).

**TLO-02 Przezroczyste (Windows, Linux)**
- K1 [R] Tło przezroczyste: przez okno widać pulpit i programy, rysunki pozostają widoczne (R20).
- K2 [R] Tryb przepuszczania: kliknięcia, przewijanie i klawiatura trafiają do programu pod spodem; rysunki widoczne (R21).
- K3 [A] Przełączanie trybów skrótem (D9) i przyciskiem na pływającym mini-pasku, który pozostaje klikalny w trybie przepuszczania.
- K4 [R] Udostępnianie całego ekranu pokazuje rysunki nad programami (R22).
- K5 [R] Linux: działanie zgodne z wynikiem prototypu (krok 1.1) i odpowiedzią P12; ograniczenia (np. Wayland) opisane w ADR i komunikowane użytkownikowi.

**TLO-03 Przezroczyste (Android)**
- K1 [R] Wybór tła przezroczystego uruchamia zrzut ekranu (zgoda systemowa MediaProjection, przebieg wg D17), a zrzut staje się tłem bieżącego widoku lub strony (R23).
- K2 [A] Zrzut jest zapisywany w pliku lekcji.

**TLO-04 Kratka**
- K1 [A] Rozmiar oczka regulowany (domyślnie 5 mm wg D14), kolor linii.
- K2 [A] Wzór skaluje się z powiększeniem i jest nieskończony w trybie płótna.

**TLO-05 Linie**
- K1 [A] Odstęp linii regulowany; opcjonalny margines pionowy.

**TLO-06 Papier milimetrowy**
- K1 [A] Linie co 1 mm, wyróżnione co 5 mm i co 10 mm (trzy grubości).

**TLO-07 Układ współrzędnych (tło)**
- K1 [A] Osie przez punkt (0,0), podziałka z etykietami, siatka, regulowana jednostka podziałki.

**TLO-08 Własny obraz**
- K1 [A] PNG, JPG, SVG; tryby: rozciągnij, dopasuj, wypełnij, kafelki, środek.
- K2 [A] Obraz osadzony w pliku lekcji.

**OBS-01 Nieskończone płótno**
- K1 [A] Przesuwanie bez ograniczeń (test: ±1 000 000 px bez błędów renderowania); powiększenie zgodnie z D5.
- K2 [A] Przyciski: „100 %”, „pokaż całość”.

**OBS-02 Tryb stron**
- K1 [A] Strony w formacie z P7; przejście do następnej/poprzedniej przyciskami i skrótami (PgDn/PgUp).
- K2 [A] Dodawanie stron; zarządzanie stronami zgodnie z D16 (panel miniatur).
- K3 [A] Tryb lekcji wybierany przy tworzeniu; przełączanie zgodnie z P6.

### Multimedia
**MM-01 Grafika**
- K1 [A] Wstawianie PNG, JPG, SVG i GIF: okno wyboru pliku, przeciągnij-i-upuść, wklejanie ze schowka (Ctrl+V); animowany GIF się odtwarza.
- K2 [A] Pliki osadzone w pliku lekcji (lekcja przenośna między komputerami).

**MM-02 Wideo MP4**
- K1 [A] Wstawianie i odtwarzanie MP4 (H.264/AAC).
- K2 [R] Odtwarzanie na Windows, Linux i Android (R30).
- K3 [A] Osadzanie lub linkowanie zgodnie z P10.

**MM-03 Dźwięk**
- K1 [A] Wstawianie MP3 i WAV jako element z kontrolkami odtwarzania.

**MM-04 PDF**
- K1 [A] Import PDF z wyborem stron: strona jako obiekt na tablicy albo jako tło stron lekcji (w trybie stron każda strona PDF → nowa strona lekcji).
- K2 [A] Strona PDF ostra przy powiększeniu do 400 % (ponowne renderowanie przy zmianie powiększenia).
- K3 [A] Import 50-stronicowego PDF trwa ≤ 10 s na sprzęcie referencyjnym (pomiar w benchmarku).

**MM-05 YouTube**
- K1 [A] Wklejenie linku (youtube.com/watch, youtu.be, shorts) tworzy osadzony odtwarzacz.
- K2 [A] Bez internetu: element pokazuje miniaturę zastępczą i komunikat; reszta programu działa.
- K3 [R] Odtwarzanie na Windows, Linux i Android (R31).

**MM-06 Transformacje**
- K1 [A] Przesuwanie, skalowanie (domyślnie proporcjonalne), obracanie (Shift: co 15°) wszystkich elementów multimedialnych.
- K2 [A] Kadrowanie nieniszczące obrazów, stron PDF i wideo (oryginał zachowany, kadr odwracalny).

**MM-07 Sterowanie odtwarzaniem**
- K1 [A] Start, pauza, przewijanie, głośność dla wideo, dźwięku i YouTube; Spacja steruje zaznaczonym elementem.

**MM-08 Rysowanie po multimediach**
- K1 [A] Kreski nad obrazem, PDF i zatrzymanym wideo trafiają na warstwę rysunkową; plik multimediów i dane warstwy multimediów pozostają niezmienione.
- K2 [A] Zachowanie adnotacji po wznowieniu wideo zgodnie z P9.

**MM-09 Zrzut fragmentu ekranu**
- K1 [R] Windows/Linux: po wywołaniu (przycisk / skrót) Tablica się chowa, użytkownik zaznacza prostokąt, fragment trafia na tablicę jako obraz; Esc anuluje (R32).
- K2 [R] Android: zrzut przez MediaProjection z kadrowaniem (R33).
- K3 [A] Zrzut osadzony w lekcji jak obraz MM-01.

### Interfejs
**UI-01 Język PL/EN**
- K1 [A] Wszystkie teksty interfejsu (rdzeń i wtyczki) pochodzą z plików tłumaczeń; test parytetu kluczy PL/EN; reguła lint zakazuje literałów tekstowych w komponentach.
- K2 [A] Przełączenie języka w ustawieniach działa bez restartu.
- K3 [A] Domyślny język zgodnie z D10.

**UI-02 Motywy**
- K1 [A] Motyw jasny, ciemny i systemowy (D11).
- K2 [A] Kontrast tekstu interfejsu ≥ 4,5:1 (WCAG AA) w obu motywach (test tokenów kolorów).

**UI-03 Szybki pasek**
- K1 [A] Dodawanie, usuwanie i zmiana kolejności pozycji (przeciąganie), narzędzia z różnych warstw; zgodnie z D8.
- K2 [A] Pasek zapamiętywany w ustawieniach programu (nie w lekcji).

**UI-04 Skróty klawiszowe**
- K1 [A] Domyślny zestaw skrótów widoczny w Ustawienia → Skróty.
- K2 [A] Zmiana dowolnego skrótu, wykrywanie konfliktów, przywracanie domyślnych.
- K3 [A] Skróty wtyczek rejestrowane przez API i edytowalne tak samo.

**UI-05 Tryb standardowy**
- K1 [A] Widoczne: pasek narzędzi aktywnej warstwy, panel warstw, szybki pasek, menu programu; panele zwijane.

**UI-06 Tryb prezentacji**
- K1 [A] Włączenie (skrót D9 / przycisk) ukrywa wszystkie paski; widoczna tylko tablica.
- K2 [A] Narzędzia dostępne z menu kontekstowego (prawy przycisk myszy, długie przytrzymanie, przycisk rysika) i skrótów.
- K3 [A] Esc wychodzi z trybu prezentacji.

**UI-07 Jeden ekran**
- K1 [A] Tablica i narzędzia w jednym oknie; działa w oknie i na pełnym ekranie (F11).

**UI-08 Dwa monitory**
- K1 [A] Przy ≥ 2 monitorach dostępna opcja „Dwa monitory”: okno tablicy pełnoekranowe na wybranym monitorze, okno sterowania (narzędzia, warstwy, podgląd, notatki) na drugim.
- K2 [A] Zmiana w dowolnym oknie pojawia się w drugim w ≤ 50 ms.
- K3 [A] Notatki prowadzącego widoczne tylko w oknie sterowania, zapisywane w lekcji (na stronę / na lekcję w trybie płótna).
- K4 [A] Odłączenie monitora: powrót do jednego okna bez utraty danych. Wybór monitorów zapamiętany.
- K5 [A] Rysowanie zgodnie z P11.
- K6 [R] Test na dwóch fizycznych monitorach (R40).

### Dane i zapis
**DAN-01 Zapis lekcji**
- K1 [A] Plik `.tablica`: zapis i odczyt zachowują warstwy, ich ustawienia, elementy, strony, tła, multimedia, notatki i widok (test porównania modelu przed i po).
- K2 [A] Format ma wersję schematu i migracje; plik z nowszej wersji programu daje komunikat zamiast awarii.
- K3 [A] Zapis atomowy (plik tymczasowy + zamiana); uszkodzony plik daje komunikat zamiast awarii.
- K4 [A] Polecenia Nowa / Otwórz / Zapisz / Zapisz jako / Ostatnie pliki; Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+Shift+S.

**DAN-02 Autozapis**
- K1 [A] Domyślnie co 2 minuty (test z kontrolowanym zegarem); interwał 1–60 min lub wyłączony w ustawieniach.
- K2 [A] Strategia zapisu zgodnie z P5.
- K3 [A] Po nieprawidłowym zamknięciu program przy starcie proponuje przywrócenie ostatniego autozapisu.

**DAN-03 Cofanie i ponawianie**
- K1 [A] Każda operacja zmieniająca dokument jest cofana (Ctrl+Z) i ponawiana (Ctrl+Y, Ctrl+Shift+Z), także przyciskami i gestami (D3).
- K2 [A] Domyślny limit 50; po przekroczeniu usuwana jest najstarsza operacja. Limit zmieniany w ustawieniach (D6).
- K3 [A] Zakres historii (wspólna / na warstwę) zgodnie z P4.
- K4 [A] Każda wtyczka rejestruje operacje wyłącznie przez wspólny mechanizm historii (test wtyczki testowej).

**DAN-04 Eksport PDF**
- K1 [A] Tryb stron: każda strona lekcji to jedna strona PDF w proporcjach strony.
- K2 [A] Tryb płótna: zgodnie z P8.
- K3 [A] Widoczne warstwy w kolejności; wideo jako bieżąca klatka, YouTube jako miniatura z linkiem.
- K4 [A] Kreski, figury i tekst ostre przy powiększeniu 400 % w czytniku PDF (wektorowo lub ≥ 300 dpi).

**DAN-05 Eksport PNG**
- K1 [A] Bieżący widok lub bieżąca strona; skala 1× / 2×; opcja przezroczystego tła.

### Integracje i wymagania niefunkcjonalne
**INT-01 Udostępnianie ekranu**
- K1 [R] Udostępnienie samego okna tablicy w Teams, Zoom, Google Meet (Chrome) i Discord na Windows: odbiorca widzi tablicę, w tym odtwarzane wideo (R41).
- K2 [R] To samo na Linux w Zoom i Google Meet (R42).
- K3 [R] W trybie dwóch monitorów okno tablicy da się udostępnić osobno (R43).
- K4 [R] Brak czarnego obrazu i migotania przy udostępnianiu (R41–R43).

**NF-01 Licencje**
- K1 [A] CI blokuje build, gdy zależność npm lub Cargo ma licencję spoza listy dozwolonych (zgodnych z GPL-3.0).
- K2 [A] Plik LICENSE (GPL-3.0) w repozytorium; okno „O programie” zawiera licencję i listę licencji zależności (generowaną automatycznie).

**NF-02 Wydania**
- K1 [A] Tag `v*` uruchamia workflow tworzący szkic wydania (draft) na GitHubie z instalatorami: Windows (.exe, .msi), Linux (.AppImage, .deb), Android (.apk podpisany kluczem wydania).
- K2 [A] Wydanie zawiera sumy SHA-256 plików.
- K3 [R] Publikacja wydania wymaga ręcznego zatwierdzenia właściciela (R50).

**NF-03 Płynność**
Scenariusz referencyjny: lekcja z 10 000 kresek, 20 obrazami, PDF 50 stron, odtwarzanym wideo 1080p, 3 widocznymi warstwami, na laptopie referencyjnym (P12).
- K1 [R] Przesuwanie i powiększanie: czas klatki p95 ≤ 20 ms (≥ 50 kl./s), pomiar wbudowanym licznikiem (R51).
- K2 [R] Zużycie pamięci ≤ 2 GB (R51).
- K3 [R] Start programu do gotowej tablicy ≤ 3 s; otwarcie lekcji referencyjnej ≤ 5 s (R51).
- K4 [A] Benchmark w CI (renderowanie 10 000 kresek poza ekranem, serializacja lekcji) jako strażnik regresji: pogorszenie > 20 % względem wartości bazowej blokuje build.

**NF-04 Opóźnienie rysowania**
- K1 [A] Czas od zdarzenia wskaźnika do narysowania segmentu w buforze ≤ 4 ms (p95), pomiar instrumentacją.
- K2 [A] Wykorzystanie zdarzeń scalonych (`getCoalescedEvents`) i przewidywanych (`getPredictedEvents`) tam, gdzie WebView je udostępnia, z działającą ścieżką zapasową.
- K3 [R] Kreska nadąża za rysikiem bez widocznego „ciągnięcia” na tablecie Android i tablecie graficznym (R10, R11).

**NF-05 Offline**
- K1 [A] Test e2e z zablokowaną siecią: wszystkie funkcje etapu poza WAR-10 i MM-05 działają.
- K2 [A] Brak żądań sieciowych poza WAR-10 (zgodnie z D13) i MM-05; brak telemetrii; czcionki i zasoby lokalne.

## 3. Architektura i decyzje
### Struktura repozytorium
```
/                          monorepo (pnpm workspaces)
├─ app/                    interfejs rdzenia (Svelte 5 + TypeScript)
├─ src-tauri/              rdzeń w Rust: okna, pliki, zrzuty ekranu, instalacja wtyczek
│  └─ android/             część Kotlin (MediaProjection)
├─ packages/
│  ├─ plugin-api/          publiczny kontrakt API (@tablica/plugin-api), jedyna zależność wtyczek
│  ├─ layer-drawing/       warstwa rysunkowa (wtyczka)
│  ├─ layer-background/    warstwa tła (wtyczka)
│  ├─ layer-media/         warstwa multimediów (wtyczka)
│  └─ test-fixture-layer/  wtyczka testowa
├─ docs/api/               dokumentacja API wtyczek
└─ .github/workflows/      CI i wydania
```

### Główne elementy rdzenia
| Element | Odpowiedzialność |
|---|---|
| `Document` | Model lekcji: tryb (płótno/strony), strony, lista warstw, ustawienia, notatki |
| `Camera` | Wspólna transformacja widoku (przesunięcie, powiększenie) dla wszystkich warstw |
| `LayerHost` | Stos kontenerów DOM; każda warstwa dostaje własny kontener (canvas, WebGL lub DOM) |
| `PluginManager` | Manifesty, zgodność API, leniwe ładowanie (dynamic import), instalacja, katalog |
| `ToolRegistry` | Narzędzia wtyczek, aktywne narzędzie, szybki pasek |
| `InputRouter` | Potok zdarzeń wskaźnika: nacisk, nachylenie, gumka, odrzucanie dłoni, gesty |
| `History` | Wspólny mechanizm poleceń (do/undo, scalanie), limit kroków |
| `Serializer` | Plik `.tablica` (ZIP: `manifest.json`, `document.json`, `layers/<id>.json`, `assets/`), migracje |
| `I18n`, `Theme`, `Settings`, `Shortcuts` | Tłumaczenia, motywy, ustawienia programu, skróty |
| `WindowManager` (Rust) | Okna tablicy/sterowania/mini-paska, monitory, przezroczystość, przepuszczanie kliknięć |
| `Capture` (Rust/Kotlin) | Zrzuty ekranu (Windows, Linux, Android) |

### Decyzje do zapisania jako ADR
| ADR | Temat | Rekomendacja | Alternatywy |
|---|---|---|---|
| **ADR-006** (OTWARTA) | Framework UI | **Svelte 5**: kompilowany, mały narzut w czasie działania i niski rozmiar paczki, prosta reaktywność. API wtyczek jest **niezależne od frameworka**: wtyczka dostaje element DOM do zamontowania panelu, więc autor warstwy może użyć czegokolwiek. | React (większy ekosystem, ale cięższy runtime i ryzyko przecieku zależności Reacta do API wtyczek); Vue |
| **ADR-007** | Kompozycja warstw i renderowanie | Warstwy jako **stos kontenerów DOM ze wspólną kamerą**. Warstwa rysunkowa: Canvas 2D z kontekstem `desynchronized` (niskie opóźnienie) + biblioteka perfect-freehand (MIT) do obrysu kresek z naciskiem; bufory dla kresek zakończonych. Multimedia jako elementy DOM (`<video>`, `<iframe>`, canvas PDF.js). WebGL (PixiJS) tylko jeśli pomiary NF-03 to wykażą. | Jeden wspólny canvas WebGL (trudna integracja wideo, iframe YouTube i PDF, słabsza izolacja warstw); Konva |
| **ADR-008** | Format i ładowanie wtyczek | Pakiet `.tablica-warstwa` (ZIP): `manifest.json` (id, wersja, apiVersion, uprawnienia, tłumaczenia), moduł ESM. Ładowanie przez `import()` z katalogu danych aplikacji przez protokół zasobów Tauri. Wtyczki działają w tym samym kontekście JS (wydajność rysowania), dostęp do dokumentu tylko przez API. Katalog online z sumami SHA-256; ostrzeżenie przy instalacji z pliku. | Piaskownica iframe (bezpieczniej, ale opóźnienia przy rysowaniu i trudna wspólna kamera); Web Workers (brak dostępu do DOM) |
| **ADR-009** | Model dokumentu, historia, format `.tablica` | ZIP z JSON-em z wersją schematu i osadzonymi zasobami; każda wtyczka serializuje swoje dane z własną wersją schematu i migracjami; wspólna historia poleceń (wzorzec Command). Biblioteka ZIP: fflate (MIT). | SQLite w pliku (cięższe, gorsze dla przenośności); osobne pliki w katalogu (łatwo zgubić zasoby) |
| **ADR-010** | Funkcje systemowe | Rust: wiele okien Tauri, `set_ignore_cursor_events` dla przepuszczania kliknięć + **osobne okno mini-paska** (zawsze klikalne); zrzuty ekranu biblioteką xcap (Apache-2.0); Linux/Wayland przez xdg-desktop-portal; Android: wtyczka Kotlin z MediaProjection. Szczegóły po prototypach z kroku 1.1. | Zrzuty przez API przeglądarki `getDisplayMedia` (pokazuje systemowy wybór okna przy każdym zrzucie, słabsze UX) |
| **ADR-011** | Narzędzia i CI | pnpm workspaces, Vitest, Playwright, ESLint + eslint-plugin-boundaries, Prettier, svelte-check, clippy, rustfmt, cargo-deny, license-checker; GitHub Actions + tauri-action. | npm/yarn; Jest; Cypress |
| **ADR-012** | Biblioteki multimediów i eksportu | PDF.js (Apache-2.0) do wyświetlania PDF, pdf-lib (MIT) do eksportu PDF, YouTube IFrame API, natywne `<video>`/`<audio>`. | pdfium (cięższe, natywne); jsPDF |

Wszystkie wymienione biblioteki mają licencje zgodne z GPL-3.0 (NF-01). Każda nowa zależność przechodzi automatyczną kontrolę licencji.

### Wpływ na API wtyczek (v1)
API obejmuje: rejestrację warstwy (typ, manifest, cykl życia `mount/unmount`), kontener renderowania i dostęp do kamery, narzędzia i ich ustawienia, panele (element DOM), skróty, tłumaczenia, polecenia historii, serializację z wersją schematu i migracjami, dostęp do zasobów lekcji (osadzone pliki), zdarzenia wejścia z potoku `InputRouter`, eksport (rysowanie do kontekstu eksportu PDF/PNG). Zmiany niekompatybilne po kroku 1.2 wymagają ADR.

## 4. Kroki
Każdy krok to jedna sesja (`/realizuj-krok`), kończy się działającym programem i zielonymi kontrolami.

### Krok 1.0: Szkielet projektu i CI
- **Cel:** pusty, uruchamialny program na trzech platformach z pełną infrastrukturą jakości.
- **ID:** PLAT-01–03 (K1), NF-01 (K1, K2 bez listy w „O programie”), UI-01 i UI-02 (infrastruktura).
- **Zakres prac:** T1–T6; okno z pustą tablicą i przełącznikiem języka/motywu; LICENSE.
- **Testy:** test dymny uruchomienia, testy i18n (parytet kluczy), test kontroli licencji (celowo błędna zależność w teście).
- **Warunek ukończenia:** CI zielone, artefakty Windows/Linux/Android budują się.

### Krok 1.1: Prototypy ryzyk technicznych
- **Cel:** sprawdzić przed budową funkcji, co jest wykonalne na każdej platformie; wnioski w ADR-010 i ADR-012.
- **ID:** przygotowanie dla TLO-02, TLO-03, MM-02, MM-05, MM-09, WEJ-02, NF-04 (bez zmiany statusów).
- **Zakres prac (T7):** minimalne prototypy w osobnym katalogu `spikes/` (nie trafiają do programu):
  1. przezroczyste okno + przepuszczanie kliknięć + mini-pasek (Windows, Linux X11, Linux Wayland),
  2. zrzut fragmentu ekranu (Windows, Linux, Android MediaProjection),
  3. osadzony YouTube w WebView Tauri (3 platformy),
  4. MP4 H.264 w WebKitGTK (Linux) i Android WebView,
  5. nacisk i zdarzenia scalone rysika w WebView2, WebKitGTK i Android WebView; pomiar opóźnienia. Android bez tabletu z rysikiem: według P33.
- **Testy:** raport wyników w `docs/etapy/ETAP-1-prototypy.md` (tabela: platforma × funkcja × wynik × ograniczenia).
- **Warunek ukończenia:** raport gotowy, ADR-010 i ADR-012 zaktualizowane. Jeśli wynik wymaga zmiany wymagania, uruchamiamy `/zmiana-wymagan` przed krokiem 1.10.

### Krok 1.2: Rdzeń dokumentu i API wtyczek
- **ID:** WAR-01, WAR-06, WAR-12 (K1–K4 w wersji v1).
- **Zakres prac:** `Document`, `Camera`, `LayerHost`, `PluginManager` (wtyczki wbudowane), pakiet `@tablica/plugin-api`, szkielety wtyczek rysunkowej, tła i multimediów, wtyczka testowa, dokumentacja API (T8, T9), reguła lint granic modułów.
- **Testy:** kolejność renderowania, izolacja (próba zapisu cudzej warstwy), awaria wtyczki, wtyczka testowa wg dokumentacji.

### Krok 1.3: Historia i operacje na warstwach
- **ID:** DAN-03, WAR-02, WAR-03, WAR-04, WAR-05.
- **Zakres prac:** `History` (polecenia, scalanie, limit, ustawienie limitu), panel warstw, przyciski cofnij/ponów, gesty D3.
- **Testy:** limit 50/51, cofanie każdej operacji na warstwach wg D12, blokada dla narzędzi wtyczki testowej.

### Krok 1.3-poprawka: Domknięcie WAR-02 i DAN-03 po weryfikacji kroku 1.3
- **Podstawa:** raport `docs/raporty/ETAP-1-krok-1.3-weryfikacja.md` (wynik WARUNKOWO); zgoda właściciela 2026-11-19; decyzja P17.
- **ID:** WAR-02 (K1), WAR-03 (K1, P17 a), DAN-03 (K1, P17 b), WAR-01 K3 (interfejs dodawania warstw).
- **Zakres prac:**
  1. Ukryta warstwa odrzuca polecenia wtyczki (`execute`), także ze skrótów i paneli, tak jak zablokowana (WAR-02 K1); uzupełnienie dokumentacji API.
  2. P17 a: cofanie i ponawianie kroku, który zmienia **zawartość** zablokowanej albo ukrytej warstwy (polecenie wtyczki), nie jest wykonywane. Historia zostaje bez zmian (chronologia P4), a użytkownik dostaje komunikat z nazwą warstwy i informacją, że trzeba ją odblokować lub pokazać. Kroki zmieniające kolejność i krycie (ustawienia z panelu) cofają się normalnie.
  3. P17 b: dodawanie i usuwanie warstw w panelu warstw, przez wspólną historię (DAN-03 K1). Dodanie: wybór typu spośród dostępnych wtyczek, nowa warstwa nad aktywną i staje się aktywna (WAR-01 K3, P3). Usunięcie: bez okna potwierdzenia (można cofnąć); dane usuniętej warstwy, także uszkodzonej lub bez wtyczki, wracają po cofnięciu bez strat; zablokowanej warstwy nie da się usunąć; lekcja ma zawsze co najmniej jedną warstwę.
  4. Przesunięcie suwaka krycia, które kończy się na wartości początkowej, nie zostawia pustego kroku w historii (DAN-03).
  5. Progi rozpoznawania stuknięcia z D3 (350 ms, 12 px) dopisane do tabeli D jako parametr do zatwierdzenia przez właściciela.
- **Testy:** polecenie ze skrótu wtyczki testowej na ukrytej warstwie nic nie zmienia i nie trafia do historii; cofnięcie i ponowienie kroku na zablokowanej i ukrytej warstwie jest wstrzymane z komunikatem, a po odblokowaniu lub pokazaniu działa; dodanie i usunięcie warstwy (także uszkodzonej) cofa się i ponawia z zachowaniem danych (porównanie serializacji); zablokowanej warstwy nie można usunąć; ostatniej warstwy nie można usunąć; suwak przesunięty i cofnięty do wartości początkowej nie tworzy kroku cofania; e2e panelu: dodanie i usunięcie warstwy.

### Krok 1.3-poprawka-2: Przypadki brzegowe historii warstw po weryfikacji poprawki
- **Podstawa:** raport `docs/raporty/ETAP-1-krok-1.3-poprawka-weryfikacja.md` (wynik WARUNKOWO); zgoda właściciela 2026-11-19.
- **ID:** DAN-03 (K1, P17 b), WAR-03 (K1, P17 a).
- **Zakres prac:**
  1. Awaria wtyczki zachowuje najnowsze dane także warstw usuniętych, które można przywrócić cofnięciem (warstwy w historii poza dokumentem); po cofnięciu usunięcia warstwa jest oznaczona jako uszkodzona, a zapis zawiera jej najnowsze dane (P17 b: „bez strat”).
  2. Warstwa dodana i cofnięta przed wczytaniem wtyczki dostaje właściwy stan (gotowa, uszkodzona albo brak wtyczki) także wtedy, gdy wczytanie się nie powiedzie; po ponowieniu nie zostaje w stanie „Wczytywanie”.
  3. Komunikaty o wstrzymanym cofaniu (P17 a) podają nazwę warstwy tak jak panel (z numerem, gdy jest kilka warstw jednego typu).
- **Testy:** awaria wtyczki przy usuniętej warstwie, potem cofnięcie: serializacja zawiera dane sprzed awarii; cofnięcie dodania przed wczytaniem wtyczki (udane i nieudane wczytanie) i ponowienie: właściwy stan; komunikat z numerem warstwy; ponowienie wstrzymane na ukrytej warstwie; ponowienie dodania i usunięcia (także warstwy uszkodzonej i bez wtyczki) sprawdzone porównaniem serializacji; e2e: przycisk usuwania wyłączony przy ostatniej warstwie.

### Krok 1.3-poprawka-3: Pętla efektów w panelu warstw
- **Podstawa:** usterka wykryta przy przygotowaniu testów ręcznych właściciela 2026-11-21 (uruchomiona aplikacja Tauri i przeglądarka na silniku Chromium); zgoda właściciela 2026-11-21.
- **ID:** WAR-01 (K3).
- **Zakres prac:**
  1. Odczyt stanu panelu warstw (`snapshot`) nie czyta stanu, który sam zapisuje, więc efekt nie planuje kolejnych przebiegów. Dziś przy każdym wczytaniu wtyczek panel zapętla się do limitu Svelte (`effect_update_depth_exceeded`), na moment blokuje interfejs i zgłasza błąd w konsoli; po przerwaniu pętli program działa dalej, dlatego testy automatyczne tego nie wychwytywały.
- **Testy:** e2e w Chromium i WebKit: po otwarciu tablicy panel wymienia typy warstw do dodania, a przy starcie nie pojawia się błąd strony ani konsoli o przekroczeniu głębokości efektów.

### Krok 1.3-poprawka-4: Trwałe numery warstw
- **Podstawa:** test ręczny właściciela Q3 (raport `docs/raporty/ETAP-1-krok-1.3-poprawka-2-weryfikacja.md`) i decyzja P20 z 2026-11-21.
- **ID:** WAR-01 (K3), WAR-04 (K1: przesunięcie nie zmienia nazwy).
- **Zakres prac:**
  1. Numer warstwy jest nadawany raz, przy dodaniu, i nie zmienia się przez całe życie warstwy: pierwsza warstwa danego typu zostaje bez numeru (sama nazwa typu), kolejne dostają 2, 3, … Numery zwolnione przez usunięcie warstwy nie są używane ponownie, także po cofnięciu usunięcia, więc jedna nazwa nigdy nie oznacza w lekcji dwóch różnych warstw. Przesunięcie warstwy w stosie nie zmienia żadnej nazwy, a komunikaty P17 a nie mogą już wskazywać cudzej warstwy.
  2. Numer jest zapisywany w lekcji (nowe, opcjonalne pole serializacji warstwy). Lekcja zapisana wcześniej numerów nie ma: warstwy dostają je przy wczytaniu, licząc od dołu stosu (pierwsza danego typu bez numeru, kolejne 2, 3, …).
- **Testy:** przesunięcie warstwy nie zmienia numerów; numer zwolniony przez usunięcie nie wraca, a cofnięcie usunięcia przywraca warstwę z jej numerem; numery przechodzą przez zapis i ponowne otwarcie lekcji, także po zmianie kolejności; lekcja bez numerów dostaje je od dołu; e2e: nazwy wierszy panelu nie zmieniają się po przesunięciu warstwy, a warstwa dodana jako druga ma numer 2 niezależnie od miejsca w stosie.

### Krok 1.4: Wejście i pisanie
- **ID:** WEJ-01–06, RYS-01, RYS-02, NF-04.
- **Zakres prac:** `InputRouter` (nacisk, nachylenie, gumka rysika, odrzucanie dłoni, gesty, mysz), pióro i zakreślacz, wybór koloru i grubości, instrumentacja opóźnienia (T10).
- **Testy:** zdarzenia syntetyczne (pen/touch/mouse), testy obrazu kresek, pomiar ≤ 4 ms.

### Krok 1.4-poprawka: Spacja z przeciąganiem po weryfikacji kroku 1.4
- **Podstawa:** raport `docs/raporty/ETAP-1-krok-1.4-weryfikacja.md` (wynik WARUNKOWO); zgoda właściciela 2026-11-21.
- **ID:** WEJ-04 (K1).
- **Zakres prac:**
  1. Spacja przytrzymana z przeciąganiem przesuwa widok także wtedy, gdy fokus został na przycisku paska narzędzi po jego kliknięciu (dziś w Chromium/Edge, czyli silniku WebView2 i Android WebView, rysuje kreskę). Naprawa fokusu albo obsługi Spacji, bez zmiany zachowania Spacji w polach tekstowych i innych kontrolkach, które jej potrzebują.
- **Testy:** e2e w Chromium (lub systemowym Edge, dopóki Chromium Playwright nie startuje) i WebKit: kliknięcie narzędzia na pasku, kreska, potem Spacja + przeciągnięcie przesuwa widok bez nowej kreski, a jedno cofnięcie usuwa tylko pierwszą kreskę; test jednostkowy przypadku fokusu na przycisku.

### Krok 1.4-poprawka-2: Spacja po użyciu suwaka i pola wyboru
- **Podstawa:** raport `docs/raporty/ETAP-1-krok-1.4-poprawka-weryfikacja.md` (zalecenie 1) oraz testy ręczne właściciela W5b i W5c (niezaliczone 2026-11-21, WebView2); zgoda właściciela 2026-11-21.
- **ID:** WEJ-04 (K1).
- **Zakres prac:**
  1. Spacja przytrzymana z przeciąganiem przesuwa widok także po użyciu myszą kontrolki, która nie służy do pisania (suwak grubości, pole wyboru, przełącznik, selektor koloru), a Spacja nie przełącza wtedy tej kontrolki. Pola tekstowe i listy rozwijane zachowują swoje klawisze bez zmian; kontrolka uruchomiona z klawiatury nadal zachowuje fokus i swoją Spację.
- **Testy:** jednostkowe: kliknięta myszą kontrolka nietekstowa (suwak, pole wyboru) oddaje fokus stronie, a uruchomiona z klawiatury go zachowuje; pole tekstowe zachowuje fokus. e2e w Chromium i WebKit: po przesunięciu suwaka grubości myszą oraz po kliknięciu pola wyboru D4 Spacja + przeciągnięcie przesuwa widok bez nowej kreski, a pole wyboru nie zmienia stanu.

### Krok 1.5: Zapis i odczyt lekcji
- **ID:** DAN-01, DAN-02.
- **Zakres prac:** `Serializer`, ZIP, migracje, zapis atomowy, autozapis i przywracanie, menu Plik, ostatnie pliki, zachowanie danych nieznanych wtyczek.
- **Testy:** round-trip wszystkich istniejących elementów, uszkodzony plik, plik z nowszej wersji, zegar autozapisu.

### Krok 1.5-poprawka: Domknięcie DAN-02 K1 i decyzje P21 po weryfikacji kroku 1.5
- **Podstawa:** raport `docs/raporty/ETAP-1-krok-1.5-weryfikacja.md` (wynik WARUNKOWO; zalecenia 1, 3, 5 i drobne z 6); decyzje właściciela z 2026-12-02 (P21).
- **ID:** DAN-02 (K1, K3), DAN-01 (K4).
- **Zakres prac:**
  1. DAN-02 K1, D7: `LessonSession.setAutosaveMinutes` odrzuca wartości spoza 1–60 i niecałkowite (null nadal wyłącza autozapis); testy `clampAutosaveMinutes` (0, 61, ułamki, NaN), `isAutosaveMinutes`, `loadAutosaveMinutes` / `saveAutosaveMinutes` (wartość domyślna, zapamiętanie, wyłączenie, wartość nieprawidłowa).
  2. P21 a (interpretacja 1 zmieniona): pytanie o niezapisane zmiany przy Nowa, Otwórz (także z Ostatnich plików) i zamknięciu okna ma trzy odpowiedzi: Zapisz / Nie zapisuj / Anuluj. „Zapisz” zapisuje lekcję (lekcja bez pliku: okno „Zapisz jako”), po czym operacja trwa dalej; anulowanie okna „Zapisz jako” albo nieudany zapis anulują całą operację. Teksty pytania i przycisków tylko w plikach tłumaczeń PL i EN (UI-01).
  3. P21 b (interpretacja 3 zmieniona): odpowiedź „Nie” na pytanie o przywrócenie przenosi kopię do podkatalogu `archive` w katalogu odzyskiwania; zachowywanych jest 5 ostatnich takich kopii. Kopia, której nie udało się odczytać (uszkodzona albo z nowszej wersji programu), też trafia do archiwum, ale jest oznaczona jako zachowywana i nigdy nie jest usuwana automatycznie; komunikat mówi, że kopia została zachowana.
  4. Komentarz `breakPlugin('layer-drawing')` w `app/src/composition/main.ts` (zalecenie 3).
  5. Drobne (zalecenie 6): data w pytaniu o przywrócenie w języku programu (UI-01); powtórzenia klawisza (`event.repeat`) nie uruchamiają ponownie skrótów pliku; `fsync` katalogu po zamianie pliku na Linuksie.
  - Poza zakresem: zalecenie 2 (ograniczenie ścieżek `lesson_read` / `lesson_write`, ADR) — **przed krokiem 1.13**; dostępność menu Plik ze strzałkami (krok 1.12).
- **Testy:** jednostkowe zakresu D7 i ustawienia (pkt 1); e2e pola autozapisu w pasku ustawień (włączenie, wyłączenie, 0 → 1, 75 → 60, zapamiętanie po przeładowaniu); sesja: trzy odpowiedzi przy Nowa, Otwórz i zamknięciu (Zapisz z plikiem, Zapisz bez pliku, anulowane „Zapisz jako”, nieudany zapis, Nie zapisuj, Anuluj); „Nie” przy przywróceniu archiwizuje kopię; uszkodzona kopia i kopia z nowszej wersji zostają zachowane; sesja „Otwórz → Zapisz” przenosi nieznane wpisy archiwum (zalecenie 5); Rust: `recovery_*` na katalogu tymczasowym (opis bez kopii, czyszczenie brakujących plików, archiwizacja, limit 5, kopie zachowywane nieusuwane); e2e kliknięcia pozycji menu „Otwórz…”, „Zapisz” i „Zapisz jako…” oraz pytania z trzema odpowiedziami.

### Krok 1.6: Edycja rysunku
- **ID:** RYS-03, RYS-04, RYS-12, RYS-13, RYS-14; domknięcie WAR-06 (K1, P16); domknięcie WEJ-05 K3 (gumka rysika: `InputRouter.eraserTool` wskazuje gumkę warstwy rysunkowej, test z nią) (P18 a).
- **Zakres prac:** dwie gumki, zaznaczanie (klik, prostokąt, lasso), transformacje, tekst, wskaźnik laserowy.
- **Testy (WAR-06 K1):** gumka (oba tryby) i zaznaczanie na warstwie rysunkowej nie zmieniają danych warstw tła i multimediów (porównanie serializacji przed i po).

### Krok 1.6-poprawka: Izolacja zaznaczania po weryfikacji kroku 1.6
- **ID:** WAR-06 (K2), RYS-13, RYS-03, RYS-04, RYS-14 (zalecenia 1, 4, 5, 6, 7 i 9 z raportu `docs/raporty/ETAP-1-krok-1.6-weryfikacja.md`). Zgoda właściciela 2026-12-02.
- **Zakres prac:**
  1. WAR-06 K2: zmiana aktywnej warstwy typu wtyczki kończy pracę aktywnego narzędzia (`deactivate()`: zaznaczenie znika, wpisywany tekst jest zapisywany na swojej warstwie); usuwanie zaznaczenia działa tylko na aktywnej warstwie (API 1.2.0 uzupełnione o `DocumentAccess.activeLayerId()`, zgodne wstecz).
  2. Zablokowanie lub ukrycie warstwy, na której pracuje aktywne narzędzie, najpierw kończy jego pracę, więc wpisywany tekst nie ginie (zalecenie 5).
  3. Tolerancja gumki i zaznaczania liczona od największej grubości obrysu kreski (nacisk, nachylenie), nie od nominalnej (zalecenie 4).
  4. Testy: dwie warstwy rysunkowe, zaznaczenie na pierwszej, zmiana aktywnej, Delete i przycisk → bez zmian; tekst przy blokadzie i ukryciu; skalowanie w teście WAR-06 K1; błąd w `deactivate()` oznacza wtyczkę jako uszkodzoną; wywołanie haka w rejestrze; tolerancja przy nacisku 1,0. Literówka w `e2e/editing.spec.ts` i nieaktualna notatka WEJ-02 w MACIERZ.
  - Poza zakresem: P22 (decyzja właściciela), drugi przycisk boczny rysika (przy R11), kanał śladu lasera dla dwóch okien (krok 1.12).
### Krok 1.6-poprawka-2: Zaznaczanie przy wymianie lekcji i zmianach struktury
- **ID:** WAR-06 (K2), RYS-13, RYS-04, RYS-14 (zalecenia 1–4 z raportu `docs/raporty/ETAP-1-krok-1.6-poprawka-weryfikacja.md`). Zgoda właściciela 2026-12-02.
- **Zakres prac:**
  1. Rdzeń śledzi warstwę aktywnego narzędzia jako rekord, nie identyfikator; `openDocument` kończy pracę narzędzia przed wymianą lekcji; polecenie wykonane przez uchwyt warstwy, która nie jest już w dokumencie (np. ta sama lekcja otwarta ponownie), nie ma skutku.
  2. Dodanie warstwy typu narzędzia i usunięcie warstwy, na której narzędzie pracuje, najpierw kończą jego pracę: tekst trafia do historii przed zmianą struktury, więc cofanie idzie w kolejności czynności, a cofnięcie usunięcia przywraca warstwę z tekstem.
  3. Testy: ponowne otwarcie lekcji o tych samych identyfikatorach warstw (Delete bez skutku), stary uchwyt bez skutku, strażnik `deleteSelected` (test jednostkowy), tolerancja przy nacisku 1,0 dla zaznaczania i gumki fragmentu, kolejność cofania tekstu i dodania warstwy, tekst przy usunięciu warstwy.
### Krok 1.6-poprawka-3: Tekst w trakcie pisania przy poleceniach Plik i opis API
- **ID:** RYS-13, DAN-01 (K4), WAR-12 (zalecenia 1 i 2 z raportu `docs/raporty/ETAP-1-krok-1.6-poprawka-2-weryfikacja.md`). Zgoda właściciela 2026-12-02.
- **Zakres prac:**
  1. Polecenia Plik (Nowa, Otwórz, Zapisz, Zapisz jako, zamknięcie okna) najpierw kończą pracę aktywnego narzędzia (`Board.finishTool`): wpisywany tekst trafia do lekcji, więc jest zapisywany, a przy Nowa, Otwórz i zamknięciu działa pytanie o niezapisane zmiany.
  2. Opis `ToolDefinition.deactivate` i wiersz 1.2.0 w `docs/api/README.md` (oraz przewodnik) wymieniają wszystkie sytuacje wywołania haka i pomijanie poleceń starego uchwytu.
  3. Testy: Zapisz zapisuje wpisywany tekst; Nowa, Otwórz i zamknięcie pytają o niego.
  - Do potwierdzenia przez właściciela (zalecenie 3): stary uchwyt warstwy po cichu nic nie robi.
### Krok 1.6-poprawka-4: Zapis w zbudowanym programie i pasek ustawień
- **ID:** DAN-01 (K1, K3, K4), DAN-02 (K1–K3), UI-01, UI-02 (usterki U1–U3 z raportu `docs/raporty/ETAP-1-testy-automatyczne-2026-12-25.md`). Zgoda właściciela 2026-12-25.
- **Zakres prac:**
  1. U1: CSP dopuszcza kanał IPC programu (`connect-src 'self' ipc: http://ipc.localhost`, bez źródeł internetowych, NF-05); polecenia zapisu w Rust przyjmują bajty także jako tablicę JSON (Android i kanał zapasowy).
  2. U2: nazwy narzędzi w pasku zmieniają się od razu po zmianie języka.
  3. U3: kontrolki paska, które nie mieszczą się w szerokości okna, przechodzą do następnego wiersza (od 640 px, najmniejszej szerokości okna). Docelowy układ interfejsu: krok 1.12.
  4. Testy: konfiguracja CSP, bajty surowe i JSON (Rust), e2e języka narzędzi i szerokości paska, test dymny zbudowanej aplikacji z otwarciem i zapisem lekcji; powtórzenie 18 niezgodnych testów z raportu na Windows.
### Krok 1.6-poprawka-5: Laser na zablokowanej warstwie
- **ID:** RYS-12, WAR-03 (K1), WAR-12 (P24). Zgoda właściciela 2026-12-25.
- **Zakres prac:**
  1. Laser działa także wtedy, gdy warstwa rysunkowa jest zablokowana. Na ukrytej warstwie nadal nie działa.
  2. Rdzeń nie zna lasera (WAR-12): narzędzie samo zgłasza w API wtyczek, że nie zmienia dokumentu. Rozszerzenie zgodne wstecz, nowa wersja API i opis w `docs/api`.
  3. Blokada chroni jak dotąd: polecenia wtyczki na zablokowanej warstwie są nadal odrzucane, także od takiego narzędzia.
- **Testy:** laser na zablokowanej warstwie zostawia ślad i nie zmienia dokumentu ani historii; każde inne narzędzie na zablokowanej warstwie nadal nic nie robi; polecenie narzędzia zgłoszonego jako niezmieniające dokumentu jest odrzucone; laser na ukrytej warstwie nie działa; e2e lasera na zablokowanej warstwie.
### Krok 1.6-poprawka-6: Tekst w trakcie pisania przy cofaniu zmian struktury
- **ID:** RYS-13, DAN-03, WAR-12 (K1), DAN-01 (K4, tylko test) (zalecenia 1, 2 i 4 z raportu `docs/raporty/ETAP-1-krok-1.6-poprawka-3-weryfikacja.md`). Zgoda właściciela 2026-12-25.
- **Zakres prac:**
  1. Cofnięcie lub ponowienie, które usuwa z lekcji warstwę, na której pracuje aktywne narzędzie (cofnięcie dodania, ponowienie usunięcia), najpierw kończy jego pracę: wpisywany tekst trafia do historii. Pierwsze cofnięcie zabiera wtedy sam tekst (ponowienie go przywraca), drugie warstwę. Przy ponowieniu usunięcia zapisany tekst jest nową operacją, więc zgodnie z DAN-03 czyści ponowienia: warstwa z tekstem zostaje w lekcji.
  2. Opis `ToolDefinition.deactivate`, wiersz 1.2.0 w `docs/api/README.md` i przewodnik wymieniają także cofnięcie dodania i ponowienie usunięcia warstwy, a zdanie, że warstwa jest wtedy jeszcze edytowalna, jest prawdziwe w każdej opisanej sytuacji. Referencja wygenerowana ponownie.
  3. Wiersze DAN-01 i RYS-13 w MACIERZ uzupełnione o testy tekstu w trakcie pisania przy poleceniach Plik.
  - Poza zakresem (bez decyzji właściciela, otwarte pytania w `docs/STAN.md`): autozapis pomijający tekst w trakcie pisania; zamykanie pola tekstowego (H26) i zaznaczenia (H27) przy Zapisz.
- **Testy:** cofnięcie dodania warstwy w trakcie pisania na niej (pierwsze cofnięcie zabiera tekst, ponowienie go przywraca, drugie cofnięcie zabiera warstwę); ponowienie usunięcia warstwy w trakcie pisania na niej nie gubi tekstu; tekst otwarty dwuklikiem narzędziem „Zaznaczanie”: Zapisz go zapisuje, a Nowa o niego pyta; e2e Ctrl+S z fokusem w polu tekstowym zapisuje wpisywany tekst. Test ręczny H28 do powtórzenia.
### Krok 1.6-poprawka-7: Poprawka tekstu, którego utworzenie cofnięto
- **ID:** RYS-13, DAN-03 (zalecenie 1 z raportu `docs/raporty/ETAP-1-krok-1.6-poprawka-6-weryfikacja.md`). Zgoda właściciela 2026-12-25.
- **Zakres prac:**
  1. Gdy przy końcu edycji poprawianego tekstu nie ma już na warstwie (na przykład cofnięto jego utworzenie), zmieniona zawartość pola zapisuje się jako nowy tekst w tym samym miejscu. Zapis jest nową operacją, więc zgodnie z DAN-03 czyści ponowienia, a cofnięcie zabiera cały ten tekst.
  2. Dotyczy każdej warstwy rysunkowej, także cofnięcia, które zabiera warstwę (krok 1.6-poprawka-6): najpierw zapisuje się tekst, a warstwa znika dopiero przy następnym cofnięciu.
  3. Bez zmian: puste pole i niezmieniony tekst nic nie zapisują, więc cofnięcie utworzenia pozostaje w mocy, a ponowienie przywraca tekst.
  - Poza zakresem: pozostałe zalecenia raportu (2–4) oraz otwarte pytania z `docs/STAN.md` (autozapis, H26, H27).
- **Testy:** poprawka zapisanego tekstu i cofnięcie jego utworzenia w trakcie edycji, na zwykłej i na dodanej warstwie (tekst z poprawką zostaje, kolejne cofnięcia zabierają tekst, potem warstwę); ponowienie, które usuwa edytowany tekst; niezmieniony tekst i puste pole; e2e z przyciskiem cofania. Test ręczny H38 do powtórzenia.

### Krok 1.7: Figury, przyrządy i narzędzia matematyczne
- **ID:** RYS-05–RYS-11, domknięcie RYS-14 (K4, P22); DAN-03, RYS-03, RYS-14 (cofanie w trakcie przeciągania, P28).
- **Zakres prac:** figury z uchwytami, linijka, dwie ekierki, kątomierz, cyrkiel, przyciąganie kreski do krawędzi, układ współrzędnych, oś liczbowa; każdy nowy element z testem zaznaczenia, przesunięcia, skalowania i usunięcia (RYS-14 K4).
- **Cofanie w trakcie przeciągania (P28, zalecenie 1 raportu `docs/raporty/ETAP-1-krok-1.6-poprawka-7-weryfikacja.md`):** dopóki trwa ruch narzędzia na tablicy, cofanie i ponawianie (skróty, przyciski, gesty) nic nie robią; po jego zakończeniu działają normalnie. Rozwiązanie wspólne w rdzeniu, dla każdego narzędzia, bez wiedzy o konkretnych warstwach (WAR-12). Testy: ponowienie w trakcie wymazywania i cofnięcie w trakcie przesuwania oraz skalowania nie zmieniają dokumentu ani historii, a po puszczeniu przycisku i po przerwanym ruchu cofanie znów działa; to samo dla przesuwania figury; e2e z Ctrl+Y w trakcie wymazywania.
### Krok 1.7-poprawka: Wartości z panelu, przerwany łuk i Delete w trakcie zaznaczania
- **ID:** RYS-10 (K1), RYS-11 (K1, K2), RYS-09 (K2), RYS-14 (K2, K3) (usterki U1–U3 z raportu `docs/raporty/ETAP-1-krok-1.7-weryfikacja.md`). Zgoda właściciela 2026-12-26.
- **Zakres prac:**
  1. U1: wartość wpisana w panelu układu współrzędnych lub osi liczbowej (zakres, krok, opis osi) obowiązuje także wtedy, gdy użytkownik bez Enter i Tab od razu kliknie tablicę, tak samo jak po Enter lub Tab. Kliknięcie tablicy kończy edycję pola, więc Delete działa potem na zaznaczony obiekt. Jeśli zmiana obejmie rdzeń, jest wspólna dla wszystkich paneli, bez wiedzy o konkretnych warstwach (WAR-12).
  2. U2: przerwany łuk cyrkla (schowanie cyrkla lub zmiana aktywnej warstwy w trakcie obrotu) znika z ekranu i nie trafia do lekcji ani historii.
  3. U3: Delete w trakcie przeciągania przedziału na osi liczbowej nic nie robi, tak jak w trakcie przesuwania elementów; po puszczeniu przycisku w historii jest jeden krok.
  - Poza zakresem: usterki U4–U7 i pozostałe zalecenia raportu (U7 najpóźniej w kroku 1.13) oraz interpretacje z kroku 1.7 (otwarte pytania w `docs/STAN.md`).
- **Testy:** e2e bez Enter i Tab: zakres i opis osi układu oraz zakres i krok osi liczbowej, przed wstawieniem i przy zaznaczonym obiekcie, potem Delete usuwa zaznaczony obiekt; schowanie cyrkla i zmiana aktywnej warstwy w trakcie obrotu nie zostawiają śladu na ekranie ani w dokumencie; Delete w trakcie przeciągania przedziału nie zmienia dokumentu, a przedział to jeden krok cofania. Test ręczny H50 do powtórzenia.

### Krok 1.8: Obszar tablicy i tła
- **ID:** OBS-01, OBS-02, TLO-01, TLO-04–TLO-08.
- **Zakres prac:** tryby płótna i stron, panel miniatur stron, wzory tła (rysowane proceduralnie, skalowane z powiększeniem), własny obraz tła.
### Krok 1.8-poprawka: „Pokaż całość” w długiej lekcji i drobne usterki tła
- **ID:** OBS-01 (K1, K2), OBS-02 (K2, test), TLO-07 (K1), TLO-08 (K1), DAN-03, WAR-03 (usterki U1, U3, U4, U5 oraz luki w testach T1 i T2 z raportu `docs/raporty/ETAP-1-krok-1.8-weryfikacja.md`). Zgoda właściciela 2026-12-26.
- **Zakres prac:**
  1. U1 (P31): „Pokaż całość” na nieskończonym płótnie zawsze pokazuje całą treść widocznych warstw, także gdy wymaga to powiększenia mniejszego niż 10 %. Ręczne powiększanie zostaje w zakresie 10–1000 % (D5). Gdy widok jest poniżej 10 %, przesuwanie nie zmienia powiększenia, ręczne pomniejszanie nic nie robi, a ręczne powiększanie działa bez przeskoku. Lekcja zapisana z takim widokiem otwiera się z tym samym widokiem.
  2. U3: ponowne kliknięcie wybranego już tła „Układ współrzędnych” nic nie zmienia (osie zostają na miejscu) i nie dodaje kroku cofania, tak jak przy „Kratce”.
  3. U4: obraz tła wczytany po usunięciu strony, dla której go wybrano, nie zmienia tła lekcji ani innych stron. Gdy użytkownik w trakcie wczytywania tylko przejdzie na inną stronę, obraz trafia na stronę, dla której go wybrano, a cofnięcie pokazuje tę stronę.
  4. U5: wybór obrazu, gdy warstwa tła jest zablokowana, nadal nic nie zmienia (WAR-03), ale program pokazuje komunikat z wyjaśnieniem (PL i EN).
  - Poza zakresem: U2 (miniatury kratki w WebKit, najpóźniej przed wydaniem na Linuksa, krok 1.14), U6 i U7 (bez terminu) oraz interpretacje kroku 1.8 (otwarte pytania w `docs/STAN.md`).
- **Testy:** „Pokaż całość” przy treści na 16 ekranach i przy dwóch rysunkach oddalonych o 12 ekranów (cała treść w widoku, także e2e); przesuwanie, pomniejszanie i powiększanie z widoku poniżej 10 %; zapis i odczyt takiego widoku; T1: kształt kresek, figur i osi 1 000 000 px od początku tablicy, także przy 1000 % (test ma nie przechodzić po wyłączeniu `packages/layer-drawing/src/precision.ts`); T2: dodanie strony, gdy bieżąca nie jest ostatnia; powtórzone kliknięcie „Układ współrzędnych”, także po przesunięciu widoku; usunięcie i zmiana strony w trakcie wczytywania obrazu; komunikat przy zablokowanym tle. Test ręczny H71 do powtórzenia.
### Krok 1.8-poprawka-2: Dwa palce w bardzo małym widoku i stabilność testów
- **ID:** OBS-01 (K2, P31), WEJ-03 (K2), TLO-08 (K1), WAR-12 (testy), RYS-12 (test) (usterki N1 i N2, luki T3 i T4 oraz zalecenie 2 z raportu `docs/raporty/ETAP-1-krok-1.8-poprawka-weryfikacja.md`). Zgoda właściciela 2026-12-26.
- **Zakres prac:**
  1. N1: przesuwanie dwoma palcami bez zmiany odległości między nimi nie zmienia powiększenia, także w widoku poniżej 10 % i na granicach zakresu (10 % i 1000 %). Powiększenie zależy od odległości palców względem początku gestu, a nie od liczby i kolejności zdarzeń poszczególnych palców. Pozostałe zasady z P31 i D5 bez zmian: poniżej 10 % zsuwanie palców nic nie robi, a rozsuwanie powiększa bez przeskoku.
  2. N2: gdy w trakcie wczytywania obrazu tła otwarto inną lekcję, obraz do niej nie trafia i nie pojawia się komunikat o zablokowanej lub ukrytej warstwie. Komunikat przy rzeczywiście zablokowanej lub ukrytej warstwie zostaje.
  3. T3: testy pola `page` polecenia (API 1.6.0): pomijane, gdy lekcja nie ma takiej strony, oraz dla warstwy z osobnymi danymi na stronach. API bez zmian.
  4. T4: test e2e „content on 16 screens” skrócony tak, żeby miał wyraźny zapas do limitu 30 s w WebKit w pełnym przebiegu; nadal sprawdza treść na 16 ekranach.
  5. RYS-12: test „the trail away from the pointer fades out smoothly” sprawdza płynne zanikanie niezależnie od liczby klatek wyświetlonych przez przeglądarkę (np. krycie względem upływu czasu). Nadal wykrywa ślad, który znika skokowo, i ślad, który nie zanika w czasie D1. Kod lasera bez zmian.
  - Poza zakresem: N3 (cienkie linie w bardzo małym widoku, decyzja po teście ręcznym H71) i interpretacje kroku 1.8-poprawka (otwarte pytania w `docs/STAN.md`).
- **Testy:** przesuwanie dwoma palcami wzdłuż i w poprzek linii palców przy 5 %, 10 %, 100 % i 1000 %; zsuwanie i rozsuwanie palców poniżej 10 %; e2e z dotykiem w Chromium; inna lekcja otwarta w trakcie wczytywania obrazu; dwa testy z punktu 3. Nowe testy i zmieniony test lasera sprawdzone celowym psuciem kodu. Trzy pełne przebiegi Playwright bez niepowodzeń. Test ręczny H79 (Android) po P12.
### Krok 1.8-poprawka-3: Testy lasera niezależne od szybkości komputera i komunikat o pliku
- **ID:** RYS-12 (testy), WAR-03 (test), TLO-08 (K1), WEJ-03 (K2, test) (usterki i luki A1–A4 z raportu `docs/raporty/ETAP-1-krok-1.8-poprawka-2-weryfikacja.md`). Zgoda właściciela 2026-12-27.
- **Zakres prac:**
  1. A1: testy e2e „the laser draws nothing on the board and records no undo step” i „the laser works on a locked drawing layer, the pen does not” nie zależą od szybkości komputera (np. sterowanie zegarem strony, jak w teście zanikania). Nadal sprawdzają to samo: widoczny ślad przy wciśniętym przycisku, brak kresek i kroku cofania, zniknięcie śladu w czasie D1 oraz laser działający na zablokowanej warstwie. Kod lasera bez zmian.
  2. A2: gdy w trakcie wczytywania obrazu tła otwarto inną lekcję, komunikat o złym pliku nie pojawia się w niej także wtedy, gdy odczyt pliku zakończył się błędem. Komunikat o złym pliku pokazany wcześniej znika po otwarciu innej lekcji. W lekcji, w której wybrano plik, komunikat o złym pliku zostaje.
  3. A3: testy przypadków, które działają, ale nie są pilnowane: inna lekcja otwarta w trakcie odczytu pliku, warstwa o tym samym identyfikatorze i innym typie, warstwa tła usunięta w trakcie wczytywania, palce zaczynające gest w jednym punkcie.
  4. A4: test zanikania śladu odczytuje krycie w nierównych odstępach, więc wykrywa też ślad zmieniający się w równych skokach co 200 ms.
  - Poza zakresem: interpretacje kroków 1.8, 1.8-poprawka i 1.8-poprawka-2 (otwarte pytania w `docs/STAN.md`) i N3 (decyzja po teście ręcznym H71). API wtyczek i format lekcji bez zmian.
- **Testy:** według punktów 1–4 oraz błąd odczytu pliku po otwarciu innej lekcji i bez jej otwierania. Nowe i zmienione testy sprawdzone celowym psuciem kodu, a testy z punktu 1 także przy sztucznie spowolnionym odczycie śladu. Trzy pełne przebiegi Playwright bez niepowodzeń.

### Krok 1.9: Multimedia z plików
- **ID:** MM-01–MM-04, MM-06–MM-08.
- **Zakres prac:** wstawianie (plik, przeciąganie, schowek), osadzanie zasobów, odtwarzacze, PDF.js z ponownym renderowaniem, transformacje i kadrowanie, adnotacje na warstwie rysunkowej.

### Krok 1.10: Funkcje systemowe
- **ID:** TLO-02, TLO-03, MM-05, MM-09; drobne usterki: TLO-08 (K1), WAR-03 (komunikat), RYS-12 i WEJ-03 (testy).
- **Zakres prac:** okno przezroczyste z trybem przepuszczania i mini-paskiem, zrzuty ekranu (Rust/Kotlin), YouTube, według wniosków z kroku 1.1.
- **Drobne usterki B1–B5** z raportu `docs/raporty/ETAP-1-krok-1.8-poprawka-3-weryfikacja.md` (zgoda właściciela 2026-12-27):
  1. B1: komunikat o złym pliku znika po otwarciu innej lekcji także wtedy, gdy w trakcie odczytu pliku usunięto warstwę tła i cofnięto usunięcie.
  2. B2: gdy wybrano dwa pliki jeden po drugim, komunikat dotyczy tylko ostatniego z nich.
  3. B3: komunikat o blokadzie znika po odblokowaniu warstwy także wtedy, gdy w międzyczasie skończył się odczyt pliku wybranego wcześniej.
  4. B4: komentarz przy testach lasera wspomina o limicie czasu testu.
  5. B5: test palców, które w trakcie gestu schodzą się w jednym punkcie.
  - Testy: po jednym dla B1, B2, B3 i B5, sprawdzone celowym psuciem kodu.

### Krok 1.11: Eksport, język i motywy
- **ID:** DAN-04, DAN-05, UI-01, UI-02.
- **Zakres prac:** eksport PDF/PNG przez API eksportu wtyczek, pełne tłumaczenia PL/EN, motyw systemowy, test kontrastu.

### Krok 1.12: Interfejs pracy i prezentacji
- **ID:** UI-03–UI-08, INT-01, domknięcie RYS-12 (K2, P22).
- **Zakres prac:** szybki pasek, edytor skrótów, tryb prezentacji z menu kontekstowym, pełny ekran, tryb dwóch monitorów z oknem sterowania i notatkami, synchronizacja okien; test lasera w trybie prezentacji i dwóch monitorów (RYS-12 K2).
- **Przewijanie paneli (UI-05 K1, wymaganie właściciela z 2026-12-26):** dziś panele wszystkich narzędzi są stale rozwinięte jeden pod drugim w prawej kolumnie, więc do ustawień narzędzia (np. „Układ współrzędnych”) trzeba przewijać. Krok 1.12 musi to usunąć. Rozwiązanie wykonawca proponuje właścicielowi przed rozpoczęciem kroku (np. panele zwijane, a widoczny tylko panel aktywnego narzędzia).

### Krok 1.13: Wtyczki zewnętrzne
- **ID:** WAR-07–WAR-11, WAR-12 (dokumentacja końcowa).
- **Zakres prac:** kreator pierwszego uruchomienia, Ustawienia → Warstwy, instalacja z pliku, katalog online z sumami SHA-256, aktualizacje i migracje, pakowanie wtyczki testowej jako `.tablica-warstwa`.

### Krok 1.14: Wydanie i wydajność
- **ID:** NF-02, NF-03, NF-05, domknięcie PLAT-01–03 i NF-01.
- **Zakres prac:** workflow wydań (T11, podpisywanie APK), lekcja referencyjna i benchmarki, optymalizacje wskazane przez pomiary, test offline, „O programie” z licencjami, pełna regresja, informacja w dokumentacji wydania o dotyku na Windows (WEJ-03 K3, P23) i o włączeniu Windows Ink w sterowniku tabletu graficznego (WEJ-02 K1, P32) oraz o rysiku na tablecie z Androidem niesprawdzonym na prawdziwym urządzeniu, jeśli R10 i R13 nie wykonano na tablecie z rysikiem (P33).
- **Warunek ukończenia:** gotowość do `/weryfikuj-etap 1`.

## 5. Testy ręczne (na urządzeniach)
Szczegółowe procedury audytor przeniesie do raportu weryfikacji.

| Nr | ID | Platforma / urządzenie | Procedura (skrót) | Oczekiwany wynik |
|---|---|---|---|---|
| R01 | PLAT-01 | Windows 10 i 11 | Instalacja z .exe, uruchomienie, odinstalowanie | Bez błędów |
| R02 | PLAT-02 | Linux właściciela | AppImage i .deb: uruchomienie | Bez błędów |
| R03 | PLAT-03 | Tablet Android | Instalacja APK, uruchomienie | Bez błędów |
| R10 | WEJ-01, WEJ-05, RYS-01, NF-04 | Tablet Android + rysik (zastępczo Wacom przez USB, P33) | Pisanie zdania, kreski z różnym naciskiem, gumka rysika | Płynna kreska, nacisk widoczny, brak „ciągnięcia” |
| R11 | WEJ-02, WEJ-05, NF-04 | Tablet graficzny (Win, Lin) | Jak R10 | Jak R10 |
| R12 | WEJ-03, RYS-01 | Ekran dotykowy tabletu z Androidem (P23) | Rysowanie palcem, pinch, przesuwanie dwoma palcami | Gesty nie rysują |
| R13 | WEJ-06 | Tablet Android + rysik (zastępczo według P33) | Minuta pisania z dłonią na ekranie | 0 przypadkowych kresek |
| R20 | TLO-02 | Windows, Linux | Tło przezroczyste nad przeglądarką, rysowanie | Rysunki nad stroną |
| R21 | TLO-02 | Windows, Linux | Tryb przepuszczania: przewijanie strony, klikanie linków, powrót | Strona reaguje, rysunki widoczne |
| R22 | TLO-02, INT-01 | Windows | Udostępnianie całego ekranu w komunikatorze | Odbiorca widzi rysunki nad programami |
| R23 | TLO-03 | Android | Tło przezroczyste: zgoda, zrzut innej aplikacji, rysowanie | Zrzut jako tło |
| R30 | MM-02 | Win, Lin, And | Odtwarzanie MP4 1080p | Obraz i dźwięk płynne |
| R31 | MM-05 | Win, Lin, And | Film YouTube z linku | Odtwarza się |
| R32 | MM-09 | Windows, Linux | Zrzut fragmentu przeglądarki | Fragment na tablicy |
| R33 | MM-09 | Android | Zrzut fragmentu innej aplikacji | Fragment na tablicy |
| R40 | UI-08 | Laptop + monitor | Tryb dwóch monitorów, rysowanie, notatki, odłączenie monitora | Zgodnie z UI-08 K1–K5 |
| R41 | INT-01 | Windows | Udostępnienie okna tablicy: Teams, Zoom, Meet, Discord (z wideo) | Odbiorca widzi tablicę i wideo, bez czarnego ekranu |
| R42 | INT-01 | Linux | Udostępnienie okna: Zoom, Meet | Jak R41 |
| R43 | INT-01, UI-08 | Windows | Udostępnienie samego okna tablicy w trybie dwóch monitorów | Odbiorca widzi tylko tablicę |
| R50 | NF-02 | GitHub | Przegląd szkicu wydania i publikacja | Wydanie z instalatorami i sumami |
| R51 | NF-03 | Laptop referencyjny | Lekcja referencyjna: licznik klatek, pamięć, czasy startu i otwarcia | Progi NF-03 K1–K3 |
| R52 | wszystkie | Win, Lin, And | Lekcja próbna 15 min z użyciem wszystkich narzędzi etapu | Brak błędów, odczucia właściciela zapisane w raporcie |

## 6. Ryzyka
| Ryzyko | Prawd. | Wpływ | Działanie zapobiegawcze |
|---|---|---|---|
| Wayland ogranicza przezroczyste okna z przepuszczaniem kliknięć, pozycjonowanie okien na monitorach i zrzuty ekranu | Wysokie | Wysoki | Prototyp w kroku 1.1; xdg-desktop-portal; ewentualne ograniczenie opisane przez `/zmiana-wymagan` |
| YouTube w WebView Tauri odmawia odtwarzania (nagłówek Referer / pochodzenie `tauri://`) | Średnie | Średni | Prototyp 1.1; youtube-nocookie, właściwa polityka Referer lub lokalne pochodzenie http |
| Brak kodeka H.264 w WebKitGTK bez wtyczek GStreamer | Średnie | Średni | Zależności pakietu .deb (gst-libav), dołączenie do AppImage, komunikat dla użytkownika |
| Różnice WebView (WebView2 / WebKitGTK / Android WebView) w Pointer Events, `getCoalescedEvents`, `desynchronized` | Wysokie | Średni | Prototyp 1.1, ścieżki zapasowe, testy ręczne na każdej platformie |
| Nacisk tabletu graficznego nieprzekazywany przez WebKitGTK | Średnie | Wysoki | Prototyp 1.1; w razie potrzeby odczyt nacisku po stronie Rust |
| Android: opóźnienie rysika i wydajność WebView na tablecie | Średnie | Wysoki | Pomiary w 1.1 i 1.4, optymalizacja renderowania |
| Duży zakres etapu (73 ID, 15 kroków) | Wysokie | Średni | Małe kroki, weryfikacja kroków w trakcie (`/weryfikuj-etap 1 krok M`), możliwe wydania testowe `v0.0.x` |
| Duże pliki lekcji z osadzonym wideo | Średnie | Niski | Decyzja P10; strumieniowy zapis ZIP |
| Wtyczki z pliku mają pełny dostęp do kontekstu JS | Niskie | Średni | Ostrzeżenie (P14), sumy SHA-256 w katalogu, dostęp do dokumentu tylko przez API |
| Zmiany w Tauri 2 i zależnościach | Niskie | Średni | Przypięte wersje, lockfile, aktualizacje świadomie, z testami |

## 7. Pytania do właściciela
### Pytania otwarte
| Nr | Pytanie | Rekomendacja | Odpowiedź |
|---|---|---|---|
| P1 | WAR-07 mówi o wyborze warstw „przy instalacji”. Czy wystarczy kreator przy pierwszym uruchomieniu (na Androidzie instalator nie ma opcji)? | Tak, kreator przy pierwszym uruchomieniu na wszystkich platformach | Przyjęto rekomendację |
| P2 | Czy warstwy rysunkowa i tło są obowiązkowe (nie da się ich odinstalować)? | Tak | Przyjęto rekomendację |
| P3 | Czy lekcja może mieć kilka warstw tego samego typu (np. dwie rysunkowe: pod multimediami i nad nimi)? | Tak, dowolna liczba instancji każdego typu | Przyjęto rekomendację |
| P4 | Cofanie: jedna wspólna historia wszystkich warstw w kolejności chronologicznej, czy osobna dla każdej warstwy? | Wspólna, chronologiczna | Przyjęto rekomendację |
| P5 | Autozapis: nadpisuje plik lekcji czy zapisuje osobną kopię zapasową? | Osobna kopia w katalogu odzyskiwania; plik lekcji zmienia się tylko przy „Zapisz” | Przyjęto rekomendację |
| P6 | Czy istniejącą lekcję można przełączyć między trybem płótna i stron? | Nie w etapie 1; tryb wybierany przy tworzeniu | Przyjęto rekomendację |
| P7 | Format stron w trybie stron? | 16:9 (zgodny z udostępnianiem ekranu), do wyboru także A4 poziomo i pionowo | Przyjęto rekomendację |
| P8 | Eksport PDF w trybie płótna: jedna duża strona z całą zawartością czy podział na kartki A4? | Jedna strona obejmująca całą zawartość | Przyjęto rekomendację |
| P9 | Adnotacje na zatrzymanym wideo: po wznowieniu zostają na ekranie czy znikają (i wracają na tej klatce)? | Zostają (prostsze, przewidywalne) | Przyjęto rekomendację |
| P10 | Wideo osadzać w pliku lekcji (przenośność, duży plik) czy linkować do pliku na dysku? | Osadzać; plik > 200 MB pyta o wybór | Przyjęto rekomendację |
| P11 | Tryb dwóch monitorów: gdzie rysujesz? Na tablicy (drugi monitor), na podglądzie w oknie sterowania, czy na obu? | Na obu | Przyjęto rekomendację |
| P12 | Sprzęt testowy: model laptopa (sprzęt referencyjny NF-03), dystrybucja Linuksa i sesja (X11 czy Wayland), tablet z Androidem i wersja systemu, model tabletu graficznego. Minimalna wersja Androida? | Android 10 lub nowszy | Przyjęto: Android 10+. Laptop referencyjny (odczyt z systemu 2026-11-01): Dell Inspiron 15 3535, AMD Ryzen 5 7530U (6 rdzeni / 12 wątków), 16 GB RAM, AMD Radeon (zintegrowana), ekran 1920×1080 120 Hz bez obsługi dotyku, NVMe 512 GB, Windows 11 Home 25H2 (build 26200). Odpowiedź właściciela (2026-12-25): Linux Pop!_OS 24.04 z pulpitem COSMIC (sesja Wayland, wynika z COSMIC; do potwierdzenia przez `echo $XDG_SESSION_TYPE` w kroku 1.1), tablety graficzne Wacom, różne tablety z Androidem. Modele tabletów Wacom nie są potrzebne (właściciel, 2026-12-27; P32). Tabletu z Androidem i rysikiem właściciel nie ma (2026-12-27; R10 i R13: P33). **Do podania przez właściciela:** dowolny tablet z Androidem 10+ (model, wersja). Urządzenia z Windows i ekranem dotykowym właściciel nie ma (R12: P23) |
| P13 | Nazwa i właściciel repozytorium GitHub (adres katalogu warstw i wydań)? Klucz podpisu APK utworzysz według instrukcji w kroku 1.14? | `ArturWnuk/tablica` | Przyjęto: `ArturMWnuk/tablica` (poprawka 2026-11-01: faktyczna nazwa konta GitHub; identyfikator aplikacji `io.github.arturmwnuk.tablica`); klucz APK właściciel tworzy w kroku 1.14 |
| P14 | Instalacja warstwy z pliku: wystarczy ostrzeżenie, czy blokować pakiety spoza katalogu? | Ostrzeżenie | Przyjęto rekomendację |
| P16 | WAR-06 K1 wymaga testu gumki i zaznaczania, które powstają dopiero w kroku 1.6. Kiedy domknąć WAR-06? | W kroku 1.2 mechanizm izolacji sprawdzony narzędziem wtyczki testowej; test K1 z gumką i zaznaczaniem w kroku 1.6, wtedy WAR-06 dostaje ZAIMPL. | Przyjęto rekomendację (2026-11-19) |
| P17 | (a) Czy cofanie i ponawianie ma działać na zablokowanej i ukrytej warstwie? (b) W którym kroku dodawanie i usuwanie warstw z cofaniem (P3, DAN-03 K1)? | (a) Nie: krok zmieniający zawartość takiej warstwy jest wstrzymany z komunikatem, chronologia historii zostaje; (b) w kroku 1.3-poprawka, w panelu warstw | (a) Nie (właściciel, 2026-11-19); (b) właściciel powierzył decyzję, przyjęto rekomendację (2026-11-19) |
| P18 | (a) WEJ-05 K3 i przycisk gumki rysika z D4 (WEJ-02) wymagają gumki, która powstaje dopiero w kroku 1.6 (RYS-03/04). Kiedy domknąć WEJ-05? (b) D4 mówi, że po użyciu rysika palec „nie rysuje (tylko gesty)”. Co robi wtedy pojedynczy palec? (c) D2 „do 1,5×”: jak rośnie poszerzenie? | (a) Jak P16: w kroku 1.4 mechanizm przełączania sprawdzony narzędziem testowym; w kroku 1.6 podłączenie gumki warstwy rysunkowej i test z nią, wtedy WEJ-05 dostaje ZAIMPL. (WEJ-02 po R11). (b) Pojedynczy palec przesuwa widok (dwa palce: przesuwanie i pinch). (c) Liniowo od 1× przy 45° do 1,5× przy 90° | Przyjęto rekomendację (właściciel, 2026-11-20) |
| P19 | Zakreślacz mnoży kolory tylko w obrębie warstwy rysunkowej. Czy nad obrazem lub PDF z innej warstwy (krok 1.9, MM-08) ma też mnożyć, czy wystarczy półprzezroczysta nakładka 40 %? | Półprzezroczysta nakładka 40 % | Przyjęto rekomendację (właściciel, 2026-12-25); w obrębie warstwy rysunkowej bez zmian |
| P20 | Numer warstwy w panelu liczył jej położenie w stosie, więc przesunięcie warstwy zmieniało jej nazwę (test ręczny Q3). Jak numerować warstwy? | Numer nadawany trwale przy dodaniu: pierwsza warstwa typu bez numeru, kolejne 2, 3, …; numery zwolnione przez usunięcie nie są używane ponownie; numer zapisywany w lekcji | Przyjęto rekomendację (właściciel, 2026-11-21): nazwa warstwy nie może się zmieniać przy zmianie miejsca w stosie |
| P21 | Interpretacje kroku 1.5 (raport weryfikacji, sekcja 6 i zalecenie 4): (1) pytanie o niezapisane zmiany; (2) dokąd zapisuje przywrócona lekcja; (3) co robi „Nie” na pytanie o przywrócenie; (5) czy przesunięcie widoku oznacza zmiany | (1) tak/nie „odrzucić zmiany?”; (2) do pierwotnego pliku; (3) usuwa kopię; (5) nie | Właściciel, 2026-12-02: (1) **zmienione:** trzy odpowiedzi Zapisz / Nie zapisuj / Anuluj; „Zapisz” bez pliku otwiera „Zapisz jako”, a anulowanie tego okna anuluje całą operację; (2) potwierdzone; (3) **zmienione:** „Nie” przenosi kopię do podkatalogu archiwum w katalogu odzyskiwania (zachowanych 5 ostatnich); kopii nieodczytanych i z nowszej wersji programu nigdy nie usuwamy automatycznie; (5) potwierdzone. Realizacja: krok 1.5-poprawka |
| P22 | Kroku 1.6 nie da się w pełni domknąć dla dwóch kryteriów, które zależą od późniejszych kroków: RYS-12 K2 (ślad lasera widoczny w trybie prezentacji i w oknie tablicy w trybie dwóch monitorów; tryby powstają w kroku 1.12, UI-06, UI-08) i RYS-14 K4 (zaznaczanie figur, układu współrzędnych i osi liczbowej; elementy powstają w kroku 1.7). Kiedy domknąć RYS-12 i RYS-14? | Jak P16: w kroku 1.6 mechanizm gotowy i sprawdzony na kreskach i tekście (zaznaczanie) oraz w oknie tablicy (laser); RYS-14 K4 domknąć w kroku 1.7 (każdy nowy element z testem zaznaczenia, przesunięcia, skalowania i usunięcia), RYS-12 K2 w kroku 1.12 (test lasera w trybie prezentacji i dwóch monitorów); do tego czasu oba W TOKU | Przyjęto rekomendację (właściciel, 2026-12-25) |
| P23 | Właściciel nie ma komputera z Windows i ekranem dotykowym (P12, 2026-12-25), a WEJ-03 K3 i test R12 wymagają takiego urządzenia. Jak sprawdzić WEJ-03 K3? | R12 wykonać na tablecie z Androidem (ten sam potok wejścia i silnik Chromium); dotyk na Windows opisać w dokumentacji wydania jako niesprawdzony na prawdziwym urządzeniu, bo gestów systemowych Windows (np. przytrzymanie palca) tablet nie sprawdzi; jeśli przed krokiem 1.14 uda się pożyczyć takie urządzenie, wykonać R12 także na nim | Przyjęto rekomendację (właściciel, 2026-12-25) |
| P24 | Czy laser ma działać, gdy warstwa rysunkowa jest zablokowana (raport 1.6, sekcja 6, pkt 4 (6))? | Tak: laser nie zmienia dokumentu, więc nie narusza WAR-03 K1. Na ukrytej warstwie bez zmian (nie działa) | Przyjęto rekomendację (właściciel, 2026-12-25). Realizacja: krok 1.6-poprawka-5 |
| P25 | Teksty leżą zawsze nad kreskami tej samej warstwy, więc przekreślenie piórem jest pod literami (raport 1.6, sekcja 6, pkt 4 (4)). Zostawić? | Tak | Przyjęto rekomendację (właściciel, 2026-12-25) |
| P26 | Pozostałe interpretacje kroku 1.6 (raport 1.6, sekcja 6): Backspace usuwa zaznaczenie jak Delete; Shift + kliknięcie odznacza; jedno kliknięcie narzędziem „Tekst” otwiera edycję; prostokąt i lasso wybierają elementy leżące w całości w środku; gumka nie usuwa tekstu; kreski zachowują grubość przy skalowaniu; końcówka gumki rysika używa trybu z panelu gumki | Zostawić | Potwierdzone (właściciel, 2026-12-25) |
| P27 | WAR-06 K2: czy polecenie ze starego uchwytu (warstwa usunięta albo lekcja wymieniona) ma być ignorowane, czy zgłaszać błąd (raport 1.6-poprawka-2, zalecenie 3)? | Ignorowane bez błędu; próba dostępu do obcej warstwy nadal zgłasza `LayerAccessError` | Przyjęto rekomendację (właściciel, 2026-12-25) |
| P28 | Cofnięcie lub ponowienie w trakcie przeciągania (wymazywanie, przesuwanie, skalowanie) jest nadpisywane po puszczeniu przycisku (raport 1.6-poprawka-7, sekcja 6, pkt 1). Wstrzymać cofanie czy przerwać ruch? | Wstrzymać: od naciśnięcia do puszczenia przycisku (podniesienia rysika lub palca) cofanie i ponawianie nic nie robią, a rozpoczęty ruch trwa dalej | Przyjęto rekomendację (właściciel, 2026-12-25). Realizacja: krok 1.7 |
| P29 | Interpretacje kroku 1.7 (raport 1.7, sekcja 7): (1) kolejność rysowania na warstwie: układ współrzędnych i oś, figury, kreski, tekst; (2) gumki usuwają tylko kreski; (3) do krawędzi przyciąga się tylko pióro, decyduje początek kreski, a kreska prowadzona w poprzek krawędzi (ponad 60°) zostaje swobodna; (4) niedokończony wielokąt z co najmniej 3 wierzchołkami zapisuje się przy zmianie narzędzia, krótszy przepada; (5) panel figur ustawia styl następnych figur; (6) Shift przy uchwycie prostokąta i elipsy zachowuje proporcje; (7) kolor układu, osi i oznaczeń to bieżący kolor pióra; (8) przyrządy zostają widoczne do schowania lub zamknięcia programu, leżą na aktywnej warstwie rysunkowej i nie dają się przesuwać laserem ani na zablokowanej warstwie; (9) Shift nie działa przy obrocie dwoma palcami; (10) cyrkla nie przesuwa się dwoma palcami; (11) promień cyrkla co 0,1 cm, od 0,5 do 60 cm; (12) oś liczbowa ma najwyżej 200 kresek podziałki | Zostawić | Potwierdzone (właściciel, 2026-12-26) |
| P30 | Pytania kroku 1.8: (1) TLO-08 na nieskończonym płótnie: do czego odnoszą się tryby „rozciągnij, dopasuj, wypełnij, środek”? (2) OBS-02: co widać poza krawędzią strony? (3) Czy można usunąć stronę, gdy na zablokowanej warstwie jest na niej treść? | (1) Obraz przyklejony do tablicy: zajmuje obszar widoczny w chwili ustawienia, przesuwa się i skaluje z rysunkami; poza nim kolor tła; kafelki wypełniają całe płótno; w trybie stron obraz odnosi się do strony. (2) Przyciemnione otoczenie. (3) Można usunąć, operację da się cofnąć | Przyjęto rekomendacje (właściciel, 2026-12-26). Realizacja: krok 1.8 |
| P31 | OBS-01 K2: co ma robić „Pokaż całość”, gdy treść nie mieści się na ekranie przy 10 % (raport 1.8, U1)? | Zejść poniżej 10 %, żeby zawsze pokazać całą treść; ręczne powiększanie zostaje w zakresie 10–1000 % (D5) | Przyjęto rekomendację (właściciel, 2026-12-26). Realizacja: krok 1.8-poprawka |
| P32 | Właściciel (2026-12-27): „Program powinien działać ze wszystkimi tabletami Wacom”. Które tablety obsługujemy i na czym wykonać R11 (WEJ-02)? | Każdy tablet Wacom, którego sterownik przekazuje rysik przez system (na Windows przez Windows Ink), bez kodu zależnego od modelu; bez obsługi sterowników działających wyłącznie przez Wintab. R11 na jednym dowolnym tablecie Wacom właściciela, na Windows i na Linuksie, z modelem zapisanym przy wyniku. Wymóg włączenia Windows Ink opisać w dokumentacji wydania (krok 1.14). Nacisk na Linuksie rozstrzyga krok 1.1 | Przyjęto rekomendację (właściciel, 2026-12-27) |
| P33 | Właściciel nie ma tabletu z Androidem i rysikiem (2026-12-27), a R10 (WEJ-01 K2, WEJ-05 K5, NF-04) i R13 (WEJ-06 K3) oraz część kroku 1.1 (rysik w Android WebView) wymagają takiego urządzenia. Jak je sprawdzić? | (1) Krok 1.1: tablet Wacom podłączony do zwykłego tabletu z Androidem przez USB (OTG), jeśli model działa z Androidem; w przeciwnym razie symulowane zdarzenia rysika z komputera, które sprawdzają samo rozpoznawanie rysika, a nie pisanie. (2) R10 na Wacomie podłączonym do tabletu, jeśli zadziała. (3) R13: testy automatyczne (WEJ-06 K1, K2) i próba, w której właściciel pisze na Wacomie i dotyka ekranu dłonią; nie zastępuje to pisania z dłonią opartą obok rysika. (4) Jeśli przed krokiem 1.14 uda się pożyczyć tablet z rysikiem, wykonać na nim R10 i R13; jeśli nie, dokumentacja wydania podaje, że rysik na tablecie z Androidem nie był sprawdzony na prawdziwym urządzeniu. Pozostałe testy Androida (R03, R12, zrzut ekranu, YouTube, MP4) na zwykłym tablecie z Androidem 10+ | Przyjęto rekomendację (właściciel, 2026-12-27) |

### Tabela D: parametry domyślne (zatwierdzone 2026-11-01)
| Nr | Dotyczy | Propozycja |
|---|---|---|
| D1 | RYS-12 | Ślad lasera zanika płynnie po 2 s |
| D2 | WEJ-05 | Nachylenie rysika > 45° poszerza kreskę pióra do 1,5× (efekt ołówka); zakreślacz ignoruje nachylenie |
| D3 | DAN-03, WEJ-03 | Gesty: stuknięcie dwoma palcami = cofnij, trzema = ponów |
| D4 | WEJ-03, WEJ-06, WEJ-02 | Po pierwszym użyciu rysika palec nie rysuje (tylko gesty) do końca sesji; przełącznik w ustawieniach. Przycisk rysika: pierwszy = menu kontekstowe, drugi = gumka |
| D5 | OBS-01 | Powiększenie 10–1000 % (wyjątek dla „Pokaż całość”: P31) |
| D6 | DAN-03 | Limit cofania ustawiany w zakresie 10–500 |
| D7 | DAN-02 | Interwał autozapisu 1–60 min lub wyłączony |
| D8 | UI-03 | Szybki pasek: do 12 pozycji; pozycja = narzędzie z ustawieniami (np. „czerwone pióro 3 px”) |
| D9 | UI-06, TLO-02 | Skróty: F5 tryb prezentacji, Esc wyjście, F11 pełny ekran, Ctrl+Shift+Spacja przełączanie rysowanie/przepuszczanie |
| D10 | UI-01 | Domyślny język = język systemu (polski → PL, inne → EN) |
| D11 | UI-02 | Motywy: jasny, ciemny, systemowy; domyślnie systemowy |
| D12 | WAR-02–05, DAN-03 | W historii cofania: kolejność i przezroczystość warstw tak; widoczność i blokada nie (to ustawienia widoku) |
| D13 | WAR-10, WAR-11, NF-05 | Sprawdzanie aktualizacji warstw raz na dobę przy starcie, wyłączalne w ustawieniach |
| D14 | RYS-06–09, TLO-04 | 1 cm na tablicy = 37,8 px przy powiększeniu 100 % (96 dpi); domyślne oczko kratki 5 mm |
| D15 | RYS-11 | Oś liczbowa: punkty i przedziały z końcami otwartymi (puste kółko) i zamkniętymi (pełne kółko) |
| D16 | OBS-02, TLO-01 | Strony: dodawanie, usuwanie, duplikowanie i zmiana kolejności w panelu miniatur; tło ustawiane dla całej lekcji z możliwością zmiany na pojedynczej stronie |
| D17 | TLO-03, MM-09 | Android: po zgodzie Tablica przechodzi w tło, pojawia się pływający przycisk „Zrzut”; dotknięcie wykonuje zrzut i wraca do Tablicy (dla MM-09 z kadrowaniem) |
| D18 | DAN-03, WEJ-03 (D3) | (Zatwierdzone przez właściciela 2026-11-19.) Stuknięcie wieloma palcami = wszystkie palce podniesione najpóźniej 350 ms po dotknięciu pierwszym, żaden nie przesunął się o więcej niż 12 px; inaczej to inny gest (np. przesuwanie widoku) |
