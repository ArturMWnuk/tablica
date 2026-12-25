# Raport weryfikacji: etap 1, krok 1.4-poprawka-2 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-05 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja „Krok 1.4-poprawka-2”, linie 586–592; dodana w 1110dc0) |
| Commit | b7ba213f086a3ded51b1bec6bf57e110ff6f2ace (tip `etap-1`; implementacja kroku: 1110dc0, hash w STAN: ee52400) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Poprawka z 1110dc0 nadal działa na obecnym tipie `etap-1`, po krokach 1.5, 1.6 i ich poprawkach. Kod `app/src/lib/ui/focus.ts` i podpięcie w `Board.svelte` nie zmieniły się od 1110dc0. Suwak grubości i pole wyboru D4 kliknięte myszą oddają fokus, a Spacja z przeciąganiem przesuwa widok bez nowej kreski i nie przełącza pola wyboru. Potwierdzają to testy repo w Chromium i WebKit oraz moje sondy w Chromium, systemowym Edge i WebKit. Kontrolka obsługiwana z klawiatury zachowuje fokus. Pola tekstowe, w tym pole tekstu narzędzia „Tekst” z kroku 1.6, przyjmują Spację. Wszystkie kontrole są zielone, regresji nie ma. Pułapki fokusu nie ma, bo na tipie nie ma dialogów modalnych w DOM: menu Plik to zwykła lista rozwijana, a okna pytań i plików są natywne (`@tauri-apps/plugin-dialog`).

Wynik dla kryteriów kroku (WEJ-04 K1): OK 5, CZĘŚCIOWO 1, BRAK 0, ODSTĘPSTWO 0. Powód wyniku WARUNKOWO: zakres kroku i CHANGELOG obejmują selektor koloru, ale w repo nie ma dla niego testu. Sonda potwierdza poprawne działanie w Chromium i Edge. W WebKit Playwright na Windows nie da się tego sprawdzić, bo nie obsługuje `input type=color` (patrz punkt 3). Do tego dochodzi drobna nieaktualność w MACIERZ.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Node 26.13.0 (przenośny), pnpm 12.16.1, `pnpm install --frozen-lockfile` w worktree na tipie b7ba213.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint | `pnpm lint` (eslint + prettier --check) | OK, kod wyjścia 0 |
| Typy | `pnpm typecheck` (tsc ×2 + svelte-check --fail-on-warnings) | OK: 380 plików, 0 błędów, 0 ostrzeżeń |
| Testy jednostkowe/integracyjne | `pnpm test` (Vitest) | **339/339** |
| Testy WEJ-04 (filtr) | `pnpm exec vitest run app/src/composition/input.test.ts -t "WEJ-04"` | 7/7, w tym „WEJ-04: a slider or a checkbox clicked with the mouse does not keep Space” |
| Licencje npm | `pnpm check:licenses` | OK: 235 pakietów zgodnych z GPL-3.0 |
| Build | `pnpm build:web` | OK (vite, 2,13 s) |
| e2e (Chromium Playwright + WebKit) | `pnpm test:e2e` | **102/102**. Chromium Playwright startuje: problem `icudtl.dat` już nie występuje, więc tymczasowy config z Edge nie był potrzebny do przebiegu podstawowego |
| e2e WEJ-04 (filtr) | `pnpm exec playwright test -g "WEJ-04"` | 10/10 (5 testów × Chromium, WebKit) |
| Rust fmt | `cargo fmt --manifest-path src-tauri/Cargo.toml --check` | OK |
| Rust clippy | `cargo clippy … --all-targets -- -D warnings` | OK (z obejściem `oldnames.lib`) |
| Testy Rust | `cargo test --manifest-path src-tauri/Cargo.toml` | **12/12** (z obejściem `oldnames.lib`) |

Problem `oldnames.lib` nadal występuje: bez obejścia `cargo test` kończy się błędem `LNK1104: nie można otworzyć pliku „OLDNAMES.lib”`. Katalog obejścia wskazany w zleceniu nie istniał. Utworzyłem pustą bibliotekę x64 (`lib.exe /DEF /MACHINE:X64`) w scratchpadzie audytora i dodałem ją do `LIB`.

Sondy audytora: tymczasowe pliki `e2e/zz-audit-probe.spec.ts` i `zz-audit.config.ts` (port 4199; projekty Chromium, systemowy Edge `channel: 'msedge'`, WebKit). Przebiegi: 6 sond × 3 silniki = 18/18, potem sondy diagnostyczne G–M dla selektora koloru. Oba pliki usunąłem, `git status` był potem czysty.

## 3. Zgodność z wymaganiami
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| WEJ-04 | K1 (plan 1.4-poprawka-2, zakres 1): Spacja z przeciąganiem przesuwa widok po użyciu myszą **suwaka grubości** | `app/src/lib/ui/focus.ts:33-43`: `releasePointerFocus` przy `click` z `detail` > 0 zdejmuje fokus z elementu, który go ma, jeśli to `button` albo `input`, który nie jest polem tekstowym (`isTextField`, `focus.ts:5-12`). Podpięte w `app/src/components/Board.svelte:84` (`onclick` na `svelte:window`). `onKeyDown` (`Board.svelte:60-68`) daje Spację tablicy, gdy fokus nie jest na kontrolce. e2e `e2e/drawing.spec.ts:226`: „WEJ-04: after moving the width slider, Space + drag moves the view and does not draw”, zaliczony w Chromium i WebKit | **OK** | Test sprawdza całe kryterium: fokus poza `INPUT`, brak nowej kreski (piksel 200,300 pusty), kreska przesunięta o 200 px, jedno cofnięcie usuwa jedyną kreskę. Test tylko klika suwak, nie przeciąga go. Sonda A sprawdziła przeciągnięcie suwaka zakończone poza nim (wartość 4→26): fokus `BODY`, Spacja z przeciąganiem nie rysuje w Chromium, Edge i WebKit |
| WEJ-04 | K1: po kliknięciu **pola wyboru** D4 Spacja z przeciąganiem przesuwa widok, a pole **nie zmienia stanu** | Ten sam mechanizm (`focus.ts:39-42`). e2e `e2e/drawing.spec.ts:254`: „WEJ-04: after clicking the D4 switch, Space + drag moves the view and does not toggle it”, zaliczony w Chromium i WebKit. Test jednostkowy `app/src/composition/input.test.ts:306` (kliknięcie w etykietę pola wyboru, `activeElement` = `body`) | **OK** | e2e sprawdza `isChecked()` przed Spacją i po niej oraz brak kreski. Sonda D (pole „Autozapis” z kroku 1.5 kliknięte przez tekst etykiety): pole przełącza się kliknięciem, Spacja go nie przełącza, nie ma kreski, fokus `BODY` w trzech silnikach. Mechanizm obejmuje więc także kontrolki dodane później |
| WEJ-04 | K1: to samo dla **selektora koloru** (wymieniony w zakresie planu i w CHANGELOG) | `focus.ts:10` (`color` nie jest polem tekstowym) i `focus.ts:42`. W repo **brak testu**: test jednostkowy i e2e obejmują tylko suwak i pole wyboru, czego wymaga też sekcja „Testy” planu | **CZĘŚCIOWO** | Sondy: w Chromium i Edge po kliknięciu selektora fokus wraca na `BODY`, a okno wyboru koloru zostaje otwarte (`:open` = true), więc zdjęcie fokusu nie zamyka okna. Po zamknięciu okna Escape (po 200 ms) albo kliknięciem obok Spacja trafia do tablicy (`pan-ready`) i nie powstaje kreska. W WebKit Playwright na Windows `input type=color` ma `type === 'text'` (brak obsługi), więc program słusznie traktuje go jak pole tekstowe i zostawia fokus. Zachowania w WebKitGTK (Linux) nie da się sprawdzić automatycznie, tylko ręcznie po P12 (W5e). Jedna sonda w Edge (Escape zaraz po otwarciu okna, bez czekania) narysowała kreskę. Wygląda to na wyścig zamykania okna w teście syntetycznym, bo z odstępem 200 ms działa. Do potwierdzenia testem ręcznym W5f |
| WEJ-04 | K1: **pola tekstowe** zachowują swoje klawisze (Spacja, Ctrl+Z) | `focus.ts:41`. Test jednostkowy `input.test.ts:306` (pole tekstowe zachowuje fokus). e2e `e2e/editing.spec.ts`: „RYS-13: a click opens a field; typed Polish text is drawn and undone in one step” (pisanie „Zażółć gęślą jaźń” ze spacjami w polu tekstu z kroku 1.6) i „RYS-13: a double click … opens the text again” („ ma kota”), zaliczone w obu silnikach | **OK** | Sonda E: pole hex koloru przyjmuje „ab cd”, a pole liczbowe „Kroki cofania” zachowuje fokus po kliknięciu (Chromium, Edge, WebKit) |
| WEJ-04 | K1: **listy rozwijane** zachowują swoje klawisze | `focus.ts:40` (`select` nie jest `button` ani `input`, więc funkcja kończy działanie). Test jednostkowy `input.test.ts:306` (lista zachowuje fokus po kliknięciu) | **OK** | Zgodnie z planem po wybraniu języka lub motywu myszą Spacja należy do listy, więc nie przesuwa widoku. To świadome ograniczenie z planu, nie usterka |
| WEJ-04 | K1: kontrolka uruchomiona **z klawiatury** zachowuje fokus i swoją Spację | `focus.ts:34` (`detail === 0`). Test jednostkowy `input.test.ts:306` (suwak, `detail` 0, fokus zostaje) i `input.test.ts:276` (przycisk) | **OK** | Sonda C: suwak z fokusem zmienia się strzałką (4→5) i zachowuje fokus, pole wyboru z fokusem przełącza się Spacją i zachowuje fokus (Chromium, Edge, WebKit) |

Ocena kroku: 1 ID (WEJ-04, K1 w zakresie poprawki), 6 kryteriów cząstkowych: OK 5, CZĘŚCIOWO 1, BRAK 0, ODSTĘPSTWO 0. WEJ-04 K2 (e2e „each tool of the toolbar can be chosen and used with the mouse alone”) zaliczony w obu silnikach, bez regresji.

Zgodność z dialogami dodanymi później (ryzyko z poprzedniego raportu):
- Na tipie nie ma w DOM dialogów modalnych ani pułapki fokusu. Szukałem `<dialog`, `showModal`, `aria-modal`, `role="dialog"`: brak wyników. Pytania i wybór plików idą przez natywne okna `@tauri-apps/plugin-dialog` (`app/src/lib/files/tauri-platform.ts:5,37-38`), poza DOM strony.
- Menu Plik (`app/src/components/FileMenu.svelte`) to lista rozwijana z przyciskami. Sonda F: po otwarciu myszą fokus jest na `BODY`, Escape zamyka menu, a Tab przechodzi do pierwszej pozycji („Nowa”) w Chromium, Edge i WebKit. Kliknięcie pozycji myszą działa, co pokazują e2e kroku 1.5 w pełnym przebiegu.
- Ryzyko pozostaje aktualne dla przyszłych okien w DOM (menu kontekstowe w kroku 1.12).

Definicja ukończenia (`docs/WORKFLOW.md`, sekcja 4):
- MACIERZ: WEJ-04 ma status ZAIMPL., opis kroku 1.4-poprawka-2 jest dopisany, a podsumowanie etapu 1 (20) zgadza się z liczbą wierszy ZAIMPL. (20). Statusu ZWERYF. nie ustawiono. Drobiazg: wiersz WEJ-04 nadal mówi „W5b i W5c do powtórzenia po tej poprawce”, a według STAN (linia 189) i raportu kroku 1.4-poprawka (linie 89–90) właściciel je zaliczył 2026-11-21. Opis twierdzi też, że krok obejmuje selektor koloru, choć dla niego nie ma testu.
- STAN: krok wpisany w tabeli kroków (linia 40) z hashem 1110dc0 i opisem „bez weryfikacji audytora; W5b i W5c powtórzone przez właściciela: zaliczone”. Dziennik sesji (linie 182–189) jest kompletny. OK. Status „bez weryfikacji audytora” jest prawdziwy do chwili tego raportu.
- CHANGELOG: wpis z ID (WEJ-04), linia 53. Wymienia selektor koloru, który działa w Chromium według sondy, ale nie ma testu. OK z uwagą.
- Commity: `fix(WEJ-04): … (krok 1.4-poprawka-2)` i `docs(WEJ-04): hash commitu …` są w formacie Conventional Commits z ID. OK.
- Nazwy testów zaczynają się od `WEJ-04:`. OK.
- Proces: sekcja kroku w planie powstała w tym samym commicie co implementacja (1110dc0). Zgoda właściciela jest zapisana w planie („zgoda właściciela 2026-11-21”) i w STAN (linia 184). Nie ma osobnego commitu planu przed realizacją, jak przy 1.4-poprawka (89df0bd). Uwaga procesowa bez wpływu na kod.
- Twierdzenia, że bez poprawki testy padają w Chromium, nie sprawdzałem przez cofnięcie kodu, bo nie modyfikuję kodu. Są spójne z sondą z poprzedniego raportu: fokus zostawał na `INPUT`.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| Etap 1, kroki 1.0–1.6 i poprawki (Vitest) | `pnpm test` | 339/339 |
| Etap 1, e2e (Chromium Playwright, WebKit) | `pnpm test:e2e` | 102/102 |
| Rust | `cargo test` | 12/12 |
| Klawiatura (sonda C) | suwak strzałkami, pole wyboru Spacją, fokus zostaje | OK w Chromium, Edge, WebKit |
| Pola tekstowe (sonda E, e2e RYS-13) | Spacja w polu hex, polu tekstu RYS-13, polu liczbowym | OK |
| Menu Plik (sonda F) | otwarcie myszą, Escape, Tab | OK, bez utraty dostępności klawiatury |

Regresji nie wykryto. Poprzednich etapów nie ma (etap 1 jest pierwszym etapem implementacji).

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `focus.ts` leży w `app/src/lib/ui`, nic nie importuje i nie zna wtyczek. Działa ogólnie dla kontrolek w panelach wtyczek, np. suwak i selektor koloru w `packages/layer-drawing/src/panel.ts`. Lint z `eslint-plugin-boundaries` zielony |
| Izolacja warstw (WAR-06) | OK | Zmiana dotyczy tylko fokusu, nie danych warstw |
| Brak tekstów UI na sztywno (UI-01) | OK | Zmiana nie dodaje tekstów interfejsu |
| Wspólny mechanizm cofania (DAN-03) | OK | Bez zmian. e2e suwaka potwierdza, że przesunięcie widoku nie tworzy kroku cofania (jedno cofnięcie, potem „Cofnij” nieaktywne) |
| Leniwe ładowanie (NF-03) | OK | Bez nowych bibliotek |
| Licencje zależności (NF-01) | OK | 1110dc0 nie zmienia `package.json`, `pnpm-lock.yaml` ani `Cargo.toml`. Kontrola 235 pakietów zielona |
| Offline (NF-05) | OK | Brak komunikacji sieciowej |
| Wykluczenia WYK-01–05 nienaruszone | OK | Zmiana dotyczy wyłącznie fokusu |

## 6. Elementy spoza dokumentacji
Brak. Zmiana zachowania obejmuje też kontrolki, których plan nie wymienia z nazwy: suwak krycia warstwy (`LayersPanel.svelte`, `layer-opacity`) i pole „Autozapis” z kroku 1.5. Mieszczą się one w ogólnym sformułowaniu planu („kontrolka, która nie służy do pisania”).

## 7. Testy ręczne dla właściciela
Do wykonania w aplikacji Tauri (Windows 11, WebView2), o ile nie zaznaczono inaczej. W5b i W5c właściciel zaliczył 2026-11-21, więc ich nie powtarzam.

- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY z uwagą** (do akceptacji właściciela): kliknięcie obok i Enter zamykają okno, kolor zostaje, Spacja przesuwa widok bez kreski. Escape po zmianie koloru najpierw cofa kolor i zostawia okno otwarte (działanie okna WebView2), więc Spacja z przeciąganiem rysuje wtedy kreskę; po drugim Escape widok się przesuwa. W5f (WEJ-04 K1; Windows, WebView2, mysz; selektor koloru): kliknij selektor koloru pióra w panelu, wybierz kolor w oknie wyboru i zamknij okno (kliknięciem obok, Enter albo Escape). Potem przytrzymaj Spację i przeciągnij po tablicy → okno wyboru otwiera się normalnie i kolor się zmienia, a widok przesuwa się bez nowej kreski. Powtórz, zamykając okno Escape i od razu naciskając Spację.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): po suwaku krycia i po etykiecie „Autozapis” widok się przesuwa bez kreski, pole zostaje w stanie po kliknięciu. W5g (WEJ-04 K1; WebView2, mysz; kontrolki spoza planu z nazwy): przesuń suwak krycia warstwy w panelu warstw, potem Spacja + przeciągnięcie → widok się przesuwa. Kliknij napis „Autozapis” (etykietę), potem Spacja + przeciągnięcie → widok się przesuwa, a pole autozapisu zostaje w stanie ustawionym kliknięciem.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): suwak puszczony 45 px nad nim, widok przesunięty bez kreski. W5h (WEJ-04 K1; WebView2, mysz): przeciągnij suwak grubości i puść przycisk myszy poza suwakiem (nad panelem), potem Spacja + przeciągnięcie → widok się przesuwa, bez kreski.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): strzałki zmieniają suwak, Spacja przełącza pole, obramowanie fokusu zostaje. W5i (WEJ-04 K1; WebView2, klawiatura): Tabem przejdź do suwaka grubości i zmień go strzałkami, potem Tabem do pola „palec nie rysuje po użyciu rysika” i naciśnij Spację → suwak się zmienia, pole się przełącza, a obramowanie fokusu zostaje na kontrolce.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): spacje trafiają do tekstu, Ctrl+Z w polu cofa pisanie, skróty działają po zamknięciu menu; fokus wraca do strony, nie na przycisk Plik (`releasePointerFocus`). W5j (WEJ-04 K1, RYS-13; WebView2, pisanie): narzędziem „Tekst” kliknij tablicę i wpisz tekst ze spacjami, a w polu hex koloru wpisz wartość. Potem otwórz menu Plik myszą i zamknij je Escape → spacje trafiają do tekstu, Ctrl+Z w polu cofa pisanie, menu otwiera się i zamyka bez utraty fokusu klawiatury.
- [ ] W5d (WEJ-04 K1; Android, WebView, po P12): stuknij suwak grubości i pole wyboru D4, potem Spacja z klawiatury Bluetooth i przeciągnięcie → widok się przesuwa, bez kreski, a pole nie zmienia stanu.
- [ ] W5e (WEJ-04 K1; Linux, WebKitGTK, mysz, po P12): powtórz W5, W5b, W5c i W5f. W WebKitGTK selektor koloru jest prawdziwym `input type=color`, czego nie da się sprawdzić w WebKit Playwright na Windows → widok się przesuwa, bez kreski.

## 8. Zalecenia
1. **Drobne (WEJ-04 K1, selektor koloru):** dopisać test jednostkowy lub e2e w Chromium dla `input type=color`: kliknięty myszą oddaje fokus, potem Spacja z przeciąganiem nie rysuje. W WebKit pominąć albo oznaczyć jako niemożliwy, bo Playwright WebKit na Windows nie obsługuje tego typu pola. Do tego czasu potwierdzenie daje W5f.
2. **Drobne (MACIERZ):** w wierszu WEJ-04 zastąpić „W5b i W5c do powtórzenia po tej poprawce” wynikiem „zaliczone 2026-11-21” i dopisać ten raport.
3. Status WEJ-04 = ZAIMPL. jest właściwy: K1 i K2 są zaimplementowane i przetestowane automatycznie w obu silnikach. Do ZWERYF. brakuje testów ręcznych W5d i W5e (po P12) oraz W5f–W5j.
4. Ryzyko na przyszłość (bez zmian): globalne `releasePointerFocus` przy oknach w DOM z pułapką fokusu (menu kontekstowe UI-06 w kroku 1.12). Kliknięty myszą przycisk w takim oknie oddałby fokus do `body`, poza okno. Uwzględnić w planie kroku 1.12.
5. Środowisko: Chromium Playwright już działa (zalecenie 3 poprzedniego raportu załatwione). Brak `oldnames.lib` w Build Tools nadal trzeba omijać (STAN, „Następne działania”).
