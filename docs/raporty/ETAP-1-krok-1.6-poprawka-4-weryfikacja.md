# Raport weryfikacji: etap 1 krok 1.6-poprawka-4 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-25 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-4, od linii 636) |
| Commit | 0f6003cd92c47e1b8e6288b7041a3e6983dbb833 (zmiany kroku: bbf3c12, test dymny: 5abd655 i ce584c8; kod zawiera też kroki 1.6-poprawka-5 i 1.6-poprawka-6, których ten raport nie ocenia) |
| **Wynik** | **ZALICZONY** |

## 1. Podsumowanie
Usterki U1–U3 są usunięte. Audytor zbudował aplikację Tauri z bieżącego kodu i uruchomił ją na Windows. Zapis, autozapis, przywrócenie po zabiciu procesu i systemowe okna plików działają. Nazwy narzędzi zmieniają język od razu, a wszystkie kontrolki paska mieszczą się w oknie także przy najmniejszym rozmiarze 640 × 400.

Oceny ID w zakresie kroku: **OK 4** (DAN-01, DAN-02, UI-01, UI-02), **CZĘŚCIOWO 0**, **BRAK 0**, **ODSTĘPSTWO 0**. Kontrole z sekcji 2 są zielone z jednym wyjątkiem. `pnpm test:smoke` nie wystartował na tym laptopie, bo sterownik Edge jest w wersji 156, a WebView2 w wersji 159. Te same testy przeszły po wyłączeniu kontroli wersji sterownika, a na Linuksie przechodzą w CI.

Uwagi niskiego priorytetu są w sekcji 6. Nie blokują kolejnych kroków.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell, czyste drzewo robocze. E2e uruchomione osobno od kompilacji Rust. Ponowny `pnpm build:web` dał identyczne pliki, więc e2e sprawdziło bieżący kod.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 351/351 (21 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` | 114/114 (Chromium i WebKit, 1,7 min) |
| Lint Rust | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Build aplikacji | `pnpm tauri build --debug --no-bundle` | OK (2 min 21 s) |
| Test dymny | `pnpm test:smoke` | **Nie wystartował, 0/2** (niezgodny sterownik, niżej) |

### Uruchomienie zbudowanej aplikacji
**Tak, zbudowana aplikacja została uruchomiona.** Plik `src-tauri/target/debug/tablica.exe` nie istniał przed tym buildem. Powstał 2026-12-25 20:56:22, SHA-256 `E8D03F62…B6D0`.

1. **`pnpm test:smoke`: 0/2.** `msedgedriver` nie ma na PATH. Na dysku jest wersja 156.0.4314.58, a WebView2 ma wersję 159.0.4402.78. Po dopisaniu tego sterownika do PATH sesja nie powstała: „This version of Microsoft Edge WebDriver only supports Microsoft Edge version 156”. Zgodnie z poleceniem niczego nie pobrano.
2. **Te same testy dymne z wyłączoną kontrolą wersji: 2/2.** Kopia `smoke.test.mjs` poza repozytorium, uruchomiona przez `node --test`. Zmieniono w niej tylko start: `msedgedriver --disable-build-check` zamiast `tauri-driver`. Treść testów jest bez zmian. Program otworzył lekcję i zapisał kreskę do pliku.
3. **Sonda audytora przez CDP: wszystkie sprawdzenia przeszły** (sekcja 3, oznaczenia T1–T12). Skrypt poza repozytorium, okna systemowe obsługiwane komunikatami Windows. Dwa wcześniejsze przebiegi były niepełne z powodu błędów samej sondy (obsługa okien dialogowych i zmiana rozmiaru okna).

CI na Linuksie: przebieg 51829819707 (commit 427290b) ma wszystkie 5 zadań zielone, a w dzienniku testu dymnego jest 2/2, w tym zapis lekcji. Commit 0f6003c nie jest wypchnięty, więc CI go nie sprawdziło.

### Mutacje (na kopii poza repozytorium)
| Mutacja | Wynik |
|---|---|
| M1: CSP bez `connect-src` | Nie przechodzą 2 testy `tools/tauri-config.test.ts` |
| M2: `https://example.com` w `connect-src` | Nie przechodzą te same 2 testy |
| M3: `ToolBar.svelte` sprzed kroku | Nie przechodzi test nazw narzędzi (Chromium i WebKit) |
| M4: pasek bez `flex-wrap` | Nie przechodzą testy szerokości 1280 i 640 px (oba silniki) |
| M5: `body_bytes` odrzuca JSON | Nie przechodzi `dan_01_dan_02_bytes_are_accepted_raw_and_as_a_json_array` |
| M6: `img-src *` w CSP | **Testy przechodzą**, zob. sekcja 6, pkt 3 |

### Dane właściciela
- **Przed testami:** `%APPDATA%\io.github.arturmwnuk.tablica` nie istniał, więc nie było kopii odzyskiwania do ochrony. W `%LOCALAPPDATA%` było 557 plików; zapisano ich sumy SHA-256 i zrobiono kopię poza repozytorium.
- **W trakcie:** sonda używała osobnego profilu WebView2. Program utworzył katalog `recovery` z autozapisami lekcji testowych.
- **Po testach:** pliki sondy usunięto razem z utworzonym przez nią katalogiem (opis kopii wskazywał katalog roboczy audytora). Porównanie z zapisem początkowym: 0 różnic.

## 3. Zgodność z wymaganiami

### Zakres kroku
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| DAN-01, DAN-02 | Zakres 1: CSP dopuszcza kanał IPC | `src-tauri/tauri.conf.json:24`; test `DAN-01, DAN-02: the content security policy lets the interface reach the file commands` (`tools/tauri-config.test.ts`); M1; T1: zapis w aplikacji bez naruszeń CSP i bez ostrzeżenia o kanale zapasowym | OK | |
| NF-05 | Zakres 1: brak źródeł internetowych | `tauri.conf.json:24`; test `NF-05: the content security policy allows no internet sources`; M2; T2: 24 żądania sieciowe zarejestrowane w ostatniej sesji sondy, wszystkie lokalne | OK | Test nie wykrywa `*`, sekcja 6, pkt 3. |
| DAN-01, DAN-02 | Zakres 1: polecenia zapisu przyjmują bajty także jako tablicę JSON | `src-tauri/src/files.rs:89-103`, użycie `:124-127` i `:131-140`; test `dan_01_dan_02_bytes_are_accepted_raw_and_as_a_json_array` (`:447`); M5; T3: po zablokowaniu kanału surowego zapis, odczyt i autozapis przeszły przez kanał zapasowy | OK | To ta sama droga danych co na Androidzie, ale samego Androida nie sprawdzono (F8). |
| UI-01 (K2) | Zakres 2: nazwy narzędzi zmieniają się od razu | `app/src/components/ToolBar.svelte:12,24,35`; test `UI-01: switching the language changes the tool names at once` (`e2e/shell.spec.ts:66`); M3; T4 | OK | Sonda porównała wszystkie teksty i podpowiedzi strony po zmianie języka ze stroną uruchomioną po angielsku: 0 różnic dla każdego z 7 narzędzi. |
| UI-01, UI-02 | Zakres 3: kontrolki paska w oknie od 640 px | `app/src/components/SettingsBar.svelte:173`, `tauri.conf.json:19`; test `UI-01, UI-02: every control of the bar is within a … px window` (`e2e/shell.spec.ts:83`, 1280 i 640 px, PL i EN); M4; T5: prawdziwe okno 1280 × 800 i 640 × 400 | OK | Sonda co 10 px od 640 do 1920 px, PL i EN, Chromium i WebKit: nic poza oknem. W aplikacji sprawdzono tylko skalowanie 100 % (H30). |
| DAN-01, DAN-02 | Zakres 4: testy kroku | Testy wymienione wyżej; `e2e-app/smoke.test.mjs:73` | OK | Test dymny otwiera lekcję, zapisuje ją i czyta plik z dysku, więc sprawdza kryterium. Powtórzenie 18 testów na Windows potwierdzono częściowo: sonda odtworzyła ich główne scenariusze, nie całe procedury. |

### Kryteria ID (regresja na bieżącym kodzie)
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| DAN-01 | K1: zapis i odczyt zachowują lekcję | `app/src/lib/files/lesson-format.ts:82,191`; test `DAN-01: layers, their settings and numbers, strokes and the view survive save and open`; T6: kreski w pliku o nazwie „Zażółć gęślą”, ponowne otwarcie | OK | Strony, tła, multimedia i notatki dojdą w krokach 1.8, 1.9 i 1.12. |
| DAN-01 | K2: wersja formatu, plik z nowszej wersji | `lesson-format.ts:18-20,55`; testy `DAN-01 K2: a file from a newer version gives a message instead of a crash`, `DAN-01: older schemas are migrated step by step on reading` | OK | Poza zakresem kroku, tylko regresja. |
| DAN-01 | K3: zapis atomowy, uszkodzony plik | `files.rs:21-52`; testy `dan_01_atomic_write_*` i `dan_01_failed_atomic_write_keeps_the_previous_target`, `DAN-01 K3: a damaged file gives a message…`; T7: zapis do pliku tylko do odczytu | OK | T7: komunikat, poprzedni plik bez zmian, brak pliku tymczasowego, następny zapis działa. Uszkodzony plik daje komunikat. |
| DAN-01 | K4: polecenia Plik i skróty | `app/src/lib/files/session.ts:174,206,216,254`; testy `e2e/lesson-file.spec.ts`; T8 | OK | T8: Ctrl+S, Ctrl+Shift+S i Ctrl+O z prawdziwymi oknami, Nowa i Ostatnie pliki z menu, zamknięcie okna z odpowiedzią „Zapisz”. |
| DAN-02 | K1: domyślnie co 2 min, 1–60 min lub wyłączony | `app/src/lib/settings/recent-files.ts:12,21,32`, `session.ts:294,304`; testy `DAN-02 K1: by default the lesson is autosaved every 2 minutes`, `DAN-02 K1, D7: …` (Vitest i e2e); T9 | OK | T9: przy 1 min kopia powstała po 58–60 s, a ustawienie zostało po ponownym uruchomieniu. |
| DAN-02 | K2: osobna kopia (P5) | `session.ts:311`, `files.rs:131`; test `DAN-02 K2, P5: the autosave writes a separate copy…`; T10 | OK | T10: plik lekcji nie zmienił się przy autozapisie, a Zapisz usuwa kopię. |
| DAN-02 | K3: przywrócenie po nieprawidłowym zamknięciu | `session.ts:123`, `files.rs:186,236`; testy `DAN-02 K3: after an improper end the start offers the autosave…`, `dan_02_p21_*`; T11 | OK | T11: po zabiciu procesu „Tak” przywraca lekcję jako niezapisaną, a „Nie” przenosi kopię do `archive`. |
| UI-01 | K1–K3 (infrastruktura) | `app/src/lib/i18n/core.test.ts`, `tools/eslint-rules/no-raw-text.test.ts`, `e2e/shell.spec.ts:52-127` | OK | Całość ID domyka krok 1.11. |
| UI-02 | K1, K2 (infrastruktura) | `app/src/lib/theme/tokens.test.ts`, `e2e/shell.spec.ts:136,144`; T12 | OK | T12: motyw ciemny wybrany w najmniejszym oknie aplikacji. Całość ID domyka krok 1.11. |

**Status w MACIERZ:** ZAIMPL. dla DAN-01 i DAN-02 oraz W TOKU dla UI-01 i UI-02 są uzasadnione.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-6) | Vitest 351/351, e2e 114/114, cargo 13/13 | Bez regresji. Kroki 1.6-poprawka-5 i 1.6-poprawka-6 nie zmieniły plików programu z kroku 4 i niczego w nim nie psują. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Pasek bierze narzędzia i klucze nazw z rejestru wtyczek (`ToolBar.svelte:22-25`). Reguła importów w lint zielona. |
| Izolacja warstw (WAR-06) | OK | Krok nie zmienia dostępu do warstw. |
| Brak tekstów UI na sztywno (UI-01) | OK | Lint zielony. Krok nie dodaje tekstów interfejsu. |
| Wspólny mechanizm cofania (DAN-03) | OK | Krok nie dodaje operacji na dokumencie. |
| Leniwe ładowanie (NF-03) | OK | Moduł formatu pozostaje osobnym plikiem (15 kB). |
| Licencje zależności (NF-01) | OK | Nowa zależność tylko testowa: `serde_json` (MIT OR Apache-2.0), była już w `Cargo.lock`. |
| Offline (NF-05) | OK | T2, M2. |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
Nowych funkcji spoza planu nie ma. Uwagi, wszystkie niskiego priorytetu:

1. **Tablica może się przesunąć po pierwszej kresce (skutek zawijania paska).** Przy niektórych szerokościach okna znak niezapisanych zmian dodaje paskowi wiersz i tablica schodzi o około 30 px. W Chromium po polsku stało się tak przy 770 px i 1780 px, w WebKit przy 800 px i 1830 px. W domyślnym oknie 1280 px z lekcją bez nazwy się to nie dzieje. Przy innych nazwach lekcji szerokości będą inne. Danych to nie zmienia: przesunięcie następuje po zakończeniu kreski.
2. **Menu Plik wystaje poza najmniejsze okno.** Przy 10 ostatnich plikach w oknie 640 × 400 menu kończy się na 427 px (Chromium), więc ostatnia pozycja jest ucięta. To nie jest kontrolka paska i nie wynika z tego kroku.
3. **Test CSP nie pilnuje wszystkich dyrektyw.** `img-src *` przechodzi (M6). Obecna konfiguracja jest poprawna.
4. **Test dymny nie wykryje powrotu samego błędu CSP.** Zapis przejdzie wtedy kanałem JSON (T3). Pilnuje tego tylko `tools/tauri-config.test.ts`, co wystarcza (M1).
5. **Kanał JSON na Androidzie** przesyła każdy bajt jako liczbę w tekście. Przy dużych lekcjach z wideo (krok 1.9) może to być wolne. Nie zmierzono.

## 7. Testy ręczne dla właściciela
Windows (WebView2), aplikacja zbudowana z gałęzi `etap-1`. Numeracja kontynuuje H28.

- [ ] H29 (DAN-01, DAN-02, Windows, wersja wydaniowa): zbuduj i zainstaluj program (`pnpm tauri build`), narysuj kilka kresek, Ctrl+S, podaj nazwę z polskimi literami. Zamknij program, uruchom, otwórz lekcję z „Ostatnich plików”. → Brak komunikatu o błędzie zapisu, kreski są w lekcji. (Audytor sprawdził tylko wersję debug.)
- [ ] H30 (UI-01, UI-02, Windows): ustaw skalowanie ekranu 125 % lub 150 %, uruchom program i zmniejsz okno do najmniejszego rozmiaru. Zmień język i motyw. → Wszystkie kontrolki paska są widoczne i klikalne, nazwy narzędzi zmieniają się od razu.
- [ ] H31 (UI-01, ocena wygody, Windows): w nowej lekcji zwężaj okno, aż ostatnia kontrolka paska przejdzie do następnego wiersza, potem poszerz je o kilka pikseli, żeby wróciła. Narysuj kreskę. → Obecnie tablica może się przesunąć w dół o jeden wiersz paska. Oceń, czy to przeszkadza przed krokiem 1.12.
- [ ] H32 (DAN-01 K4, ocena wygody, Windows): otwórz kolejno 10 różnych lekcji, zmniejsz okno do najmniejszego rozmiaru i otwórz menu Plik. → Obecnie ostatnia pozycja jest ucięta. Oceń, czy to przeszkadza.
- Otwarte z poprzednich raportów: F8 (zapis na Androidzie, ryzyko `content://`), F9 i G12 (Linux: okna systemowe, autozapis, zanik zasilania), H24–H28.

## 8. Zalecenia
1. **(Niski, środowisko)** Zaktualizować `msedgedriver` na laptopie do wersji zgodnej z WebView2 (dziś 159) i dodać go do PATH, żeby `pnpm test:smoke` działał lokalnie. Wymaga zgody właściciela na pobranie.
2. **(Niski, krok 1.12)** W docelowym układzie paska zadbać, żeby nazwa lekcji i znak niezapisanych zmian nie zmieniały wysokości paska, a menu Plik przewijało się w niskim oknie.
3. **(Niski)** Rozszerzyć test CSP o dokładne porównanie wszystkich dyrektyw, najpóźniej w kroku 1.10, gdy dojdą źródła YouTube.
4. **(Średni, po P12)** Wykonać F8 na Androidzie. Obsługa JSON usuwa jedną przeszkodę, ale zapis do adresów `content://` nadal nie jest sprawdzony. Przy kroku 1.9 zmierzyć tam zapis dużej lekcji.
