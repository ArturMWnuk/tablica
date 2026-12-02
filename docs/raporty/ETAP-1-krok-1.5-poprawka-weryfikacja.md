# Raport weryfikacji: etap 1 krok 1.5-poprawka (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-02 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (krok 1.5-poprawka; DAN-02 K1, K3; DAN-01 K4; decyzje P21 a, b, 2, 5; zalecenia 1, 3, 5, 6 z raportu kroku 1.5) |
| Commit | 2cc37460589fa9a1050f5286e1dcbe1fe58a4a62 (diff kroku: `d4f8e77..2cc3746`, commity 41c90a6 i 2cc3746) |
| **Wynik** | **ZALICZONY** |

## 1. Podsumowanie
Krok domyka DAN-02 K1: `LessonSession` odrzuca interwały spoza 1–60 minut i niecałkowite, a zakres, ustawienie i pole w pasku mają testy jednostkowe i e2e. Krok realizuje też decyzje P21. Pytanie o niezapisane zmiany ma trzy odpowiedzi z tekstami z tłumaczeń (P21 a). Odmowa przywrócenia przenosi kopię do `recovery/archive` z limitem 5, a kopie nieodczytane są zachowywane bez limitu (P21 b). Wykonano też drobne zalecenia 3, 5 i 6. Wszystkie kontrole automatyczne są zielone: lint, typy, Vitest 279/279, licencje 235, build, Playwright 86/86, cargo fmt, clippy i cargo test 12/12. Na poziomie ID: **DAN-01 OK, DAN-02 OK**, więc DAN-02 może mieć status ZAIMPL. Na poziomie kryteriów i punktów zakresu: 11 OK, 0 CZĘŚCIOWO, 0 BRAK, 0 ODSTĘPSTWO. Uwagi są niskiego priorytetu i dotyczą przypadków brzegowych (sekcja 5, tabela dodatkowa). Działanie prawdziwego okna Tauri potwierdzą testy ręczne.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node v26.13.0 (przenośny, na początku PATH), pnpm. Rust z obejściem `oldnames.lib` w `LIB` i `CARGO_TARGET_DIR=D:\CLAUDE\Tablica\src-tauri\target`. Testy e2e uruchomione po buildzie, osobno od kompilacji Rust.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint | `pnpm lint` (eslint + prettier) | OK, kod wyjścia 0, „All matched files use Prettier code style!” |
| Typy | `pnpm typecheck` | OK, svelte-check: 372 pliki, 0 błędów, 0 ostrzeżeń |
| Testy jednostkowe/integracyjne | `pnpm test` (Vitest) | **279/279** (17 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów zgodnych z GPL-3.0 |
| Build | `pnpm build:web` | OK; osobny fragment `lesson-format-DmaiouO3.js` (15,43 kB) |
| e2e (Chromium + WebKit) | `pnpm exec playwright test` | **86/86** (43 × 2 silniki), jeden przebieg bez awarii |
| Rust fmt | `cargo fmt --manifest-path src-tauri/Cargo.toml --check` | OK |
| Rust clippy | `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings` | OK, kod wyjścia 0 |
| Testy Rust | `cargo test --manifest-path src-tauri/Cargo.toml` | **12/12** (6 nowych `files::tests::dan_02_*`) |

Dodatkowe sprawdzenia audytora:
- Kod `fsync` katalogu (`files.rs:45–50`, `#[cfg(unix)]`) nie kompiluje się na Windows. Składnię atrybutu `cfg` na instrukcji `if` i użyte API (`File::open` katalogu, `sync_all`) sprawdziłem równoważnym fragmentem z `#[cfg(windows)]`, skompilowanym `rustc -D warnings` w katalogu tymczasowym. Pełne potwierdzenie da zadanie CI na `ubuntu-22.04` (`.github/workflows/ci.yml`) po wypchnięciu, za zgodą właściciela.
- Wtyczka dialog 2.8.4 (`tauri-plugin-dialog/src/desktop.rs:227–251`) zwraca dla `YesNoCancelCustom` tekst wybranego przycisku (`Custom(label)`) także na Linuksie. Na Windows `rfd` 0.17.2 z funkcją `common-controls-v6` (włączoną przez wtyczkę) obsługuje trzy własne przyciski przez `TaskDialogIndirect`. Rozpoznawanie odpowiedzi w `tauri-platform.ts:47–49` jest więc zgodne z wtyczką. Zamknięcie okna (X lub Esc) daje „cancel”.
- Uprawnienie `dialog:allow-message` było już w `src-tauri/capabilities/default.json`. Komenda `recovery_archive` jest zarejestrowana w `lib.rs:24`.
- Zgodność podsumowania MACIERZ: 15 wierszy etapu 1 ze statusem ZAIMPL. (WEJ-01, 03, 04, 06; WAR-01–05; RYS-01, 02; DAN-01–03; NF-04) zgadza się z tabelą podsumowania.

## 3. Zgodność z wymaganiami

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| DAN-02 | K1 / pkt 1: `setAutosaveMinutes` (i konstruktor) odrzuca wartości spoza 1–60 i niecałkowite; null wyłącza | `app/src/lib/files/session.ts:36–41` (`checkedMinutes`), `:73`, `:291`; `app/src/lib/settings/recent-files.ts:21–35`. Test: „DAN-02 K1, D7: the session refuses intervals outside 1–60 whole minutes” (0, −1, 61, 1.5, NaN, ∞ → `RangeError`; poprzedni interwał 5 min nadal działa, zapis po 5 min; 1, 60, null przyjęte; konstruktor z 0 odrzuca) | OK | Pasek ustawień najpierw ogranicza wartość (`SettingsBar.svelte:53`), więc `RangeError` nie dociera do interfejsu |
| DAN-02 | K1 / pkt 1: testy `clampAutosaveMinutes`, `isAutosaveMinutes`, `load/saveAutosaveMinutes` | `app/src/lib/settings/recent-files.test.ts`: „the range is 1–60 minutes and the default is 2”, 10 przypadków „clampAutosaveMinutes(%s) gives %s” (0→1, −5→1, 61→60, 75→60, 1.4→1, 2.5→3, 59.6→60, 0.4→1), „a value that is not a number gives the default interval” (NaN, ∞), „isAutosaveMinutes accepts whole minutes 1–60 and null (off) only”, „without a remembered value the interval is the default 2 minutes”, „the interval and the switched-off state are remembered on the device”, „a remembered value outside the range or damaged gives the default” | OK | Wszystkie przypadki z planu (0, 61, ułamki, NaN; domyślna, zapamiętanie, wyłączenie, wartość nieprawidłowa) |
| DAN-02 | K1: e2e pola autozapisu (włączenie, wyłączenie, 0 → 1, 75 → 60, zapamiętanie po przeładowaniu) | `e2e/lesson-file.spec.ts:286` „DAN-02 K1, D7: the autosave field keeps 1–60 minutes, switches off and is remembered” (Chromium i WebKit): 0 → 1 i `localStorage` = 1, 75 → 60, wyłączenie → pole nieaktywne i `null`, przeładowanie → nadal wyłączone, włączenie i 45 → po przeładowaniu 45 | OK | Razem z wcześniejszym testem zegara (2 min) K1 jest w pełni pokryte. **DAN-02 K1 domknięte** |
| DAN-01 | K4 / P21 a: trzy odpowiedzi Zapisz / Nie zapisuj / Anuluj przy Nowa, Otwórz (także Ostatnie pliki) i zamknięciu; teksty z tłumaczeń | `session.ts:174–187` (`settleChanges`), wywołania `:206`, `:216`, `:330`; `platform.ts:16–37` (`askSaveChanges`); `tauri-platform.ts:40–50`; `pl.json`/`en.json` `file.saveChangesConfirm`, `file.answerSave/answerDiscard/answerCancel`. Testy: „DAN-01, P21 a: the question has the buttons Save, Don't save and Cancel from the translations”, e2e (pl-PL) `lesson-file.spec.ts:192` „DAN-01, P21 a: unsaved changes are asked about with Save, Don't save and Cancel” (przyciski „Zapisz”, „Nie zapisuj”, „Anuluj”, treść z „Lekcja bez nazwy”) | OK | Pytanie przy otwarciu z listy Ostatnich plików idzie tą samą drogą (`open(path)`). Test „Save on Open…” wywołuje `open('/l/other.tablica')` jak lista ostatnich plików |
| DAN-01 | P21 a: „Zapisz” zapisuje (bez pliku: „Zapisz jako”), potem operacja trwa | Testy: „Save on New writes the lesson to its file and then starts a new one” (zapis w miejscu bez okna, potem pusta lekcja), „Save on Open for a lesson without a file asks where to save it first” (zapis do nowego pliku, potem otwarcie, kolejność Ostatnich plików), „Save on closing the window saves and then closes” (plik zapisany, kopia odzyskiwania usunięta); e2e jak wyżej (Ctrl+N → „Zapisz” → okno „Zapisz jako” → plik `/lekcje/p21.tablica`, tablica pusta) | OK | |
| DAN-01 | P21 a: anulowane „Zapisz jako” albo nieudany zapis anulują całą operację; „Anuluj” nic nie zmienia; „Nie zapisuj” idzie dalej bez zapisu | Testy: „a cancelled Save as dialog cancels the whole operation” (Nowa, Otwórz i zamknięcie zwracają false; dokument, stan niezapisany i pliki bez zmian), „a failed save cancels the operation and keeps the work” (komunikat `notice.fileWriteFailed`), „Don't save goes on without writing; no question without changes”, „Open and Recent files load the lesson…” i „New asks about unsaved changes…” (z odpowiedziami `cancel` i `discard`), „DAN-02 K3, P21 b: refusing the restore… a proper close leaves none” (zamknięcie: `cancel` zostaje, `discard` zamyka); e2e: „Nie zapisuj” przy Ctrl+O nie zapisuje nowej kreski | OK | Nieudany zapis sprawdzony testem tylko dla Nowa. Otwórz i zamknięcie korzystają z tej samej funkcji `settleChanges` (uwaga niska) |
| DAN-02 | K3 / P21 b: „Nie” przy przywróceniu przenosi kopię do `archive`, 5 ostatnich | `session.ts:135–137`; `files.rs:174–202` (`archive_recovery`), `:205–219` (`prune_archive`), `:245–251` (`recovery_archive`). Testy: „DAN-02 K3, P21 b: refusing the restore moves the copy to the archive; a proper close leaves none”; Rust `dan_02_p21_refused_copy_moves_to_the_archive` (kopia i opis w `archive/autosave-<czas>.*`, brak nadpisania przy tym samym czasie), `dan_02_p21_archive_keeps_the_five_newest_refused_copies` (7 odmów → zostaje 5 najnowszych, z opisami) | OK | Opakowanie Tauri `recovery_archive` (znacznik czasu, katalog `app_data_dir`) bez testu automatycznego, sprawdzi je test ręczny F3 |
| DAN-02 | K3 / P21 b: kopia uszkodzona albo z nowszej wersji trafia do archiwum jako zachowywana, nigdy nieusuwana automatycznie; komunikat mówi o zachowaniu | `session.ts:139–155` (`kind === 'newer'` → `notice.recoveryNewer`, w przeciwnym razie `notice.recoveryFailed`; `archiveRecovery(true)`); `files.rs:180, 199–201` (przedrostek `kept-`, bez przycinania); `pl.json`/`en.json` `notice.recoveryFailed`, `notice.recoveryNewer` („Kopia została zachowana w archiwum…”). Testy: „a damaged autosave copy gives a message and is kept, never removed”, „an autosave copy from a newer program is kept with its own message”; Rust `dan_02_p21_unreadable_copies_are_never_removed_automatically` (kopia `kept-` przetrwa 8 odmów z przycinaniem) | OK | Uwagi brzegowe w sekcji 5 (U1, U2) |
| DAN-02 | Zalecenie 5: Rust `recovery_*` na katalogu tymczasowym (opis bez kopii, czyszczenie brakujących plików) | `files.rs:130–151` (`read_recovery_meta`, `clear_recovery` wydzielone z komend). Testy Rust: `dan_02_recovery_meta_is_none_without_a_copy` (także brak katalogu i opis bez kopii), `dan_02_recovery_meta_of_a_copy_without_description_is_empty`, `dan_02_clearing_removes_the_copy_and_tolerates_missing_files` | OK | |
| DAN-01 | Zalecenie 5: sesja „Otwórz → Zapisz” przenosi nieznane wpisy; e2e kliknięć „Otwórz…”, „Zapisz”, „Zapisz jako…” | Testy: „DAN-01: entries of the file the program does not use survive Open and Save in the session” (`assets/photo.png`, `future/notes.bin` bez zmian po zapisie; Nowa zaczyna bez nich); e2e `lesson-file.spec.ts:235` „DAN-01 K4: Save as, Save and Open clicked in the File menu” (Chromium i WebKit) | OK | |
| DAN-01, DAN-02, UI-01 | Pkt 4 i 5: komentarz `breakPlugin('layer-drawing')`; data w języku programu; `event.repeat`; `fsync` katalogu | `main.ts:63–64` (identyfikator zgodny z `packages/layer-drawing/manifest.json:2`); `main.ts:43` (`formatTime: date.toLocaleString(i18n.locale)`), `session.ts:133, 163–166`; `FileMenu.svelte:54`; `files.rs:43–50`. Testy: „DAN-02 K3, UI-01: the restore question shows the time in the language of the program” (pytanie zawiera wynik `formatTime`, a nie `toLocaleString()` systemu), e2e „DAN-01 K4: a held Ctrl+S opens only one Save dialog” (1 okno przy 1 + 3 powtórzeniach) | OK | Wpięcie `i18n.locale` w `main.ts` i `fsync` na Linuksie bez testu automatycznego: sprawdzone przeglądem i kompilacją równoważnego fragmentu; ręcznie F5 i F9 |

Decyzje P21 (2) i (5) (przywrócona lekcja zapisuje do pierwotnego pliku; przesunięcie widoku nie oznacza zmian) są potwierdzone bez zmian w kodzie. `saveTo(this.currentPath)` w `settleChanges` zapisuje przywróconą lekcję do pierwotnego pliku, zgodnie z P21 (2).

**Ocena ID:** DAN-01 **OK** (bez regresji, K4 rozszerzone o P21 a). DAN-02 **OK**: K1 domknięte, K2 bez zmian, K3 zgodne z P21 b. Status ZAIMPL. w MACIERZ jest uzasadniony.

## 4. Regresja poprzednich etapów
Etap 1 jest jedynym realizowanym etapem. Regresję sprawdzono na testach kroków 1.0–1.5.

| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.5) | Vitest: cały zestaw 279/279 (było 251; +28 nowych), w tym WAR-*, DAN-01, DAN-03, WEJ-*, RYS-*, NF-04, UI-* | OK |
| 1 (kroki 1.0–1.5) | Playwright 86/86 w Chromium i WebKit (78 wcześniejszych + 8 nowych) | OK |
| 1 | cargo test 12/12 (6 wcześniejszych + 6 nowych) | OK |

Zmienione testy DAN-01 (z `confirmAnswers` na `changesAnswers`) zachowały swoje asercje: anulowanie nic nie zmienia, „Nie zapisuj” otwiera albo czyści lekcję. Słabsze nie są.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Zmiany w `app/src/lib/files/*` i `lib/settings/*` nie importują wtyczek. Grep `layer-drawing\|layer-background\|layer-media` w `app/src/lib` znajduje wyłącznie pliki testów. Identyfikator `layer-drawing` występuje tylko w komentarzu w `composition/main.ts`. API wtyczek bez zmian |
| Izolacja warstw (WAR-06) | OK (nie dotyczy) | Brak zmian w danych warstw |
| Brak tekstów UI na sztywno (UI-01) | OK | Nowe teksty pytania, przycisków i komunikatów są w `pl.json` i `en.json` (test „UI-01: PL and EN translation files have identical keys” zielony). `file.discardConfirm` usunięte z obu plików, bez pozostałych użyć. Porównania z `'Yes'`/`'No'` w `tauri-platform.ts` to wartości zwracane przez wtyczkę, a nie teksty interfejsu. Data jest w języku programu. Przyciski „Tak/Nie” pytania o przywrócenie (`ask`) nadal lokalizuje system operacyjny. To uwaga z poprzedniego raportu, poza zakresem P21 |
| Wspólny mechanizm cofania (DAN-03) | OK (nie dotyczy) | Operacje plikowe nie zmieniają dokumentu poza Nowa i Otwórz, a te czyszczą historię jak w kroku 1.5 |
| Leniwe ładowanie (NF-03) | OK | `lesson-format` nadal jest osobnym fragmentem (`session.ts:17`, build). `message` z `@tauri-apps/plugin-dialog` to lekki moduł IPC, już ładowany |
| Licencje zależności (NF-01) | OK | Brak nowych zależności: `package.json`, `Cargo.toml` i lockfile bez zmian w diffie kroku. Kontrola npm zielona (235) |
| Offline (NF-05) | OK | Brak żądań sieciowych. Archiwum jest lokalne (`app_data_dir/recovery/archive`) |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak chmury, kont, współpracy i synchronizacji |

Uwagi brzegowe (niski priorytet, nie dotyczą kryteriów):

| Nr | Obszar | Opis |
|---|---|---|
| U1 | P21 b, komunikat | Gdy `archiveRecovery(true)` się nie powiedzie (`session.ts:358–364` tylko loguje błąd), użytkownik i tak widzi komunikat „Kopia została zachowana w archiwum…”. Kopia zostaje wtedy w `recovery/autosave.tablica` i następny autozapis ją nadpisze. Przy odmowie (`kept` = false) skutek jest ten sam. Dziś to mało prawdopodobne (błąd systemu plików w katalogu danych aplikacji) |
| U2 | P21 b | Gdy `recovery_meta` zwróci błąd wejścia-wyjścia inny niż „brak pliku” (np. brak uprawnień do `autosave.json`), `start()` kończy się bez pytania i bez archiwizacji (`session.ts:126–131`). Kopia zostaje na miejscu i nadpisze ją kolejny autozapis. Przypadek skrajny |
| U3 | P21 a, testy | Nieudany zapis po „Zapisz” sprawdzony testem tylko dla Nowa. „Zapisz z plikiem” sprawdzone tylko dla Nowa. Otwórz i zamknięcie korzystają z tego samego `settleChanges`. Wpięcie `onCloseRequested` bez testu automatycznego (jak w kroku 1.5), sprawdza je test F4 |
| U4 | P21 b | Liczba kopii `kept-` nie ma limitu, zgodnie z decyzją właściciela. Ewentualne sprzątanie ręczne pozostaje poza programem |

## 6. Elementy spoza dokumentacji
Nie znaleziono funkcji spoza dokumentacji i planu. Nowy komunikat `notice.recoveryNewer` realizuje wymóg P21 b („komunikat mówi, że kopia została zachowana”) dla kopii z nowszej wersji. Nazewnictwo archiwum (`autosave-<czas>` i `kept-<czas>` z opisem `.json`) to szczegół techniczny P21 b. Odroczone świadomie i zgodnie z planem: zalecenie 2 (ścieżki `lesson_read`/`lesson_write`, ADR) **przed krokiem 1.13**; dostępność menu Plik ze strzałkami w kroku 1.12.

## 7. Testy ręczne dla właściciela
Środowisko: aplikacja Tauri na Windows 11 (`pnpm tauri dev`, WebView2), Node 26 z `C:\Users\artur\AppData\Local\Programs\nodejs-portable\node-v26.13.0-win-x64`. Katalog odzyskiwania: `%APPDATA%\io.github.arturmwnuk.tablica\recovery`. Te testy zastępują F3, F4 i F5 z raportu kroku 1.5. Pozostałe testy tamtego raportu (F1, F1a, F2, F2a, F3a, F6, Q4, P2, F7–F9) nadal obowiązują.

- [ ] G1 (DAN-01 K4, P21 a, UI-01; Windows): w nowej lekcji narysuj kreskę i naciśnij Ctrl+N → okno systemowe z pytaniem „Lekcja „Lekcja bez nazwy” ma niezapisane zmiany. Czy zapisać te zmiany?” i przyciskami **Zapisz / Nie zapisuj / Anuluj** (teksty polskie niezależnie od języka systemu). „Anuluj” → kreska zostaje. Ponownie Ctrl+N → „Zapisz” → otwiera się okno „Zapisz jako”; zapisz jako `G1` → tablica czyści się, plik `G1.tablica` istnieje.
- [ ] G2 (P21 a; Windows): narysuj kreskę, Ctrl+N → „Zapisz” → w oknie „Zapisz jako” kliknij „Anuluj” → tablica **nie** czyści się, kreska i znacznik niezapisanych zmian zostają. Powtórz z Plik → Otwórz… i z Plik → Ostatnie pliki → `G1.tablica` → w obu przypadkach nic się nie otwiera.
- [ ] G3 (P21 a; Windows): otwórz `G1.tablica`, dorysuj kreskę, Ctrl+O → „Zapisz” → plik zapisuje się bez okna „Zapisz jako” (data modyfikacji `G1.tablica` się zmienia), potem otwiera się okno wyboru pliku. Powtórz z „Nie zapisuj” → otwiera się okno wyboru, a plik `G1.tablica` ma poprzednią datę.
- [ ] G4 (DAN-02 K3, P21 a; Windows): narysuj kreskę w nowej lekcji i zamknij okno (X albo Alt+F4) → pytanie z trzema przyciskami. „Anuluj” → program zostaje. Ponownie X → „Zapisz” → okno „Zapisz jako”; anuluj je → program **zostaje otwarty**. Ponownie X → „Zapisz” → zapisz jako `G4` → program zamyka się, plik istnieje, a przy następnym starcie nie ma pytania o przywrócenie. Ponownie: kreska, X, „Nie zapisuj” → program zamyka się bez zapisu.
- [ ] G5 (P21 a, UI-01; Windows): przełącz język na angielski i powtórz G1 → pytanie po angielsku z przyciskami **Save / Don't save / Cancel**. Każdy przycisk działa jak w G1 (sprawdza rozpoznawanie odpowiedzi okna systemowego dla tekstów angielskich). Esc w tym oknie działa jak „Cancel”.
- [ ] G6 (DAN-02 K3, P21 b; Windows): ustaw autozapis co 1 min, narysuj kreskę, odczekaj ponad minutę, zakończ proces w Menedżerze zadań, uruchom program → pytanie o przywrócenie z nazwą lekcji i datą. Odpowiedz „Nie” → pusta lekcja. W `recovery\archive` jest para `autosave-<liczba>.tablica` i `.json`, a w `recovery` nie ma `autosave.tablica`. Przy następnym starcie pytania nie ma.
- [ ] G7 (P21 b, limit 5; Windows): powtórz G6 jeszcze sześć razy (łącznie 7 odmów) → w `recovery\archive` zostaje dokładnie 5 plików `autosave-….tablica` (najnowszych) i ich `.json`.
- [ ] G8 (P21 b, kopia uszkodzona; Windows): przy działającym autozapisie zakończ proces jak w G6. Przed ponownym uruchomieniem zastąp `recovery\autosave.tablica` dowolnym plikiem tekstowym. Uruchom program i odpowiedz „Tak” → komunikat „Nie można przywrócić autozapisu… kopia jest uszkodzona. Kopia została zachowana w archiwum katalogu odzyskiwania.” Pusta lekcja działa. W `archive` jest `kept-<liczba>.tablica`, który zostaje po kolejnych odmowach z G7.
- [ ] G9 (P21 b, kopia z nowszej wersji; Windows, opcjonalnie): utwórz ZIP z `manifest.json` = `{"format":"tablica","formatVersion":2}` i `document.json` = `{"schemaVersion":5,"layers":[]}`, zapisz go jako `recovery\autosave.tablica` (z `autosave.json` = `{}`) i uruchom program → „Tak” → komunikat o kopii z nowszej wersji programu, zachowanej w archiwum. W `archive` jest `kept-….tablica`.
- [ ] G10 (UI-01, DAN-02; Windows): przy pytaniu o przywrócenie (jak w G6) sprawdź datę. Przy języku programu PL ma format polski (np. `2.12.2026, 18:05:00`). Po przełączeniu na EN i powtórzeniu ma format angielski (np. `12/2/2026, 6:05:00 PM`), niezależnie od języka systemu.
- [ ] G11 (DAN-01 K4; Windows): w nowej lekcji z kreską przytrzymaj Ctrl+S przez 2 s → otwiera się tylko jedno okno zapisu.
- [ ] G12 (DAN-01 K3, P21; Linux, po P12, razem z F9): zapisz lekcję w katalogu na dysku i natychmiast wyłącz zasilanie maszyny wirtualnej albo wykonaj `echo b > /proc/sysrq-trigger` → po ponownym uruchomieniu plik istnieje i się otwiera (`fsync` katalogu). Opcjonalnie powtórz G1–G4 na WebKitGTK (pytanie z trzema przyciskami na GTK).

## 8. Zalecenia
1. **Przed krokiem 1.13 (średni, bez zmian):** zalecenie 2 z raportu kroku 1.5. Ograniczyć ścieżki `lesson_read` i `lesson_write` i zapisać decyzję w ADR. Zapisane w STAN jako decyzja właściciela.
2. **U1 (niski):** jeśli archiwizacja się nie powiedzie, nie pokazywać komunikatu „kopia została zachowana” albo pokazać osobny komunikat. Warto też nie dopuścić do nadpisania kopii, której nie udało się zarchiwizować, przez kolejny autozapis (np. wstrzymać autozapis do czasu decyzji). Do rozważenia przy najbliższym kroku dotykającym plików.
3. **U2 (niski):** przy błędzie odczytu opisu kopii (`recovery_meta`) zarchiwizować kopię jako zachowywaną (`kept`), zamiast zostawiać ją do nadpisania.
4. **U3 (niski):** dopisać test nieudanego zapisu po „Zapisz” przy Otwórz i przy zamknięciu, gdy plik testów sesji będzie zmieniany.
5. **Linux (niski):** po wypchnięciu gałęzi (za zgodą właściciela) sprawdzić zielone zadanie CI na `ubuntu-22.04`, które kompiluje kod `#[cfg(unix)]` z `fsync` katalogu.
6. **UI-01 (niski, poza zakresem kroku):** pytanie o przywrócenie nadal używa `ask` z przyciskami lokalizowanymi przez system. Dla spójności z P21 a można je przenieść na `message` z przyciskami z tłumaczeń, najpóźniej w kroku 1.11 (pełne tłumaczenia).
7. Brak przeszkód dla kroku 1.6. Żadna z uwag go nie blokuje.
