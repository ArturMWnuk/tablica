# Raport weryfikacji: etap 1 krok 1.6 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-02 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (krok 1.6; P16, P18 a, P22) |
| Commit | d17ee665def4ea345b97adf4f69891f7127bab5a (`etap-1` = `claude/optimistic-williamson-fc370d`; zmiany kroku: `git diff c8ac5da..d17ee66`, commity 2c92cda i d17ee66) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Krok 1.6 dostarcza dwie gumki, zaznaczanie (kliknięcie, prostokąt, lasso), przesuwanie, skalowanie, usuwanie, tekst i wskaźnik laserowy w warstwie rysunkowej oraz podłączenie końcówki gumki rysika. Wszystkie kontrole automatyczne są zielone: Vitest 319/319, Playwright 102/102, cargo test 12/12. Regresji nie ma. Na poziomie ID wynik to **4 OK** (RYS-03, RYS-04, RYS-13, WEJ-05), **1 CZĘŚCIOWO** (WAR-06), **0 BRAK** i **2 ODSTĘPSTWA** (RYS-12 K2, RYS-14 K4). Oba odstępstwa zależą od kroków 1.7 i 1.12, a pytanie P22 nadal czeka na decyzję właściciela. WAR-06 K2 jest spełnione tylko częściowo. Moja sonda potwierdziła, że zaznaczenie zrobione na jednej warstwie rysunkowej da się usunąć klawiszem Delete albo przyciskiem panelu, gdy aktywna jest już inna warstwa. Kryterium mówi, że narzędzie działa wyłącznie na aktywnej warstwie swojego typu, więc MACIERZ przedwcześnie pokazuje WAR-06 jako ZAIMPL. Pozostałe uwagi mają niski priorytet.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Node 26.13.0 (przenośny), Windows 11. Kolejność: lint → typy → Vitest → licencje → build → e2e, potem osobno Rust (nie równolegle z e2e).

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint i formatowanie | `pnpm lint` (eslint + prettier --check) | OK, kod wyjścia 0, „All matched files use Prettier code style!” |
| Typy | `pnpm typecheck` (tsc ×2 + svelte-check) | OK: 380 plików, 0 błędów, 0 ostrzeżeń |
| Testy jednostkowe/integracyjne | `pnpm test` (Vitest 5.0.5) | **319/319** (19 plików); nowe: `editing.test.ts` 28, `geometry.test.ts` 12 (+40 względem 279 z kroku 1.5-poprawka) |
| Licencje npm | `pnpm check:licenses` | OK: 235 pakietów zgodnych z GPL-3.0 |
| Build web | `pnpm build:web` (vite 8.3.5) | OK: 188 modułów; wtyczka warstwy rysunkowej w osobnym fragmencie (`src-99uQwp4w.js`, 37,2 kB), ładowanym leniwie |
| e2e | `pnpm test:e2e` (Chromium + WebKit) | **102/102** w 1,4 min (51 + 51; nowe `e2e/editing.spec.ts`: 8 × 2) |
| Rust lint | `pnpm lint:rust` (cargo fmt --check, clippy -D warnings) | OK, kod wyjścia 0 |
| Testy Rust | `pnpm test:rust` | **12/12** (z obejściem `oldnames.lib` w `LIB`) |

Sondy audytora: w katalogu tymczasowym, poza repozytorium, uruchomiłem z osobną konfiguracją Vitest trzy scenariusze z prawdziwymi wtyczkami. Wyniki opisuję w sekcjach 3 i 8. Repozytorium nie zostało zmienione.

## 3. Zgodność z wymaganiami
Zakres kroku według sekcji 10 dokumentacji i planu (sekcja 1, krok 1.6): RYS-03, RYS-04, RYS-12, RYS-13, RYS-14, domknięcie WAR-06 (K1, P16) i WEJ-05 K3 (P18 a). Plan nie pomija żadnego ID, które w sekcji 1 jest przypisane do kroku 1.6.

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-03 | K1 dotknięcie usuwa całą kreskę, tolerancja 8 px ekranu | `packages/layer-drawing/src/editing.ts:82-89` (`HIT_TOLERANCE_PX / zoom`), `geometry.ts:196-207` (`strokesTouched`), `geometry.ts:117-128` (odcinek ruchu gumki); testy „RYS-03: touching a stroke removes the whole stroke; hit tolerance 8 screen pixels” (granica 9,5/10,5 px), „RYS-03: the tolerance stays 8 screen pixels at another zoom” (powiększenie 2), „RYS-03: a fast eraser path crossing a stroke between samples still touches it”; e2e „RYS-03: a click of the eraser removes a whole stroke…” | OK | Tolerancja liczona jest od **nominalnej** połowy grubości (`width / 2`), a nie od narysowanego obrysu. Przy pełnym nacisku i nachyleniu obrys ma do 2,4× nominału (`stroke.ts:42-57`), więc od widocznej krawędzi grubej kreski zostaje mniej niż 8 px (skrajnie ok. 1 px dla 10 px przy nacisku 1,0 i nachyleniu 90°). Testy używają tylko nacisku nominalnego. Niski priorytet |
| RYS-03 | K2 jedno przeciągnięcie = jeden krok cofania | `editing.ts:47-57` (jedno `replaceContent` przy `up`); test „RYS-03: one drag across many strokes is one undo step” (3 kreski, `entries.length + 1`, undo/redo) | OK | |
| RYS-04 | K1 wycina część pod gumką, reszta to niezależne kreski | `geometry.ts:234-264` (`eraseFragments`, zagęszczenie, nowe ID); testy „RYS-04: cutting the middle of a stroke leaves two independent strokes”, „RYS-04: the eraser cuts out the part under it; the rest become independent strokes” (po cięciu gumka całych kresek usuwa tylko jedną część); e2e „RYS-04: the fragment eraser cuts the middle out of a stroke” (piksele) | OK | |
| RYS-04 | K2 ≥ 3 rozmiary gotowe | `settings.ts:42` (8, 16, 32, 64), `panel.ts:196-204`; test „RYS-04: at least 3 ready eraser sizes; undo brings back the original stroke” | OK | |
| RYS-04 | K3 cofnięcie przywraca oryginalną kreskę | `model.ts:48-62` (`replaceContent` przywraca te same obiekty); test jak wyżej (`strokes` równe `[original]`, serializacja równa stanowi sprzed cięcia); „RYS-14: a replacement command restores exactly the previous elements” (`toBe`) | OK | |
| RYS-12 | K1 ślad zanika płynnie w czasie D1 (2 s); nie trafia do dokumentu ani historii | `laser.ts:6, 22-25` (liniowo do 0 w 2000 ms), `laser.ts:59-71`, `view.ts:218-275` (osobne płótno, `requestAnimationFrame`), `editing.ts:106-126` (brak `execute`); testy „RYS-12: the trail fades out linearly within D1 (2 s)”, „RYS-12: faded points are dropped and the trail disappears after 2 s”, „RYS-12: the laser leaves no trace in the document or in the history”; e2e „RYS-12: the laser draws nothing on the board and records no undo step” (ślad widoczny przy wciśniętym przycisku, potem 0 pikseli; cofnij wyłączone) | OK | Płynność zanikania oceni właściciel (H5) |
| RYS-12 | K2 ślad widoczny w trybie prezentacji i w oknie tablicy w trybie dwóch monitorów | brak (tryby UI-06, UI-08 powstają w kroku 1.12) | ODSTĘPSTWO | P22 otwarte. Ryzyko dla kroku 1.12: ślad istnieje tylko w widoku warstwy (nie w dokumencie), więc synchronizacja okien przez dokument lub historię go nie przeniesie. Potrzebny będzie osobny kanał (sekcja 8) |
| RYS-13 | K1 kliknięcie tworzy pole tekstowe; polskie znaki; klawiatura ekranowa Androida | `text-tool.ts:38-55, 108-144` (natywne `textarea`, fokus), `index.ts:109-114`; testy „RYS-13: a click creates a text field; Polish letters are kept; one undo step”, „RYS-13: an empty field leaves nothing; a click elsewhere ends the editing”, „RYS-13: switching to another tool stores the text being typed”; e2e „RYS-13: a click opens a field; typed Polish text is drawn and undone in one step” (`keyboard.type('Zażółć gęślą jaźń')`) | OK (Android: test ręczny) | Część „klawiatura ekranowa Androida” nie ma dowodu automatycznego i wymaga testu H11 po P12. Ryzyko: pole dostaje fokus programowo w obsłudze `pointerup`; trzeba sprawdzić, czy Android WebView pokazuje wtedy klawiaturę |
| RYS-13 | K2 rozmiar czcionki, kolor, pogrubienie, kursywa | `panel.ts:223-313`, `settings.ts:51, 92-110`, `text.ts:20-36`; test „RYS-13: font size, colour, bold and italic from the panel” (gotowy rozmiar, pole liczbowe, paleta, B/I) | OK | Interfejs ma też próbnik dowolnego koloru (`panel.ts:270-278`) |
| RYS-13 | K3 dwuklik / podwójne stuknięcie otwiera ponowną edycję | `selection.ts:32, 168-180` (≤ 400 ms, ten sam tekst), `text-tool.ts:57-70`; test „RYS-13: a click with the text tool and a double click with the selection open a text again”; e2e „RYS-13: a double click with the selection tool opens the text again” | OK | Podwójne stuknięcie palcem przechodzi tą samą ścieżką (zdarzenie narzędzia), ale sprawdzi je dopiero test ręczny H12 |
| RYS-14 | K1 kliknięcie, prostokąt, lasso; Shift dodaje | `selection.ts:140-207, 252-277`, `geometry.ts:144-190`; testy „RYS-14: click selects, Shift adds, Delete removes as one undo step”, „RYS-14: the rectangle and the lasso select the elements inside; Shift adds”, „RYS-14: rectangle and lasso select elements lying entirely inside”; e2e „RYS-14: the lasso selects a stroke…” | OK | Interpretacja: prostokąt i lasso wybierają elementy leżące w całości w środku; Shift + kliknięcie zaznaczonego elementu go odznacza (sekcja 6) |
| RYS-14 | K2 przesuwanie, skalowanie (uchwyty, Shift = proporcjonalnie), usuwanie (Delete / przycisk) | `selection.ts:153-165, 209-234, 284-353`, `geometry.ts:267-336`, `index.ts:121-131, 148-152`, `panel.ts:316-328`; testy „RYS-14: dragging moves the selection; one undo step; texts move too”, „RYS-14: a corner handle scales the selection; Shift keeps proportions” (współczynniki 2 i 1,5; z Shiftem 2/2), „RYS-14: corner scaling, with Shift proportional”, „RYS-14: moving and scaling keep identifiers; texts scale their font size”; e2e „RYS-14: a stroke selected with a click is moved by dragging and removed with Delete”, „…the panel button deletes it” | OK | Kreski przy skalowaniu zachowują grubość (interpretacja). Skalowanie nieproporcjonalne zmienia czcionkę tekstu o średnią geometryczną współczynników, więc ramka tekstu nie pokrywa się dokładnie z przeciągniętą (kosmetyka) |
| RYS-14 | K3 każda operacja to jeden krok cofania | testy z K1/K2 (`entries.length + 1` dla usunięcia i przesunięcia; jedno cofnięcie przywraca skalowanie); e2e „…Delete and move are one undo step each” | OK | |
| RYS-14 | K4 zaznaczanie kresek, figur, tekstu, układu współrzędnych, osi liczbowej | `model.ts:19-21, 77-82` (kreski i teksty); figury i narzędzia matematyczne powstaną w kroku 1.7 | ODSTĘPSTWO | P22 otwarte. Kreski i tekst: OK |
| WAR-06 | K1 gumka (oba tryby) i zaznaczanie nie zmieniają danych tła i multimediów (porównanie serializacji) | test „WAR-06: both erasers and every selection operation leave background and media unchanged” (`editing.test.ts:547-591`: gumka fragmentu, gumka całych kresek, prostokąt, przesunięcie, lasso, Delete; porównanie JSON warstw `bg` i `media` po operacjach i po każdym cofnięciu) | OK | Wbrew nazwie test nie obejmuje **skalowania**. Warstwy tła i multimediów mają na razie tylko dane szkieletowe (elementy pojawią się w krokach 1.8 i 1.9), więc test warto powtórzyć z prawdziwymi danymi tła i multimediów |
| WAR-06 | K2 narzędzie działa wyłącznie na aktywnej warstwie swojego typu; API blokuje zapis cudzej warstwy | Krok 1.2: `layers.test.ts` (WAR-06: próba zapisu cudzej warstwy, narzędzie tylko na aktywnej warstwie) – przechodzi. **Sonda audytora:** dwie warstwy rysunkowe `d1`, `d2`; zaznaczenie kreski na `d1`, zmiana aktywnej warstwy na `d2`, Delete → kreska na **nieaktywnej** `d1` usunięta (0 kresek). Przyczyna: `SelectionTool` trzyma uchwyt warstwy (`selection.ts:44, 88-102`), skrót Delete/Backspace i przycisk panelu (`index.ts:121-131, 148-152`) działają na nim, a rdzeń w `Board.execute` (`board.ts:353-360`) nie sprawdza aktywności warstwy. Zmiana aktywnej warstwy nie kończy też zaznaczenia ani edycji tekstu | CZĘŚCIOWO | Część o API (zapis cudzej wtyczki) pozostaje OK. Nowa ścieżka z kroku 1.6 (zaznaczenie trwające po zmianie aktywnej warstwy) narusza dosłowne brzmienie K2. Zalecenie 1 |
| WAR-06 | K3 wyjątek we wtyczce nie zatrzymuje programu | Krok 1.2: testy WAR-06 K3 w `core.test.ts` i `layers.test.ts` przechodzą; nowy hak `deactivate` łapie wyjątek i oznacza wtyczkę jako uszkodzoną (`board.ts:189-195`) | OK | Ścieżka błędu `deactivate()` nie ma testu (niski priorytet) |
| WEJ-05 | K3 końcówka gumki (`buttons & 32`) przełącza na gumkę na czas kontaktu i wraca | `app/src/composition/builtin.ts:21, 24-26` (`PEN_ERASER_TOOL`, `configureBuiltinInput`), `main.ts:30`, `input-router.ts:303-314, 375, 382-384`; testy „WEJ-05: the composition root points the eraser end at the eraser of the drawing layer”, „WEJ-05: the eraser end erases a stroke, as one undo step, and gives the pen back”; e2e „WEJ-05: the eraser end of a pen erases a stroke and the pen draws again” (przez `main.ts`, syntetyczne `PointerEvent` pióra z `buttons` 32) | OK | Podłączenie jest w korzeniu kompozycji, rdzeń nie zna gumki (WAR-12). K5 [R] (R10, R11) po P12 |
| WAR-03 | K1 (dziedziczone) każde narzędzie na zablokowanej warstwie | testy „WAR-03: %s does not change a locked layer and records nothing” (eraser, select, lasso, text, laser), „WAR-03: a selection made before locking cannot be deleted or moved” (także ukryta warstwa); pióro i zakreślacz: `drawing.test.ts` (WAR-03, krok 1.4) | OK | Wszystkie 7 narzędzi warstwy rysunkowej pokryte |
| zasada planu | round-trip zapisu/odczytu i cofanie nowego rodzaju elementu (tekst) | `index.ts:40-73` (format 3, migracja z 2); testy „RYS-13: texts are saved in the lesson file and read back (round trip)” (przez `encodeLesson`/`decodeLesson`), „RYS-13: a drawing layer of format 2 (strokes only) opens with its strokes and no texts”, „RYS-13: a valid text is read with its style; invalid values are rejected”; cofanie tekstu w testach RYS-13 K1/K3 | OK | |

Liczby (kryteria): OK 17, CZĘŚCIOWO 1, BRAK 0, ODSTĘPSTWO 2.
Liczby (ID): OK 4 (RYS-03, RYS-04, RYS-13, WEJ-05), CZĘŚCIOWO 1 (WAR-06), BRAK 0, ODSTĘPSTWO 2 (RYS-12, RYS-14).

**Status w MACIERZ:**
- RYS-03, RYS-04, RYS-13 i WEJ-05 jako ZAIMPL. są uzasadnione.
- RYS-12 i RYS-14 jako W TOKU są poprawne.
- WAR-06 jako ZAIMPL. jest przedwczesne (K2).
- Notatka przy WEJ-02 („drugi [przycisk] (gumka) czeka na gumkę z kroku 1.6”) jest nieaktualna: gumka już istnieje, a drugi przycisk boczny nadal rysuje piórem (sekcja 8, zalecenie 3).

**Zmienione oczekiwania istniejących testów (ocena):**
- `{ strokes: [] }` → `{ strokes: [], texts: [] }` (`drawing.test.ts:137`, `layers.test.ts:225, 236`): nadal ścisła równość nowego formatu. Test nie jest osłabiony.
- `schemaVersion: 3, pluginVersion: '0.3.0'` (`lesson-file.test.ts:187`): test migracji z formatu 1 zostaje, zmienia się tylko numer docelowy. Nie jest osłabiony.
- `api.test.ts`: wersja 1.2.0 i dodatkowo zgodność 1.2.0. Nie jest osłabiony.
- `e2e/drawing.spec.ts` (WEJ-04 K2): lista narzędzi jest pełna (7). Rysowanie myszą sprawdzane jest tu tylko dla pióra i zakreślacza, ale pozostałe 5 narzędzi jest używanych samą myszą w `e2e/editing.spec.ts` (gumka: klik i przeciągnięcie, zaznaczanie, lasso, tekst, laser). Pokrycie zostaje. Drobne ryzyko: pętla nie obejmuje już automatycznie przyszłych narzędzi. W kroku 1.7 nowe narzędzia trzeba dopisać jawnie.

**API wtyczek 1.2.0:** `ToolPointerEvent.shiftKey` (pole w zdarzeniu, które wtyczka tylko odbiera) i opcjonalne `ToolDefinition.deactivate?()` to zmiany addytywne. Wtyczki 1.0.0 i 1.1.0 działają, potwierdza to test „WAR-12: plugins written for API 1.0.0 and 1.1.0 keep working on the current API 1.2.0”. Dokumentacja jest uzupełniona (`docs/api/README.md`, przewodnik, referencja), a test `tools/api-docs.test.ts` przechodzi. Zgadzam się, że ADR nie jest potrzebny. Wtyczka testowa nie korzysta z nowych elementów 1.2, ale kryterium tego nie wymaga.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.5-poprawka) | Vitest: wszystkie wcześniejsze pliki (`core`, `history-layers`, `layers`, `input`, `drawing`, `lesson-format`, `lesson-file`, `recent-files`, `stroke`, `api`, `boundaries`, `api-docs`, licencje i inne) | 319/319 łącznie, bez awarii |
| 1 | e2e: `shell`, `layers-history`, `drawing`, `lesson-file` (Chromium i WebKit) | 102/102 łącznie, bez awarii (w tym NF-04 p95 ≤ 4 ms) |
| 1 | Rust: `files::tests` (DAN-01, DAN-02) | 12/12 |

Poprzednich etapów nie ma (to etap 1).

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | W `app/src/lib` nie ma odwołań do `layer-drawing`. Identyfikator gumki zna tylko korzeń kompozycji (`builtin.ts:21-26`). `InputRouter.eraserTool` jest ogólnym ustawieniem. Lint granic i test `boundaries` przechodzą; wtyczka importuje tylko `@tablica/plugin-api` i `perfect-freehand` |
| Izolacja warstw (WAR-06) | CZĘŚCIOWO | Między wtyczkami OK (K1 i część API z K2). Zaznaczenie może zmienić nieaktywną warstwę tego samego typu (sekcja 3, WAR-06 K2). Nie uznaję tego za naruszenie niezmiennika „narzędzie jednej warstwy nie modyfikuje danych innej”: zmiana trafia do warstwy, na której zrobiono zaznaczenie |
| Brak tekstów UI na sztywno (UI-01) | OK | Wszystkie etykiety i podpisy idą przez `t()` z manifestu (PL/EN, `manifest.json:9-48, 53-92`). Test „UI-01: every plugin manifest is valid and has the same keys in PL and EN” przechodzi. Liczby rozmiarów czcionki to wartości, nie teksty. Test RYS-04 sprawdza tekst „Part” z katalogu |
| Wspólny mechanizm cofania (DAN-03) | OK | Każda zmiana zawartości idzie przez `layer.execute(replaceContent(...))` albo `addStroke`. Laser nic nie zapisuje. Zablokowana i ukryta warstwa odrzuca polecenia (testy WAR-03) |
| Leniwe ładowanie (NF-03) | OK | Wtyczka jest ładowana przez `import()` (`builtin.ts:14`), osobny fragment w buildzie. Płótno do pomiaru tekstu powstaje przy pierwszym użyciu (`text.ts:42-53`) |
| Licencje zależności (NF-01) | OK | Brak nowych zależności npm i Cargo (bez zmian w `package.json` z zależnościami i w `Cargo.toml`). `check:licenses` 235 OK |
| Offline (NF-05) | OK | Brak `fetch`, adresów http, XHR i WebSocket w `packages/layer-drawing/src`. Czcionka tekstu systemowa (`text.ts:25`) |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak współpracy w czasie rzeczywistym, łączenia urządzeń, kont i chmury |

## 6. Elementy spoza dokumentacji
Drobne rozszerzenia i interpretacje, których dokumentacja ani plan nie opisują. Żadne nie jest szkodliwe; właściciel powinien je potwierdzić:
1. Backspace usuwa zaznaczenie tak jak Delete (kryterium wymienia Delete i przycisk).
2. Shift + kliknięcie zaznaczonego elementu go odznacza (kryterium: „Shift dodaje”).
3. Kliknięcie narzędziem „Tekst” w istniejący tekst otwiera edycję (K3 wymaga dwukliku).
4. Interpretacje z dziennika STAN (2026-12-02, „Krok 1.6”, punkt „Interpretacje”), moja ocena:
   - (1) Prostokąt i lasso wybierają elementy w całości w środku. Typowe zachowanie, zgodne z testami.
   - (2) Gumka nie usuwa tekstu. Zgodne z brzmieniem RYS-03/04 („kreska”). Tekst usuwa zaznaczanie.
   - (3) Kreski zachowują grubość przy skalowaniu. Rozsądne. Po silnym zmniejszeniu rysunek wygląda „grubiej”.
   - (4) Teksty zawsze nad kreskami tej samej warstwy. Skutek: przekreślenie lub podkreślenie piórem leży pod literami, a kolejności tekst–kreska nie da się zmienić.
   - (5) Końcówka gumki rysika używa trybu z panelu gumki. Rozsądne.
   - (6) Laser działa tylko na odblokowanej i widocznej warstwie rysunkowej. Laser nie zmienia dokumentu, a nauczyciel, który zablokuje warstwę rysunkową dla ochrony, straci wskaźnik. **Wymaga świadomej decyzji właściciela.**
5. Pytanie P22 zostało dopisane do planu jako otwarte (zgodnie z regułą 2 CLAUDE.md). Treść planu i kryteria się nie zmieniły.

Nie znalazłem funkcji wykraczających poza zakres kroku.

## 7. Testy ręczne dla właściciela
Do wykonania w aplikacji Tauri (`pnpm tauri dev`, Windows 11, WebView2), chyba że zaznaczono inaczej. Testy H1–H5 i H7 odpowiadają E1–E5 i P7 z dziennika STAN, uzupełnionym o oczekiwane wyniki.

- [ ] H1 (RYS-03, Win): narysuj piórem trzy kreski. Wybierz „Gumka”, tryb „Cała kreska”, przeciągnij w poprzek przez wszystkie trzy. Potem kliknij gumką ok. 5 px obok innej kreski. Naciśnij Ctrl+Z raz. → Wszystkie trzy znikają w czasie przeciągania. Kliknięcie obok kreski ją usuwa. Jedno Ctrl+Z przywraca dokładnie ostatnio usunięte kreski. Ponowne Ctrl+Z przywraca pierwsze trzy naraz.
- [ ] H2 (RYS-04, Win): narysuj długą kreskę. Gumka, „Fragment”, rozmiar 32, przetnij kreskę w środku (widoczny okrąg gumki). Narzędziem „Zaznaczanie” kliknij lewą część, potem prawą. Ctrl+Z. → Powstaje przerwa z dwiema częściami. Każda część zaznacza się osobno (osobna ramka). Ctrl+Z przywraca jedną całą kreskę bez śladu cięcia. Sprawdź też rozmiary 8, 16 i 64.
- [ ] H3 (RYS-13 K1–K3, Win): „Tekst”, kliknij na tablicy. Wpisz z polskiej klawiatury (AltGr) „Zażółć gęślą jaźń”, Enter, „DRUGA LINIA”, Escape. W czasie pisania zmień w panelu rozmiar (gotowy i wpisany, np. 20), kolor, pogrubienie i kursywę. Potem „Zaznaczanie” i dwuklik na tekście. → Pole pojawia się w miejscu kliknięcia z kursorem. Polskie litery są poprawne, a AltGr nie wywołuje skrótów programu. Zmiany stylu widać od razu i fokus wraca do pola. Po Escape tekst jest na tablicy w dwóch liniach. Dwuklik otwiera edycję z treścią. Ctrl+Z w polu cofa pisanie, nie zmiany na tablicy.
- [ ] H4 (RYS-14 K1–K3, Win): kilka kresek i tekst. Zaznacz prostokątem (tylko elementy w całości w środku), dodaj element Shift + kliknięciem, zaznacz lassem. Przeciągnij zaznaczenie, przeskaluj narożnym uchwytem bez Shift i z Shiftem. Usuń klawiszem Delete, a po cofnięciu przyciskiem „Usuń zaznaczone”. Po każdej operacji Ctrl+Z. → Każda operacja cofa się jednym Ctrl+Z. Ze Shiftem proporcje zostają. Grubość kresek się nie zmienia, czcionka tekstu tak. Delete wciśnięty w trakcie edycji tekstu usuwa znak w polu, nie zaznaczenie.
- [ ] H5 (RYS-12 K1, Win): „Laser”, prowadź wskaźnik po tablicy z wciśniętym przyciskiem, potem puść. Przesuń widok i powiększ w trakcie zanikania. Sprawdź nazwę lekcji w pasku i przycisk Cofnij. → Jasny punkt przy wciśniętym przycisku. Ślad zanika płynnie, bez skoków, w ok. 2 s i podąża za widokiem. Lekcja nie jest oznaczona jako zmieniona, Cofnij pozostaje wyłączone.
- [ ] H6 (RYS-13, Win): w trakcie pisania tekstu powiększ widok Ctrl + kółkiem nad pustą częścią tablicy i przesuń go środkowym przyciskiem. → Pole tekstowe podąża za widokiem i skaluje czcionkę. Po zakończeniu tekst jest w tym samym miejscu tablicy.
- [ ] H7 (WAR-02, WAR-03, Win; dawny P7): zaznacz kreskę, ukryj warstwę rysunkową, naciśnij Delete, pokaż warstwę. Powtórz z blokadą zamiast ukrycia. → Kreska zostaje, w historii nie przybywa kroków.
- [ ] H8 (DAN-01, RYS-13, Win): lekcja z tekstem (pogrubiony, kursywa, kolor, dwie linie) i kreskami po cięciu gumką. Zapisz, zamknij program, otwórz z „Ostatnich plików”. → Tekst i kreski wracają z tym samym stylem i położeniem. Dwuklik otwiera tekst do edycji.
- [ ] H9 (WAR-06 K2, Win; ilustracja ustalenia z sekcji 3): dodaj drugą warstwę rysunkową. Na pierwszej narysuj kreskę i zaznacz ją. W panelu warstw ustaw aktywną drugą warstwę, naciśnij Delete. → Dziś kreska z nieaktywnej warstwy znika. Właściciel decyduje, czy tak ma zostać (zalecenie 1).
- [ ] H10 (WEJ-05 K3/K5, WEJ-02, R10/R11; po P12, tablet z Androidem i tablet graficzny Win/Lin): rysuj piórem, odwróć rysik i wymaż końcówką gumki kreskę, odwróć z powrotem i rysuj. Dodatkowo naciśnij drugi przycisk boczny rysika i rysuj. → Końcówka gumki wymazuje w trybie wybranym w panelu gumki (sprawdź oba tryby) jednym krokiem cofania, potem znów rysuje pióro. Zapisz, co robi drugi przycisk boczny (D4: powinien działać jak gumka; dziś najpewniej rysuje).
- [ ] H11 (RYS-13 K1, Android; po P12): „Tekst”, stuknij tablicę. → Pojawia się klawiatura ekranowa. Wpisz polskie znaki (także podpowiedzi i autokorektę klawiatury). Zakończ stuknięciem w tablicę. Tekst zapisany poprawnie. Podwójne stuknięcie narzędziem „Zaznaczanie” otwiera edycję i klawiaturę.
- [ ] H12 (RYS-14, WEJ-03, Android i ekran dotykowy; po P12): przed użyciem rysika zaznacz palcem prostokątem i przesuń zaznaczenie. Potem użyj rysika i spróbuj tego samego palcem. → Przed rysikiem palec zaznacza i przesuwa. Po użyciu rysika palec tylko przesuwa widok (D4), a zaznaczanie działa rysikiem.
- [ ] H13 (RYS-12, RYS-13, Linux WebKitGTK; po P12): H3 i H5 na Linuksie, także z metodą wprowadzania (IBus). → Jak w H3 i H5.
- [ ] H14 (RYS-12 K2, INT-01; po kroku 1.12): laser w trybie prezentacji, w oknie tablicy w trybie dwóch monitorów i przy udostępnianiu samego okna tablicy (Teams/Meet). → Ślad widoczny na tablicy i u odbiorcy, zanika w ok. 2 s.

## 8. Zalecenia
1. **(Średni, przed zamknięciem WAR-06; krok poprawkowy lub decyzja właściciela)** WAR-06 K2. Zaznaczenie i otwarta edycja tekstu nie powinny działać na warstwie, która przestała być aktywna. Przy zmianie aktywnej warstwy należy kończyć zaznaczenie i zatwierdzać lub zamykać edycję tekstu (np. przez `deactivate()` albo nowe zdarzenie API, zgodne wstecz). Druga możliwość to odrzucanie poleceń zaznaczenia dla nieaktywnej warstwy. Potrzebny jest test: dwie warstwy rysunkowe, zaznaczenie na pierwszej, zmiana aktywnej, Delete → bez zmian. Do tego czasu WAR-06 w MACIERZ powinno wrócić na W TOKU, chyba że właściciel uzna obecne zachowanie za zgodne.
2. **(Decyzja właściciela, przed krokiem 1.7)** Odpowiedzieć na P22 (RYS-12 K2 w 1.12, RYS-14 K4 w 1.7). Potwierdzić interpretacje z sekcji 6, zwłaszcza (6) laser na zablokowanej warstwie oraz Backspace i odznaczanie Shiftem.
3. **(Niski, R11)** Zalecenie 5 z raportu kroku 1.4 nie zostało wykonane. Drugi przycisk boczny rysika (D4: „drugi = gumka”) nadal rysuje piórem (`input-router.ts:315-320` obsługuje tylko `buttons & 2`, a `buttons & 4` trafia do pióra). Decyzja P18 a w STAN (2026-11-20) wiązała przycisk gumki z D4 z krokiem 1.6. Kodu przycisku nie da się ustalić bez sprzętu, więc należy rozstrzygnąć to przy R11 (H10) i podłączyć do `eraserTool`. Trzeba też poprawić nieaktualną notatkę WEJ-02 w MACIERZ.
4. **(Niski)** Tolerancja gumki i zaznaczania (8 px) liczy się od nominalnej grubości kreski. Przy kreskach z dużym naciskiem lub nachyleniem (obrys do 2,4× nominału) margines od widocznej krawędzi maleje, a przerwa po gumce fragmentu jest węższa niż okrąg gumki. Warto zapisywać lub liczyć promień obrysu z nacisku punktów (`widthFactor`) i dodać test z naciskiem 1,0.
5. **(Niski)** Wpisywany tekst ginie bez komunikatu, gdy warstwę zablokowano lub ukryto w trakcie edycji (sonda: 0 tekstów po zmianie narzędzia). Ten sam rodzaj problemu co „podgląd kreski zostaje po zablokowaniu” z raportu 1.4. Należy zamknąć edycję przy blokadzie lub ukryciu albo pokazać komunikat.
6. **(Niski)** Do testu WAR-06 K1 dodać skalowanie. Powtórzyć go w krokach 1.8 i 1.9 z prawdziwymi danymi tła i multimediów (dziś porównywane są dane szkieletowe).
7. **(Niski)** Dodać test ścieżki błędu `deactivate()` (wtyczka oznaczona jako uszkodzona, program działa) i test samego wywołania haka w rdzeniu (`registries.ts:54`).
8. **(Ryzyko dla kroku 1.12)** Ślad lasera żyje tylko w widoku warstwy. Synchronizacja okna sterowania i okna tablicy (UI-08 K2, ≤ 50 ms) przez dokument lub historię go nie przeniesie. Kanał zdarzeń „przejściowych” warto zaplanować w kroku 1.12 (RYS-12 K2).
9. **(Kosmetyka)** Literówka w komentarzu `e2e/editing.spec.ts:251` („uttons 32”).
