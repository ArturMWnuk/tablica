# Raport weryfikacji: etap 1 krok 1.7-poprawka (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-26 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4 „Krok 1.7-poprawka”, kryteria RYS-09, RYS-10, RYS-11, RYS-14) |
| Commit | df07be75cb9dc4506b3908da18aec5a601b78c82 (kod kroku: f29e892, poprzedni stan: c89b17c; df07be7 zmienia tylko `docs/`) |
| **Wynik** | **ZALICZONY** |

## 1. Podsumowanie
Usterki U1, U2 i U3 z raportu `docs/raporty/ETAP-1-krok-1.7-weryfikacja.md` są usunięte. Audytor odtworzył każdą z nich na poprzedniej wersji kodu i potwierdził, że na obecnej nie występuje. Wszystkie uruchomione kontrole są zielone, regresji nie znaleziono.

Oceny ID: **OK 4** (RYS-09, RYS-10, RYS-11, RYS-14), **CZĘŚCIOWO 0**, **BRAK 0**, **ODSTĘPSTWO 0**.

Status ZAIMPL. dla RYS-10 i RYS-11 w MACIERZ jest teraz uzasadniony.

Znaleziono trzy drobne usterki poza zakresem planu (sekcja 6). Dwie istniały już w kroku 1.7, trzecia (N3) jest skutkiem ubocznym tej poprawki. Żadna nie narusza kryteriów kroku.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0, PowerShell, osobny worktree. E2e uruchomiono po buildzie, bez innej ciężkiej pracy.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 393 pliki, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 455/455 (25 plików); powtórzone na końcu po wyczyszczeniu pamięci podręcznej: 455/455 |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` | 150/150 (Chromium i WebKit, 1,9 min), bez powtórek, NF-04 i laser zielone w obu |
| Nowe testy e2e, 5 powtórzeń | `playwright test shapes -g "without Enter and Tab\|interrupted turn" --repeat-each=5` | 60/60 |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Test dymny | `pnpm test:smoke` | **Pominięto** |

Testu dymnego nie uruchomiono zgodnie ze zleceniem, bo steruje programem właściciela. Audytor nie sprawdzał więc kroku w aplikacji Tauri. CI też nie sprawdziło tego kodu: bieżąca gałąź ma 12 commitów, których nie ma w lokalnej kopii `origin/etap-1`.

### Odtworzenie usterek na poprzedniej wersji
Pięć zmienionych plików źródłowych podmieniono w pamięci na wersję z c89b17c i uruchomiono nowe testy.

| Zestaw | Wynik na starym kodzie | Wynik na obecnym |
|---|---|---|
| Nowe testy Vitest (4) | Nie przechodzą wszystkie 4 | 4/4 |
| Nowe testy e2e (6 × 2 silniki) | Nie przechodzi wszystkie 12 | 12/12 |

### Mutacje
Zmiany wprowadzano w pamięci, pliki repozytorium pozostały bez zmian. Uruchamiano 339 testów Vitest (14 plików z `app/src/composition` i `packages`), a dla M5, M8 i M9 osiem testów e2e pól panelu na osobnym buildzie.

| Mutacja | Testy projektu |
|---|---|
| M1: schowanie cyrkla zeruje ruch bez czyszczenia podglądu | Nie przechodzi 1 test Vitest |
| M2: podgląd czyszczony na nowej aktywnej warstwie | Nie przechodzi 1 test Vitest |
| M3: `hold()` nic nie robi | Nie przechodzi 1 test Vitest |
| M4: `letGo()` nic nie robi | Nie przechodzi 1 test Vitest |
| M5: `letGo()` tylko po przerwaniu, nie po puszczeniu | Vitest przechodzi, **e2e: nie przechodzą 4 z 8** |
| M6: `letGo()` tylko po puszczeniu, nie po przerwaniu | Nie przechodzi 1 test Vitest |
| M7: fokus traci też edytor tekstu na tablicy | Nie przechodzi 1 test Vitest |
| M8: naciśnięcie tablicy nie kończy edycji pola | Nie przechodzi 8 z 8 testów e2e |
| M9: edycja pola kończy się po naciśnięciu, nie przed nim | Nie przechodzą 4 z 8 testów e2e (oś liczbowa) |

### Sondy audytora (usunięte po użyciu)
- **Vitest, 29 testów:** 11 dróg przerwania łuku, 10 dróg przerwania przedziału i dotyk z drugim palcem lub rysikiem, zmiany osi w trakcie przeciągania, edytor tekstu po przerwanym obrocie.
- **Test losowy (13 s):** 150 przebiegów po 25 operacji. W każdym przeciąganiu Delete, Backspace i Ctrl+Z nic nie zmieniły, 1083 usunięcia po przeciąganiu zadziałały, a pełne cofnięcie i ponowienie wracało do tego samego stanu.
- **Przeglądarki, 33 scenariusze × 2 silniki:** opisane w sekcji 3.

## 3. Zgodność z wymaganiami
Skróty testów: `N` = `app/src/composition/input.test.ts`, `I` = `app/src/composition/instruments.test.ts`, `M` = `app/src/composition/math-objects.test.ts`, `E` = `e2e/shapes.spec.ts`. Pliki implementacji bez ścieżki leżą w `packages/layer-drawing/src/`. Wymienione testy przeszły w uruchomieniu audytora.

### Kryteria
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-10 | K1 zakres i opisy osi (U1) | `app/src/lib/ui/focus.ts:52`, `app/src/components/Board.svelte:50`; `E:321` „the value of drawing-axes-xmax counts when the board is clicked”, to samo dla `drawing-axes-label-x`; `N:463`; M8 | OK | Pozostałe pola (x od, y od, y do, opis Y) sprawdzone sondą w obu silnikach. |
| RYS-11 | K1 zakres i krok (U1) | j.w.; `E:321` dla `drawing-line-max` i `drawing-line-step`; M8, M9 | OK | Pole „od” sprawdzone sondą. |
| RYS-11 | K2 przedziały (U3) | `math-tool.ts:130`, `:155`, `selection.ts:143`, `:148`, `:185`; `M:268` „Delete while an interval is dragged does nothing; the interval is one step”; M3–M6 | OK | Powtórzone sondą w Chromium i WebKit. |
| RYS-09 | K2 łuk (U2) | `instrument-tool.ts:35`, `:74`, `:149`, `:240`; `I:521` „hiding the compass / changing the active layer during a turn leaves no trace of the arc”; `E:271` (oba warianty); M1, M2 | OK | Zwykły łuk i okrąg bez zmian: `I:457` i pozostałe testy RYS-09. |
| RYS-14 | K2 usuwanie | `selection.ts:185`; `M:268`, `E:321` (na końcu Delete usuwa zaznaczony obiekt) | OK | Klawisze Delete i Backspace oraz przycisk panelu. |
| RYS-14 | K3 jeden krok cofania | `math-tool.ts:168`; `M:268` | OK | |

### Punkty planu i wymienione w nim testy
| Punkt planu | Dowód | Wynik |
|---|---|---|
| U1: wartość obowiązuje bez Enter i Tab, przed wstawieniem i przy zaznaczonym obiekcie | `E:321` sprawdza obie sytuacje dla 4 pól | OK |
| U1: Delete działa potem na zaznaczony obiekt | `E:321`, ostatnia część | OK |
| U1: rozwiązanie w rdzeniu bez wiedzy o warstwach | `focus.ts:52` rozpoznaje tylko pole tekstowe i jego położenie | OK |
| U2: schowanie cyrkla i zmiana warstwy bez śladu na ekranie, w lekcji i historii | `I:521`, `E:271` | OK |
| U3: Delete nic nie robi, przedział to jeden krok | `M:268` | OK |
| Test ręczny H50 | Właściciel potwierdził pole „x do” układu współrzędnych | Część o osi liczbowej otwarta (H57) |

### Sprawdzone przypadki brzegowe
Wszystkie przypadki U1 dały ten sam wynik w Chromium i WebKit.

**U1:**
- **Edytor tekstu otwarty, fokus w polu panelu:** kliknięcie zapisuje tekst jeden raz, a wartość pola działa.
- **Rozmiar tekstu wpisany w trakcie pisania:** działa też bez Enter. Przed poprawką ginął: po wpisaniu 60 tekst zapisywał się w rozmiarze 32. Raport kroku 1.7 (U1, „Potwierdzenie”) błędnie podawał, że to pole działa.
- **Kod hex, limit cofania, odstęp autozapisu:** wartość działa od razu, a niepoprawna wraca do dozwolonej tak jak po Enter.
- **Wartość niepoprawna („abc”, −20):** obiekt wstawia się ze starym zakresem, a pole do niego wraca. Przy zaznaczonym obiekcie wpis zostaje i jest oznaczony na czerwono.
- **Środkowy i prawy przycisk, rysik, jego przycisk boczny, palec:** każde naciśnięcie zatwierdza wartość.
- **Przeciągnięcie zaznaczonego układu od razu po wpisaniu:** są dwa kroki historii, najpierw zakres, potem przesunięcie. Żaden nie ginie.
- **Kliknięcie pustego miejsca przy zaznaczonym układzie:** zmienia go i wstawia drugi z nowym zakresem, w dwóch krokach. Tak samo jest po Enter.
- **Spacja (WEJ-04):** po kliknięciu tablicy Spacja z przeciągnięciem przesuwa widok. Przed poprawką trafiała do pola.

**U2:** łuk znika po zmianie narzędzia, zablokowaniu, ukryciu i usunięciu warstwy, dodaniu warstwy, otwarciu lekcji, schowaniu innego przyrządu, przerwaniu ruchu i przyłożeniu rysika. Do lekcji nic nie trafia.

**U3:** Delete działa ponownie po puszczeniu, przerwaniu, zmianie narzędzia, zablokowaniu, ukryciu i dodaniu warstwy, otwarciu lekcji, poleceniu Plik oraz po utracie zdarzenia puszczenia.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.7) | Vitest 455/455, e2e 150/150, cargo 13/13 | Bez regresji |

Krok tylko dodaje testy: 4 w Vitest i 12 w e2e. Żadnego istniejącego nie zmieniono.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `focus.ts` i `Board.svelte` nie importują ani nie wymieniają warstw; API wtyczek bez zmian. |
| Izolacja warstw (WAR-06) | OK | Przerwany ruch czyści tylko warstwę, na której się zaczął. |
| Brak tekstów UI na sztywno (UI-01) | OK | Krok nie dodaje tekstów. |
| Wspólny mechanizm cofania (DAN-03) | OK | Zmiany lekcji nadal idą przez `layer.execute`. |
| Leniwe ładowanie (NF-03) | OK | Skrypt warstwy rysunkowej osobny (77,6 kB). |
| Licencje zależności (NF-01) | OK | Brak nowych zależności, `pnpm-lock.yaml` bez zmian. |
| Offline (NF-05) | OK | Krok nie dodaje dostępu do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

## 6. Elementy spoza dokumentacji i usterki
Nie znaleziono funkcji spoza planu. Zmiana obejmuje wszystkie pola tekstowe poza tablicą, na co plan pozwala. Usterki U4–U7 z poprzedniego raportu są poza zakresem i pozostają otwarte.

### N1. Zmiana osi z klawiatury w trakcie przeciągania ginie (priorytet niski, RYS-11 K2, DAN-03; sprzed tego kroku)
- **Kroki:** wstaw oś liczbową i zacznij przeciągać po niej przedział. Nie puszczając przycisku, klawiszem Tab przejdź do pola „do”, wpisz 20 i naciśnij Enter. Puść przycisk.
- **Wynik:** po Enter oś ma zakres do 20, a po puszczeniu wraca do 10. W historii zostaje krok ze zmianą zakresu, której nie widać.
- **Inne warianty:** tak samo ginie usunięcie oznaczenia (×) i dodanie go przyciskiem oraz te same zmiany w trakcie przesuwania osi narzędziem zaznaczania.
- **Przyczyna:** puszczenie zapisuje całą zawartość warstwy z chwili naciśnięcia (`math-tool.ts:168`, `selection.ts:369`). U3 usunięto tylko dla Delete.
- **Potwierdzenie:** zmiana zakresu w Chromium, WebKit i Vitest, pozostałe warianty w Vitest. Zmiana zakresu ginie też na kodzie z c89b17c.

### N2. Przerwany obrót cyrkla otwiera pole tekstowe (priorytet niski, RYS-09, RYS-13; sprzed tego kroku)
- **Kroki:** wybierz narzędzie „Tekst” i włącz cyrkiel. Klawiszem Tab przejdź do przycisku „Cyrkiel”, zacznij obracać cyrkiel myszą, naciśnij Enter i puść przycisk.
- **Wynik:** łuk znika, ale w miejscu puszczenia otwiera się puste pole tekstowe. Tak samo po schowaniu linijki w trakcie obrotu i po zmianie narzędzia na „Tekst”. Do lekcji nic nie trafia.
- **Przyczyna:** po przerwaniu ruchu dalsze zdarzenia dostaje aktywne narzędzie (`instrument-tool.ts:111`), a narzędzie tekstowe reaguje na samo puszczenie (`text-tool.ts:53`).
- **Potwierdzenie:** Chromium, WebKit (schowanie cyrkla i linijki) i Vitest (schowanie cyrkla, zmiana narzędzia), także na kodzie z c89b17c.

### N3. Dłoń odrzucana przy rysiku kończy pisanie w polu (priorytet niski, WEJ-06; powstało w tym kroku)
- **Kroki:** trzymaj rysik nad tablicą, zacznij wpisywać „15” w polu „x do” i po cyfrze 1 oprzyj dłoń o tablicę.
- **Wynik:** pole traci fokus, a niepełna wartość zostaje zatwierdzona. Dłoń niczego nie rysuje, więc kryterium WEJ-06 K1 jest spełnione.
- **Przyczyna:** `Board.svelte:50` kończy edycję, zanim `input-router.ts:354` rozpozna dłoń.
- **Potwierdzenie:** symulowane zdarzenia w Chromium i WebKit, z wartością „5”. Na prawdziwym tablecie niesprawdzone (H60).

### Uwaga o testach
Test `M:268` nie sprawdza Delete od razu po zakończonym przedziale (M5). Wykrywa to dopiero test e2e osi liczbowej.

## 7. Testy ręczne dla właściciela
Aplikacja zbudowana z gałęzi `etap-1`. Numeracja kontynuuje H56. Plan nie ma w tym kroku kryteriów [R].

- [ ] H57 (RYS-11, Windows; reszta H50): wybierz „Oś liczbowa”, w polu „do” wpisz 5 i **od razu kliknij tablicę**. Przy zaznaczonej osi wpisz krok 2 i kliknij oś. → Oś ma zakres do 5, potem podziałkę co 2, a kliknięcie dodaje też punkt. Delete usuwa oś.
- [ ] H58 (RYS-11, RYS-14, Windows): na zaznaczonej osi przeciągaj przedział i w trakcie naciśnij Delete, potem puść przycisk i naciśnij Ctrl+Z. → Oś nie znika, przedział powstaje, a jedno cofnięcie go zabiera.
- [ ] H59 (RYS-09, Windows): klawiszem Tab przejdź do przycisku „Cyrkiel” i włącz go klawiszem Enter. Obracaj cyrkiel myszą i w trakcie naciśnij Enter. → Cyrkiel i narysowany fragment łuku znikają, a Ctrl+Z nie ma czego cofnąć.
- [ ] H60 (RYS-10, WEJ-06, Android z rysikiem; po P12): wpisz zakres z klawiatury ekranowej i stuknij tablicę palcem. Potem wpisz go z dłonią opartą o ekran. → Stuknięcie zatwierdza wartość i chowa klawiaturę, a układ powstaje w miejscu stuknięcia. Zapisz, czy dłoń przerywa pisanie (N3).
- [ ] H61 (RYS-09–RYS-11, Linux WebKitGTK; po P12): powtórz H50 i H57–H59. → Jak na Windows.
- H50 dla układu współrzędnych jest zaliczone przez właściciela. Pozostałe otwarte testy z poprzednich raportów (H44–H49, H51–H56 i wcześniejsze) bez zmian.

## 8. Zalecenia
Żadne zalecenie nie blokuje kroku 1.8.

1. **(Niski, RYS-11, DAN-03)** Usunąć N1: w trakcie przeciągania odrzucać zmiany osi z panelu albo dołączać przedział do bieżących danych. To samo dotyczy przesuwania zaznaczonych elementów.
2. **(Niski, RYS-09, RYS-13)** Usunąć N2 razem z U7: po przerwaniu ruchu narzędzie nie powinno dostawać reszty zdarzeń, najpóźniej w kroku 1.13.
3. **(Niski, WEJ-06)** N3 ocenić po teście H60. Jeśli przeszkadza, kończyć edycję pola tylko przy naciśnięciu, którego tablica nie odrzuca.
4. **(Niski, RYS-14)** W teście `M:268` dodać Delete zaraz po zakończonym przedziale.
5. Nadal otwarte: zalecenia 2, 4, 5 i 6 oraz ślad przerwanej kreski pióra z raportu kroku 1.7, a także pytania o interpretacje w `docs/STAN.md`.
