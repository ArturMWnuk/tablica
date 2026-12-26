# Raport weryfikacji: etap 1 krok 1.7 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-26 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (kryteria od linii 233, sekcja 4 „Krok 1.7”, decyzje P22, P28, D14, D15) |
| Commit | 9111e094a161c0de8d8764b78338db63ca8370d3 (poprzedni stan: 7d15893) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Figury, przyrządy, układ współrzędnych, oś liczbowa i wstrzymanie cofania działają zgodnie z planem. Wszystkie uruchomione kontrole są zielone, regresji nie znaleziono.

Oceny ID: **OK 9** (RYS-03, RYS-05, RYS-06, RYS-07, RYS-08, RYS-09, RYS-14, DAN-03, WAR-12), **CZĘŚCIOWO 2** (RYS-10, RYS-11), **BRAK 0**, **ODSTĘPSTWO 0**.

Powód wyniku WARUNKOWO: wartość wpisana w panelu układu współrzędnych lub osi liczbowej **przepada bez komunikatu**, gdy użytkownik zamiast Enter lub Tab od razu kliknie tablicę. Powstaje wtedy obiekt ze starym zakresem (sekcja 6, U1). Poza tym jest sześć usterek niskiego priorytetu (U2–U7).

Osiem interpretacji wykonawcy nie przeczy dokumentacji, ale właściciel musi je potwierdzić. Dwie wymagają prawdziwego wyboru: przyciąganie kreski do krawędzi i przyrządy na zablokowanej warstwie (sekcja 7).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0, PowerShell, osobny worktree. E2e uruchomiono po buildzie i przed kompilacją Rust, bez innej ciężkiej pracy.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 393 pliki, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 451/451 (25 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` | 138/138 (Chromium i WebKit, 1,9 min), NF-04 zielony w obu, bez powtórek |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Test dymny | `pnpm test:smoke` | **Pominięto** |

Testu dymnego nie uruchomiono zgodnie ze zleceniem, bo steruje programem właściciela. Kroku nie sprawdzono więc w zbudowanej aplikacji Tauri, tylko w Chromium i WebKit. CI nie sprawdziło tego kodu: `etap-1` ma 8 commitów, których nie ma w lokalnej kopii `origin/etap-1`.

### Mutacje
Zmiany wprowadzano w pamięci podczas uruchamiania 212 testów Vitest (5 plików z `app/src/composition` i testy pakietów). Pliki repozytorium pozostały bez zmian.

| Mutacja | Testy projektu |
|---|---|
| M1: cofanie nie czeka na koniec przeciągania | Nie przechodzą 4 testy |
| M2: `toolBusy` pomija gest dwoma palcami | Nie przechodzą 2 testy |
| M3, M4: próg przyciągania 24 px i 18 px zamiast 20 | Nie przechodzi po 1 teście |
| M5: 1 cm = 38 px | Nie przechodzi 10 testów |
| M6: Shift co 10° zamiast 15° | Nie przechodzą 3 testy przyrządów. Test figur (30°) tego nie wykrywa |
| M7: koniec otwarty rysowany jak zamknięty | Nie przechodzi 1 test |
| M8: przerwany łuk cyrkla nie znika z ekranu | **Przechodzą wszystkie** (luka, zob. U2) |
| M9: narzędzia nie przejmują gestu dwoma palcami | Nie przechodzi 5 testów |
| M10: Delete działa w trakcie przeciągania | Nie przechodzi 1 test |
| M11: kątomierz mierzy co 2° | Nie przechodzi 1 test |
| M12: układ i oś się nie skalują | Nie przechodzą 2 testy |

### Sondy audytora (usunięte po użyciu)
- **Test losowy w Vitest:** 400 przebiegów, 10 000 operacji na dwóch warstwach rysunkowych, różne powiększenia, przerwane ruchy, Delete, cofanie i ponawianie. Wszystkie asercje przeszły w każdym przebiegu; test przekroczył tylko własny limit czasu 120 s (trwał 192 s). Sprawdzono, że:
  - 10 182 próby cofnięcia lub ponowienia w trakcie ruchu nic nie zmieniły,
  - po każdym ruchu, także przerwanym, blokada cofania się zwolniła,
  - zapis i odczyt dają te same dane,
  - pełne cofnięcie i ponowienie wracają do tego samego stanu,
  - tło i druga warstwa rysunkowa pozostały bez zmian.
- **Pozostałe sondy Vitest:** formaty warstwy 1, 2, 3 i nowszy, zmiana narzędzia, blokada warstwy i utrata okna w trakcie ruchu, drugi palec po chwyceniu uchwytu, gumka rysika, zgodność kluczy tłumaczeń PL i EN (85).
- **Chromium i WebKit:** 8 scenariuszy × 2 silniki, w tym zrzuty wszystkich figur i przyrządów. Linijkę, ekierkę 30°/60° i kątomierz obejrzano: podziałki i etykiety są czytelne i poprawne.

## 3. Zgodność z wymaganiami
Skróty plików: `S` = `app/src/composition/shapes.test.ts`, `I` = `app/src/composition/instruments.test.ts`, `M` = `app/src/composition/math-objects.test.ts`, `U` = `packages/layer-drawing/src/shapes.test.ts`, `E` = `e2e/shapes.spec.ts`. Pliki implementacji bez ścieżki leżą w `packages/layer-drawing/src/`. Wszystkie wymienione testy przeszły w uruchomieniu audytora.

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-05 | K1 rodzaje figur | `shapes.ts:116`, `shape-tool.ts:90`, `:117`, `:147`; `S:83` „a drag draws a line, an arrow, a rectangle and an ellipse…”, `S:103` „…head at its end or at both ends”, `S:120` „…closed by a click on its first vertex”, `S:135` „…closed by a double click…”, `E:121` | OK | |
| RYS-05 | K2 Shift | `shapes.ts:46`, `:54`, `:62`; `S:166` „Shift snaps angles to 15° and makes a square and a circle”, `E:139` | OK | Test nie odróżnia kroku 15° od 10° (M6). |
| RYS-05 | K3 styl | `panel-shapes.ts:18`, `shape-tool.ts` (`create`); `S:210` „outline colour and width and the fill come from the panel”, `U` „a closed shape is filled with its colour…”, `E:93` | OK | |
| RYS-05 | K4 uchwyty | `shapes.ts:144`, `:149`, `selection.ts:100`; `S:223` „a drawn line shows its ends…”, `S:246` „a vertex of a polygon and the corner of a rectangle can be dragged”, `E:93` | OK | Skalowanie niedokładne przy grubym konturze (U5). |
| RYS-06 | K1 podziałka | `math.ts:58`, `instrument-view.ts:66`, `:95`; `I:99` „a scale in centimetres and millimetres, 1 cm = 37.8 px, growing with the zoom”; M5 | OK | Poniżej 40 % powiększenia kreski mm są ukryte. |
| RYS-06 | K2 przesuwanie i obracanie | `instruments.ts:221`, `:235`, `instrument-tool.ts:126`; `I:119` „moved and rotated with its grips…”, `I:135` „two fingers on the ruler move and turn it…”, `I:168`; M6, M9 | OK | Shift działa tylko z uchwytem, nie z dwoma palcami. |
| RYS-06 | K3 przyciąganie | `instruments.ts:35`, `tools.ts:61`, `:109`; `I:182` „a pen stroke led closer than 20 px to an edge is straight and lies on the edge”, `I:201`, `I:212`, `E:154`; M3, M4 | OK | Zasada „decyduje początek kreski” wymaga decyzji (sekcja 7, nr 3). |
| RYS-06 | K4 poza dokumentem | `instrument-tool.ts:69`; `I:236` „inserting, moving and hiding an instrument do not change the document” | OK | Test obejmuje wszystkie przyrządy. |
| RYS-07 | K1 dwa warianty | `instruments.ts:56`, `instrument-view.ts:101`; `I:295` „proper angles and scales along both legs” (2 warianty) | OK | Podziałki kończą się przed ostrym rogiem: 10 z 12 cm oraz 12 z 14 i 7 z 8,1 cm. |
| RYS-07 | K2 ruch i krawędzie | `instruments.ts:267`; `I:325` „moved, rotated and drawn along every edge” (2 warianty), `I:367`, `E:192` | OK | |
| RYS-08 | K1 podziałka 180° | `instrument-view.ts:113`; `I:390` „180° with a line for every degree; moved and rotated”, `I:367` | OK | |
| RYS-08 | K2 pomiar | `instruments.ts:204`, `:249`; `I:410` „two arms measure an angle to 1°, also on a turned protractor”, `E:216`; M11 | OK | |
| RYS-08 | K3 łuk | `instruments.ts:267`, `:329`; `I:427` „a pen stroke along the edge draws an arc” | OK | Błąd po zejściu pod kątomierz (U4). |
| RYS-09 | K1 nóżka i rozwarcie | `instruments.ts:348`, `instrument-view.ts:306`; `I:447` „the needle and the opening are set; the radius is shown in centimetres”, `U` „the opening has whole tenths…” | OK | |
| RYS-09 | K2 łuk i okrąg | `instrument-tool.ts:213`, `:231`, `:120`; `I:457` „turning draws an arc with the pen colour and width, one undo step”, `I:477` „a full turn draws a closed circle…”, `I:490`, `E:231` | OK | Przerwany łuk może zostać na ekranie (U2). |
| RYS-10 | K1 osie, zakres, siatka, opisy | `math.ts:74`, `:173`, `:339`, `math-tool.ts:76`, `panel-math.ts:110`, `:121`; `M:49`, `M:70`, `M:82`, `M:100`, `U` „paints both axes, tick labels, axis names and the grid…”, `E:257` | **CZĘŚCIOWO** | Zakres i opisy działają po Enter lub Tab. Po kliknięciu tablicy wpis przepada (U1). |
| RYS-10 | K2 przesuwanie i skalowanie | `math.ts:255`; `M:117` „a coordinate system is selected, moved, scaled and deleted”; M12 | OK | Zmniejszanie poniżej 80 px przesuwa obiekt (U6). |
| RYS-11 | K1 zakres i krok | `math.ts:112`, `:181`, `math-tool.ts:85`, `panel-math.ts:166`; `M:191` „range and tick step are set in the panel, before and after inserting”, `U` „ticks follow the range and the step…” | **CZĘŚCIOWO** | Ta sama usterka U1. |
| RYS-11 | K2 punkty i przedziały | `math.ts:286`, `:303`, `:430`, `math-tool.ts:148`; `M:210` „a click marks a point and a drag an interval with chosen ends (D15)”, `M:233`, `U` „an open end is an empty circle…”, `E:281`; M7 | OK | Delete w trakcie zaznaczania: U3. |
| RYS-14 | K4 (P22) figury | `geometry.ts:374`, `selection.ts:100`; `S:271` „select by click, move, delete; undo step by step”, `S:285` „scaled with a corner handle of a selection”, `S:313` „selected by a rectangle and a lasso…” (po 5 rodzajów), `S:343` | OK | |
| RYS-14 | K4 (P22) układ i oś | `math.ts:255`; `M:117`, `M:268` „a number line is selected, moved, scaled and deleted”, `M:153` | OK | Wysokość osi jest stała; róg zmienia tylko długość. |
| RYS-14 | K1–K3 (regresja) | `selection.ts`; testy `RYS-14` w `editing.test.ts` i `e2e/editing.spec.ts` | OK | |
| RYS-03, DAN-03 | P28 wymazywanie | `app/src/lib/core/board.ts:487`, `input-router.ts:207`; `S:411` „redo during erasing changes nothing; the erasing is one step”, `E:306`; M1 | OK | E2e sprawdza Ctrl+Y i Ctrl+Z. |
| RYS-14, DAN-03 | P28 przesuwanie, skalowanie, figury | j.w.; `S:428` „undo during moving and scaling changes nothing…”, `S:455` „undo during moving a shape and one of its vertices…”; M1 | OK | |
| DAN-03 | P28 po puszczeniu i przerwaniu | j.w.; `S:475` „undo works again after a cancelled drag”, `S:487` „moving the view does not hold back undo”; test losowy | OK | Skróty, przyciski i gesty idą przez jedną funkcję `Board.step`. |
| WAR-12 | API 1.4.0, `onGesture` | `packages/plugin-api/src/plugin.ts:217`, `version.ts:8`, `board.ts:560`, `docs/api/`; `app/src/composition/input.test.ts` „a tool that takes the gesture gets all its phases…”, „a third finger, a lost touch and the pen cancel the gesture”, „a locked or hidden layer gets no gestures”, `api.test.ts` „plugins written for API 1.0.0 to 1.3.0 keep working…” | OK | Pole opcjonalne, zmiana zgodna wstecz, ADR niepotrzebny. Nieopisany przypadek: U7. |

**Zapis i odczyt (DAN-01, dziedziczone):** OK. Dowody: `index.ts:59`, `S:387`, `M:287`, `M:300`, sonda formatów 1–3. Plik z nowszym formatem warstwy zachowuje dane bez zmian.

**MACIERZ:** ZAIMPL. jest uzasadnione dla RYS-05–RYS-09, RYS-14, RYS-03 i DAN-03. Dla RYS-10 i RYS-11 nie jest pełne do czasu usunięcia U1. Liczba 28 jest zgodna z tabelą zmian.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-7) | Vitest 451/451, e2e 138/138, cargo 13/13 | Bez regresji |

Zmiany starych testów są uzasadnione: numer formatu i wersji, puste listy `objects` i `shapes`, lista narzędzi. Testy lasera są ostrzejsze niż wcześniej.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `board.ts` i `input-router.ts` nie wymieniają warstwy rysunkowej; reguła importów zielona. |
| Izolacja warstw (WAR-06) | OK | Test losowy z dwiema warstwami rysunkowymi. |
| Brak tekstów UI na sztywno (UI-01) | OK | 85 kluczy, te same w PL i EN. |
| Wspólny mechanizm cofania (DAN-03) | OK | Wszystkie zmiany idą przez `layer.execute`; przyrządy nie zmieniają dokumentu. |
| Leniwe ładowanie (NF-03) | OK | Kod kroku jest w osobnym skrypcie warstwy (77,5 kB). |
| Licencje zależności (NF-01) | OK | Brak nowych zależności. |
| Offline (NF-05) | OK | Krok nie dodaje dostępu do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

## 6. Elementy spoza dokumentacji i usterki
Nie znaleziono funkcji spoza planu. Usterki U1–U7 powstały w kroku 1.7, z wyjątkiem opisanym przy U5.

### U1. Wartość wpisana w panelu przepada po kliknięciu tablicy (priorytet średni, RYS-10 K1, RYS-11 K1)
- **Kroki:** wybierz „Układ współrzędnych”, w polu „x do” wpisz 5 i bez Enter kliknij tablicę.
- **Wynik:** wstawia się układ o zakresie −10…10, a pole samo wraca do 10. Tak samo ginie opis osi i krok osi liczbowej.
- **Gdy układ jest zaznaczony:** kliknięcie pustego miejsca nie zmienia go, tylko wstawia drugi układ ze starym zakresem.
- **Przyczyna:** pola reagują tylko na zdarzenie `change` (`panel-math.ts:110`, `:121`, `:166`). Naciśnięcie tablicy nie zabiera im fokusu (`app/src/components/Board.svelte:50`), a odświeżenie panelu po wstawieniu nadpisuje wpis (`panel-math.ts:140`, `:238`).
- **Skutek uboczny:** fokus zostaje w polu, więc Delete po zaznaczeniu obiektu na tablicy go nie usuwa (`Board.svelte:61`).
- **Potwierdzenie:** Chromium i WebKit. Rozmiar tekstu z kroku 1.6 działa poprawnie, bo edytor tekstu przejmuje fokus. Testy projektu tego nie łapią, bo zawsze używają Tab albo samego zdarzenia `change`.

### U2. Przerwany łuk cyrkla zostaje na ekranie (priorytet niski, RYS-09)
- **Kroki:** klawiszem Tab przejdź do przycisku „Cyrkiel” i włącz go klawiszem Enter. Zacznij obracać cyrkiel myszą i, nie puszczając przycisku, naciśnij Enter.
- **Wynik:** cyrkiel znika, a narysowany fragment zostaje. Nie jest częścią lekcji, nie da się go cofnąć ani zaznaczyć i zostaje także po zmianie narzędzia.
- **Drugi wariant:** zmiana aktywnej warstwy rysunkowej w trakcie obrotu.
- **Przyczyna:** `instrument-tool.ts:72` zeruje ruch bez czyszczenia podglądu, a `:146` czyści podgląd na nowej warstwie zamiast na tej, na której rysowano.
- **Potwierdzenie:** wariant z przyciskiem w Chromium, WebKit i Vitest, wariant z warstwą w Vitest.

### U3. Delete w trakcie zaznaczania przedziału (priorytet niski, RYS-11, RYS-14)
- **Kroki:** wstaw oś liczbową, przeciągaj po niej, naciśnij Delete i puść przycisk.
- **Wynik:** oś jest usuwana, a po puszczeniu wraca z przedziałem. W historii są dwa kroki zamiast jednego.
- **Przyczyna:** ochrona w `selection.ts:160` nie widzi ruchu prowadzonego przez `math-tool.ts:148`. Potwierdzone w Vitest.

### U4. Kreska wzdłuż kątomierza po zejściu pod podstawę (priorytet niski, RYS-08 K3)
- **Kroki:** prowadź pióro po łuku od 30° do 0° i dalej pod kątomierzem na lewą stronę.
- **Wynik:** po minięciu środka kreska przeskakuje przez cały łuk do 180°.
- **Przyczyna:** `instruments.ts:289` ogranicza kąt do ±90°, a znak zmienia się pod środkiem. Potwierdzone w Vitest.

### U5. Skalowanie przesuwa przeciwległy róg (priorytet niski, RYS-05 K4, RYS-14 K2)
- **Kroki:** narysuj prostokąt 60 × 60 px i przeciągnij jego róg o 200 px.
- **Wynik:** przy konturze 4 px przeciwległy róg przesuwa się o 6 px, a przy 50 px o 45 px. O tyle samo uchwyt nie dochodzi do wskaźnika.
- **Przyczyna:** skala liczona jest z ramki z konturem, a kontur się nie skaluje (`selection.ts:448`, `geometry.ts:374`). Zasada pochodzi z kroku 1.6 (kreski), krok 1.7 objął nią figury.

### U6. Zmniejszanie układu współrzędnych poniżej 80 px (priorytet niski, RYS-10 K2)
- **Kroki:** przeciągnij lewy górny róg układu prawie do prawego dolnego.
- **Wynik:** rozmiar zatrzymuje się na 80 px, ale układ przesuwa się o 57 px w prawo i w dół.
- **Przyczyna:** `math.ts:255` ogranicza szerokość i wysokość, a położenia nie. Potwierdzone w Vitest.

### U7. Zmiana narzędzia w trakcie przejętego gestu (priorytet niski, WAR-12)
- Nowe narzędzie z `onGesture` dostaje `move` i `end` bez `start`, a stare nie dostaje `end` ani `cancel`, tylko `deactivate()`. Wbudowanym narzędziom to nie szkodzi. Dokumentacja API o tym nie mówi, więc autor wtyczki może się pomylić. Potwierdzone w Vitest.

### Uwagi o kodzie wcześniejszym lub bez wpływu na ocenę
- **Zmiana narzędzia klawiaturą w trakcie pisania piórem:** kreska nie zapisuje się, a jej ślad zostaje na ekranie do następnej kreski. Potwierdzone w Chromium i WebKit. Kod pióra i zakreślacza nie miał `deactivate` także przed tym krokiem.
- **Pusty krok historii:** ponowne wpisanie tej samej wartości (np. „10,0” zamiast „10”) zapisuje krok bez zmian i czyści ponowienia (`math-tool.ts:169`).
- **Utrata okna w trakcie ruchu:** sama utrata fokusu nie kończy ruchu, więc cofanie czeka na puszczenie przycisku. To zgodne z P28. Gdyby system nie dostarczył puszczenia, cofanie byłoby zablokowane do następnego naciśnięcia na tablicy. Takiej sytuacji nie udało się sprawdzić automatycznie (test H53).

## 7. Ocena interpretacji (`docs/STAN.md`, wpis z 2026-12-26)
Żadna interpretacja nie przeczy wprost dokumentacji ani planowi. Wszystkie wymagają potwierdzenia właściciela; „wybór” oznacza, że rozsądne są dwa różne rozwiązania.

| Nr | Interpretacja | Ocena | Decyzja właściciela |
|---|---|---|---|
| 1 | Kolejność: układ i oś, figury, kreski, tekst | Zgodna, plan milczy; spójna z P25. Skutek: wypełniona figura nigdy nie zakryje kreski narysowanej wcześniej. | Potwierdzenie |
| 2 | Gumki usuwają tylko kreski | Zgodna: RYS-03 i RYS-04 mówią o kresce; spójna z P26. Łuk cyrkla jest kreską, więc gumka go usuwa. | Potwierdzenie |
| 3 | Przyciąga się tylko pióro; decyduje początek kreski; kreska w poprzek (ponad 60°) zostaje swobodna | Tylko pióro: zgodne z RYS-06 K3. **Reszta zawęża K3**, który mówi o kresce „prowadzonej w odległości < 20 px”. Kreska zaczęta dalej i prowadzona 5–10 px od krawędzi się nie przyciąga. Kreska zaczęta przy krawędzi i odprowadzona o 300 px zostaje cała na krawędzi. | **Wybór** |
| 4 | Niedokończony wielokąt z co najmniej 3 wierzchołkami zapisuje się przy zmianie narzędzia, krótszy przepada | Zgodna, plan milczy. Dotyczy też blokady warstwy (sprawdzone) i poleceń Plik, np. Ctrl+S (wynika z kodu). | Potwierdzenie |
| 5 | Panel figur ustawia styl następnych figur | Zgodna: RYS-05 K3 nie wymaga zmiany narysowanych. Panele układu i osi zmieniają jednak zaznaczony obiekt, więc panele działają różnie. | Potwierdzenie |
| 6 | Shift przy uchwycie prostokąta i elipsy zachowuje proporcje | Zgodna z RYS-14 K2; kwadrat i koło z RYS-05 K2 działają przy rysowaniu. Gotowego prostokąta nie da się zamienić na dokładny kwadrat. | Potwierdzenie |
| 7 | Kolor układu, osi i oznaczeń to bieżący kolor pióra | Zgodna, plan milczy. Koloru wstawionego obiektu nie da się zmienić. | Potwierdzenie |
| 8 | Przyrządy zostają do schowania lub zamknięcia programu, leżą na aktywnej warstwie rysunkowej, nie dają się przesuwać laserem ani na zablokowanej warstwie | Trwałość: zgodna z RYS-06 K4. **Zakaz na zablokowanej warstwie zawęża K2:** przyrząd nie jest elementem lekcji, a P24 pozwala tam laserowi działać. Przyrząd znika też razem z ukrytą warstwą i przejmuje jej krycie. | **Wybór** |

Interpretacje, których wykonawca nie wymienił na liście (do potwierdzenia przy okazji):
- Shift przy obracaniu dwoma palcami nie daje kroku 15°.
- Cyrkla nie da się przesuwać dwoma palcami.
- Promień cyrkla zmienia się co 0,1 cm, od 0,5 do 60 cm.
- Oś liczbowa ma najwyżej 200 kresek podziałki.

## 8. Testy ręczne dla właściciela
Aplikacja zbudowana z gałęzi `etap-1`. Numeracja kontynuuje H43. Plan nie ma w tym kroku kryteriów [R].

- [ ] H44 (RYS-05, Windows): narysuj linię, strzałkę z dwoma grotami, prostokąt z wypełnieniem i elipsę, z Shift i bez. Popraw każdą figurę uchwytem. → Shift daje kąty co 15°, kwadrat i koło; uchwyty działają od razu po narysowaniu.
- [ ] H45 (RYS-05, Windows): narysuj wielokąt kliknięciami, raz zamknij go kliknięciem w pierwszy punkt, raz dwuklikiem. → Powstaje zamknięta figura, jedno cofnięcie ją zabiera.
- [ ] H46 (RYS-06, RYS-07, Windows): włącz linijkę i obie ekierki po kolei, przesuń je, obróć uchwytem (także z Shift) i pisz piórem przy krawędzi. → Widać kąt obrotu, Shift daje kroki 15°, kreska jest prosta i leży na krawędzi.
- [ ] H47 (RYS-06 K1, D14, Windows): przy powiększeniu 100 % porównaj linijkę z oknem o znanej szerokości: 10 cm to 378 px. → Podziałka się zgadza i rośnie razem z powiększeniem.
- [ ] H48 (RYS-08, Windows): narysuj dwie kreski pod kątem, zmierz je ramionami kątomierza, potem poprowadź pióro po łuku. → Odczyt co 1° pasuje do rysunku, łuk jest gładki.
- [ ] H49 (RYS-09, Windows): ustaw promień 4 cm, wybierz czerwone pióro 6 px, narysuj łuk i pełny okrąg. → Kolor i grubość jak w piórze, okrąg się domyka, jedno cofnięcie zabiera jeden łuk.
- [ ] H50 (RYS-10, RYS-11, Windows, U1): wpisz w panelu zakres do 5 i **od razu kliknij tablicę**. Powtórz z Enter. → Oczekiwane: zakres do 5 w obu przypadkach. Obecnie działa tylko z Enter.
- [ ] H51 (RYS-11, Windows): na zaznaczonej osi kliknij punkt i przeciągnij przedział z lewym końcem otwartym. → Koniec otwarty to puste kółko, zamknięty to pełne.
- [ ] H52 (RYS-14, DAN-01, Windows): zaznacz figurę, układ i oś, przesuń je, przeskaluj, zapisz lekcję i otwórz ją ponownie. → Wszystko wraca bez zmian, a przyrządów w pliku nie ma. Otwórz też lekcję zapisaną starszą wersją.
- [ ] H53 (DAN-03, P28, Windows): przeciągając kreskę, naciśnij Ctrl+Z. Potem zacznij przeciągać, przełącz okno klawiszami Alt+Tab, puść przycisk poza programem i wróć. → W trakcie ruchu nic się nie cofa, po powrocie Ctrl+Z działa.
- [ ] H54 (RYS-06–RYS-08, Android i ekran dotykowy; po P12): połóż dwa palce na przyrządzie i obróć je, potem dołóż trzeci palec. → Przyrząd porusza się z palcami, widok stoi; trzeci palec przywraca przyrząd na miejsce.
- [ ] H55 (RYS-06, RYS-08, tablet z rysikiem; po P12): pisz rysikiem wzdłuż krawędzi z różnym naciskiem. → Kreska trzyma się krawędzi, a jej grubość zależy od nacisku.
- [ ] H56 (RYS-05–RYS-11, Linux WebKitGTK; po P12): powtórz H44–H51. → Jak na Windows.
- Otwarte testy z poprzednich raportów pozostają bez zmian (lista w raporcie kroku 1.6-poprawka-7, sekcja 7).

## 9. Zalecenia
1. **(Średni, RYS-10, RYS-11)** Usunąć U1: wartość wpisana w panelu ma obowiązywać także wtedy, gdy użytkownik od razu kliknie tablicę. Dodać test e2e bez Enter i Tab. Proponowany krok 1.7-poprawka przed 1.8.
2. **(Średni, decyzja właściciela)** Rozstrzygnąć interpretacje 3 i 8 i potwierdzić pozostałe, najlepiej wpisem w tabeli decyzji planu, jak przy P26.
3. **(Niski, RYS-09, RYS-11, RYS-14)** Usunąć U2 i U3 razem z testami. Tym samym krokiem można zakończyć kreskę pióra przy zmianie narzędzia (kod sprzed kroku 1.7).
4. **(Niski, RYS-05, RYS-08, RYS-10, RYS-14)** Usunąć U4, U5 i U6.
5. **(Niski, WAR-12)** Przy zmianie narzędzia w trakcie gestu nie wysyłać dalszych faz nowemu narzędziu albo opisać to zachowanie w `docs/api/`, najpóźniej w kroku 1.13.
6. **(Niski, RYS-05, DAN-03)** Test Shift dla figur z kątem, który odróżnia 15° od innych kroków (np. 45°). Nie zapisywać pustego kroku po wpisaniu tej samej wartości.
7. Nadal otwarte zalecenia 2–4 z raportu kroku 1.6-poprawka-7.
