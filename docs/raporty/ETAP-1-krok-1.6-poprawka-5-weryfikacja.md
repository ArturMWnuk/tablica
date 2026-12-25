# Raport weryfikacji: etap 1 krok 1.6-poprawka-5 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-25 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-5, od linii 643; decyzja P24) |
| Commit | 0f6003cd92c47e1b8e6288b7041a3e6983dbb833 (zmiany kroku: 427290b; kod zawiera też krok 1.6-poprawka-6, którego ten raport nie ocenia) |
| **Wynik** | **ZALICZONY** |

## 1. Podsumowanie
Laser działa na zablokowanej warstwie rysunkowej, a na ukrytej nie. Blokada nadal chroni dane: pozostałe sześć narzędzi nic na niej nie robi, a polecenie narzędzia zgłoszonego jako `readOnly` jest odrzucane. Audytor potwierdził działanie lasera i pozostałych narzędzi także w zbudowanej aplikacji Tauri na Windows. Odrzucenie polecenia sprawdzają testy jednostkowe.

Oceny ID w zakresie kroku: **OK 3** (RYS-12, WAR-03, WAR-12), **CZĘŚCIOWO 0**, **BRAK 0**, **ODSTĘPSTWO 0**. RYS-12 K2 jest poza zakresem: domyka go krok 1.12 (P22). Kontrole są zielone z jednym wyjątkiem: `pnpm test:smoke` nie wystartował, bo na laptopie nie ma `msedgedriver` na PATH.

Uwagi niskiego priorytetu są w sekcji 6. Najważniejsza to test e2e, który nie zauważyłby lasera bez śladu (sam punkt pod wskaźnikiem).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell. E2e uruchomione osobno od kompilacji Rust. Ponowny `pnpm build:web` dał pliki identyczne z `app/dist`.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 351/351 (21 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK, 7 plików, 0 różnic |
| Testy e2e | `pnpm test:e2e` | 114/114 (Chromium i WebKit, 1,7 min) |
| Lint Rust | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Test dymny | `pnpm test:smoke` | **Nie wystartował, 0/2** (brak `msedgedriver` na PATH) |

CI: przebieg 51829819707 dla commita 427290b ma wszystkie 5 zadań zielone, w tym test dymny na Linuksie. Commit 0f6003c nie jest wypchnięty, więc CI go nie sprawdziło.

### Zbudowana aplikacja
**Uruchomiono ją i sprawdzono w niej kryteria kroku: 25/25 sprawdzeń.**

- **Który program:** `src-tauri/target/debug/tablica.exe` z 2026-12-25 20:56:22, SHA-256 `E8D03F62…B6D0`. Nie budowano go ponownie, bo odpowiada bieżącemu kodowi. Skrypt pobrany z działającego programu jest identyczny z `app/dist/assets/index-CKbfQPxk.js` (skrót `0e332924ace2`), a `src-tauri` nie zmienił się od commita bbf3c12.
- **Jak:** skrypt audytora poza repozytorium (`node app-probe.mjs`) uruchomił program z osobnym profilem WebView2 i sterował nim przez CDP, bez `msedgedriver`. WebView2 159.
- **Pierwszy przebieg: 23/25.** Oba niepowodzenia były błędami sondy: źle dobrany próg krycia śladu i ostrzeżenia wywołane odczytem pikseli przez samą sondę. Po poprawieniu sondy (pomiar całego przebiegu zanikania, pominięcie tego jednego ostrzeżenia) 25/25.

| Nr | Sprawdzone w aplikacji | Wynik |
|---|---|---|
| T1 | Laser myszą na zablokowanej warstwie | Ślad wzdłuż całej drogi wskaźnika |
| T2 | Zanikanie | Krycie maleje w każdym z 13 pomiarów, ślad znika najpóźniej 2,03 s po puszczeniu przycisku |
| T3 | Lekcja po użyciu lasera | Brak znaku niezapisanych zmian; plik zapisany przed laserem i po nim ma tę samą treść (poza położeniem widoku) |
| T4 | Pióro, zakreślacz, gumka, zaznaczanie, lasso, tekst na zablokowanej warstwie | Każde: przeciągnięcie, kliknięcie i Delete bez skutku |
| T5 | Rysik symulowany | Laser działa, a końcówka gumki nic nie usuwa i po niej wraca laser |
| T6 | Ukryta warstwa, zablokowana i odblokowana | Brak śladu |
| T7 | Powiększony widok; lekcja otwarta ponownie z zapisaną blokadą, interfejs po angielsku | Laser działa |
| T8 | Ctrl+Z przy zablokowanej warstwie; odblokowanie | Cofanie wstrzymane z komunikatem; po odblokowaniu pióro rysuje |

**Czego nie sprawdzono w aplikacji:**
- odrzucenia polecenia narzędzia `readOnly`, bo żadna wtyczka w programie takiego nie wysyła (sprawdzają to testy jednostkowe),
- prawdziwego rysika i ekranu dotykowego,
- wersji wydaniowej z instalatora,
- Linuksa i Androida.

### Mutacje (na kopii poza repozytorium)
Vitest: 324 testy z `app/src`, `packages` i `tools/api-docs.test.ts`.

| Mutacja | Wynik |
|---|---|
| M1: rdzeń pomija `readOnly` (zachowanie sprzed kroku) | Nie przechodzą 3 testy Vitest i test e2e kroku (oba silniki) |
| M2: brak blokady dla narzędzi | Nie przechodzą 2 testy |
| M3: polecenia narzędzia `readOnly` omijają blokadę | Nie przechodzi `WAR-03: a command of a read-only tool is ignored on a locked layer` |
| M4: `readOnly` działa też na ukrytej warstwie | Nie przechodzi test RYS-12 z ukrytą warstwą |
| M5: laser bez `readOnly` | Nie przechodzą 2 testy |
| M6: gumka z `readOnly` | Nie przechodzi `WAR-03: the laser is the only drawing tool…` |
| M7: wersja API nadal 1.2.0 | Nie przechodzi 118 testów |
| M8: referencja niezgodna z typami | Nie przechodzi `tools/api-docs.test.ts` |
| M9: `readOnly` usunięte z przewodnika | **Testy przechodzą**, sekcja 6, pkt 3 |
| M10: na zablokowanej warstwie laser dostaje tylko naciśnięcie, bez ruchu | **Testy przechodzą** (Vitest i e2e kroku), sekcja 6, pkt 1 |

### Dane właściciela
- **Przed testami:** `%APPDATA%\io.github.arturmwnuk.tablica` nie istniał. W `%LOCALAPPDATA%` było 557 plików: zapisano ich sumy SHA-256 i zrobiono kopię poza repozytorium.
- **Po testach:** 557 plików, 0 różnic. Katalog w `%APPDATA%` nie powstał. Niczego nie trzeba było przywracać.

## 3. Zgodność z wymaganiami

### Zakres kroku
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-12 | Zakres 1: laser działa na zablokowanej warstwie i zostawia ślad | `app/src/lib/core/board.ts:544`, `packages/layer-drawing/src/index.ts:117-123`; testy `RYS-12: the laser works on a locked layer and changes nothing; not on a hidden one` (`editing.test.ts:293`) i `RYS-12: the laser works on a locked drawing layer, the pen does not` (`e2e/editing.spec.ts:259`); M1, M5; T1, T2, T5, T7 | OK | Test e2e nie sprawdza samego śladu (M10). Ślad i zanikanie potwierdziły sondy w aplikacji oraz w Chromium i WebKit. |
| RYS-12 | Zakres 1: na ukrytej warstwie laser nie działa | `board.ts:544`; test jak wyżej (warstwa zablokowana i odblokowana); M4; T6 | OK | |
| RYS-12 (K1) | Dokument i historia bez zmian | `packages/layer-drawing/src/editing.ts:106-126` (laser nie wysyła poleceń); testy `editing.test.ts:293` i `:263`; T3 | OK | |
| WAR-12 | Zakres 2: narzędzie samo zgłasza, że nic nie zmienia; rdzeń nie zna lasera | `packages/plugin-api/src/plugin.ts:173-179`, `board.ts:544`; test `WAR-12: the core and the plugin API do not import concrete layers` | OK | W rdzeniu i komponentach nie ma nazwy lasera ani warstwy rysunkowej. |
| WAR-12 | Zakres 2: rozszerzenie zgodne wstecz, nowa wersja API | `packages/plugin-api/src/version.ts:8`; test `WAR-12: plugins written for API 1.0.0 to 1.2.0 keep working on the current API 1.3.0`; M7 | OK | Pole jest opcjonalne. Wtyczka testowa dla API 1.0.0 działa bez zmian. |
| WAR-12 | Zakres 2: opis w `docs/api` | `README.md:3,21`, `jak-napisac-warstwe.md:120,166,206`, `referencja/interfaces/ToolDefinition.md:42-52`; test `WAR-12: reference documentation is generated from the current types`; M8 | OK | Opis zgodny z działaniem programu. |
| WAR-03 (K1) | Zakres 3: polecenie na zablokowanej warstwie jest odrzucane, także od narzędzia `readOnly` | `board.ts:423`; test `WAR-03: a command of a read-only tool is ignored on a locked layer` (`editing.test.ts:323`); M3 | OK | Sonda audytora: odrzucane jest też polecenie z `deactivate()` i przez zachowany uchwyt. |
| WAR-03 (K1) | Testy: każde inne narzędzie na zablokowanej warstwie nic nie robi | `board.ts:544`; testy `WAR-03: the laser is the only drawing tool that gets events on a locked layer` (`editing.test.ts:313`) i `WAR-03: %s does not change a locked layer and records nothing` (`editing.test.ts:710`, `drawing.test.ts:161`); M2, M6; T4 | OK | Test w `editing.test.ts:313` bierze listę z rejestru, więc obejmie też narzędzia z kroku 1.7. |

### Kryteria ID (regresja na bieżącym kodzie)
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-12 | K1: ślad zanika płynnie w czasie D1, bez śladu w dokumencie i historii | `packages/layer-drawing/src/laser.ts:22-25,59-71`, `view.ts:218-275`; testy `RYS-12: the trail fades out linearly within D1 (2 s)`, `RYS-12: the laser draws nothing on the board and records no undo step`; T2 | OK | Rzadki wyjątek: sekcja 6, pkt 2. |
| RYS-12 | K2: tryb prezentacji i dwa monitory | Brak implementacji zgodnie z planem | Poza zakresem | Domknięcie w kroku 1.12 (P22). |
| WAR-03 | K1: ochrona zablokowanej warstwy | Dowody wyżej; `history-layers.test.ts:288,305,469,614`; T8 | OK | |
| WAR-03 | K2: panel pokazuje blokadę, stan w lekcji | `LayersPanel.svelte:202`; test `WAR-03: the lock is shown on the layer and saved in the lesson; it is not undone (D12)`; T7 | OK | |
| WAR-12 | K1–K4 w wersji v1 | `tools/api-docs.test.ts`, `tools/eslint-rules/boundaries.test.ts`, `app/src/composition/layers.test.ts:409-541` | OK | Dokumentację końcową domyka krok 1.13. |

**Status w MACIERZ:** ZAIMPL. dla WAR-03 oraz W TOKU dla RYS-12 i WAR-12 są uzasadnione.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-6) | Vitest 351/351, e2e 114/114, cargo 13/13 | Bez regresji. Krok 1.6-poprawka-6 nie zmienił warunków z kroku 5 (`board.ts:423,544`) i niczego w nim nie psuje. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Rdzeń czyta tylko pole `readOnly` z definicji narzędzia. |
| Izolacja warstw (WAR-06) | OK | Narzędzie nadal dostaje tylko aktywną warstwę swojego typu. Sonda z dwiema warstwami rysunkowymi: ślad powstaje na aktywnej. |
| Brak tekstów UI na sztywno (UI-01) | OK | Lint zielony. Krok nie dodaje tekstów. |
| Wspólny mechanizm cofania (DAN-03) | OK | Krok nie dodaje operacji na dokumencie. |
| Leniwe ładowanie (NF-03) | OK | Bez zmian. Wtyczki są osobnymi plikami. |
| Licencje zależności (NF-01) | OK | Brak nowych zależności. |
| Offline (NF-05) | OK | Krok nie dodaje dostępu do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
Nowych funkcji spoza planu nie ma. Uwagi, wszystkie niskiego priorytetu:

1. **Test e2e kroku nie pilnuje śladu lasera.** Mierzy piksele przy wciśniętym przycisku, a wtedy wystarcza sam punkt pod wskaźnikiem. Gdyby laser na zablokowanej warstwie przestał dostawać ruch wskaźnika, żaden test by tego nie zauważył (M10). Dziś działa to poprawnie.
2. **Po ukryciu warstwy w trakcie świecenia laserem zostaje czerwona kropka.** Gdy warstwę ukryje się przy wciśniętym przycisku, a potem pokaże, kropka nie znika sama. Usuwa ją dopiero następne użycie lasera. Odtworzone w Chromium i WebKit, nie w aplikacji Tauri. To wada sprzed tego kroku: warunek ukrytej warstwy i kod lasera są takie same jak przed nim. Danych lekcji nie zmienia. Zablokowanie warstwy w trakcie świecenia po tym kroku już tego nie powoduje.
3. **Test przewodnika nie sprawdza `readOnly`.** Usunięcie opisu z `jak-napisac-warstwe.md` nie zatrzyma testów (M9). Obecny opis jest poprawny.
4. **Ślad ma ciemniejsze miejsca na łączeniach odcinków,** bo półprzezroczyste odcinki zachodzą na siebie. Widać to na zrzucie z aplikacji. Tak było już w kroku 1.6.

## 7. Testy ręczne dla właściciela
Windows (WebView2), aplikacja zbudowana z gałęzi `etap-1`, chyba że zaznaczono inaczej. Numeracja kontynuuje H32.

- [ ] H33 (RYS-12, WAR-03, Windows): narysuj kreskę, zablokuj warstwę „Rysunek” kłódką w panelu warstw, wybierz „Laser” i zakreśl nim kreskę. Potem spróbuj pióra, gumki i tekstu. → Ślad lasera jest widoczny i znika po około 2 s, kreska zostaje bez zmian, pozostałe narzędzia nic nie robią.
- [ ] H34 (RYS-12, WAR-03, Windows, tablet Wacom): jak H33, ale prawdziwym rysikiem. Dotknij też kreski końcówką gumki. → Laser działa, gumka nic nie usuwa.
- [ ] H35 (RYS-12, WAR-03, Linux i Android; po P12): jak H33, na Androidzie palcem i rysikiem. → Jak w H33.
- [ ] H36 (RYS-12, ocena wady z sekcji 6, pkt 2, Windows): wybierz „Laser”, przytrzymaj przycisk myszy na tablicy. Nie puszczając go, naciskaj Tab, aż zaznaczy się ikona oka warstwy „Rysunek”, i naciśnij Enter. Puść przycisk myszy, naciśnij Enter ponownie i odczekaj 3 s. → Oczekiwane: na tablicy nic nie zostaje. Obecnie zostaje czerwona kropka do następnego użycia lasera.
- Otwarte z poprzednich raportów i związane z laserem: ocena płynności na oko (H5), H13 (Linux), H14 (tryb prezentacji i dwa monitory, po kroku 1.12). Pozostałe otwarte: H24–H32.

## 8. Zalecenia
1. **(Niski, najlepiej w kroku 1.7)** Wzmocnić test e2e lasera na zablokowanej warstwie: sprawdzać piksele wzdłuż drogi wskaźnika i zniknięcie śladu po około 2 s.
2. **(Niski, najpóźniej w kroku 1.12)** Kończyć pracę lasera, gdy jego warstwa przestaje przyjmować wejście, np. przez `deactivate()`, i dodać test ukrycia warstwy w trakcie gestu. W trybie prezentacji pozostawiona kropka byłaby widoczna dla uczniów.
3. **(Niski)** Dopisać `readOnly` i `deactivate` do listy tematów w teście przewodnika (`tools/api-docs.test.ts`).
4. **(Niski, krok 1.12)** Rysować ślad lasera bez ciemniejszych łączeń, jeśli właściciel uzna je przy H5 lub H33 za przeszkadzające.
5. **(Środowisko, wymaga zgody właściciela na pobranie)** Zainstalować `msedgedriver` zgodny z WebView2 159, żeby `pnpm test:smoke` działał na laptopie.
