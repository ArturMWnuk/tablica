# Stan projektu

> Czytaj na początku każdej sesji. Aktualizuj po każdym kroku. Najnowsze wpisy dziennika są na górze.

## Bieżąca sytuacja
| Pole | Wartość |
|---|---|
| Wersja dokumentacji | 1.1 |
| Wersja programu | — (brak wydań) |
| Bieżący etap | 1 |
| Status etapu | REALIZACJA |
| Plan etapu | `docs/etapy/ETAP-1-plan.md` (ZATWIERDZONY 2026-11-01) |
| Bieżący krok | 1.8-poprawka-3 UKOŃCZONY (weryfikacja: WARUNKOWO); 1.9 i 1.10 dopiero po domknięciu 1.1; 1.1 W TOKU (Linux: prototypy przygotowane, czekają na uruchomienie na Pop!_OS; Android: brakuje danych tabletu, P12) |
| Gałąź robocza | `etap-1` |

## Etapy
| Etap | Status | Plan | Raport weryfikacji | Wersja |
|---|---|---|---|---|
| 1 | REALIZACJA | `docs/etapy/ETAP-1-plan.md` | — | — |
| 2 | NIEROZPOCZĘTY | — | — | — |
| 3 | NIEROZPOCZĘTY | — | — | — |
| 4 | NIEROZPOCZĘTY | — | — | — |
| 5 | NIEROZPOCZĘTY | — | — | — |

## Kroki bieżącego etapu
Statusy: OCZEKUJE, W TOKU, UKOŃCZONY.

| Krok | Nazwa | Zakres (ID) | Status | Commit |
|---|---|---|---|---|
| 1.0 | Szkielet projektu i CI | PLAT-01–03 (K1), NF-01 (K1, K2 częściowo), UI-01, UI-02 (infrastruktura) | UKOŃCZONY (CI zielone: przebieg 41352386876) | 02efcb7, abae05a |
| 1.1 | Prototypy ryzyk technicznych | przygotowanie: TLO-02, TLO-03, MM-02, MM-05, MM-09, WEJ-02, NF-04 | W TOKU (Windows gotowy: 14/14 sprawdzeń; Linux i Android po P12) | (ten commit) |
| 1.2 | Rdzeń dokumentu i API wtyczek | WAR-01, WAR-06, WAR-12 (v1) | UKOŃCZONY (WAR-06 K1 dla gumki i zaznaczania w 1.6, P16) | 655784b |
| 1.3 | Historia i operacje na warstwach | DAN-03, WAR-02–05 | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.3-weryfikacja.md`) | 0bdd68b |
| 1.3-poprawka | Domknięcie WAR-02 i DAN-03 po weryfikacji | WAR-02 (K1), WAR-03 (P17 a), DAN-03 (P17 b: dodawanie i usuwanie warstw), WAR-01 K3 (interfejs) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.3-poprawka-weryfikacja.md`) | f6fd8e4 |
| 1.3-poprawka-2 | Przypadki brzegowe historii warstw | DAN-03 (P17 b), WAR-03 (P17 a) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.3-poprawka-2-weryfikacja.md`) | 9e477e1 |
| 1.3-poprawka-3 | Pętla efektów w panelu warstw | WAR-01 (K3) | UKOŃCZONY (kontrole zielone, bez weryfikacji audytora; wykonany 2026-11-21 przy przygotowaniu testów ręcznych) | d644f02 |
| 1.3-poprawka-4 | Trwałe numery warstw (P20) | WAR-01 (K3), WAR-04 (K1) | UKOŃCZONY (kontrole zielone, bez weryfikacji audytora; Q3 do powtórzenia przez właściciela) | ff68cba |
| 1.4 | Wejście i pisanie | WEJ-01–06, RYS-01, RYS-02, NF-04 | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.4-weryfikacja.md`; WEJ-04 K1 do poprawki; WEJ-05 K3 domknięcie w 1.6, P18; WEJ-02 po R11) | c1ee23b |
| 1.4-poprawka | Spacja z przeciąganiem po weryfikacji | WEJ-04 (K1) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.4-poprawka-weryfikacja.md`; w Edge suwak grubości i pole wyboru D4 nadal zatrzymują fokus) | 07d4ce6 |
| 1.4-poprawka-2 | Spacja po użyciu suwaka i pola wyboru | WEJ-04 (K1) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.4-poprawka-2-weryfikacja.md`; selektor koloru bez testu automatycznego, ręczny W5f; W5b i W5c zaliczone przez właściciela) | 1110dc0 |
| 1.5 | Zapis i odczyt lekcji | DAN-01, DAN-02 | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.5-weryfikacja.md`; DAN-02 K1 bez testu zakresu interwału) | bea75b5 |
| 1.5-poprawka | Domknięcie DAN-02 K1 i decyzje P21 | DAN-02 (K1, K3), DAN-01 (K4) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.5-poprawka-weryfikacja.md`) | 41c90a6 |
| 1.6 | Edycja rysunku | RYS-03, RYS-04, RYS-12–14, domknięcie WAR-06 (K1, P16), WEJ-05 K3 (P18 a) | UKOŃCZONY (RYS-12 K2 i RYS-14 K4 do domknięcia w krokach 1.12 i 1.7, P22) | 2c92cda |
| 1.6-poprawka | Izolacja zaznaczania po weryfikacji | WAR-06 (K2), RYS-13, RYS-03, RYS-04, RYS-14 (zalecenia raportu 1.6) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.6-poprawka-weryfikacja.md`; WAR-06 K2 przy otwarciu lekcji) | c50783e |
| 1.6-poprawka-2 | Zaznaczanie przy wymianie lekcji i zmianach struktury | WAR-06 (K2), RYS-13, RYS-04, RYS-14 (zalecenia raportu 1.6-poprawka) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.6-poprawka-2-weryfikacja.md`; WAR-06 OK) | f84a15a |
| 1.6-poprawka-3 | Tekst w trakcie pisania przy poleceniach Plik i opis API | RYS-13, DAN-01 (K4), WAR-12 (zalecenia 1–2 raportu 1.6-poprawka-2) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.6-poprawka-3-weryfikacja.md`; opis `deactivate()` niepełny, WAR-12) | 9c8a6eb |
| 1.6-poprawka-4 | Zapis w zbudowanym programie i pasek ustawień | DAN-01, DAN-02, UI-01, UI-02 (usterki U1–U3) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.6-poprawka-4-weryfikacja.md`) | bbf3c12 |
| 1.6-poprawka-5 | Laser na zablokowanej warstwie | RYS-12, WAR-03 (K1), WAR-12 (P24) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.6-poprawka-5-weryfikacja.md`) | 427290b |
| 1.6-poprawka-6 | Tekst w trakcie pisania przy cofaniu zmian struktury | RYS-13, DAN-03, WAR-12 (K1), DAN-01 (K4, test) (zalecenia 1, 2 i 4 raportu 1.6-poprawka-3) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.6-poprawka-6-weryfikacja.md`; poprawka zapisanego tekstu ginie po cofnięciu jego utworzenia, RYS-13) | 0f6003c |
| 1.6-poprawka-7 | Poprawka tekstu, którego utworzenie cofnięto | RYS-13, DAN-03 (zalecenie 1 raportu 1.6-poprawka-6) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.6-poprawka-7-weryfikacja.md`) | 9f70a1c |
| 1.7 | Figury, przyrządy, narzędzia matematyczne | RYS-05–11, domknięcie RYS-14 (K4, P22), DAN-03 (P28) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.7-weryfikacja.md`; RYS-10 K1 i RYS-11 K1: wartość wpisana w panelu przepada po kliknięciu tablicy) | 9111e09 |
| 1.7-poprawka | Wartości z panelu, przerwany łuk i Delete w trakcie zaznaczania | RYS-10 (K1), RYS-11 (K1, K2), RYS-09 (K2), RYS-14 (K2, K3) (usterki U1–U3 raportu 1.7) | UKOŃCZONY (weryfikacja: ZALICZONY, `docs/raporty/ETAP-1-krok-1.7-poprawka-weryfikacja.md`) | f29e892 |
| 1.8 | Obszar tablicy i tła | OBS-01, OBS-02, TLO-01, TLO-04–08 | UKOŃCZONY (P30; weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.8-weryfikacja.md`; OBS-01 K2: „Pokaż całość” nie pokazuje całej długiej lekcji) | a9da387 |
| 1.8-poprawka | „Pokaż całość” w długiej lekcji i drobne usterki tła | OBS-01 (K1, K2, P31), OBS-02 (K2, test), TLO-07 (K1), TLO-08 (K1), DAN-03, WAR-03 (usterki U1, U3–U5 i luki T1, T2 raportu 1.8) | UKOŃCZONY (P31; weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.8-poprawka-weryfikacja.md`; OBS-01 K2: przesuwanie dwoma palcami poniżej 10 % powiększa widok) | 9696154 |
| 1.8-poprawka-2 | Dwa palce w bardzo małym widoku i stabilność testów | OBS-01 (K2, P31), WEJ-03 (K2), TLO-08 (K1), WAR-12 (testy), RYS-12 (test) (usterki N1, N2, luki T3, T4 i zalecenie 2 raportu 1.8-poprawka) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.8-poprawka-2-weryfikacja.md`; wszystkie ID OK, ale dwa inne testy lasera zależą od szybkości komputera) | f0bae06 |
| 1.8-poprawka-3 | Testy lasera niezależne od szybkości komputera i komunikat o pliku | RYS-12 (testy), WAR-03 (test), TLO-08 (K1), WEJ-03 (K2, test) (A1–A4 raportu 1.8-poprawka-2) | UKOŃCZONY (weryfikacja: WARUNKOWO, `docs/raporty/ETAP-1-krok-1.8-poprawka-3-weryfikacja.md`; TLO-08: w bardzo rzadkim przypadku komunikat o złym pliku zostaje w innej lekcji) | d7efe22 |
| 1.9 | Multimedia z plików | MM-01–04, MM-06–08 | OCZEKUJE | |
| 1.10 | Funkcje systemowe | TLO-02, TLO-03, MM-05, MM-09; drobne usterki B1–B5 raportu 1.8-poprawka-3 (TLO-08, WAR-03, testy RYS-12 i WEJ-03) | OCZEKUJE | |
| 1.11 | Eksport, język i motywy | DAN-04, DAN-05, UI-01, UI-02 | OCZEKUJE | |
| 1.12 | Interfejs pracy i prezentacji | UI-03–08, INT-01, domknięcie RYS-12 (K2, P22) | OCZEKUJE | |
| 1.13 | Wtyczki zewnętrzne | WAR-07–11, WAR-12 (dokumentacja końcowa) | OCZEKUJE | |
| 1.14 | Wydanie i wydajność | NF-02, NF-03, NF-05, domknięcie PLAT-01–03, NF-01 | OCZEKUJE | |

## Następne działania
1. Właściciel: uruchomić prototypy kroku 1.1 na komputerze z Pop!_OS (`spikes/platform/README.md`, sekcja „Linux”) i przekazać `wyniki-linux.tar.gz`. Potem w kroku 1.1: raport prototypów, ADR-010 i ADR-012 dla Linuksa.
2. Właściciel: podać brakujące szczegóły sprzętu (P12, punkt 8). Bez nich nie da się domknąć kroku 1.1 ani zacząć kroków 1.9 i 1.10.
3. Właściciel: potwierdzić interpretacje kroku 1.8 (otwarte pytania) i wykonać testy ręczne na Windows: H62–H72 (raport 1.8; H71 już po poprawce: ma być widać całą lekcję), H75–H78 (raport 1.8-poprawka), H44–H49, H51–H53 (raport 1.7) i H57–H59 (raport 1.7-poprawka).
4. **Przed krokiem 1.12:** uzgodnić z właścicielem, jak usunąć przewijanie paneli w prawej kolumnie (plan, krok 1.12; UI-05 K1).
5. **Przed krokiem 1.13:** zalecenie 2 z raportu weryfikacji kroku 1.5 — ograniczyć `lesson_write` / `lesson_read` (pliki `.tablica`, ścieżki z okna dialogowego lub listy ostatnich plików albo zakresy `tauri-plugin-fs`) i zapisać decyzję w ADR (model zaufania do wtyczek, P14). Decyzja właściciela z 2026-12-02.
6. Testy ręczne kroków 1.3–1.6 na Windows wykonał automatycznie Claude 2026-12-25 (`docs/raporty/ETAP-1-testy-automatyczne-2026-12-25.md`): po kroku 1.6-poprawka-4 38 zgodnych, 1 zgodny z uwagą (W5f), 1 obserwacja (F7). Właściciel: przejrzeć i zaakceptować wyniki, ocenić na oko płynność lasera (H5) i sprawdzić H18 prawdziwym rysikiem. Testy na Linuksie i Androidzie po P12.
7. Środowisko laptopa: naprawa Build Tools nie jest potrzebna (`oldnames.lib` jest na miejscu, aplikacja kompiluje się i linkuje lokalnie, sprawdzone 2026-12-25). Playwright Chromium naprawiony 2026-11-21 (`playwright install chromium --force`). Polecenia projektu uruchamiać Node 26 z `C:\Users\artur\AppData\Local\Programs\nodejs-portable\node-v26.13.0-win-x64` (Node w PATH to 20.12.2, za stary: pnpm pomija wtedy natywne bindingi).
8. Właściciel: podać brakujące szczegóły sprzętu (P12, lista w otwartych pytaniach), potem dokończyć krok 1.1 (Linux, Android, tablet graficzny).
9. Po P12: `/realizuj-krok 1.1` (Linux, Android, tablet graficzny); kroki 1.9 i 1.10 dopiero po domknięciu 1.1.

## Otwarte pytania
- P12 (sprzęt testowy), podano 2026-12-25: Linux Pop!_OS 24.04 z pulpitem COSMIC (sesja Wayland, wynika z COSMIC; do potwierdzenia przez `echo $XDG_SESSION_TYPE` w kroku 1.1), tablety graficzne Wacom, różne tablety z Androidem. Modele tabletów Wacom nie są potrzebne: R11 na jednym dowolnym (P32, 2026-12-27). Tabletu z Androidem i rysikiem właściciel nie ma: R10 i R13 zastępczo (P33, 2026-12-27). Część otwarta: dowolny tablet z Androidem 10+ (model, wersja). Urządzenia z Windows i ekranem dotykowym właściciel nie ma (R12: P23). Laptop referencyjny zapisany w planie (P12). **Potrzebne do dokończenia kroku 1.1** (część Windows wykonana 2026-11-10 za zgodą właściciela).
- Autozapis a tekst w trakcie pisania (raport 1.6-poprawka-3, sekcja 6, pkt 4; DAN-02): autozapis nie przerywa pisania i pomija wpisywany tekst, więc po awarii taki tekst przepada. Zostawić czy zmienić?
- H26 (raport 1.6-poprawka-3; RYS-13): Ctrl+S w trakcie pisania zapisuje tekst i zamyka pole, więc dalsze litery się nie pojawiają. Czy tak ma być?
- H27 (raport 1.6-poprawka-3; RYS-14): Ctrl+S kończy zaznaczenie, więc Delete nie usuwa potem zaznaczonej wcześniej kreski. Czy tak ma być?
- Interpretacje kroku 1.8 do potwierdzenia (dokumentacja i plan tego nie rozstrzygają): (1) strona 16:9 ma 1280 × 720 px przy 100 % (około 33,9 × 19 cm), A4 wymiary według D14; (2) tryb lekcji wybiera się pozycjami menu Plik „Nowa…”, a program startuje i Ctrl+N tworzy nieskończone płótno; (3) nowa lekcja ze stronami pokazuje całą stronę, dopóki użytkownik nie przesunie widoku; (4) wzór i obraz tła rysują się tylko na stronie; (5) początek osi tła leży w środku strony, a na płótnie w środku widoku z chwili wyboru; „jednostka podziałki” to długość 1 na osi w mm (domyślnie 10); (6) odstęp linii domyślnie 8 mm, margines 20 mm od lewej w kolorze linii; (7) domyślny kolor tła zależy od motywu; (8) kolor z próbnika zapisuje się po jego zamknięciu, jako jeden krok cofania; (9) kolejność stron zmienia się przyciskami; ostatniej strony nie da się usunąć; PgDn na ostatniej stronie nic nie robi; (10) cofnięcie zmiany z innej strony pokazuje tę stronę; (11) „Pokaż całość” nie powiększa ponad 100 %, a w trybie stron pokazuje całą stronę (treść niemieszcząca się przy 10 %: rozstrzygnięte w P31); (12) przy małym powiększeniu linie wzorów są przerzedzane. Zostawić?
- Dalsze interpretacje kroku 1.8, znalezione przez audytora (raport 1.8, sekcja 6; żadna nie łamie planu): (1) nowa strona powstaje za bieżącą, a przy zmianie strony zostają powiększenie i położenie widoku; (2) poza stroną da się rysować, kreski są tam przyciemnione i nie ma ich na miniaturze; (3) PgUp i PgDn nie działają, gdy fokus ma pole tekstowe panelu lub lista; (4) „Tylko ta strona” zaczyna od kopii tła lekcji, a „Jak w całej lekcji” usuwa ustawienia strony (da się cofnąć); (5) domyślny tryb obrazu to „dopasuj”, a „środek” pokazuje 1 piksel obrazu jako 1 piksel tablicy przy 100 %; (6) obszar obrazu na płótnie ustala się tylko przy wyborze pliku; (8) długości ustawia się co 0,5 mm (kratka 1–100, linie 2–100, jednostka osi 2–200 mm), a oś y rośnie w górę; (9) pokazanie innej strony nie jest niezapisaną zmianą, a nieużywany obraz nie trafia do pliku. Punkt 7 raportu (ponowne kliknięcie „Układ współrzędnych”) usunął krok 1.8-poprawka. Zostawić?
- Interpretacje kroku 1.8-poprawka, znalezione przez audytora (raport 1.8-poprawka, sekcja 6; żadna nie łamie planu): (1) obraz odrzucony po usunięciu strony znika bez komunikatu, a cofnięcie usunięcia już po wczytaniu przywraca stronę bez obrazu; (2) gdy obraz wybrano dla całej lekcji i zmieniono stronę przed jego wczytaniem, cofnięcie pokazuje stronę widoczną w chwili wczytania; (3) komunikat o zablokowanym tle znika przy każdej następnej zmianie w lekcji, np. po narysowaniu kreski. Zostawić?
- Interpretacje kroku 1.8-poprawka-2 (raport 1.8-poprawka-2, sekcja 6; żadna nie łamie planu): (1) w jednym geście zaczętym poniżej 10 % ponowne zsunięcie palców wraca najwyżej do powiększenia z początku gestu, a granica 10 % obowiązuje od następnego gestu; (2) gdy palce przekroczą granicę zakresu (10 % albo 1000 %), ruch w drugą stronę działa dopiero po ich powrocie do odległości, przy której granicę osiągnięto; dotyczy to też zwykłego powiększania dwoma palcami; (3) poniżej 10 % rozsuwanie po zsunięciu działa dopiero, gdy palce są dalej od siebie niż na początku gestu; (4) obraz odrzucony po otwarciu innej lekcji lub usunięciu warstwy tła znika bez komunikatu, a cofnięcie usunięcia już po wczytaniu przywraca warstwę bez obrazu. Zostawić? (2) można ocenić w teście H81.
- Interpretacje kroku 1.8-poprawka-3 (raport 1.8-poprawka-3, sekcja 6): (1) komunikat o złym pliku znika też po usunięciu warstwy tła, dla której wybrano plik, i nie wraca po cofnięciu usunięcia; odbiega to od litery planu („w lekcji, w której wybrano plik, komunikat zostaje”), audytor ocenił to jako rozsądne; (2) przy dwóch warstwach tła komunikat zostaje widoczny po przełączeniu na drugą, choć dotyczy pierwszej (tak było też przed krokiem). Zostawić?

## Blokery
Brak.

## Dziennik sesji
### 2026-12-27: Krok 1.1, przygotowanie części linuksowej
- Decyzja właściciela („Zacznij od Linuksa”): najpierw Pop!_OS, potem Android. Krok 1.1 pozostaje W TOKU.
- `spikes/platform/` dostosowane do Wayland: nakładka i okno zaznaczania przez tryb pełnoekranowy (Wayland nie pozwala programowi ustawić położenia okna), wyszukiwanie kolorów na całym zrzucie, ekran bez oznaczenia „główny”, brak skrótu globalnego jako wynik zamiast błędu startu, Esc zamyka nakładkę. MP4 sprawdzane też jako blob, rysik: nachylenie i kody przycisków (WEJ-02, R11).
- Ankieta w oknie głównym (14 pytań) i `run-linux.sh`: sprawdzenie automatyczne i ręczne, osobno Wayland i XWayland; wynik w `wyniki-linux.tar.gz` (tylko JSON, bez zrzutów i bez nazwy komputera).
- `.github/workflows/spike-linux.yml`: buduje prototypy na Ubuntu 24.04, żeby na Pop!_OS nie trzeba było instalować Rusta. Uruchomi się dopiero po wypchnięciu.
- Kontrole na Windows: clippy, cargo test (3/3), rustfmt, licencje Rust, ESLint, Prettier, składnia skryptu; strony prototypów w Chromium i WebKit z podstawionym API Tauri. **Nie sprawdzono:** kompilacji i działania na Linuksie ani okien prototypów na Windows po zmianach. Kod programu bez zmian.
- Uwaga dla kroku 1.10: opis xcap podaje, że zrzut na Wayland nie jest wspierany, choć biblioteka próbuje portalu xdg; rozstrzygnie to przebieg na Pop!_OS.
### 2026-12-27: Brak tabletu z Androidem i rysikiem (P12), decyzja P33
- Właściciel nie ma tabletu z Androidem i rysikiem i przyjął testy zastępcze (P33): Wacom podłączony do zwykłego tabletu przez USB, a gdy to nie zadziała, symulowane zdarzenia rysika; R10 i R13 na pożyczonym tablecie, jeśli uda się go zdobyć przed krokiem 1.14, w przeciwnym razie zapis w dokumentacji wydania.
- Zapisano w planie (P12, P33, WEJ-01 K2, WEJ-05 K5, WEJ-06 K3, R10, R13, kroki 1.1 i 1.14) i w otwartych pytaniach. Do kroku 1.1 nadal potrzebne: dowolny tablet z Androidem 10+ (model, wersja) i dostęp do komputera z Pop!_OS na czas testów.
- Ryzyko: bez testu na prawdziwym urządzeniu WEJ-01 pozostaje przed wydaniem potwierdzone tylko częściowo. Bez zmian w kodzie, dokumentacji wymagań i MACIERZ.
### 2026-12-27: Tablety Wacom (P12), decyzja P32
- Właściciel: „Program powinien działać ze wszystkimi tabletami Wacom”, potem przyjął zakres P32: każdy tablet Wacom, którego sterownik przekazuje rysik przez system (na Windows przez Windows Ink), bez obsługi samego Wintab; R11 na jednym dowolnym Wacomie, na Windows i na Linuksie.
- Zapisano w planie (P12, P32, WEJ-02 K1, krok 1.14) i w otwartych pytaniach. Modele Wacom nie blokują już kroku 1.1; nadal potrzebne: tablet z Androidem 10+ i rysikiem (model, wersja) oraz dostęp do komputera z Pop!_OS na czas testów.
- Bez zmian w kodzie, dokumentacji wymagań i MACIERZ. Żaden prawdziwy tablet graficzny nie był jeszcze sprawdzony.
### 2026-12-27: Usterki B1–B5 w kroku 1.10
- Decyzja właściciela („Dopisz do 1.10”): drobne usterki B1–B5 z raportu 1.8-poprawka-3 dopisane do zakresu kroku 1.10 w planie i w tabeli kroków. Kod bez zmian.
### 2026-12-27: Weryfikacja kroku 1.8-poprawka-3
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.8-poprawka-3-weryfikacja.md`). OK 3 (RYS-12, WAR-03, WEJ-03), CZĘŚCIOWO 1 (TLO-08), BRAK 0, ODSTĘPSTWO 0. Testy lasera nie zależą już od szybkości komputera i żadne sprawdzenie nie zostało osłabione; A3 i A4 zamknięte, bez regresji.
- Kontrole audytora zielone: lint, typy (407 plików), Vitest 561/561, licencje, build web, cargo fmt, clippy, cargo test 13/13, trzy pełne przebiegi Playwright z rzędu po 193 testy (1 pominięty).
- Powód warunku: interpretacja 1 (otwarte pytania) oraz B1 (niski, `packages/layer-background/src/panel.ts`): gdy w trakcie odczytu pliku usunięto warstwę tła i cofnięto usunięcie, komunikat o złym pliku zostaje po otwarciu innej lekcji. Dane bez zmian; tak samo było przed krokiem. W tym jednym przypadku wpisy w CHANGELOG i MACIERZ nie są prawdziwe.
- Pozostałe, niski priorytet: B2 (dwa pliki wybrane po kolei: wolniejszy zły plik daje komunikat mimo ustawionego dobrego obrazu) i B3 (komunikat o blokadzie nie znika po odblokowaniu, jeśli w międzyczasie skończył się odczyt pliku z poprzedniej lekcji), obie sprzed kroku; B4 (komentarz w `e2e/editing.spec.ts` nie wspomina o limicie 30 s); B5 (brak testu palców schodzących się w jednym punkcie w trakcie gestu). B1–B3 potwierdzone w kodzie poza audytem.
- Propozycja (decyzja we wpisie powyżej): B1–B5 poprawić w kroku 1.10 (TLO-02 i TLO-03 zmieniają wtyczkę tła), bez osobnego kroku; audytor też nie widzi potrzeby osobnego kroku.
- Uzupełniono interpretacje w otwartych pytaniach i wiersz WAR-03 w MACIERZ. Kod i plan bez zmian. Nowych testów ręcznych nie ma.
### 2026-12-27: Krok 1.8-poprawka-3
- A1: wszystkie trzy testy e2e lasera sterują zegarem strony (`e2e/editing.spec.ts`), więc ślad nie znika, zanim test go odczyta. Dawne sprawdzenia zostały; test „the laser draws nothing on the board…” sprawdza dodatkowo, że ślad jest jeszcze widoczny tuż przed upływem 2 s (D1). Kod lasera bez zmian.
- A2 (`packages/layer-background` 0.2.3): po błędzie odczytu pliku program też sprawdza, czy lekcja jest nadal otwarta, więc inna lekcja nie dostaje komunikatu. Komunikat o złym pliku pokazany wcześniej znika po otwarciu innej lekcji; zmiany w tej samej lekcji go zostawiają. Wspólne sprawdzenie warstwy jest w `presence.ts`. API i format lekcji bez zmian.
- Skutek uboczny A2: komunikat o złym pliku znika także po usunięciu warstwy tła, dla której wybrano plik.
- A3: testy lekcji otwartej w trakcie odczytu pliku (plik nieczytelny, zły i dobry), warstwy o tym samym identyfikatorze i innym typie, warstwy usuniętej w trakcie wczytywania i palców zaczynających gest w jednym punkcie. A4: krycie śladu mierzone w nierównych odstępach (90–290 ms).
- Celowe psucie kodu: wykryte wszystkie 7 zmian w A2 i A3 (Vitest) oraz 4 w laserze (Chromium i WebKit): 10 równych skoków co 200 ms, zanikanie w 3 s i w 1 s, laser niedziałający na zablokowanej warstwie.
- Spowolnienie: przy każdym odczycie śladu opóźnionym o 2,5 s dawne wersje dwóch testów z A1 zawodzą w obu silnikach, nowe przechodzą.
- Kontrole: lint, typy (407 plików), Vitest 561/561, licencje npm (235) i Rust, build web, cargo fmt, clippy i cargo test 13/13 zielone. Playwright (Chromium i WebKit): trzy pełne przebiegi z rzędu bez niepowodzeń, po 193 testy i 1 pominięty (dotyk w WebKit); najdłuższy test 10,4 s, testy lasera w WebKit 4,1–7,0 s.
- Nie sprawdzono w aplikacji Tauri ani w CI (niczego nie wypchnięto); `pnpm test:smoke` pominięto, bo steruje programem na komputerze właściciela. Nowych testów ręcznych nie ma.
### 2026-12-27: Krok 1.8-poprawka-3 w planie
- Decyzja właściciela („Dopisz krok”): krok 1.8-poprawka-3 dopisany do planu i tabeli kroków: A1–A4 z raportu 1.8-poprawka-2. Kod bez zmian.
### 2026-12-27: Weryfikacja kroku 1.8-poprawka-2
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.8-poprawka-2-weryfikacja.md`). OK 5 (OBS-01, WEJ-03, TLO-08, WAR-12, RYS-12, w zakresie kroku), CZĘŚCIOWO 0, BRAK 0, ODSTĘPSTWO 0. N1 i N2 usunięte, T3 i T4 domknięte, bez regresji programu. Status ZAIMPL. dla OBS-01 jest uzasadniony.
- Powód warunku: pierwszy z sześciu pełnych przebiegów Playwright audytora był czerwony (192/193, 1 pominięty), pięć następnych zielonych (193/193, 1 pominięty). Wymaganie planu „trzy pełne przebiegi bez niepowodzeń” audytor ocenił na CZĘŚCIOWO; trzy przebiegi wykonawcy były zielone.
- A1 (średni, testy; RYS-12, WAR-03): test „the laser works on a locked drawing layer, the pen does not” w WebKit odczytał ślad, gdy ten już zniknął. Tak samo zbudowany jest test „the laser draws nothing on the board…”. Program działa poprawnie, warunek istnieje od kroku 1.6-poprawka-5; krok 1.8-poprawka-2 objął tylko jeden z trzech testów lasera. Potwierdzone w kodzie testów poza audytem.
- Niski priorytet: A2 (błąd odczytu pliku po otwarciu innej lekcji pokazuje w niej komunikat o złym pliku, więc wpis w CHANGELOG jest w tym przypadku nieprawdziwy; stary komunikat o złym pliku zostaje po otwarciu innej lekcji), A3 (brak testów czterech poprawnie działających przypadków), A4 (test zanikania nie widzi równych skoków co 200 ms).
- Pozostałe kontrole audytora zielone: lint, typy (406 plików), Vitest 554/554, licencje, build web, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto, kroku nie sprawdzono w aplikacji Tauri ani na urządzeniu dotykowym.
- Propozycja audytu (decyzja we wpisie powyżej): krok 1.8-poprawka-3: A1 (sterowanie zegarem strony w dwóch pozostałych testach lasera), A2, testy A3 i nierówne próbkowanie w A4.
- Poprawione nieścisłości dokumentów: kolumna „Testy” WEJ-03 w MACIERZ, opis testu lasera w dzienniku, interpretacje w otwartych pytaniach. Kod i plan bez zmian.
- Testy ręczne: H79 oraz nowe H80 i H81 (Android, po P12), sekcja 7 raportu; na Windows bez zmian.
### 2026-12-26: Krok 1.8-poprawka-2 — dwa palce w bardzo małym widoku i stabilność testów
- Polecenie właściciela (krok 1 planu z okna następnych działań). Zakres według planu: N1, N2, T3, T4 i test lasera RYS-12.
- N1: powiększenie liczy się z odległości palców względem początku gestu (`app/src/lib/core/input-router.ts`). Gest zaczyna się od nowa, gdy palec dojdzie lub zostanie podniesiony albo gdy widok powiększy w tym czasie coś innego (np. kółko).
- Interpretacja: w jednym geście zaczętym poniżej 10 % rozsunięcie i ponowne zsunięcie palców wraca najwyżej do powiększenia z początku gestu, także poniżej 10 %. Dolna granica 10 % obowiązuje od następnego gestu. Wynika to z zasady „powiększenie zależy od odległości palców względem początku gestu”.
- N2: wtyczka tła rozpoznaje, że lekcję zamknięto, po danych warstwy, nie po samym identyfikatorze. Nie pojawia się też komunikat o złym pliku, gdy obraz nie wczytał się, bo zamknięto jego lekcję. Wtyczka tła 0.2.2. API wtyczek (1.6.0) i format lekcji bez zmian, bez nowych zależności.
- RYS-12: test przesuwa zegar strony co 200 ms i sprawdza, że krycie spada równomiernie do zera w 2 s (D1). Osobny test RYS-12 sprawdza w czasie rzeczywistym tylko to, że ślad znika najpóźniej po 5 s (sprostowanie po weryfikacji).
- T4: test „content on 16 screens” wysyła rysowanie na 16 ekranach jednym wywołaniem. W pełnych przebiegach trwa w WebKit 3,7–4,9 s (wcześniej 20–28 s przy limicie 30 s).
- Kontrole: lint i prettier, typy (406 plików, 0 błędów), Vitest 554/554, licencje npm (235) i Rust, build web, cargo fmt, clippy, cargo test 13/13. Playwright, trzy kolejne pełne przebiegi na wersji końcowej: po 193 zaliczone, 1 pominięty, bez niepowodzeń i powtórek (test lasera w WebKit 7,7–8,7 s). Trzy wcześniejsze przebiegi, przed skróceniem testów T4 i lasera, też bez niepowodzeń; w jednym z nich istniejący test TLO-06 trwał w WebKit 26,5 s przy limicie 30 s, na wersji końcowej poniżej 15 s. Pominięty jest test dotyku w WebKit, bo prawdziwe zdarzenia dotyku można wysłać tylko w Chromium. `pnpm test:smoke` pominięto (steruje programem właściciela), kroku nie sprawdzono w aplikacji Tauri ani na urządzeniu dotykowym. CI po wypchnięciu.
- Celowe psucie kodu: 11 z 11 zepsuć wykrytych (N1: 5, N2: 1, T3: 2, laser: ślad znikający od razu, w 4 skokach i zanikający w 3 s; N1 także w e2e).
- Zmieniony istniejący test: „the trail away from the pointer fades out smoothly” (zakres kroku). Warunek jest ostrzejszy: każda z 10 próbek musi leżeć na prostej z dokładnością do 5 z 255.
- Testy ręczne: H79 (Android) po P12; pozostałe bez zmian.
### 2026-12-26: Krok 1.8-poprawka-2 w planie
- Decyzja właściciela („Dopisz krok”): krok 1.8-poprawka-2 dopisany do planu i tabeli kroków: N1, N2, T3, T4 i test lasera RYS-12 niezależny od liczby klatek. N3 do decyzji po H71. Kod i MACIERZ bez zmian.
### 2026-12-26: Weryfikacja kroku 1.8-poprawka
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.8-poprawka-weryfikacja.md`). OK 7 (OBS-02, TLO-07, TLO-08, DAN-03, WAR-03, WAR-12, UI-01), CZĘŚCIOWO 1 (OBS-01 K2), BRAK 0, ODSTĘPSTWO 0. Usterki U1, U3–U5 i luki T1, T2 usunięte. Bez regresji i naruszeń niezmienników.
- API wtyczek 1.6.0: audytor ocenił je jako dopuszczalny element techniczny służący U4 i DAN-03, zgodny wstecz, bez potrzeby nowego ADR. Właściciel: przyjąć do wiadomości.
- Główna usterka N1 (OBS-01 K2, P31, WEJ-03; priorytet średni): poniżej 10 % przesuwanie dwoma palcami powiększa widok, bo zmniejszenia odległości palców są pomijane, a zwiększenia się sumują (`app/src/lib/core/input-router.ts`). Potwierdzona osobno poza audytem w Vitest: przesunięcie o 200 px zmienia 5 % w 10,5 %, a przy 20 %, 100 % i 1000 % nic. Dotyczy tylko ekranów dotykowych.
- Niski priorytet: N2 (mylący komunikat o blokadzie po otwarciu innej lekcji w trakcie wczytywania obrazu), N3 (cienkie poziome linie częściowo znikają w bardzo małym widoku; ocena w H71), T3 (brak testów dwóch opisanych zachowań pola `page`), T4 (test „content on 16 screens” trwa w WebKit do 25 s przy limicie 30 s).
- Kontrole audytora: lint, typy (406 plików), Vitest 536/536, licencje, build web, cargo fmt, clippy, cargo test 13/13 zielone; Playwright 192/192, 191/192, 192/192. Raz nie przeszedł test lasera RYS-12 w WebKit, ten sam co u wykonawcy. Wystarcza obciążenie, które tworzy sam zestaw testów, bo test liczy klatki; kod lasera i test są bez zmian w kroku. `pnpm test:smoke` pominięto, kroku nie sprawdzono w aplikacji Tauri.
- Propozycja audytu (decyzja we wpisie powyżej): krok 1.8-poprawka-2: N1 z testem dwóch palców poniżej 10 % i na granicy 10 %, N2, testy T3 i T4 oraz test lasera RYS-12 niezależny od liczby klatek. N3 poza zakresem, do decyzji po H71.
- Status ZAIMPL. dla OBS-01 w MACIERZ nie jest w pełni uzasadniony do czasu usunięcia N1. Kod, plan i MACIERZ bez zmian.
- Testy ręczne: H71 do powtórzenia, H75 oraz nowe H76–H78 (Windows) i H79 (Android, po P12 i po poprawce N1), sekcja 7 raportu.
### 2026-12-26: Krok 1.8-poprawka — „Pokaż całość” w długiej lekcji i drobne usterki tła
- Polecenie właściciela (krok 1 planu z okna następnych działań). Zakres według planu: U1, U3, U4, U5, T1, T2.
- U1 (P31): „Pokaż całość” na płótnie nie ma dolnej granicy powiększenia. Poniżej 10 % przesuwanie kółkiem i myszą zachowuje powiększenie (sprostowanie po weryfikacji: dwoma palcami nie, usterka N1), ręczne pomniejszanie nic nie robi, a powiększanie działa bez przeskoku; po powrocie do zakresu znów obowiązuje D5.
- U3: kliknięcie wybranego już rodzaju tła nic nie robi (każdy rodzaj, nie tylko osie). U5: komunikat także przy ukrytej warstwie tła; znika przy następnej zmianie w lekcji, np. po odblokowaniu.
- U4: obraz jest przypisany do tła (lekcji albo strony) z chwili wyboru pliku. Dlatego obraz wybrany dla jednej strony przepada także wtedy, gdy w trakcie wczytywania użytkownik wybierze dla niej „Jak w całej lekcji”, a obraz wybrany dla całej lekcji zostaje jej tłem.
- **API wtyczek 1.6.0 (zgodne wstecz), nieprzewidziane wprost w planie:** opcjonalne pole `page` polecenia warstwy z `dataScope: 'lesson'`. Bez niego rdzeń nie wie, której strony dotyczy obraz wczytany po zmianie strony, a U4 wymaga, żeby cofnięcie ją pokazało. Wtyczka tła 0.2.1. Bez nowych zależności, zmian formatu lekcji i nowego ADR.
- Kontrole: lint i prettier, typy (406 plików, 0 błędów), Vitest 536/536, licencje npm (235) i Rust, build web, cargo fmt, clippy, cargo test 13/13. Playwright: pierwszy pełny przebieg 191/192 (nie przeszedł test RYS-12 „the trail away from the pointer fades out smoothly” w WebKit: 3 pośrednie klatki zanikania zamiast ponad 3), ten test osobno 12/12, dwa kolejne pełne przebiegi 192/192 bez powtórek. Test liczy klatki, więc zależy od obciążenia komputera; kodu lasera i tego testu krok nie zmienia. `pnpm test:smoke` pominięto (steruje programem właściciela), kroku nie sprawdzono w aplikacji Tauri. CI po wypchnięciu.
- Nowe testy sprawdzono celowym psuciem kodu: wykrywają każdą z poprawionych usterek, wyłączenie `precision.ts` (kreska, elipsa i osie przy 1000 %) i dodawanie strony zawsze na końcu.
- Zmienione oczekiwania istniejących testów: tylko numer wersji API (1.6.0).
- Uwaga: przy bardzo małym powiększeniu cienkie kreski są blade (kreska 4 px przy około 6 % ma mniej niż pół piksela). Są widoczne, ale słabo; do oceny w H71.
- Testy ręczne (Windows): H71 (raport 1.8) do powtórzenia; nowy H75 (TLO-08, WAR-03): „Własny obraz”, zablokuj warstwę tła, wskaż plik. → Tło bez zmian, pod przyciskiem pojawia się wyjaśnienie, które znika po odblokowaniu warstwy.
### 2026-12-26: Decyzja P31 i krok 1.8-poprawka w planie
- Decyzja właściciela („Zejść poniżej 10 %”): „Pokaż całość” zawsze pokazuje całą treść, także poniżej 10 %; ręczne powiększanie zostaje w zakresie 10–1000 %. Zapisane w planie jako P31, z odnośnikiem przy D5.
- Krok 1.8-poprawka dopisany do planu i tabeli kroków: U1, U3, U4, U5 oraz luki w testach T1 i T2. Poza zakresem: U2 (najpóźniej przed wydaniem na Linuksa), U6 i U7 (bez terminu). Kod i MACIERZ bez zmian.
### 2026-12-26: Weryfikacja kroku 1.8
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.8-weryfikacja.md`). OK 7 (OBS-02, TLO-01, TLO-04–TLO-08), CZĘŚCIOWO 1 (OBS-01 K2), BRAK 0, ODSTĘPSTWO 0. Bez regresji i naruszeń niezmienników. P28 i P30 zrealizowane zgodnie z decyzjami.
- Kontrole zielone: lint, typy (406 plików), Vitest 523/523, licencje npm (235) i Rust, build web, e2e 176/176 bez powtórek, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela), kroku nie sprawdzono w aplikacji Tauri. CI po wypchnięciu.
- Główna usterka U1 (OBS-01 K2): przy treści na 16 ekranach „Pokaż całość” pokazuje 10 z 16 kresek, a przy dwóch kreskach oddalonych o 12 ekranów pustą tablicę. Przyczyną jest limit 10 % (D5).
- Usterki niskiego priorytetu: U2 (miniatury kratki w WebKit), U3 (zbędne kroki cofania przy „Układ współrzędnych”), U4 (usunięcie strony w trakcie wczytywania obrazu), U5 (brak komunikatu przy zablokowanym tle), U6 (nietypowe pliki SVG), U7 (dane usuniętych stron w pamięci). Luki w testach: T1 (malowanie daleko od początku tablicy), T2 (miejsce nowej strony).
- Status ZAIMPL. dla OBS-01 w MACIERZ nie jest w pełni uzasadniony do czasu usunięcia U1.
- Testy ręczne: H62–H70 bez zmian, nowe H71–H74 (sekcja 7 raportu); H73 i H74 po P12.
### 2026-12-26: Krok 1.8 — obszar tablicy i tła
- Polecenie właściciela (`/realizuj-krok 1.8`). Trzy niejasności rozstrzygnięte przed kodowaniem i zapisane w planie jako P30: obraz tła na płótnie przyklejony do tablicy, przyciemnione otoczenie strony, usuwanie strony mimo zablokowanej warstwy.
- Rdzeń: strony w dokumencie (`app/src/lib/core/pages.ts`, `document.ts`), dane każdej warstwy osobno dla każdej strony, operacje na stronach we wspólnej historii, osadzone pliki (`assets.ts`), dopasowanie widoku (`viewport.ts`), miniatury (`thumbnails.ts`, odświeżane po 300 ms i nigdy w trakcie pracy narzędzia). Rdzeń nadal nie zna konkretnych warstw (WAR-12).
- Interfejs: panel stron po lewej, tylko w trybie stron, więc prawa kolumna nie jest dłuższa; przyciski „100 %” i „Pokaż całość” w rogu tablicy; ustawienia tła zwinięte domyślnie do jednego przycisku.
- Wtyczka tła 0.2.0 (format danych 2), wtyczka rysunkowa 0.5.0 (format danych bez zmian; malowanie wokół lokalnego punktu, bo bardzo daleko od początku tablicy kreski traciły kształt). API wtyczek 1.5.0, zgodne wstecz. Schemat lekcji 2 z migracją z 1. Bez nowych zależności i bez nowego ADR.
- Kontrole: lint i prettier, typy (406 plików, 0 błędów), Vitest 523/523, licencje npm 235 i Rust, build web, Playwright 176/176 w jednym przebiegu (Chromium i WebKit po 88), cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela), kroku nie sprawdzono w zbudowanej aplikacji Tauri. CI po wypchnięciu.
- Problemy: (1) WebKit nie pozwala odczytać płótna, na którym powtórzono obraz SVG (`createPattern`, tryb kafelków), co zablokowałoby późniejszy eksport; kafelek SVG powstaje więc na pomocniczym płótnie. Wykryte w e2e. (2) Przyciemnienie wokół strony zasłaniało przyciski widoku; tablica ma teraz własny kontekst nakładania.
- Zmienione oczekiwania istniejących testów, wyłącznie numery wersji: API 1.5.0, schemat lekcji 2, wtyczka rysunkowa 0.5.0.
- Testy ręczne (Windows, `pnpm tauri dev`):
  - H62 (OBS-01): przesuń widok daleko od rysunku, „Pokaż całość” wraca do niego, „100 %” przywraca powiększenie.
  - H63 (OBS-02): Plik → Nowa ze stronami 16:9, A4 poziomo i pionowo; otoczenie strony jest przyciemnione i czytelne w obu motywach.
  - H64 (OBS-02): dodaj, zduplikuj, przestaw i usuń strony, cofnij każdą operację; PgUp i PgDn zmieniają stronę; miniatury odpowiadają treści.
  - H65 (OBS-02): pisanie rysikiem na lekcji z około 10 stronami jest tak samo płynne jak na płótnie.
  - H66 (TLO-01): kolor tła z palety, próbnika i kodu; „Tylko ta strona” zmienia jedną stronę, „Jak w całej lekcji” przywraca wspólne tło.
  - H67 (TLO-04–TLO-07): wygląd kratki, linii z marginesem, papieru milimetrowego i osi przy 10 %, 100 % i 1000 %; zmiana odstępu i koloru linii.
  - H68 (TLO-08): własne zdjęcie JPG, grafika PNG i SVG w każdym z pięciu trybów, na płótnie i na stronie.
  - H69 (DAN-01, TLO-08): zapisz lekcję ze stronami i obrazem, przenieś lub usuń plik obrazu, zamknij program i otwórz lekcję.
  - H70 (DAN-01): lekcja zapisana przed krokiem 1.8 otwiera się bez zmian jako nieskończone płótno.
### 2026-12-26: Decyzja P29 (interpretacje kroku 1.7)
- Decyzja właściciela („Zatwierdzam”): interpretacje z kroku 1.7, także cztery dopisane przez audytora, zostają bez zmian. Zapisane w planie jako P29 i usunięte z otwartych pytań. Kod i MACIERZ bez zmian.
### 2026-12-26: Weryfikacja kroku 1.7-poprawka
- Audytor: wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.7-poprawka-weryfikacja.md`). RYS-09, RYS-10, RYS-11 i RYS-14 OK, bez braków i odstępstw. Usterki U1–U3 odtworzone na poprzednim kodzie, na obecnym nie występują. Status ZAIMPL. dla RYS-10 i RYS-11 w MACIERZ jest teraz uzasadniony.
- Kontrole zielone: lint, typy (393 pliki), Vitest 455/455, licencje npm (235) i Rust, build web, e2e 150/150 w jednym przebiegu bez powtórek, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela). CI po wypchnięciu.
- Usterki niskiego priorytetu poza zakresem kroku, bez wskazanego kroku: N1 (zmiana osi z panelu klawiaturą w trakcie przeciągania ginie; sprzed kroku), N2 (przerwany obrót cyrkla przy narzędziu „Tekst” otwiera puste pole; sprzed kroku; razem z U7, najpóźniej w 1.13), N3 (dłoń odrzucana przy rysiku kończy pisanie w polu panelu; skutek uboczny poprawki U1, do oceny po teście H60).
- Zalecenie do testów: Delete zaraz po zakończonym przedziale także w Vitest (dziś sprawdza to tylko e2e).
- Sprostowanie do raportu kroku 1.7: rozmiar tekstu wpisany bez Enter też ginął; poprawka U1 usunęła także to.
- Testy ręczne: nowe H57–H61 (sekcja 7 raportu); H57 to reszta H50 (oś liczbowa), H60 i H61 po P12. Kod, plan i MACIERZ bez zmian.
### 2026-12-26: Uwaga właściciela o przewijaniu paneli
- Właściciel sprawdził w uruchomionym programie wpisywanie zakresu „x do” bez Enter (test ręczny H50, część dotycząca układu współrzędnych): działa. Część H50 o osi liczbowej nie została osobno potwierdzona.
- Uwaga właściciela: przy pracy nad interfejsem koniecznie usunąć przewijanie prawej kolumny do ustawień narzędzia. Zapisane w planie w kroku 1.12 (UI-05 K1, „panele zwijane”); rozwiązanie do uzgodnienia przed rozpoczęciem tego kroku. Dokumentacja wymagań i kod bez zmian.
### 2026-12-26: Krok 1.7-poprawka — wartości z panelu, przerwany łuk i Delete w trakcie zaznaczania
- Polecenie właściciela („Zrealizuj krok”). Usterki U1–U3 raportu `docs/raporty/ETAP-1-krok-1.7-weryfikacja.md`; każda najpierw odtworzona testem, który nie przechodził.
- U1 (RYS-10 K1, RYS-11 K1): naciśnięcie tablicy kończy edycję pola tekstowego poza nią (`leaveTextField` w `app/src/lib/ui/focus.ts`, wywołane w `Board.svelte` przed przekazaniem naciśnięcia narzędziu). Pole zgłasza wtedy wartość tak jak po Tab. Rozwiązanie w rdzeniu, bez wiedzy o warstwach, więc dotyczy też pozostałych pól paneli i paska ustawień. Edytor tekstu na tablicy (RYS-13) bez zmian.
- U2 (RYS-09): `InstrumentTool` pamięta warstwę rozpoczętego ruchu i przy jego przerwaniu czyści podgląd łuku na tej warstwie.
- U3 (RYS-11, RYS-14): zaznaczanie przedziału wstrzymuje usuwanie zaznaczenia (`SelectionTool.hold`), tak jak przesuwanie i skalowanie.
- API wtyczek, format lekcji i zależności bez zmian; bez nowego ADR.
- Kontrole: lint i prettier, typy (393 pliki, 0 błędów), Vitest 455/455, licencje npm 235 i Rust, build web, Playwright 150/150 (Chromium i WebKit po 75; oba silniki w osobnych przebiegach, a testy pól panelu po ich ostatniej zmianie razem z całym plikiem `e2e/shapes.spec.ts`), cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela).
- Problem: w pierwszym pełnym przebiegu e2e w WebKit padły dwa testy lasera (RYS-12), gdy procesor zajmował też Chrome właściciela. Ślad zanika po 2 s, a odczyt przyszedł za późno. Osobno przeszły 15/15, a cały zestaw WebKit z 4 procesami (`--workers=4`) w całości.
- Test ręczny do powtórzenia: H50 (ma teraz działać także bez Enter).
### 2026-12-26: Krok 1.7-poprawka w planie
- Decyzja właściciela („Dopisz U1–U3”): krok 1.7-poprawka dopisany do planu i tabeli kroków, przed krokiem 1.8. Usterki U4–U7 raportu `docs/raporty/ETAP-1-krok-1.7-weryfikacja.md` pozostają bez wskazanego kroku (U7 najpóźniej w 1.13). Kod i MACIERZ bez zmian.
### 2026-12-26: Weryfikacja kroku 1.7
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.7-weryfikacja.md`). OK 9 (RYS-03, RYS-05–RYS-09, RYS-14, DAN-03, WAR-12), CZĘŚCIOWO 2 (RYS-10, RYS-11), BRAK 0, ODSTĘPSTWO 0. Bez regresji i naruszeń niezmienników. RYS-14 K4 (P22) i wstrzymanie cofania (P28) domknięte.
- Kontrole zielone: lint, typy (393 pliki), Vitest 451/451, licencje npm (235) i Rust, build web, e2e 138/138 za pierwszym razem, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela), kroku nie sprawdzono w zbudowanej aplikacji. CI po wypchnięciu.
- Główna usterka U1 (RYS-10 K1, RYS-11 K1): zakres, krok lub opis osi wpisany w panelu przepada bez komunikatu, gdy zamiast Enter lub Tab użytkownik od razu kliknie tablicę. Dla zakresu układu potwierdzona osobno także poza audytem, w Chromium i WebKit.
- Usterki niskiego priorytetu: U2 (przerwany łuk cyrkla zostaje na ekranie), U3 (Delete w trakcie zaznaczania przedziału), U4 (kreska pod kątomierzem), U5 (skalowanie przesuwa przeciwległy róg), U6 (zmniejszanie układu poniżej 80 px), U7 (gest po zmianie narzędzia, API).
- Propozycja audytu: krok 1.7-poprawka przed 1.8 z U1 (test e2e bez Enter i Tab), U2 i U3; U4–U7 później (U7 najpóźniej w 1.13). Decyzja we wpisie powyżej.
- Status ZAIMPL. dla RYS-10 i RYS-11 w MACIERZ nie jest w pełni uzasadniony do czasu usunięcia U1. Kod, plan i MACIERZ bez zmian.
- Testy ręczne: nowe H44–H56 (sekcja 8 raportu); H54–H56 po P12.
### 2026-12-26: Krok 1.7 — figury, przyrządy i narzędzia matematyczne
- Zrealizowane: RYS-05–RYS-11, domknięcie RYS-14 (K4, P22), wstrzymanie cofania w trakcie przeciągania (P28: DAN-03, RYS-03, RYS-14). ZAIMPL. ma teraz 28 wymagań.
- Warstwa rysunkowa 0.4.0, format danych 4 (dochodzą `shapes` i `objects`; wersje 1–3 nadal czytane). Trzy nowe narzędzia w pasku: Figury, Układ współrzędnych, Oś liczbowa; przyrządy włącza się w panelu.
- Rdzeń: `Board.step` nie cofa ani nie ponawia, dopóki `InputRouter.toolBusy` (wciśnięty wskaźnik narzędzia albo przejęty gest). API wtyczek 1.4.0, zgodne wstecz: opcjonalne `onGesture` (dwa palce na przyrządzie). Bez nowego ADR i bez nowych zależności.
- Kontrole: lint i prettier, typy (393 pliki, 0 błędów), Vitest 451/451, licencje npm 235 i Rust, build web, Playwright 138/138 (Chromium i WebKit po 69), cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela).
- Problem: przy pierwszym przebiegu e2e w WebKit padły NF-04 (p95 5 ms) i jeden test linijki, gdy w tle kompilował się Rust. Na wolnym komputerze oba przeszły 5/5, a potem cały zestaw. Testy e2e, zwłaszcza NF-04, uruchamiać bez równoległej kompilacji.
- Zmienione istniejące testy: numer formatu warstwy (3 → 4) i wersja wtyczki, wersja API (1.4.0), lista narzędzi w e2e WEJ-04; testy lasera zaostrzone (ślad z dala od wskaźnika i jego zanikanie, zalecenie audytu).
- **Interpretacje do potwierdzenia przez właściciela** (plan ich nie rozstrzyga):
  - kolejność rysowania na warstwie: układ współrzędnych i oś, figury, kreski, tekst;
  - gumki usuwają tylko kreski; figury i narzędzia matematyczne usuwa zaznaczanie;
  - do krawędzi przyciąga się tylko pióro (zakreślacz nie); o przyciąganiu decyduje początek kreski, a kreska prowadzona w poprzek krawędzi (ponad 60°) zostaje swobodna;
  - niedokończony wielokąt z co najmniej 3 wierzchołkami zapisuje się przy zmianie narzędzia, krótszy przepada;
  - panel figur ustawia styl następnych figur, nie zmienia już narysowanych;
  - prostokąt i elipsa zmieniają rozmiar uchwytami zaznaczenia, więc Shift zachowuje tam proporcje (RYS-14 K2);
  - kolor układu współrzędnych, osi i jej oznaczeń to bieżący kolor pióra;
  - przyrządy zostają widoczne do schowania lub zamknięcia programu, leżą na aktywnej warstwie rysunkowej i nie dają się przesuwać laserem ani na zablokowanej warstwie.
### 2026-12-25: Decyzja P28 (cofanie w trakcie przeciągania)
- Decyzja właściciela („Wstrzymaj cofanie”): dopóki trwa ruch narzędzia na tablicy, cofanie i ponawianie nic nie robią; po puszczeniu przycisku działają normalnie. Zapisane w planie jako P28 i dopisane z testami do zakresu kroku 1.7. Kod i MACIERZ bez zmian.
### 2026-12-25: Weryfikacja kroku 1.6-poprawka-7
- Audytor: wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.6-poprawka-7-weryfikacja.md`). RYS-13 i DAN-03 OK, bez braków i odstępstw. Nie znaleziono drogi, na której wpisywany tekst ginie albo się podwaja (także test losowy: 400 przebiegów).
- Kontrole zielone: lint, typy (380 plików), Vitest 357/357, licencje npm (235) i Rust, build web, e2e 116/116, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` pominięto (steruje programem właściciela). Osobna kopia zbudowanej aplikacji na Windows (debug, inny identyfikator): 36/36 sprawdzeń, w tym H38, H28 i H37. CI po wypchnięciu.
- Zalecenia niskiego priorytetu, bez wskazanego kroku:
  - cofanie w trakcie przeciągania (kod z kroku 1.6): zapisane w otwartych pytaniach;
  - test zmiany samego stylu istniejącego tekstu;
  - nie zapisywać pustego kroku historii, gdy tekst w polu jest taki sam jak tekst na warstwie.
- Nadal otwarte zalecenia 2 i 3 raportu 1.6-poprawka-6; zalecenie 4 (D18 w MACIERZ) zamknięte.
- Testy ręczne: H38 do powtórzenia, nowe H41–H43 (sekcja 7 raportu); H43 po P12.
- Kod, plan i MACIERZ bez zmian.
### 2026-12-25: Krok 1.6-poprawka-7 — poprawka tekstu, którego utworzenie cofnięto
- Polecenie właściciela („Zrealizuj krok 7”).
- `TextTool.commit()` (`packages/layer-drawing/src/text-tool.ts`): gdy edytowanego tekstu nie ma już na warstwie, zmieniona zawartość pola (treść lub styl) zapisuje się jako nowy tekst w tym samym miejscu. Zapis jest nową operacją, więc czyści ponowienia. Niezmieniony tekst i puste pole nic nie zapisują. Rdzeń i API wtyczek bez zmian.
- Testy: Vitest +6 w `editing.test.ts` (zwykła i dodana warstwa, ponowienie usuwające edytowany tekst, niezmieniony tekst, puste pole, cofnięcie wcześniejszej poprawki bez podwójnego tekstu), e2e +1 na przeglądarkę (przycisk cofania). Bez poprawki nie przechodzą 3 testy Vitest i nowy test e2e w Chromium i WebKit.
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 357/357, licencje npm 235 i Rust, build web, Playwright 116/116, cargo fmt, clippy, cargo test 13/13, build programu (Windows, debug).
- MACIERZ: RYS-13 i DAN-03 ZAIMPL. z nowymi uwagami; podsumowanie bez zmian (20 ZAIMPL.). W wierszu DAN-03 poprawiona nieaktualna wzmianka o D18.
- Nie sprawdzono w działającej aplikacji Tauri: test ręczny H38 do powtórzenia (oczekiwane: po Escape zostaje „Stary i nowy”, przycisk ponawiania jest nieaktywny, jedno cofnięcie zabiera cały tekst). CI po wypchnięciu.
### 2026-12-25: Weryfikacja kroku 1.6-poprawka-6, zgoda na krok 1.6-poprawka-7
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.6-poprawka-6-weryfikacja.md`). OK: DAN-03, WAR-12, DAN-01; CZĘŚCIOWO: RYS-13. Usterka, dla której krok powstał, jest usunięta: nowy tekst pisany na dodanej warstwie nie ginie przy cofaniu.
- Brak (priorytet średni, kod z kroku 1.6): po ponownym otwarciu zapisanego tekstu, dopisaniu czegoś i cofnięciu utworzenia tekstu dopisana część ginie, a ponowienie przywraca starą treść. Dotyczy każdej warstwy rysunkowej (`packages/layer-drawing/src/text-tool.ts`, `commit()`).
- Kontrole zielone: lint, typy (380 plików), Vitest 351/351, licencje npm (235) i Rust, build, e2e 114/114, cargo fmt, clippy, cargo test 13/13. `pnpm test:smoke` nie uruchomiono (program był otwarty przez właściciela, brak pasującego `msedgedriver`). Osobna kopia zbudowanej aplikacji na Windows (debug, inny identyfikator): 22/22 sprawdzeń. CI po wypchnięciu.
- Zgoda właściciela („Dopisz krok”): **1.6-poprawka-7** dopisany do planu i tabeli kroków (zalecenie 1). Po zapisaniu poprawki ponawianie jest nieaktywne, bo zapis to nowa operacja. Kod i MACIERZ bez zmian.
- Zalecenia niskiego priorytetu poza zakresem kroku 1.6-poprawka-7:
  - najpóźniej krok 1.13: opis API ma mówić, że `deactivate()` bywa wywoływane drugi raz, gdy warstwy już nie ma;
  - bez wskazanego kroku: test e2e cofania na dodanej warstwie ma sprawdzać, że tekst znika z ekranu i wraca;
  - przy najbliższej zmianie MACIERZ: usunąć z wiersza DAN-03 nieaktualne „progi stuknięcia D18 do zatwierdzenia” (zatwierdzone 2026-11-19); zrobione w kroku 1.6-poprawka-7.
- Testy ręczne: H28 do powtórzenia, nowe H37–H40 (sekcja 7 raportu); H38 po kroku 1.6-poprawka-7, H39 i H40 po P12.
### 2026-12-25: Weryfikacja kroków 1.6-poprawka-4 i 1.6-poprawka-5
- Krok 1.6-poprawka-4: audytor, wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.6-poprawka-4-weryfikacja.md`). DAN-01, DAN-02, UI-01 i UI-02 OK w zakresie kroku. Usterki U1–U3 usunięte, potwierdzone w zbudowanej aplikacji na Windows (debug).
- Krok 1.6-poprawka-5: audytor, wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.6-poprawka-5-weryfikacja.md`). RYS-12, WAR-03 i WAR-12 OK w zakresie kroku (RYS-12 K2 w kroku 1.12, P22). W zbudowanej aplikacji na Windows 25/25 sprawdzeń.
- Kontrole w obu audytach zielone na 0f6003c: lint, typy (380 plików), Vitest 351/351, licencje, build, e2e 114/114, cargo fmt, clippy, cargo test 13/13. Wyjątek: `pnpm test:smoke` nie startuje na laptopie (0/2). Sterownika Edge nie ma na PATH, a ten na dysku ma wersję 156 i nie pasuje do WebView2 159. Te same testy z wyłączoną kontrolą wersji sterownika: 2/2. Pobranie zgodnego `msedgedriver` czeka na zgodę właściciela.
- Zalecenia niskiego priorytetu do uwzględnienia w kolejnych krokach:
  - krok 1.7: test e2e lasera ma sprawdzać ślad i jego zanik, nie tylko punkt pod wskaźnikiem;
  - krok 1.10: test CSP ma porównywać wszystkie dyrektywy;
  - krok 1.12: stała wysokość paska (tablica schodzi po pierwszej kresce przy niektórych szerokościach okna), przewijanie menu Plik w niskim oknie, kropka lasera pozostająca po ukryciu warstwy w trakcie świecenia, ciemniejsze łączenia śladu;
  - bez wskazanego kroku: test przewodnika API ma sprawdzać opis `readOnly` i `deactivate`.
- Właściciel uruchomił zbudowany program (0f6003c, Windows, debug): „Działa OK”. Nie wskazał konkretnych testów, więc pola testów ręcznych w raportach zostają niezaznaczone.
- Nowe testy ręczne: H29–H32 (raport kroku 4) i H33–H36 (raport kroku 5), sekcja 7 raportów. H31, H32 i H36 to oceny właściciela.
- Kod i MACIERZ bez zmian. W tabeli kroków uzupełnione hashe commitów kroków 4, 5 i 6.
### 2026-12-25: Krok 1.6-poprawka-6 — tekst w trakcie pisania przy cofaniu zmian struktury
- Polecenie właściciela (realizacja tego kroku i zatrzymanie się po nim).
- `Board.step`: gdy następny krok cofania lub ponawiania zabiera warstwę aktywnego narzędzia (`LayerStructureEntry.removes`), narzędzie najpierw kończy pracę. Tekst trafia do historii, więc pierwsze cofnięcie zabiera tekst, a drugie warstwę. Przy ponowieniu usunięcia tekst jest nową operacją, ponowienia znikają i warstwa z tekstem zostaje. Bez wpisanego tekstu i dla innej warstwy zachowanie jak dotąd.
- WAR-12: opis `ToolDefinition.deactivate`, wiersz 1.2.0 i przewodnik uzupełnione, referencja wygenerowana. Zdanie o edytowalnej warstwie doprecyzowane: warstwa jest wtedy w lekcji i da się edytować, chyba że użytkownik zablokował lub ukrył ją wcześniej. Typy i wersja API bez zmian.
- Testy: Vitest +7 (`editing.test.ts` 5, `lesson-file.test.ts` 2: tekst otwarty dwuklikiem zaznaczaniem przy Zapisz i Nowa), e2e +2 na przeglądarkę (Ctrl+S w polu tekstowym; przyciski cofnij i ponów w trakcie pisania na dodanej warstwie). Bez poprawki nie przechodzą 3 testy Vitest i test e2e z przyciskiem cofania.
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 351/351, licencje npm 235 i Rust, build web, Playwright 114/114, cargo fmt, clippy, cargo test 13/13.
- MACIERZ: RYS-13, DAN-01 i DAN-03 ZAIMPL., WAR-12 nadal W TOKU (domknięcie w 1.13); podsumowanie bez zmian (20 ZAIMPL.).
- Nie sprawdzono w zbudowanej aplikacji Tauri: test ręczny H28 do powtórzenia (oczekiwane: pierwsze cofnięcie zabiera tekst, ponowienie go przywraca, drugie cofnięcie zabiera warstwę). CI po wypchnięciu.
### 2026-12-25: Weryfikacja kroku 1.6-poprawka-3, zgoda na krok 1.6-poprawka-6
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.6-poprawka-3-weryfikacja.md`). OK: RYS-13, DAN-01; CZĘŚCIOWO: WAR-12 (opis `deactivate()` pomija cofnięcie dodania i ponowienie usunięcia warstwy, a zdanie o edytowalnej warstwie jest wtedy nieprawdziwe). Kontrole zielone: lint, typy (380 plików), Vitest 344/344, licencje npm (235) i Rust, build, e2e 110/110, cargo fmt, clippy, cargo test 13/13. Zbudowanej aplikacji Tauri audytor nie uruchamiał.
- Usterka starsza niż ten krok: tekst pisany na nowo dodanej warstwie ginie po kliknięciu cofania, a ponowienie przywraca pustą warstwę (RYS-13, DAN-03).
- Zgoda właściciela („Dopisz krok”): **1.6-poprawka-6** dopisany do planu i tabeli kroków (zalecenia 1, 2 i 4). Kod i MACIERZ bez zmian. Zalecenie 3 (autozapis, H26, H27) czeka na decyzję właściciela, zapisane w otwartych pytaniach.
- Potwierdzenie właściciela (2026-12-25, „Tak, ma zostać”): po „Ponów” usunięcia warstwa ze świeżo wpisanym tekstem zostaje w lekcji. Zakres kroku 1.6-poprawka-6 w planie bez zmian.
- Testy ręczne H24–H28 w raporcie (sekcja 7); H28 do powtórzenia po kroku 1.6-poprawka-6.
### 2026-12-25: Krok 1.6-poprawka-5 — laser na zablokowanej warstwie
- Polecenie właściciela („Tak, wykonaj”), decyzja P24. Laser działa na zablokowanej warstwie rysunkowej, na ukrytej nadal nie.
- API wtyczek 1.3.0 (zgodne wstecz): opcjonalne pole narzędzia `readOnly`. Rdzeń dostarcza takiemu narzędziu zdarzenia na zablokowanej warstwie, a jego polecenia są tam nadal odrzucane (WAR-03 K1). Rdzeń nie zna lasera (WAR-12).
- Testy: Vitest +3 (laser na zablokowanej i ukrytej warstwie; żadne inne narzędzie rysunkowe nie dostaje zdarzeń; polecenie narzędzia `readOnly` odrzucone), e2e +1 na przeglądarkę.
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 344/344, licencje 235, build web, Playwright 110/110, cargo fmt, clippy, cargo test.
- Nie sprawdzono w zbudowanej aplikacji Tauri (tylko WebKit i Edge w Playwright). CI po wypchnięciu.
### 2026-12-25: Decyzje właściciela P19, P24–P27
- P19: zakreślacz nad innymi warstwami to półprzezroczysta nakładka 40 %. P24: laser ma działać na zablokowanej warstwie (nowy krok 1.6-poprawka-5 w planie, kod jeszcze niezmieniony). P25, P26: interpretacje kroku 1.6 bez zmian. P27: polecenie ze starego uchwytu jest ignorowane bez błędu.
- Nadal czekają na właściciela: H5, H18 prawdziwym rysikiem, akceptacja wyników 40 testów, szczegóły sprzętu (P12).
### 2026-12-25: Krok 1.6-poprawka-4 — zapis w zbudowanym programie i pasek ustawień
- Zgoda właściciela („Napraw wszystkie trzy”); krok dopisany do planu i tabeli kroków.
- U1 (DAN-01, DAN-02): CSP dopuszcza kanał IPC (`connect-src 'self' ipc: http://ipc.localhost`), a `files.rs` przyjmuje bajty także jako tablicę JSON (Android, kanał zapasowy). `serde_json` tylko jako zależność testowa (była już w `Cargo.lock`).
- U2 (UI-01): pasek narzędzi tłumaczy nazwy przy wyświetlaniu. U3 (UI-01, UI-02): kontrolki paska przechodzą do następnego wiersza, sprawdzone dla okna 1280 i 640 px.
- Testy: Vitest +2 (`tools/tauri-config.test.ts`), Rust +1, e2e +3 na przeglądarkę, test dymny zbudowanej aplikacji otwiera i zapisuje lekcję.
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 341/341, licencje 235, build web, Playwright 108/108, cargo fmt, clippy, cargo test 13/13. Powtórzone testy na Windows: 18 z 18 (`docs/raporty/ETAP-1-testy-automatyczne-2026-12-25.md`, sekcja 6).
- CI zielone dla ce584c8 (przebieg 51814477713, 5 zadań): test dymny otwiera i zapisuje lekcję w zbudowanej aplikacji na Linuksie (Ubuntu 22.04, WebKitGTK). Dwa wcześniejsze przebiegi (51813117090, 51813968115) były czerwone przez test: `getText()` sterownika WebDriver zwraca pusty tekst dla tytułu lekcji, więc test czyta tytuł ze strony.
- Nie sprawdzono: zapis na Androidzie (F8), okna systemowe i autozapis na Linuksie (F9).
- MACIERZ: DAN-01 i DAN-02 z powrotem ZAIMPL. (etap 1: 20 ZAIMPL.).
### 2026-12-25: Testy z list ręcznych wykonane automatycznie (Windows)
- Polecenie właściciela. 40 testów w prawdziwej aplikacji: 20 zgodnych, 1 zgodny z uwagą (W5f), 1 obserwacja (F7), 18 niezgodnych. Wyniki w raportach kroków i w `docs/raporty/ETAP-1-testy-automatyczne-2026-12-25.md`; pola wyboru niezaznaczone, akceptacja należy do właściciela.
- Usterka krytyczna U1: CSP blokuje kanał IPC, zapasowy kanał przesyła JSON, a `raw_body` go odrzuca, więc zapis i autozapis nie działają. W wersji testowej z poprawionym CSP wszystkie 18 testów przechodzi. Kod programu nie był zmieniany.
- Usterki U2 (UI-01, pasek narzędzi) i U3 (UI-01, UI-02, pasek ustawień).
- MACIERZ: DAN-01 i DAN-02 z ZAIMPL. na W TOKU (etap 1: 18 ZAIMPL.).
- CI dla fbe9bb0 zielone (przebieg 51799944011, 5 zadań). CI nie wykrywa U1, bo test dymny nie zapisuje pliku.
### 2026-12-25: Sprzęt testowy (P12, częściowa odpowiedź), decyzje P22 i P23
- Decyzja P22 (właściciel): RYS-14 K4 domknąć w kroku 1.7, RYS-12 K2 w kroku 1.12; do tego czasu oba W TOKU. Zakres obu kroków w planie uzupełniony.
- Właściciel podał: Linux Pop!_OS 24.04 (COSMIC), tablety graficzne Wacom, różne tablety z Androidem. Zapisano w planie (P12) i w otwartych pytaniach razem z listą brakujących szczegółów. Zmiana tylko w dokumentach.
- Właściciel nie ma komputera z Windows i ekranem dotykowym: decyzja P23 (właściciel): R12 na tablecie z Androidem. Zmieniono WEJ-03 K3 i R12 w planie oraz notatkę w MACIERZ. Test W3 z raportu kroku 1.4 wykonać na tablecie. W kroku 1.14 opisać w dokumentacji wydania, że dotyk na Windows nie był sprawdzony na prawdziwym urządzeniu.
### 2026-12-05: Weryfikacja kroku 1.4-poprawka-2
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.4-poprawka-2-weryfikacja.md`), WEJ-04 K1: 5 kryteriów cząstkowych OK, 1 CZĘŚCIOWO. Poprawka z 1110dc0 działa na tipie `etap-1` (b7ba213) i nie koliduje z krokami 1.5 i 1.6 (brak dialogów z pułapką fokusu; ryzyko wraca przy menu kontekstowym w kroku 1.12). Kontrole zielone (lint, typy, Vitest 339/339, e2e 102/102 w Chromium i WebKit, licencje 235, build, cargo fmt, clippy, cargo test 12/12). Chromium w Playwright znów startuje; brak `oldnames.lib` nadal występuje.
- CZĘŚCIOWO: selektor koloru jest w zakresie kroku, ale bez testu automatycznego (sonda w Chromium i Edge poprawna, jeden przebieg w Edge prawdopodobnie wyścig syntetyczny; WebKit w Playwright na Windows nie obsługuje pola koloru). Do potwierdzenia testem ręcznym W5f; na Linuksie (WebKitGTK) po P12.
- MACIERZ: WEJ-04 zostaje ZAIMPL. (ocena audytora); poprawiono nieaktualną notatkę „W5b i W5c do powtórzenia”. Testy ręczne W5f–W5j w raporcie (sekcja 7).
### 2026-12-02: Krok 1.6-poprawka-3 — tekst w trakcie pisania przy poleceniach Plik, opis API
- Zgoda właściciela (zalecenia 1 i 2 raportu 1.6-poprawka-2); krok dopisany do planu i tabeli kroków.
- `Board.finishTool` (publiczne) kończy pracę aktywnego narzędzia; `LessonSession` wywołuje je przed pytaniem o niezapisane zmiany (Nowa, Otwórz, zamknięcie okna) i przed zapisem (Zapisz, Zapisz jako). Wpisywany tekst trafia do lekcji: jest zapisywany, a pytanie o zmiany obejmuje go; po „Anuluj” zostaje na tablicy jako zmiana. Autozapis nie przerywa pisania (kopia obejmie tekst po zakończeniu edycji).
- Opis `ToolDefinition.deactivate` (wszystkie sytuacje wywołania), `LayerHandle.execute` (polecenia starego uchwytu pomijane), wiersz 1.2.0 w `docs/api/README.md` i przewodnik zaktualizowane; referencja wygenerowana.
- Testy: Vitest +4 (`lesson-file.test.ts`: Zapisz z wpisywanym tekstem; Nowa, Otwórz i zamknięcie pytają o niego).
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 339/339, licencje 235, build web, Playwright 102/102, cargo fmt, clippy, cargo test 12/12.
- Do potwierdzenia przez właściciela: polecenie przez uchwyt warstwy spoza dokumentu jest pomijane bez błędu (zalecenie 3 raportu 1.6-poprawka-2).
### 2026-12-02: Weryfikacja kroku 1.6-poprawka-2
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.6-poprawka-2-weryfikacja.md`). OK: WAR-06, RYS-04, RYS-13; ODSTĘPSTWO: RYS-14 K4 (P22, poza zakresem). Usterka S1 usunięta, WAR-06 zostaje ZAIMPL. Kontrole zielone: lint, typy (380), Vitest 335/335, licencje 235, build, e2e 102/102, cargo fmt, clippy, cargo test 12/12. Bez regresji kroków 1.6 i 1.6-poprawka.
- Zalecenia: (1) opis `ToolDefinition.deactivate` i wiersz 1.2.0 w `docs/api/README.md` bez nowych sytuacji (otwarcie lekcji, dodanie i usunięcie warstwy) i bez ignorowania poleceń starego uchwytu; (2) tekst w trakcie pisania nie liczy się jako niezapisana zmiana: Nowa i Otwórz gubią go bez pytania, Zapisz go pomija (istniało od kroku 1.6, RYS-13, DAN-01 K4); (3) do potwierdzenia przez właściciela: stary uchwyt warstwy po cichu nic nie robi, choć WAR-06 K2 mówi o błędzie przy próbie zapisu cudzej warstwy (dostęp przez `DocumentAccess` nadal daje `LayerAccessError`).
- Testy ręczne H20–H23 w raporcie (sekcja 7).
### 2026-12-02: Krok 1.6-poprawka-2 — zaznaczanie przy wymianie lekcji i zmianach struktury
- Zgoda właściciela (zalecenia 1–4 raportu 1.6-poprawka); krok dopisany do planu i tabeli kroków.
- WAR-06 K2: rdzeń śledzi warstwę aktywnego narzędzia jako rekord (lekcja otwarta ponownie ma nowe rekordy o tych samych identyfikatorach); `openDocument` najpierw kończy pracę narzędzia; uchwyt warstwy, której rekordu nie ma już w dokumencie, ignoruje polecenia (opis `LayerHandle.execute` uzupełniony, typy API bez zmian).
- Dodanie warstwy typu aktywnego narzędzia i usunięcie warstwy, na której narzędzie pracuje, najpierw kończą jego pracę: tekst trafia do historii przed zmianą struktury (pierwsze Ctrl+Z cofa dodanie warstwy, drugie tekst; cofnięcie usunięcia przywraca warstwę z tekstem). Odpowiada to testom ręcznym H17 i H19 raportu 1.6-poprawka.
- Testy: Vitest +8 (`editing.test.ts`: ponowne otwarcie lekcji o tych samych identyfikatorach, tekst przy otwarciu innej lekcji, stary uchwyt bez skutku, kolejność cofania tekstu i dodania warstwy, tekst przy usunięciu warstwy, tolerancja przy nacisku 1,0 dla zaznaczania i gumki fragmentu; `selection.test.ts`: strażnik aktywnej warstwy w `deleteSelected` niezależny od `deactivate`).
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 335/335, licencje 235, build web, Playwright 102/102, cargo fmt, clippy, cargo test 12/12.
- MACIERZ: WAR-06 ZAIMPL. (etap 1: 20 ZAIMPL.). Bez zmian: P22, drugi przycisk boczny rysika (R11), kanał śladu lasera (krok 1.12), WAR-06 K1 z prawdziwymi danymi tła i multimediów (kroki 1.8, 1.9).
### 2026-12-02: Weryfikacja kroku 1.6-poprawka
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.6-poprawka-weryfikacja.md`). OK: RYS-03, RYS-04, RYS-13, WEJ-05; CZĘŚCIOWO: WAR-06 (K2); ODSTĘPSTWO (P22): RYS-12, RYS-14. Kontrole zielone: lint, typy (380), Vitest 327/327, licencje 235, build, e2e 102/102, cargo fmt, clippy, cargo test 12/12. Bez regresji kryteriów kroku 1.6; API 1.2.0 zgodne wstecz.
- Brak: zaznaczenie przeżywa otwarcie lekcji o tych samych identyfikatorach warstw (rdzeń w `followToolLayer` porównuje tylko identyfikator); Delete nadpisuje wtedy warstwę nowej lekcji starą zawartością (Ctrl+Z przywraca). MACIERZ: WAR-06 z ZAIMPL. na W TOKU (etap 1: 19 ZAIMPL.).
- Uwagi: brak własnego testu sprawdzenia aktywnej warstwy w `deleteSelected`; tolerancja przy nacisku 1,0 testowana tylko dla gumki całych kresek; tekst pisany przy dodaniu warstwy trafia do historii po dodaniu (H19); tekst pisany na usuniętej warstwie nie wraca po cofnięciu usunięcia (H17).
- Testy ręczne: zmieniony H9 i nowe H15–H19 w raporcie (sekcja 7).
### 2026-12-02: Krok 1.6-poprawka — izolacja zaznaczania
- Zgoda właściciela na krok poprawkowy (zalecenia 1, 4, 5, 6, 7 i 9 raportu 1.6); dopisany do planu (sekcja 4) i tabeli kroków.
- WAR-06 K2: rdzeń wywołuje `deactivate()` aktywnego narzędzia, gdy zmienia się aktywna warstwa jego typu (także przez dodanie, usunięcie lub otwarcie lekcji) i tuż przed zablokowaniem lub ukryciem warstwy, na której narzędzie pracuje (warstwa jest wtedy jeszcze edytowalna). Zaznaczenie znika, wpisywany tekst zapisuje się na swojej warstwie. Usuwanie zaznaczenia sprawdza nowe `DocumentAccess.activeLayerId()` (API 1.2.0, jeszcze niewydane, zgodne wstecz). Tekst nie jest zapisywany, gdy jego warstwy nie ma już w dokumencie.
- Zalecenie 4: tolerancja trafienia (gumki, zaznaczanie) i zasięg gumki fragmentu liczone od największej połowy grubości obrysu (`strokeRadius`: nacisk i nachylenie punktów), nie od nominalnej.
- Testy: Vitest +8 w `editing.test.ts` (zaznaczenie po zmianie aktywnej warstwy: Delete i przycisk nic nie zmieniają; tekst przy zmianie aktywnej warstwy, przy blokadzie i ukryciu; wywołania haka `deactivate` w rdzeniu; błąd w `deactivate` oznacza wtyczkę jako uszkodzoną, program działa; tolerancja przy nacisku 1,0; skalowanie w teście WAR-06 K1). Literówka w `e2e/editing.spec.ts`, notatka WEJ-02 w MACIERZ uaktualniona (drugi przycisk boczny rysika przy R11).
- Kontrole: lint i prettier, typy (380 plików, 0 błędów), Vitest 327/327, licencje 235, build web, Playwright 102/102, cargo fmt, clippy, cargo test 12/12.
- MACIERZ: WAR-06 z powrotem ZAIMPL. (etap 1: 20 ZAIMPL.). Bez zmian: P22, drugi przycisk boczny rysika (R11), kanał śladu lasera dla dwóch okien (krok 1.12).
- Test ręczny H9 z raportu 1.6 ma teraz oczekiwany wynik: po zmianie aktywnej warstwy Delete nie usuwa kreski z poprzedniej.
### 2026-12-02: Weryfikacja kroku 1.6
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.6-weryfikacja.md`). OK: RYS-03, RYS-04, RYS-13, WEJ-05; CZĘŚCIOWO: WAR-06 (K2); ODSTĘPSTWO (P22 otwarte): RYS-12 K2, RYS-14 K4. Kontrole zielone: lint, typy (380 plików), Vitest 319/319, licencje 235, build, e2e 102/102, cargo fmt, clippy, cargo test 12/12.
- Brak: zaznaczenie zrobione na jednej warstwie rysunkowej da się usunąć (Delete, przycisk panelu) po przełączeniu aktywnej warstwy na inną (narzędzie pamięta warstwę, `Board.execute` nie sprawdza aktywności). MACIERZ: WAR-06 z ZAIMPL. na W TOKU do poprawki (etap 1: 19 ZAIMPL.).
- Uwagi niskiego priorytetu: drugi przycisk boczny rysika nadal rysuje piórem (D4, zalecenie 5 z raportu 1.4; notatka przy WEJ-02 nieaktualna); tolerancja 8 px liczona od nominalnej grubości kreski; tekst wpisywany na warstwie zablokowanej lub ukrytej w trakcie ginie bez komunikatu; test WAR-06 K1 bez skalowania; brak testu błędu `deactivate()`; ślad lasera w trybie dwóch monitorów (krok 1.12) wymaga osobnego kanału. Interpretacje kroku 1.6 do potwierdzenia przez właściciela (zwłaszcza laser na zablokowanej warstwie).
- Testy ręczne H1–H14 w raporcie (sekcja 7); H1–H9 teraz (Tauri, Windows), H10–H13 po P12, H14 po kroku 1.12. Zastępują E1–E7 z wpisu kroku 1.6.
### 2026-12-02: Krok 1.6 — edycja rysunku
- Warstwa rysunkowa (wersja 0.3.0, format danych 3: kreski i teksty; dane formatu 2 otwierają się z pustą listą tekstów). Nowe narzędzia w pasku: Gumka, Zaznaczanie, Lasso, Tekst, Laser; panele „Gumka”, „Tekst”, „Zaznaczenie”. Zmiany zawartości idą jednym poleceniem `replaceContent` (poprzednia i nowa lista elementów, elementy niezmienne), więc każda operacja to jeden krok cofania, a cofnięcie przywraca dokładnie poprzednie obiekty.
- RYS-03: tryb „Cała kreska”, trafienie w połowie grubości kreski + 8 px ekranu (podzielone przez powiększenie), odcinek ruchu gumki między próbkami też trafia. RYS-04: tryb „Fragment”, rozmiary 8, 16, 32, 64 px (średnica w pikselach tablicy); kreska zagęszczana i cięta, części dostają nowe identyfikatory. Podgląd w trakcie przeciągania, zapis przy podniesieniu. Gumka nie usuwa tekstu.
- WEJ-05 K3 (P18 a): `configureBuiltinInput` w `app/src/composition/builtin.ts` (wywoływane w `main.ts`) ustawia `InputRouter.eraserTool` na `layer-drawing/eraser`; końcówka gumki działa w bieżącym trybie gumki (domyślnie „Cała kreska”).
- RYS-12: ślad lasera na osobnym płótnie warstwy, krycie maleje liniowo do 0 w 2 s (D1), jasny punkt przy wciśniętym przycisku; nic nie trafia do dokumentu ani historii. K2 (tryby prezentacji i dwóch monitorów) po kroku 1.12: P22.
- RYS-13: kliknięcie narzędziem „Tekst” otwiera natywne pole `textarea` w kontenerze warstwy (polskie znaki, metody wprowadzania, klawiatura ekranowa); Enter = nowa linia, Escape lub Ctrl+Enter, kliknięcie tablicy albo zmiana narzędzia kończy edycję; puste pole nic nie zapisuje, wyczyszczony tekst jest usuwany. Panel: 5 gotowych rozmiarów i pole 6–400 px, paleta 13 kolorów i próbnik, pogrubienie, kursywa. Ponowna edycja: kliknięcie narzędziem „Tekst” albo dwuklik (≤ 400 ms) zaznaczaniem. Teksty rysowane nad kreskami.
- RYS-14: Zaznaczanie (prostokąt) i Lasso, kliknięcie zaznacza element (tolerancja 8 px), Shift dodaje lub odejmuje; prostokąt i lasso wybierają elementy leżące w całości w środku. Przeciąganie przesuwa, uchwyty narożne skalują od przeciwnego rogu (Shift proporcjonalnie, bez odwracania; kreski zachowują grubość, tekst skaluje czcionkę), Delete, Backspace i przycisk „Usuń zaznaczone” usuwają. Zmiana narzędzia kończy zaznaczenie. K4 na kreskach i tekście; figury i narzędzia matematyczne w kroku 1.7: P22.
- WAR-06 K1 (P16): test z gumką w obu trybach i zaznaczaniem (prostokąt, lasso, przesunięcie, usunięcie): serializacja tła i multimediów bez zmian, także po każdym cofnięciu.
- API wtyczek 1.2.0 (zgodne wstecz, bez ADR): `ToolPointerEvent.shiftKey` i opcjonalne `ToolDefinition.deactivate()` (rdzeń wywołuje je przy zmianie aktywnego narzędzia, błąd oznacza wtyczkę jako uszkodzoną). `docs/api` zaktualizowane, referencja wygenerowana.
- Zmienione oczekiwania istniejących testów (bez osłabiania): pusta warstwa rysunkowa to teraz `{ strokes: [], texts: [] }`; format i wersja wtyczki po migracji 3 / 0.3.0; e2e listy narzędzi w pasku (7 narzędzi; rysowanie myszą sprawdzane dla pióra i zakreślacza, pozostałe narzędzia myszą w `e2e/editing.spec.ts`).
- Interpretacje do potwierdzenia przez właściciela (dokumentacja ich nie opisuje): (1) prostokąt i lasso zaznaczają elementy w całości w środku; (2) gumka nie usuwa tekstu; (3) przy skalowaniu kreski zachowują grubość; (4) teksty zawsze nad kreskami tej samej warstwy; (5) końcówka gumki rysika używa trybu wybranego w panelu gumki; (6) laser działa tylko na odblokowanej i widocznej warstwie rysunkowej (jak każde narzędzie).
- Testy: Vitest +40 (`geometry.test.ts` 12, `editing.test.ts` 28: gumki, laser, tekst z round-trip przez plik `.tablica` i migracją z formatu 2, zaznaczanie, WAR-06 K1, WEJ-05 K3, każde nowe narzędzie na zablokowanej warstwie), e2e +8 × 2 silniki (`e2e/editing.spec.ts`).
- Kontrole: lint i prettier, typy (0 błędów), Vitest 319/319, licencje npm 235, build web, Playwright 102/102 (51 Chromium + 51 WebKit; jeden wcześniejszy przebieg miał niestabilny test lasera pod obciążeniem, poprawiony: ślad sprawdzany przy wciśniętym przycisku), cargo fmt, clippy `-D warnings`, cargo test 12/12 (z obejściem `oldnames.lib`).
- MACIERZ: RYS-03, RYS-04, RYS-13, WAR-06 i WEJ-05 ZAIMPL.; RYS-12 i RYS-14 W TOKU (P22). Podsumowanie etapu 1: 20 ZAIMPL. (poprawiona też suma „Razem”, która pokazywała 14).
- Testy ręczne dla właściciela (Tauri, Windows): **E1** narysuj kilka kresek, Gumka → „Cała kreska”, przeciągnij przez trzy kreski → znikają, jedno Ctrl+Z przywraca wszystkie. **E2** Gumka → „Fragment”, rozmiar 32, przetnij kreskę w środku → zostają dwie części; narzędzie „Zaznaczanie” zaznacza każdą osobno; Ctrl+Z przywraca całość. **E3** Tekst: kliknij, wpisz „Zażółć gęślą jaźń”, Enter, druga linia, Escape → tekst na tablicy; zmień rozmiar, kolor, pogrubienie i kursywę w panelu podczas pisania; dwuklik narzędziem „Zaznaczanie” otwiera edycję. **E4** Zaznaczanie prostokątem i lassem, Shift + kliknięcie, przesunięcie, skalowanie uchwytem (z Shiftem i bez), Delete → każda operacja cofa się jednym Ctrl+Z. **E5** Laser: ślad zanika płynnie w około 2 s, Ctrl+Z nic nie cofa, lekcja nie jest oznaczona jako zmieniona. **E6** (po P12) końcówka gumki rysika na tablecie wymazuje, po podniesieniu znowu rysuje pióro. **E7** (po P12) tekst z klawiatury ekranowej Androida. **P7** zaznacz kreskę, ukryj warstwę rysunkową, naciśnij Delete → nic się nie dzieje.
### 2026-12-02: Weryfikacja kroku 1.5-poprawka
- Audytor: wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.5-poprawka-weryfikacja.md`). 11 punktów OK; DAN-01 i DAN-02 OK (DAN-02 zostaje ZAIMPL.). Kontrole zielone: lint, typy (372 pliki), Vitest 279/279, licencje 235, build, e2e 86/86, cargo fmt, clippy, cargo test 12/12.
- Uwagi niskiego priorytetu (nie blokują kroku 1.6): nieudana archiwizacja nadal pokazuje „kopia zachowana” i kopię nadpisze kolejny autozapis; błąd odczytu opisu kopii kończy start bez archiwizacji; testy nieudanego zapisu i „Zapisz” z plikiem tylko dla Nowa; kod `fsync` katalogu kompiluje się tylko na Linuksie (potwierdzi CI po wypchnięciu); przyciski pytania o przywrócenie tłumaczy system. Zalecenie 2 nadal przed krokiem 1.13.
- Testy ręczne G1–G12 w raporcie (sekcja 7).

### 2026-12-02: Krok 1.5-poprawka — DAN-02 K1 i decyzje P21
- DAN-02 K1, D7: `LessonSession.setAutosaveMinutes` (i konstruktor) odrzuca `RangeError` wartości spoza 1–60 i niecałkowite (0 nie da już interwału 0 ms); `null` wyłącza autozapis. Nowy `app/src/lib/settings/recent-files.test.ts` (zakres i zaokrąglanie `clampAutosaveMinutes`, `isAutosaveMinutes`, wartość domyślna, zapamiętanie, wyłączenie, wartość uszkodzona) i e2e pola w pasku (0 → 1, 75 → 60, wyłączenie, zapamiętanie po przeładowaniu).
- P21 a: `LessonPlatform.askSaveChanges` (okno systemowe wtyczki dialog z przyciskami Tak/Nie/Anuluj o własnych tekstach `file.answerSave/answerDiscard/answerCancel`, pytanie `file.saveChangesConfirm`; `file.discardConfirm` usunięte). „Zapisz” zapisuje lekcję (bez pliku: „Zapisz jako”) i operacja trwa dalej; anulowane „Zapisz jako” albo nieudany zapis anulują Nowa, Otwórz i zamknięcie okna.
- P21 b: nowa komenda Rust `recovery_archive(kept)`: kopia trafia do `recovery/archive/autosave-<czas>.tablica` (+ `.json`), z tych zostaje 5 najnowszych; kopia nieodczytana (uszkodzona lub z nowszej wersji, komunikaty `notice.recoveryFailed` i nowy `notice.recoveryNewer` mówią, że kopia została zachowana) trafia do `kept-<czas>.tablica` i nie jest usuwana automatycznie. Przeniesienie z drogi chroni ją przed nadpisaniem przez kolejny autozapis. Funkcje Rust na katalogu (`read_recovery_meta`, `clear_recovery`, `archive_recovery`) mają testy na katalogu tymczasowym.
- Drobne: komentarz `breakPlugin('layer-drawing')` w `main.ts`; data w pytaniu o przywrócenie według języka programu (`formatTime`, UI-01); przytrzymany skrót pliku (`event.repeat`) nie uruchamia polecenia ponownie (e2e: bez poprawki 4 okna zapisu); `fsync` katalogu po zamianie pliku na Linuksie. Bez zmian: dostępność menu Plik ze strzałkami (krok 1.12); zalecenie 2 przed krokiem 1.13.
- Testy: Vitest +28 (w tym 10 nowych w `lesson-file.test.ts`: trzy odpowiedzi, anulowane „Zapisz jako”, nieudany zapis, zamknięcie z zapisem, nieznane wpisy przez sesję Otwórz → Zapisz, walidacja interwału, archiwum, kopia z nowszej wersji, data), e2e +4 × 2 silniki (pytanie z trzema odpowiedziami po polsku, kliknięcia „Zapisz jako…”, „Zapisz”, „Otwórz…”, pole autozapisu, przytrzymany Ctrl+S), Rust +6 (`dan_02_*`).
- Kontrole: lint i prettier, typy (372 pliki, 0 błędów), Vitest 279/279, licencje npm 235, build web, Playwright 86/86 (43 Chromium + 43 WebKit, osobno od kompilacji Rust), cargo fmt, clippy `-D warnings`, cargo test 12/12 (z obejściem `oldnames.lib`).
- MACIERZ: DAN-02 z W TOKU na ZAIMPL. (podsumowanie etapu 1: 15 ZAIMPL.).
- Testy ręczne dla właściciela (Tauri, Windows) zmienione względem raportu 1.5: **F3** odpowiedź „Nie” → przy następnym starcie brak pytania, a w `%APPDATA%\io.github.arturmwnuk.tablica\recovery\archive` jest `autosave-….tablica`; po sześciu odmowach zostaje 5 kopii. **F4** zamknięcie okna z kreską → pytanie z przyciskami Zapisz / Nie zapisuj / Anuluj: „Anuluj” zostawia program, „Zapisz” w nowej lekcji otwiera „Zapisz jako” (anulowanie tego okna zostawia program otwarty), „Nie zapisuj” zamyka. **F3b** podmień `recovery\autosave.tablica` na plik tekstowy, uruchom program, odpowiedz „Tak” → komunikat o zachowanej kopii, w `archive` jest `kept-….tablica`. **F5** data w pytaniu o przywrócenie w języku programu.

### 2026-12-02: Decyzje właściciela po weryfikacji kroku 1.5 (P21)
- Zakres kroku **1.5-poprawka** (dopisany do planu, sekcja 4): zalecenie 1 (testy zakresu D7 1–60 min i ustawienia, e2e pola w pasku, walidacja w `LessonSession.setAutosaveMinutes`), zalecenie 3 (komentarz `breakPlugin('layer-drawing')`), zalecenie 5 (luki testowe), drobne z zalecenia 6. **Zalecenie 2** (ograniczenie ścieżek `lesson_write` / `lesson_read` i ADR) odłożone, ale **przed krokiem 1.13**.
- Interpretacje z raportu (sekcja 6, zalecenie 4) zamknięte, zapisane jako P21 w planie: (1) **zmieniona** — pytanie przy Nowa, Otwórz i zamknięciu okna ma trzy odpowiedzi Zapisz / Nie zapisuj / Anuluj; „Zapisz” bez pliku otwiera „Zapisz jako”, a anulowanie tego okna anuluje całą operację; teksty tylko przez pliki tłumaczeń (UI-01); (2) **potwierdzona** — przywrócona lekcja zapisuje do pierwotnego pliku; (3) **zmieniona** — „Nie” na pytanie o przywrócenie nie usuwa kopii, tylko przenosi ją do podkatalogu archiwum w katalogu odzyskiwania (zachowanych 5 ostatnich); kopii, których nie udało się odczytać, i kopii z nowszej wersji programu nigdy nie usuwamy automatycznie; (5) **potwierdzona** — samo przesunięcie widoku nie oznacza zmian.

### 2026-11-23: Weryfikacja kroku 1.5
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.5-weryfikacja.md`). DAN-01 OK, DAN-02 CZĘŚCIOWO (9 kryteriów OK, 1 CZĘŚCIOWO). Kontrole zielone: lint, typy (371 plików), Vitest 251/251, licencje 235, build, e2e 78/78 w dwóch przebiegach w izolacji (pierwszy przebieg równolegle z kompilacją Rust: 2 awarie przeglądarki WebKit, nie asercje), cargo fmt, clippy, cargo test 6/6, cargo-deny.
- Braki: DAN-02 K1 bez testu zakresu 1–60 min, pola autozapisu i zapamiętania wartości; `LessonSession.setAutosaveMinutes` nie sprawdza wartości (0 dałoby interwał 0 ms). MACIERZ: DAN-02 z ZAIMPL. na W TOKU do poprawki.
- Uwagi: komendy `lesson_read` / `lesson_write` przyjmują dowolną ścieżkę (średnia; ograniczyć przed krokiem 1.13, ADR); błędny identyfikator `tablica.layer-drawing` w komentarzu `main.ts` (poprawny: `layer-drawing`); data w pytaniu o przywrócenie w języku systemu zamiast programu (UI-01); luki testowe (zamknięcie okna, komendy `recovery_*`, nieznane wpisy przez sesję, e2e pozycji menu). Interpretacje do decyzji właściciela w punkcie 4 raportu.
- Testy ręczne F1–F9, Q4 i ostatnia część P2 w raporcie (sekcja 7).
### 2026-11-21: Krok 1.5 — zapis i odczyt lekcji, autozapis
- Format `.tablica` (ADR-009, `app/src/lib/files/lesson-format.ts`, fflate 0.8.3, MIT): ZIP z `manifest.json` (`format: "tablica"`, `formatVersion` układu), `document.json` (wersja schematu, widok, lista warstw z ustawieniami i numerami), `layers/<id>.json` (dane każdej warstwy od jej wtyczki) i `assets/`. Nieznane wpisy archiwum przechodzą bez zmian przez kolejne zapisy. Migracje `document.json` krok po kroku (`LESSON_MIGRATIONS`, na razie pusta tabela, mechanizm sprawdzony testem z wstrzykniętymi migracjami). Plik z nowszym układem lub schematem daje `notice.fileNewer`, uszkodzony albo obcy plik `notice.fileCorrupt`. Identyfikatory warstw muszą być bezpieczną nazwą pliku. Moduł formatu ładowany leniwie przy pierwszym zapisie lub otwarciu (NF-03, osobny fragment 15 kB).
- Rdzeń: `Board.openDocument` zastępuje lekcję na tej samej tablicy (warstwy, widok, pusta historia; wtyczki zostają wczytane), `BoardDocument.reset`, `History.clear` i `History.version`, `Board.revision` (kroki historii oraz widoczność i blokada; przesunięcie widoku nie zmienia lekcji). Serializacja zawiera widok (kamerę). Dane warstwy zapisane nowszą wersją formatu wtyczki niż zainstalowana nie trafiają do `deserialize`: warstwa jest oznaczona jako uszkodzona z komunikatem `notice.layerNewer`, a dane zapisują się bez zmian (zachowanie danych nieznanych wtyczek). Ctrl+N, Ctrl+O, Ctrl+S i Ctrl+Shift+S są zarezerwowane dla programu.
- `LessonSession` (`app/src/lib/files/session.ts`): Nowa, Otwórz, Zapisz, Zapisz jako, Ostatnie pliki (do 10, zapamiętywane na urządzeniu, plik nieczytelny wypada z listy), autozapis (P5: osobna kopia w katalogu odzyskiwania, tylko gdy coś się zmieniło; zapis lekcji usuwa kopię), przywracanie przy starcie, zamknięcie. Operacje idą po kolei, więc autozapis nie miesza się z otwieraniem. Interfejs: menu Plik z nazwą lekcji i znacznikiem niezapisanych zmian, pole „Autozapis co … min” (pole wyboru + 1–60).
- Rust (`src-tauri/src/files.rs`): `lesson_read`, `lesson_write` (zapis atomowy: plik tymczasowy w tym samym katalogu, `sync_all`, `rename`; po błędzie plik tymczasowy usuwany, poprzedni plik bez zmian), `recovery_write/meta/read/clear` w `app_data_dir/recovery`. Bajty idą surowym ciałem IPC, ścieżka w nagłówku zakodowanym `encodeURIComponent` (polskie litery). Nowe zależności: `tauri-plugin-dialog` 2.8.4 (MIT OR Apache-2.0, okna wyboru pliku i pytania), `@tauri-apps/api` 2.12.5 i `@tauri-apps/plugin-dialog` 2.8.4 (Apache-2.0 OR MIT), dev: `tempfile` (MIT OR Apache-2.0). Uprawnienia okna: `dialog:allow-open/save/ask/message`, `core:window:allow-destroy` (obsługa zamknięcia okna).
- Q4: w trybie deweloperskim (`pnpm tauri dev`) konsola WebView udostępnia `tablicaDiagnostics.breakPlugin('layer-drawing')`, które wywołuje awarię wtyczki. W wydaniu ta funkcja nie istnieje.
- Interpretacje do potwierdzenia przez właściciela (dokumentacja ich nie opisuje): (1) Nowa, Otwórz i zamknięcie okna przy niezapisanych zmianach pytają systemowym oknem „odrzucić zmiany?” (tak/nie, bez „zapisz”); bez tego jedno kliknięcie gubiłoby pracę. (2) Przywrócona z autozapisu lekcja wskazuje swój pierwotny plik i jest oznaczona jako niezapisana; kopia zostaje do zapisu lub prawidłowego zamknięcia. (3) Odmowa przywrócenia usuwa kopię. (4) Okna pytań są systemowe (wtyczka dialog), więc nie ma problemu pułapki fokusu z raportu 1.4-poprawka.
- Ograniczenia: Android (P12) nie sprawdzony; wybór pliku na Androidzie zwraca adresy `content://`, których `std::fs` nie obsłuży, więc zapis i odczyt na Androidzie wymagają osobnego sprawdzenia przy R03. Dwa uruchomione egzemplarze programu dzielą jeden katalog odzyskiwania.
- Testy: `lesson-format.test.ts` (14: układ archiwum, round-trip, nieznane wpisy, uszkodzone pliki, nowsza wersja, migracje), `lesson-file.test.ts` (25: round-trip wszystkich istniejących elementów z prawdziwymi wtyczkami, edycja i cofanie po otwarciu, ciągłość numeracji P20, migracja warstwy rysunkowej z formatu 1, warstwa bez wtyczki i z nowszej wtyczki, Q4/P17 b w teście jednostkowym, polecenia Plik, ostatnie pliki, błędy odczytu i zapisu, autozapis z kontrolowanym zegarem, przywracanie), `history.test.ts` (+2), e2e `lesson-file.spec.ts` (3 × 2 silniki: Zapisz / Nowa / Ostatnie pliki z kreską, skróty Ctrl+Shift+S / Ctrl+N / Ctrl+O, uszkodzony plik), Rust 4 nowe (`dan_01_*`).
- Kontrole: lint i prettier, typy (371 plików, 0 błędów), Vitest 251/251, licencje npm 235, build web, Playwright 78/78 (39 Chromium + 39 WebKit) w trzech kolejnych przebiegach; jeden wcześniejszy przebieg miał 1 nieudany test, którego nie zidentyfikowano (znany kandydat: próg NF-04 pod pełnym obciążeniem równoległym), cargo fmt, clippy `-D warnings`, cargo test 6/6, cargo-deny licencje OK (z obejściem `oldnames.lib`).
- Testy ręczne dla właściciela (aplikacja Tauri, Windows): **F1** narysuj kilka kresek, Ctrl+S → systemowe okno zapisu, zapisz jako „Próba żółw” → plik `Próba żółw.tablica` powstaje, nazwa w pasku bez kropki; zamknij program, uruchom, Plik → Ostatnie pliki → kreski, krycie, ukrycie i blokada warstw oraz widok wracają. **F2** Plik → Otwórz dowolny plik zmieniony na `.tablica` (np. tekst) → komunikat o uszkodzonym pliku, tablica działa. **F3** ustaw „Autozapis co 1 min”, narysuj kreskę, odczekaj ponad minutę, zakończ proces w Menedżerze zadań → przy starcie pytanie o przywrócenie; „Tak” → kreska wraca, lekcja oznaczona jako niezapisana. **F4** narysuj kreskę i zamknij okno → pytanie o odrzucenie zmian; „Nie” zostawia program otwarty. **Q4** i ostatnia część **P2** według raportów: awaria wtyczki przez `tablicaDiagnostics.breakPlugin('layer-drawing')` w konsoli (prawy przycisk → Zbadaj w `pnpm tauri dev`).

### 2026-11-21: Porządki w stanie
- Kroki 1.3-poprawka-3, 1.4-poprawka-2 i 1.3-poprawka-4 są już w `etap-1` (gałąź `testy-reczne-etap1` wskazuje ten sam commit c67522c), więc usunięto nieaktualne wpisy o scalaniu. Następny krok: 1.5.

### 2026-11-21: Sesja testów ręcznych właściciela — podsumowanie
- Przejrzane wszystkie zaległe testy ręczne z pięciu raportów weryfikacji: **39 pozycji** (test P5 z raportu kroku 1.3-poprawka zastąpiony przez Q1, test W5 z raportu kroku 1.4 przez W5 z raportu kroku 1.4-poprawka).
- **24 zaliczone** na laptopie referencyjnym (Windows 11, aplikacja Tauri / WebView2): M2–M6, M8, P1–P4, P6, P8, P11, Q1–Q3, Q5, Q6, Q8, W5, W5a–W5c, W8. Wyniki odznaczone w raportach w `docs/raporty/` z datą i opisem tego, co zaobserwowano.
- **2 odłożone z braku mechanizmu w programie:** Q4 (wywołanie awarii wtyczki; wrócić w kroku 1.5, dołożyć deweloperski sposób) i P7 (polecenie wtyczki na ukrytej warstwie; żadna wbudowana wtyczka nie ma dziś polecenia zmieniającego dane warstwy, wrócić w kroku 1.6 z gumką i zaznaczaniem). Oba mechanizmy pokryte testami jednostkowymi ze wtyczką testową.
- **13 czeka na sprzęt z P12:** M1, M7, P9, P10, Q7, W1–W4, W6, W7, W5d, W5e; dodatkowo części dotykowe i rysikowe M3, M4 i P8 oraz ostatnia część P2 (zapis lekcji, po kroku 1.5).
- Testy wykryły **trzy usterki**, wszystkie poprawione w tej sesji: pętla efektów w panelu warstw (krok 1.3-poprawka-3), Spacja po użyciu suwaka i pola wyboru (krok 1.4-poprawka-2, potwierdzone testami W5b i W5c) oraz nazwa warstwy zmieniająca się przy przesuwaniu w stosie (decyzja P20, krok 1.3-poprawka-4, z testu Q3).
- Świadome ustępstwo przyjęte przez właściciela przy teście M4: po kliknięciu suwaka myszą fokus wraca do strony (wymóg WEJ-04 K1), więc strzałki klawiatury działają na suwaku po dojściu do niego Tabem.
- Kroki 1.3-poprawka-3, 1.4-poprawka-2 i 1.3-poprawka-4 leżą na gałęzi `testy-reczne-etap1` i czekają na scalenie w `etap-1`.

### 2026-11-21: Testy ręczne W8, Q1–Q3, decyzja P20 i krok 1.3-poprawka-4
- Testy ręczne właściciela (WebView2): **W8 zaliczony** (tekst pod zakreśleniem czytelny, zawrot kreski bez ciemniejszej plamy, wygląd kreski nie zmienia się przy puszczeniu przycisku), **Q1 i Q2 zaliczone** (komunikat P17 a podaje nazwę warstwy dokładnie jak panel, z numerem i bez, po polsku i po angielsku; kolejne Ctrl+Z nie mnożą komunikatu).
- **Q3 rozstrzygnięty inaczej, niż pytał raport.** Zachowanie potwierdzone (komunikat zachowuje numer z chwili pokazania), ale właściciel wskazał źródło problemu: numer warstwy liczył jej położenie w stosie, więc **przesunięcie warstwy zmieniało jej nazwę**, co samo w sobie wprowadza w błąd. Decyzja P20 (plan, tabela pytań): numer nadawany trwale przy dodaniu, pierwsza warstwa typu bez numeru, kolejne 2, 3, …, numery zwolnione nieużywane ponownie, numer zapisywany w lekcji. Dokumentacja nie opisuje nazw ani numerów warstw, więc to decyzja projektowa, nie zmiana wymagań.
- Krok **1.3-poprawka-4**: `LayerRecord.number` i opcjonalne pole `number` w serializacji warstwy; `BoardDocument` pilnuje najwyższego wydanego numeru i zajętej nazwy bez numeru dla każdego typu, więc numer nie wraca po usunięciu warstwy ani po cofnięciu usunięcia. `numberOf` oddaje teraz zapisany numer, a nie położenie. Lekcja bez numerów dostaje je przy wczytaniu, licząc od dołu stosu. Uboczny skutek decyzji: po usunięciu jedynej warstwy danego typu nowa dostaje numer 2 (nazwa bez numeru zostaje zajęta na stałe) — zgodne z „nie używać ponownie”, do zmiany, jeśli właściciel uzna to za niewygodne.
- Testy: trzy nowe w `core.test.ts` (przesunięcie nie zmienia numerów; numery nieużywane ponownie, cofnięte usunięcie wraca z własnym numerem; numery przechodzą przez zapis i otwarcie, lekcja bez numerów numerowana od dołu); nowy e2e „WAR-01: moving a layer in the panel does not rename it (P20)”; zaktualizowane oczekiwania dwóch istniejących testów (pierwsza warstwa typu ma numer 0, a warstwa dodana jako druga numer 2 niezależnie od miejsca w stosie).
- Kontrole: lint, prettier, typy (346 plików, 0 błędów), Vitest 210/210, licencje npm 232, build web, Playwright 72/72 (36 Chromium + 36 WebKit), cargo fmt. Jeden przebieg e2e pokazał przekroczenie progu NF-04 (p95 > 4 ms) przy równoległym buildzie; w kolejnych przebiegach zielony.

### 2026-11-21: Testy ręczne W5, W5a–W5c i krok 1.4-poprawka-2
- Testy ręczne właściciela w aplikacji Tauri (Windows 11, WebView2): **W5 i W5a zaliczone** (po kliknięciu narzędzia myszą Spacja + przeciągnięcie przesuwa widok i jedno cofnięcie usuwa jedyną kreskę; kółko, Ctrl + kółko i środkowy przycisk działają; przycisk uruchomiony z klawiatury zachowuje fokus). **W5b i W5c niezaliczone**, zgodnie z sondą audytora: po użyciu myszą suwaka grubości albo pola wyboru D4 Spacja + przeciągnięcie rysuje kreskę, a przy polu wyboru Spacja dodatkowo przestawia ustawienie. Ograniczenie potwierdzone na platformie docelowej, nie tylko w zastępczym Edge. Wyniki odznaczone w raporcie kroku 1.4-poprawka.
- Właściciel wybrał wariant (a) z zalecenia 1 tego raportu: krok **1.4-poprawka-2** (dopisany do planu, sekcja 4).
- WEJ-04 K1: `releasePointerFocus` patrzy teraz na element z fokusem, nie na kliknięty, i oddaje fokus stronie po kliknięciu każdej kontrolki, która nie służy do pisania (przycisk, suwak, pole wyboru, przełącznik, selektor koloru). Pola tekstowe zachowują swoje klawisze (Spacja, Ctrl+Z, strzałki), listy rozwijane też, bo Spacja je otwiera. Kontrolka uruchomiona z klawiatury (`detail` 0) nadal zachowuje fokus. Dzięki odczytowi elementu z fokusem obsłużone jest też kliknięcie w etykietę pola wyboru (przeglądarka przenosi wtedy fokus na pole, a zdarzenie `click` wskazuje etykietę).
- Testy: jednostkowy „WEJ-04: a slider or a checkbox clicked with the mouse does not keep Space” (suwak, pole wyboru przez etykietę, aktywacja z klawiatury, lista i pole tekstowe bez zmian); e2e „WEJ-04: after moving the width slider…” i „WEJ-04: after clicking the D4 switch…” (widok przesuwa się bez nowej kreski, pole wyboru nie zmienia stanu). Sprawdzone, że bez poprawki jednostkowy pada, a oba e2e padają w Chromium (w WebKit przechodziły już wcześniej, inny model fokusu).
- Kontrole: lint, prettier, typy (346 plików, 0 błędów), Vitest 207/207, licencje npm 232, build web, Playwright 70/70 (35 Chromium + 35 WebKit), cargo fmt, clippy, cargo test 2/2.
- MACIERZ: WEJ-04 z W TOKU na ZAIMPL. (podsumowanie etapu 1: 13 ZAIMPL.).
- Po poprawce właściciel powtórzył **W5b i W5c: oba zaliczone** (widok się przesuwa, kreska nie powstaje, pole wyboru zostaje w stanie ustawionym kliknięciem); sprawdzone też, że suwak grubości nadal działa i że Ctrl+Z w polu „Kroki cofania” cofa tekst, nie zmiany na tablicy. W5d (Android) i W5e (Linux) po P12.

### 2026-11-21: Krok 1.3-poprawka-3 — pętla efektów w panelu warstw (sesja testów ręcznych)
- Przygotowanie środowiska do testów ręcznych właściciela: zależności zainstalowane Node 26 (przenośny, `nodejs-portable\node-v26.13.0-win-x64`) — Node 20.12.2 w PATH jest za stary, pnpm pomijał wtedy natywny binding `@rolldown/binding-win32-x64-msvc` i Vitest nie startował. Playwright Chromium naprawiony (`playwright install chromium --force`), więc pełne e2e działa po raz pierwszy w obu silnikach. Linkowanie Rust: w `lib\x64` Build Tools nadal brak `oldnames.lib`, obejście to pusta biblioteka x64 wygenerowana `lib.exe /DEF` i podana w `LIB` (trwale: naprawa Build Tools).
- Usterka wykryta po uruchomieniu aplikacji (`pnpm tauri dev`, WebView2; potwierdzona też w przeglądarce na Chromium): przy każdym wczytaniu wtyczek panel warstw zgłaszał `effect_update_depth_exceeded` i na moment blokował interfejs. Przyczyna: `snapshot()` w `LayersPanel.svelte` zapisywał stan `types` i zaraz go czytał (`types.includes(newType)`), więc efekt wywołujący `snapshot()` zależał od własnych zapisów i planował kolejne przebiegi aż do limitu Svelte. Po przerwaniu pętli program działał dalej, dlatego kontrole tego nie wychwytywały.
- WAR-01 K3: lista typów liczona do zmiennej lokalnej, odczyt `newType` przez `untrack`. Test e2e „WAR-01: the panel lists the layer types without an effect loop” (błędy strony i konsoli przy starcie, lista typów w panelu); sprawdzone, że bez poprawki pada w Chromium i WebKit.
- Kontrole: lint, prettier, typy (346 plików, 0 błędów), Vitest 206/206, licencje npm 232, build web, Playwright **66/66** (33 Chromium + 33 WebKit), cargo fmt, clippy, cargo test 2/2.
- Ustalenie dla testów ręcznych M8, P11 i Q8: pełny zestaw e2e przechodzi teraz w Chromium (silnik najbliższy WebView2), liczby w raportach (19/21/23) są historyczne.

### 2026-11-21: Weryfikacja kroku 1.4-poprawka
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.4-poprawka-weryfikacja.md`). Poprawka spełnia kryterium kroku: przycisk kliknięty myszą oddaje fokus, przycisk uruchomiony z klawiatury go zachowuje; brak regresji. Kontrole zielone (lint, typy, Vitest 206/206, Edge 32/32 zamiast Chromium, WebKit 32/32, licencje 232, build, cargo fmt, clippy, cargo test 2/2).
- Ustalenie: w Edge (silnik WebView2) ta sama ścieżka błędu WEJ-04 K1 zostaje po użyciu myszą suwaka grubości i pola wyboru „palec nie rysuje po użyciu rysika” (Spacja + przeciągnięcie rysuje; pole wyboru dodatkowo przełącza się Spacją). W WebKit poprawnie. MACIERZ: WEJ-04 z ZAIMPL. na W TOKU do decyzji właściciela (krok 1.4-poprawka-2 albo znane ograniczenie).
- Ryzyko na później: globalne zwalnianie fokusu przycisków może wyprowadzić fokus z okien dialogowych z pułapką fokusu (kroki 1.5, 1.12), uwzględnić w ich planach. Nadal otwarte z raportu 1.4: e2e kółka, Ctrl + kółka i środkowego przycisku w komponencie tablicy.
- Poprawiono hash commitu kroku 1.4-poprawka w tabeli kroków (`07d4ce6`).
### 2026-11-21: Krok 1.4-poprawka — Spacja z przeciąganiem
- WEJ-04 K1: przycisk kliknięty myszą, rysikiem lub palcem (zdarzenie `click` z `detail` > 0) oddaje fokus stronie (`releasePointerFocus` w `app/src/lib/ui/focus.ts`, podpięte w `Board.svelte` na poziomie okna, więc dotyczy wszystkich przycisków, także paska narzędzi i cofania). Spacja trafia wtedy do tablicy i z przeciąganiem przesuwa widok. Przycisk uruchomiony z klawiatury (`detail` 0) zachowuje fokus i swoją Spację; pola tekstowe i pozostałe kontrolki bez zmian. Kliknięcie, które samo przeniosło fokus (np. do pola tekstowego), nie jest ruszane. Funkcje `isTextField` i `isControl` przeniesione z `Board.svelte` do tego samego modułu bez zmian.
- Testy: jednostkowy `WEJ-04: a toolbar button clicked with the mouse does not keep Space (focus on the button)`; e2e `WEJ-04: after clicking … on the toolbar, Space + drag moves the view and does not draw` dla pióra i zakreślacza (kreska, Spacja + przeciągnięcie przesuwa kreskę o 200 px bez nowej, jedno cofnięcie usuwa jedyną kreskę). Sprawdzone, że bez poprawki oba testy e2e padają w Edge.
- Kontrole: lint, typy (346 plików, 0 błędów), Vitest 206/206, licencje npm 232, build, e2e 32/32 w WebKit i 32/32 w systemowym Edge (tymczasowy config usunięty; Chromium Playwright nadal nie startuje, `icudtl.dat`), Rust fmt, clippy, test 2/2 (z obejściem `oldnames.lib`).
- Pozostałe zalecenia raportu kroku 1.4 (e2e kółka i środkowego przycisku w komponencie, punkty 3–6) poza zakresem kroku.

### 2026-11-21: Zgoda na krok 1.4-poprawka
- Właściciel zgodził się na krok poprawkowy 1.4-poprawka (WEJ-04 K1: Spacja + przeciągnięcie po kliknięciu narzędzia na pasku). Dopisany do planu etapu (sekcja 4) i tabeli kroków.

### 2026-11-20: Weryfikacja kroku 1.4
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.4-weryfikacja.md`). OK: WEJ-01, WEJ-03, WEJ-06, RYS-01, RYS-02, NF-04; CZĘŚCIOWO: WEJ-04 (K1); ODSTĘPSTWO według P18: WEJ-02, WEJ-05. Kontrole zielone (lint, typy, Vitest 205/205, WebKit 30/30, Edge 30/30 zamiast Chromium, licencje 232, build, rustfmt, clippy, cargo test 2/2).
- WEJ-04 K1: po kliknięciu przycisku narzędzia fokus zostaje na pasku (`preventDefault()` w `onPointerDown` tablicy), więc w Chromium/Edge (silnik WebView2 i Android WebView) Spacja + przeciągnięcie rysuje zamiast przesuwać widok. MACIERZ: WEJ-04 z ZAIMPL. na W TOKU. Proponowany krok 1.4-poprawka czeka na zgodę właściciela.
- Zmienione testy (granice WAR-12, WAR-06 `{ strokes: [] }`, licencje `--recursive`) ocenione jako nieosłabione.
- Uwagi niskiego priorytetu: drugi przycisk boczny rysika (`buttons & 4`) rysuje piórem, D4 do rozstrzygnięcia w 1.6; podgląd kreski zostaje po zablokowaniu lub ukryciu warstwy w trakcie rysowania; wersja wtyczki rysunkowej 0.1.0 w `package.json` i 0.2.0 w manifeście; nieaktualny komentarz w teście NF-04; brak testu `altitudeAngle` = 0; wzorzec `pen-stroke.png` pilnuje tylko regresji. Nowe pytanie P19 (zakreślacz nad innymi warstwami).
- Testy ręczne W1–W8 w raporcie (sekcja 7).

### 2026-11-20: Decyzja P18
- Właściciel przyjął rekomendacje: (a) WEJ-05 K3 (gumka rysika) i przycisk gumki z D4 domykane w kroku 1.6 (`InputRouter.eraserTool` wskaże gumkę warstwy rysunkowej, test z nią), do tego czasu WEJ-05 W TOKU; WEJ-02 zostaje W TOKU do R11; (b) po użyciu rysika pojedynczy palec przesuwa widok; (c) poszerzenie D2 liniowe od 1× przy 45° do 1,5× przy 90°. Zapisano w planie (tabela pytań, krok 1.6) i w MACIERZ.

### 2026-11-20: Krok 1.4 — wejście i pisanie
- `InputRouter` (rdzeń, `board.input`): rysik, palec i mysz trafiają do aktywnego narzędzia albo do widoku. Mysz: lewy przycisk = narzędzie, kółko przewija, Ctrl + kółko powiększa w punkcie kursora, środkowy przycisk i Spacja + przeciągnięcie przesuwają (WEJ-04). Dotyk: jeden palec rysuje, dopóki nie użyto rysika; drugi palec porzuca kreskę i zaczyna przesuwanie z pinch (WEJ-03, D4); stuknięcia D3 przeniesione z komponentu do potoku. Dłoń: dotyk ignorowany przy kontakcie rysika, w zasięgu (hover) i 500 ms po nim; dotyk obecny przy lądowaniu rysika jest przerywany (WEJ-06). Przełącznik D4 w pasku ustawień, zapamiętywany na urządzeniu. Powiększenie gestami w zakresie D5 (10–1000 %).
- Nacisk (tylko rysik; mysz i palec 0,5), nachylenie z `altitudeAngle` albo `tiltX`/`tiltY`, końcówka gumki (`buttons & 32`) przełącza na narzędzie `eraserTool` na czas kontaktu, pierwszy przycisk rysika nie rysuje (menu kontekstowe w 1.12) (WEJ-05, D4). Zdarzenia scalone jako osobne `move`, przewidywane w `predicted`, ścieżka zapasowa bez nich (NF-04 K2).
- Warstwa rysunkowa (format danych 2, migracja z 1): pióro z naciskiem i nachyleniem (D2), zakreślacz (40 %, stała grubość, `multiply`, jedno wypełnienie obrysu, więc bez ciemnienia nakładek), obrys perfect-freehand 1.2.2 (MIT, ADR-007). Bieżąca kreska rysowana przyrostowo (tylko najnowszy odcinek) na płótnie `desynchronized`, przewidywany ogon na osobnym płótnie czyszczonym co ruch; kreska = jeden krok cofania przy podniesieniu. Panel „Pióro i zakreślacz”: 13 kolorów, próbnik, kod hex, 6/5 grubości gotowych, suwak 1–50 px (RYS-01, RYS-02).
- Interfejs: pasek narzędzi (narzędzia z wtyczek), panele wtyczek pod panelem warstw; domyślne narzędzie przy starcie: pióro (`composition/builtin.ts`).
- T10 / NF-04 K1: `LatencyMeter` (od `event.timeStamp` do końca obsługi przez narzędzie), odczyt `tablicaDiagnostics.latency.summary()`. e2e: 400 zdarzeń pióra, p95 ≤ 4 ms (WebKit w izolacji p95 1 ms; pod pełnym obciążeniem równoległym przed zmianą na rysowanie przyrostowe było 6 ms, po zmianie zielone).
- API wtyczek 1.1.0 (zgodne wstecz): `ToolPointerEvent.tilt`, `ToolPointerEvent.predicted`, typ `ToolPointerSample`; opis fazy `cancel` i pomiaru opóźnienia; `docs/api/README.md` (historia wersji), przewodnik i referencja zaktualizowane. Manifest warstwy rysunkowej: `apiVersion` 1.1.0, wersja 0.2.0.
- Zmiany testów i infrastruktury (bez osłabiania): test granic WAR-12 dopuszcza w warstwie zewnętrzne biblioteki (perfect-freehand wg ADR-007), ale nadal tylko `@tablica/plugin-api` z pakietów programu i bez protokołów `workspace:`/`link:`/`file:`; dwa testy WAR-06 porównują pustą warstwę rysunkową z nowym formatem `{ strokes: [] }`; test WAR-12 o niezgodnej wersji używa `API_VERSION` zamiast stałej 1.0.0; test WAR-01 w `shell.spec.ts` liczy płótna warstwy rysunkowej po klasach. Kontrola licencji npm obejmuje teraz zależności pakietów obszaru roboczego (`--recursive`): wcześniej zależności wtyczek nie były sprawdzane.
- Ustalenie: WebKit podaje `tiltX` 90 dla pióra bez danych o nachyleniu (wykryte, bo wzorzec kreski z WebKit był 1,5× szerszy niż w Edge). Program traktuje dokładnie ±90° jako brak danych; do sprawdzenia na tablecie graficznym z Linuksem (R11).
- Testy: 49 nowych w Vitest (`input.test.ts` 25, `drawing.test.ts` 11, `stroke.test.ts` 13), 1 nowy w `api.test.ts`, 7 nowych e2e (`drawing.spec.ts`), wzorzec `e2e/reference/pen-stroke.png` (generowany z `UPDATE_REFERENCE=1`).
- Kontrole: lint, typy, Vitest 205/205, licencje (232 pakiety), build web, Playwright WebKit 30/30; Chromium Playwright nieuruchamialny (znany brak `icudtl.dat`), zamiast niego jednorazowo systemowy Edge (silnik WebView2, konfiguracja tymczasowa usunięta) 30/30; rustfmt, clippy, cargo test 2/2 (obejście `oldnames.lib`).
- Odstępstwa i interpretacje: P18 (WEJ-05 K3 i przycisk gumki czekają na gumkę z 1.6; pojedynczy palec po rysiku przesuwa widok; D2 liniowo). Pierwszy przycisk rysika nie otwiera jeszcze menu (UI-06, krok 1.12).

### 2026-11-20: Weryfikacja kroku 1.3-poprawka-2
- Audytor: wynik **ZALICZONY** (`docs/raporty/ETAP-1-krok-1.3-poprawka-2-weryfikacja.md`). DAN-03 (P17 b) i WAR-03 (P17 a) OK; zalecenia 1–4 z raportu kroku 1.3-poprawka zamknięte. Kontrole zielone (Vitest 155/155, WebKit 23/23).
- Uwagi niskiego priorytetu (bez kroku poprawkowego): numer warstwy w komunikacie jest ustalany w chwili jego pokazania (do decyzji właściciela po teście ręcznym Q3); brak testów awarii wtyczki przy cofniętym dodaniu i braku wpływu na rekordy innej wtyczki; dwie jednakowe nazwy przypadków `it.each`.
- Testy ręczne Q1–Q8 w raporcie (Q1 zastępuje P5 z raportu kroku 1.3-poprawka).

### 2026-11-19: Krok 1.3-poprawka-2 — przypadki brzegowe historii warstw
- Awaria wtyczki (`Board.breakPlugin`) obejmuje też warstwy poza dokumentem, które historia może przywrócić (rekordy z `LayerStructureEntry`, nowy getter `History.entries`): dostają najnowsze dane w `stored` i stan „uszkodzona”, więc po cofnięciu usunięcia zapis zawiera dane sprzed awarii (P17 b, WAR-06 K3).
- `breakLayer` ustawia stan przez `setRecordStatus`, więc warstwa dodana i cofnięta przed wczytaniem wtyczki dostaje właściwy stan także przy błędzie `createData` / `deserialize`; po ponowieniu nie zostaje „Wczytywanie”.
- Komunikaty `notice.historyLocked` i `notice.historyHidden` podają nazwę warstwy z numerem jak panel: numer liczy `BoardDocument.numberOf` (używa go też panel), a nazwę składa wspólna funkcja `layerTitle`; `addOnce` rozróżnia warstwy po numerze.
- Testy: 9 nowych w `history-layers.test.ts` (sprawdzone, że 4 z nich nie przechodzą bez poprawki), 2 nowe e2e (wyłączone usuwanie ostatniej warstwy, nazwa z numerem w komunikacie).
- Kontrole: lint, typy, Vitest 155/155, licencje (225 pakietów), build web, Playwright WebKit 23/23; Chromium nieuruchamialny (znany brak danych ICU); rustfmt, clippy, cargo test 2/2 (obejście `oldnames.lib`).

### 2026-11-19: Zatwierdzenie D18
- Właściciel zatwierdził D18: stuknięcie wieloma palcami = wszystkie palce podniesione do 350 ms od pierwszego dotknięcia, ruch żadnego palca ≤ 12 px. Zapisano w tabeli D planu. Sprawdzenie na urządzeniu dotykowym nadal w testach ręcznych (M1, po P12).

### 2026-11-19: Weryfikacja kroku 1.3-poprawka
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.3-poprawka-weryfikacja.md`). WAR-02 K1 i WAR-01 K3 OK; WAR-03 (P17 a) i DAN-03 (P17 b) CZĘŚCIOWO; kryteria kroku 1.3 bez regresji. Kontrole zielone (Vitest 146/146, WebKit 21/21).
- Braki: awaria wtyczki przy usuniętej (cofalnej) warstwie gubi dane z sesji; warstwa dodana i cofnięta przed nieudanym wczytaniem wtyczki zostaje „Wczytywanie”; komunikat P17 a bez numeru warstwy; luki w testach (ponowienie na ukrytej warstwie, ponowienie dodania/usunięcia z porównaniem serializacji, e2e ostatniej warstwy).
- Właściciel zgodził się na krok **1.3-poprawka-2** (dopisany do planu i tabeli kroków). DAN-03 i WAR-03 wracają do W TOKU do czasu poprawki. D18 nadal czeka na zatwierdzenie.

### 2026-11-19: Krok 1.3-poprawka — domknięcie WAR-02 i DAN-03
- WAR-02 K1: `Board.execute` odrzuca polecenia wtyczki na ukrytej warstwie (także ze skrótów i paneli), jak na zablokowanej; dokumentacja API uzupełniona (typy bez zmian, API 1.0.0).
- P17 a: cofanie i ponawianie kroku zmieniającego zawartość zablokowanej lub ukrytej warstwy (oraz dodanie / usunięcie zablokowanej) jest wstrzymane, historia bez zmian, komunikat `notice.historyLocked` / `notice.historyHidden` pokazywany raz (`Notices.addOnce`). Kolejność i krycie cofają się normalnie.
- P17 b: dodawanie warstwy wybranego typu nad aktywną i usuwanie warstwy w panelu, przez historię (`LayerStructureEntry` przenosi ten sam rekord z danymi, więc uszkodzona warstwa i warstwa bez wtyczki wracają bez strat). Zablokowanej i ostatniej warstwy nie da się usunąć. `Board.addLayer` przechodzi teraz przez historię i ustawia nową warstwę jako aktywną.
- DAN-03: scalona zmiana suwaka, która wraca do wartości początkowej, jest usuwana z historii (`HistoryEntry.isEmpty`).
- D18 (progi stuknięcia 350 ms / 12 px) dopisany do tabeli D jako propozycja do zatwierdzenia. Test „ukryta warstwa nie jest renderowana” przepisany: sprawdza przesunięcie kamery zamiast cofania (cofanie na ukrytej warstwie jest teraz wstrzymane zgodnie z P17 a).
- Kontrole: lint, typy, Vitest 146/146, licencje, build web, Playwright WebKit 21/21; Chromium nieuruchamialny (znany brak danych ICU); rustfmt, clippy, cargo test 2/2 (obejście `oldnames.lib`).

### 2026-11-19: Decyzja P17
- (a) Właściciel: cofanie i ponawianie **nie** działa na zablokowanej ani ukrytej warstwie. Ustalono sposób: krok zmieniający zawartość takiej warstwy jest wstrzymany z komunikatem (historia i jej chronologia P4 bez zmian); kolejność i krycie cofają się normalnie.
- (b) Właściciel powierzył decyzję: dodawanie i usuwanie warstw z cofaniem w panelu warstw, w kroku 1.3-poprawka (zasady w planie).
- DAN-03 i WAR-03 wracają do W TOKU do czasu kroku 1.3-poprawka. Zapisano w planie (krok 1.3-poprawka, tabela pytań) i w MACIERZ.

### 2026-11-19: Weryfikacja kroku 1.3
- Audytor: wynik **WARUNKOWO** (`docs/raporty/ETAP-1-krok-1.3-weryfikacja.md`). DAN-03, WAR-03, WAR-04, WAR-05 OK; WAR-02 CZĘŚCIOWO: ukryta warstwa przyjmuje polecenia wtyczki ze skrótów i paneli (blokowane jest tylko wejście wskaźnika). Kontrole zielone (Vitest 132/132, WebKit 19/19).
- Uwagi audytora: P17 a uznana za rozsądną (do potwierdzenia), P17 b to luka planu (brak kroku z dodawaniem i usuwaniem warstw); kryterium „test każdego narzędzia na zablokowanej warstwie” warto dziedziczyć w krokach 1.4–1.7; drobne: pusty krok cofania po powrocie suwaka, progi stuknięcia poza tabelą D.
- Właściciel zgodził się na krok **1.3-poprawka** (dopisany do planu i tabeli kroków). WAR-02 wraca do W TOKU do czasu poprawki.

### 2026-11-19: Krok 1.3 — historia i operacje na warstwach
- `History` (rdzeń): limit kroków (domyślnie 50, zakres 10–500 wg D6, przy przekroczeniu usuwana najstarsza operacja), scalanie zmian ciągłych (`merge` + `seal`: przesunięcie suwaka krycia to jeden krok), czyszczenie ponowień po nowej operacji.
- Ustawienia warstwy w rdzeniu (`visible`, `locked`, `opacity`) zapisywane w serializacji dokumentu (pola opcjonalne, dla starszych danych wartości domyślne). Kolejność i krycie przez historię, widoczność i blokada poza nią (D12). Ukryta warstwa: kontener niewidoczny, bez `render()` i bez zdarzeń narzędzi; zablokowana: `execute` wtyczki ignorowane, narzędzia bez zdarzeń.
- Skróty Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z obsługuje rdzeń i są zarezerwowane (wtyczka dostaje komunikat o konflikcie); pola tekstowe zachowują własne cofanie. Gesty D3: rozpoznawanie stuknięcia wieloma palcami (`TapGestureRecognizer`, ruch > 12 px lub dotyk > 350 ms to nie stuknięcie); integracja z pełnym potokiem wejścia w kroku 1.4.
- Interfejs: przyciski cofnij/ponów, pole „Kroki cofania” (zapamiętywane na urządzeniu), panel warstw (od góry stosu: wybór aktywnej, widoczność, blokada, w górę / w dół, przeciąganie uchwytem, suwak krycia).
- API wtyczek bez zmian typów (nadal 1.0.0); dokumentacja `LayerHandle.execute`, `LayerView.render` i `ToolDefinition` uzupełniona o zachowanie przy zablokowanej i ukrytej warstwie; przewodnik i referencja zaktualizowane.
- Kontrole: lint, typy, Vitest 132/132, licencje npm, build web, Playwright WebKit 19/19; Chromium 0/19 (znany brak danych ICU / `icudtl.dat`, środowisko); rustfmt, clippy, cargo test 2/2 (z obejściem `oldnames.lib`).
- Interpretacje do potwierdzenia: P17.

### 2026-11-19: Decyzja P16
- Właściciel przyjął propozycję: test WAR-06 K1 z gumką (oba tryby) i zaznaczaniem powstaje w kroku 1.6, wtedy WAR-06 dostaje ZAIMPL.; do tego czasu W TOKU. Zapisano w planie (sekcja 1, krok 1.6, tabela pytań) i w MACIERZ.

### 2026-11-10: Krok 1.2 — rdzeń dokumentu i API wtyczek
- `packages/plugin-api` (`@tablica/plugin-api` 1.0.0): manifest i jego walidacja, zgodność wersji API (SemVer: ta sama wersja główna, poboczna nie nowsza), `LayerPlugin` (cykl życia `activate` / `mountLayer` / `render` / `unmount`), serializacja z `schemaVersion` i migracją w `deserialize`, polecenia cofania, narzędzia, skróty, panele, tłumaczenia, `LayerAccessError`.
- Rdzeń `app/src/lib/core/`: `BoardDocument`, `Camera`, `History` (minimalna: wykonaj / cofnij / ponów; limit, scalanie i interfejs w 1.3), `PluginManager` (walidacja, zgodność API, leniwe ładowanie), `LayerHost` (stos kontenerów DOM), rejestry narzędzi, skrótów i paneli, komunikaty dla użytkownika (`Notices.svelte`), klasa `Board` spinająca całość. Błąd wtyczki oznacza warstwę (albo całą wtyczkę) jako uszkodzoną, dane zostają do zapisu.
- Szkielety wtyczek `layer-background`, `layer-media`, `layer-drawing` (bez funkcji, tylko kontenery) oraz wtyczka testowa `test-fixture-layer` (narzędzia, skrót, panel, tłumaczenia, migracja formatu 1 → 2, polecenia cofania).
- Punkt wejścia przeniesiony do `app/src/composition/` (`main.ts`, `builtin.ts`): jedyne miejsce, które zna konkretne warstwy. Reguła lint: element `composition` może importować rdzeń i warstwy; rdzeń i API nie importują warstw; warstwy tylko `@tablica/plugin-api` (granice ścieżek + `no-restricted-imports` dla nazw pakietów).
- Dokumentacja API: `docs/api/README.md`, przewodnik `docs/api/jak-napisac-warstwe.md`, referencja `docs/api/referencja/` generowana z typów (`pnpm docs:api`, TypeDoc z kontrolą braku opisów). Test pilnuje aktualności referencji.
- Nowe zależności deweloperskie (licencje sprawdzone, kontrola licencji zielona): `happy-dom` (MIT, środowisko DOM dla testów), `typedoc` (Apache-2.0), `typedoc-plugin-markdown` (MIT).
- Kontrole: lint, typy, Vitest 89/89, licencje npm, build web, Playwright WebKit 8/8; Chromium 0/8 (znany brak `icudtl.dat`, środowisko); dla porównania te same testy na systemowym Edge (silnik WebView2, jednorazowa konfiguracja poza repozytorium) 8/8; rustfmt, clippy i cargo test 2/2 zielone (z obejściem `oldnames.lib` przez zmienną `LIB`).
- Odstępstwo: WAR-06 K1 (P16). WAR-12 zostaje W TOKU zgodnie z planem (domknięcie w 1.13).

### 2026-11-10: Decyzja P15
- Właściciel zgodził się rozpocząć krok 1.2 przed domknięciem kroku 1.1 na Linuksie i Androidzie (krok 1.2 nie zależy od wyników prototypów).

### 2026-11-10: Krok 1.1, część Windows — prototypy ryzyk technicznych
- Decyzja właściciela: przy otwartym P12 najpierw część Windows; Linux i Android po uzupełnieniu sprzętu. Krok pozostaje W TOKU.
- `spikes/platform/`: osobny crate Tauri (poza programem) z prototypami: przezroczysta nakładka z trybem przepuszczania, mini-pasek w osobnym oknie, skrót Ctrl+Shift+Spacja, zrzut fragmentu (xcap) z zaznaczaniem i Esc, YouTube IFrame API, MP4 H.264, rysik i opóźnienie.
- Przebieg automatyczny na Windows (prawdziwe wejście: SendInput, syntetyczne pióro Windows Ink): 14/14 sprawdzeń zaliczonych. Opóźnienie zdarzenie → segment p95 0,7 ms (próg NF-04: 4 ms). Raport: `docs/etapy/ETAP-1-prototypy.md`; ADR-010 i ADR-012 uzupełnione o wyniki Windows.
- Nowe zależności (tylko w prototypie, licencje sprawdzone cargo-deny): `tauri-plugin-global-shortcut`, `xcap`, `windows-sys`, `base64`, `serde_json`. `tauri-plugin-global-shortcut` zapisany w ADR-010 jako rozwiązanie dla D9.
- ESLint ignoruje katalogi `spikes/*/target` i `spikes/*/gen`; `.gitignore`: zrzuty i nagrania z `spikes/platform/results` nie trafiają do repozytorium.
- Problemy środowiska: brak `oldnames.lib` (x64) w MSVC Build Tools (obejście w sesji: pusty plik przez zmienną `LIB`), brak `icudtl.dat` w Playwright Chromium 1248 (7 testów e2e Chromium nie startuje; WebKit 7/7 zaliczone). Pozostałe kontrole zielone: lint, typy, Vitest 42/42, licencje, build, clippy, rustfmt, cargo test 2/2.
- Gałąź `etap-1` jest pobrana w głównym katalogu, więc praca na gałęzi worktree `claude/realizuj-krok-1-1-1a275c` (z `etap-1`); do przeniesienia na `etap-1` przez fast-forward.

### 2026-11-01: Repozytorium GitHub i sprzęt referencyjny
- Repozytorium: `ArturMWnuk/tablica` (publiczne). Poprawiono adres w P13 i `Cargo.toml` oraz identyfikator aplikacji na `io.github.arturmwnuk.tablica`.
- Zdalny `main` miał commit z plikiem LICENSE w wersji AGPL-3.0, niezgodny z NF-01 / ADR-003. Na polecenie właściciela nadpisano go lokalnym `main` (force push).
- Wypchnięto `main` i `etap-1`. Poprawki CI: skrypt `licenses` kolidował z `pnpm licenses` (nowa nazwa `check:licenses`), `setup-android` tylko z platform-tools, wersja robocza 0.0.1 (Android odrzuca 0.0.0).
- CI zielone (przebieg 41352386876): kontrole, test dymny Linux, NSIS/MSI, AppImage/deb, APK arm64-v8a. Warunek ukończenia kroku 1.0 spełniony.
- P12: dane laptopa referencyjnego odczytane z systemu i zapisane w planie. Laptop nie ma ekranu dotykowego, nie jest podłączony tablet graficzny ani urządzenie z Androidem, nie ma natywnego Linuksa (WSL: tylko docker-desktop).

### 2026-11-01: Krok 1.0 — szkielet projektu i CI
- Monorepo pnpm: `app/` (Svelte 5 + TypeScript strict + Vite), `src-tauri/` (Tauri 2), okno z pustą tablicą oraz przełącznikami języka i motywu; LICENSE GPL-3.0.
- Jakość: ESLint (z regułą granic modułów `boundaries/dependencies` i własną regułą `tablica/no-raw-text` dla UI-01), Prettier, svelte-check, tsc, clippy, rustfmt.
- Testy: Vitest (42), Playwright Chromium + WebKit z atrapą API Tauri (14), cargo test (2), test dymny przez tauri-driver (1, zaliczony lokalnie na Windows).
- Licencje (NF-01): `scripts/check-licenses.mjs` (pnpm licenses + polityka SPDX, test z celowo błędną licencją) i cargo-deny (`src-tauri/deny.toml`).
- CI (`.github/workflows/ci.yml`): kontrole, test dymny na Linuksie, NSIS/MSI, AppImage/deb, APK arm64-v8a (debug). **Niepotwierdzone**: brak repozytorium GitHub, nic nie wypchnięto.
- Decyzje techniczne: Node 26 LTS (`.nvmrc`), pnpm 12, TypeScript 6.0 (typescript-eslint nie wspiera jeszcze TS 7), identyfikator aplikacji `io.github.arturwnuk.tablica`, Android minSdk 29 (P12: Android 10+). Kontrola licencji npm obejmuje także zależności deweloperskie.
- Środowisko lokalne: przenośny Node 26 w `%LOCALAPPDATA%\Programs\nodejs-portable` (systemowy Node 20.12 jest za stary), Visual Studio Build Tools 2022 (C++), cargo-deny, tauri-driver, msedgedriver 156. Brak lokalnego Android SDK — APK budowany tylko w CI.
- Statusy: PLAT-01–03, NF-01, UI-01, UI-02 w stanie W TOKU (domknięcie w krokach 1.11 i 1.14 zgodnie z planem).

### 2026-11-01: Zatwierdzenie planu etapu 1
- Właściciel zatwierdził plan etapu 1 ze wszystkimi rekomendacjami (P1–P14) i parametrami domyślnymi D1–D17.
- Zapisano ADR-006 (Svelte 5) oraz ADR-007–012 w `DECYZJE.md`. ADR-010 i ADR-012 do doprecyzowania po kroku 1.1.
- Utworzono gałąź `etap-1`, status etapu: REALIZACJA.
- Do uzupełnienia przez właściciela: dane sprzętu (P12).

### 2026-11-01: Planowanie etapu 1
- Utworzono projekt planu etapu 1: 73 ID (pokrycie sprawdzone skryptem względem MACIERZ), 15 kroków (1.0–1.14), kryteria akceptacji [A]/[R], 22 testy ręczne, 10 ryzyk.
- Zaproponowano ADR-006 (Svelte 5) oraz ADR-007–012.
- Dodano krok 1.1 (prototypy ryzyk platformowych) przed budową funkcji.

### 2026-11-01: Dokumentacja i workflow
- Utworzono dokumentację programu na podstawie wywiadu (wersja 1.0), następnie nadano wymaganiom identyfikatory (wersja 1.1).
- Utworzono workflow projektu: CLAUDE.md, WORKFLOW, MACIERZ, STAN, DECYZJE, szablony, komendy i agenta audytora.
- Zainicjowano lokalne repozytorium git (gałąź `main`) z `.gitignore` i `.gitattributes`.
