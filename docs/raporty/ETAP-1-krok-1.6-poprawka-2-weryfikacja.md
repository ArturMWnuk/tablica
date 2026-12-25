# Raport weryfikacji: etap 1 krok 1.6-poprawka-2 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-02 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-2) |
| Commit | e1f082ffc38e50fe5a8be2c976c7f3fca648b54b (zmiany kroku: `8a0a662..e1f082f`, commity f84a15a i e1f082f) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Poprawka usuwa brak S1 z poprzedniego raportu. Rdzeń śledzi rekord warstwy narzędzia, `openDocument` najpierw kończy pracę narzędzia, a uchwyt warstwy spoza dokumentu niczego nie zmienia. Sonda audytora odtwarzająca dokładnie S1 (lekcja A z jedną kreską, lekcja B z dwiema, te same identyfikatory) daje teraz wynik zgodny z oczekiwaniem: Delete i Backspace nic nie zmieniają, historia jest pusta. Wszystkie kontrole są zielone: Vitest 335/335, e2e 102/102, cargo test 12/12. Oceny ID z zakresu: **OK 3** (WAR-06, RYS-04, RYS-13), **CZĘŚCIOWO 0**, **BRAK 0**, **ODSTĘPSTWO 1** (RYS-14 K4: P22, poza zakresem poprawki). WAR-06 może mieć status ZAIMPL. Wynik WARUNKOWO z trzech powodów: (a) opis API nie wymienia nowych sytuacji, w których wywoływane jest `deactivate()`, a tabela wersji nie wspomina o zmianie zachowania `execute`; (b) właściciel powinien potwierdzić, że polecenie ze starego uchwytu ma być ciche, a nie kończyć się błędem (WAR-06 K2); (c) audytor znalazł usterkę spoza zakresu poprawki, istniejącą wcześniej: tekst w trakcie wpisywania nie jest liczony jako niezapisana zmiana, więc Otwórz lub Nowa usuwa go bez pytania.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell. Kontrole uruchomione na commicie e1f082f, z czystym drzewem roboczym.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK (eslint bez błędów; „All matched files use Prettier code style!”) |
| Typy | `pnpm typecheck` | OK (tsc ×2; svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 335/335 (20 plików); poprzednio 327, czyli +8 nowych, żaden nie został usunięty (`git diff --numstat`: tylko dodane linie w plikach testów) |
| Licencje | `pnpm check:licenses` | OK, 235 pakietów zgodnych z GPL-3.0 |
| Build | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` (po build:web) | 102/102 (2,2 min) |
| Lint Rust | `pnpm lint:rust` (cargo fmt --check, clippy -D warnings) | OK |
| Testy Rust | `pnpm test:rust` | 12/12 |

Sondy audytora: tymczasowy plik `app/src/composition/zz-audit-sonde.test.ts` z 6 przypadkami, po uruchomieniu usunięty (`git status` czysty).
- **P1 (S1 dokładnie):** warstwy `bg`, `d1`, `d2`. Lekcja A ma na `d2` kreskę y=10, lekcja B kreski y=10 i y=200. Otwieram A, zaznaczam kreskę, otwieram B, naciskam Delete i Backspace. Wynik: serializacja bez zmian, 2 kreski, 0 wpisów historii. **S1 usunięte.**
- **P2:** usunięcie warstwy narzędzia w trakcie pisania dodaje 2 wpisy historii (tekst, usunięcie). Cofnięcie przywraca warstwę z tekstem „abc”. Ponowienie, a potem cofnięcie daje identyczną serializację. Drugie cofnięcie usuwa tekst.
- **P3:** usunięcie innej, nieaktywnej warstwy w trakcie pisania nie zamyka edytora, a tekst zostaje zapisany na aktywnej warstwie. Poprawnie.
- **P4:** po wpisaniu tekstu, przed zakończeniem edycji, `board.revision` wynosi nadal 0, tyle co przed wpisaniem. Zob. sekcja 6 i zalecenie 2.
- **P5:** stary uchwyt usuniętej warstwy: `execute` nie zgłasza wyjątku i niczego nie zmienia. Po cofnięciu usunięcia ten sam uchwyt znów działa, bo w dokumencie jest ten sam rekord. Zgodne z opisem API („no longer in the document”).
- **P6:** dodanie warstwy innego typu (tło) przy aktywnym zaznaczaniu nie przerywa zaznaczenia na warstwie rysunkowej. Delete usuwa kreskę. Poprawnie, bo aktywna warstwa typu narzędzia się nie zmieniła.

## 3. Zgodność z wymaganiami
Zakres według planu (sekcja 4, krok 1.6-poprawka-2): WAR-06 (K2), RYS-13, RYS-04, RYS-14, czyli zalecenia 1–4 z raportu 1.6-poprawka. Wpis planu pokrywa wszystkie cztery zalecenia. Zalecenie 5 (przypomnienie) świadomie zostało poza zakresem.

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| WAR-06 | K2 / zakres 1: rdzeń śledzi rekord warstwy narzędzia, nie identyfikator | `app/src/lib/core/board.ts:203-216` (`toolLayer: LayerRecord`, porównanie `===` rekordów); test `WAR-06: a selection does not survive opening a lesson with the same layer identifiers` (`editing.test.ts:875`); sonda P1 | OK | Test otwiera tę samą lekcję. Gdyby zaznaczenie przetrwało, Delete usunąłby kreskę i asercja `toHaveLength(2)` by nie przeszła, więc test sprawdza kryterium. Sonda P1 odtwarza wariant z inną lekcją B. |
| WAR-06 | K2 / zakres 1: `openDocument` kończy pracę narzędzia przed wymianą lekcji | `board.ts:253-260` (`finishTool()` przed `history.clear()` i `document.reset`); testy `editing.test.ts:875` i `:893` (`a text being typed ends when another lesson is opened; nothing reaches the new one`) | OK | Tekst trafia do starej lekcji, po czym jej historia jest czyszczona. Do nowej lekcji nic nie przechodzi (`texts` puste, `canUndo` false). Dotyczy też Nowa i przywracania autozapisu: wszystkie idą przez `LessonSession.load` → `openDocument` (`session.ts:189-201`). |
| WAR-06 | K2 / zakres 1: polecenie ze starego uchwytu nie ma skutku | `board.ts:384-397` (strażnik `this.document.getLayer(record.id) !== record`); test `a layer handle kept from a replaced lesson changes nothing` (`editing.test.ts:907`): `apply` niewywołane, historia pusta; sonda P5 (usunięta warstwa) | OK | Zmiana zachowania: wcześniej uchwyt warstwy nieobecnej w dokumencie zgłaszał `Error("Layer … is not ready")`, a przy tym samym identyfikatorze w nowej lekcji zmieniał cudzą warstwę. Teraz polecenie jest ignorowane, jak na warstwie zablokowanej lub ukrytej. Wcześniej wyjątek nie był udokumentowany, więc zmiana jest zgodna wstecz. Kryterium K2 mówi jednak, że „próba [zapisu innej warstwy] kończy się błędem”. Dostęp do obcej warstwy przez `DocumentAccess.layer` nadal zgłasza `LayerAccessError` (`board.ts:703`, test `layers.test.ts:261-262`). Właściciel potwierdza interpretację: stary uchwyt = brak skutku, nie błąd (zalecenie 3). |
| WAR-06 | K2 / zakres 2: dodanie warstwy typu narzędzia najpierw kończy jego pracę | `board.ts:285-288` (`finishTool()` przed `history.execute(... 'add')`); test `RYS-13: a text being typed is undone before the layer added after it` (`editing.test.ts:955`) | OK | Pierwsze cofnięcie usuwa warstwę, drugie tekst. Kolejność odpowiada kolejności czynności (H19 z raportu 1.6-poprawka). |
| WAR-06 / RYS-13 | Zakres 2: usunięcie warstwy, na której pracuje narzędzie, najpierw zapisuje tekst; cofnięcie usunięcia przywraca warstwę z tekstem | `board.ts:302-305` (`finishToolOn(layerId)` przed `history.execute(... 'remove')`); test `RYS-13: a text being typed on a removed layer comes back when the removal is undone` (`editing.test.ts:972`); sonda P2 (ponowienie i cofnięcie, porównanie serializacji) | OK | Odpowiada H17 z raportu 1.6-poprawka. |
| WAR-06 | Zakres 3: strażnik `deleteSelected` (test jednostkowy niezależny od `deactivate`) | `packages/layer-drawing/src/selection.ts:91-97`; test `WAR-06: a selection on a layer that is not active is dropped, not deleted` (`selection.test.ts:45`) | OK | Test używa `SelectionTool` bez rdzenia: przy aktywnej warstwie „b” `deleteSelected` zwraca false, `execute` nie jest wywołane, zaznaczenie jest porzucone. Nowe zaznaczenie na aktywnej warstwie zostaje usunięte. Zalecenie 2 raportu 1.6-poprawka spełnione. |
| WAR-06 | K1 (regresja) | Testy `WAR-06: … (K1)` w `editing.test.ts`, w tym skalowanie (`:862-871`) | OK | Przechodzą (335/335). |
| WAR-06 | K3 (regresja) | Testy WAR-06 w `core.test.ts` i `layers.test.ts`; `deactivateTool` łapie wyjątek (`board.ts:218-224`) | OK | Przechodzą. |
| RYS-14 | Zakres 3: tolerancja zaznaczania przy nacisku 1,0 | Geometria z kroku 1.6-poprawka; test `RYS-14: a click selects a stroke drawn with full pressure 8 px from its visible edge` (`editing.test.ts:1001`) | OK | Granica 11,2 px (3,2 + 8): kliknięcie 11,5 nie trafia, 11 trafia. Przy tolerancji liczonej od grubości nominalnej (granica 10) test by nie przeszedł, więc sprawdza kryterium. Zalecenie 3 spełnione. |
| RYS-14 | K1–K3 (regresja) | Testy RYS-14 w `geometry.test.ts`, `editing.test.ts`, `e2e/editing.spec.ts` | OK | Przechodzą. |
| RYS-14 | K4 | — | ODSTĘPSTWO | P22 (figury, układ współrzędnych i oś liczbowa w kroku 1.7). Czeka na właściciela, poza zakresem poprawki. Status W TOKU w MACIERZ jest uzasadniony. |
| RYS-04 | Zakres 3: tolerancja gumki fragmentu przy nacisku 1,0 | Test `RYS-04: the fragment eraser reaches a stroke drawn with full pressure from its visible edge` (`editing.test.ts:1014`) | OK | Granica 7,2 px (promień 4 + 3,2): przeciągnięcie przy 7,5 niczego nie zmienia (1 kreska, 1 wpis historii), przy 7 rozcina kreskę na 2. Przy grubości nominalnej (granica 6) test by nie przeszedł. Zalecenie 3 spełnione. |
| RYS-04 | K1–K3 (regresja) | Testy RYS-04 w `geometry.test.ts`, `editing.test.ts` | OK | Przechodzą. |
| RYS-13 | K1–K3 (regresja) | Testy RYS-13 w `geometry.test.ts`, `editing.test.ts`, `e2e/editing.spec.ts` | OK | Przechodzą. Klawiatura ekranowa Androida nadal do sprawdzenia ręcznego (R10, P12). |
| WAR-12 | Dokumentacja API (K1) dla zmienionego zachowania | `packages/plugin-api/src/plugin.ts:64-70` oraz `docs/api/referencja/interfaces/LayerHandle.md`, `LayerContext.md` uzupełnione | CZĘŚCIOWO (uwaga) | Opis `ToolDefinition.deactivate` (`plugin.ts:174-180`) nie wymienia nowych sytuacji, w których hak jest wywoływany: otwarcie innej lekcji, dodanie warstwy typu wtyczki, usunięcie warstwy narzędzia. Wiersz 1.2.0 w `docs/api/README.md:21` też ich nie podaje i nie wspomina o ignorowaniu poleceń ze starego uchwytu. WAR-12 nie należy do zakresu kroku, dlatego uwaga nie wchodzi do liczby ocen. |

**Status w MACIERZ:** zmiana WAR-06 na ZAIMPL. jest uzasadniona, bo S1 jest usunięte i potwierdzone sondą P1. RYS-14 zostaje W TOKU (P22). Dopisanie `selection.test.ts (WAR-06)` w wierszu RYS-14 jest poprawne, choć test należy bardziej do WAR-06. Liczba ZAIMPL. w etapie 1 (20) zgadza się ze zmianą o +1.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.1–1.6-poprawka) | Vitest 335/335, e2e 102/102, cargo 12/12 | Bez regresji. Kryteria kroku 1.6 (RYS-03, RYS-04, RYS-12 K1, RYS-13, RYS-14 K1–K3, WAR-06 K1, WEJ-05 K3) i kroku 1.6-poprawka (zmiana aktywnej warstwy, blokada i ukrycie w trakcie pisania, błąd w `deactivate()`, hak w rejestrze) przechodzą. Żaden test nie został usunięty ani osłabiony. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Zmiany w `board.ts` są ogólne (rekord, `tools.active.pluginId`), bez odwołań do `layer-drawing`. Lint (reguła importów) zielony. |
| Izolacja warstw (WAR-06) | OK | S1 usunięte (P1). Polecenie ze starego uchwytu nie trafia do warstwy o tym samym identyfikatorze w nowej lekcji (`editing.test.ts:907`). |
| Brak tekstów UI na sztywno (UI-01) | OK | Krok nie dodaje tekstów interfejsu. |
| Wspólny mechanizm cofania (DAN-03) | OK | Tekst przy dodaniu i usunięciu warstwy przechodzi przez `history.execute`, a kolejność wpisów odpowiada kolejności czynności (`editing.test.ts:955`, `:972`, P2). |
| Leniwe ładowanie (NF-03) | OK | Bez zmian w ładowaniu wtyczek. |
| Licencje zależności (NF-01) | OK | Bez nowych zależności (brak zmian w `package.json`, `pnpm-lock.yaml`, `Cargo.toml`). 235 pakietów OK. |
| Offline (NF-05) | OK | Bez zmian sieciowych. |
| Wersjonowanie API | OK z uwagą | `API_VERSION` zostaje 1.2.0. Zmieniło się tylko zachowanie w sytuacji wcześniej nieudokumentowanej (wyjątek zamiast braku skutku), typy są bez zmian, więc ADR nie jest potrzebny. Brakuje wpisu w tabeli wersji (zalecenie 1). |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
- Brak nowych funkcji spoza planu.
- Zachowanie uboczne zgodne z planem: po cofnięciu usunięcia warstwy jej stary uchwyt znów działa, bo wraca ten sam rekord (P5). Wynika to z definicji „warstwa poza dokumentem” i jest spójne.
- **Usterka spoza zakresu, istniejąca wcześniej (nie wynika z tej poprawki):** tekst w trakcie wpisywania nie zwiększa `board.revision` (sonda P4). `LessonSession.settleChanges` (`session.ts:174-187`) sprawdza `dirty` przed `openDocument`, a pole tekstowe nie zatwierdza tekstu przy utracie fokusu (w `text-tool.ts` nie ma obsługi `blur`). Gdy użytkownik wpisze tekst i bez kończenia edycji wybierze z menu Plik „Otwórz” albo „Nowa”, program nie zapyta o niezapisane zmiany, a tekst przepadnie. Prawdopodobnie tak samo „Zapisz” w trakcie pisania zapisuje lekcję bez tego tekstu. Przed poprawką tekst też przepadał, a przy tych samych identyfikatorach warstw mógł nawet trafić do nowej lekcji, więc poprawka niczego tu nie pogarsza. Dotyczy RYS-13 i DAN-01 K4 (P21 a). Do decyzji właściciela (zalecenie 2, test ręczny H22).

## 7. Testy ręczne dla właściciela
Windows (WebView2), aplikacja Tauri z gałęzi `etap-1`, commit e1f082f.

- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: NIEZGODNY, usterka U1 (zapis nie działa)**; w wersji testowej z poprawionym CSP zgodny: ramka znika po otwarciu B, obie kreski zostają. Powtórzyć po poprawce. H20 (WAR-06, DAN-01, Win; powtórzenie H16): zapisz lekcję z jedną kreską jako plik A. Dorysuj drugą kreskę i zapisz jako plik B. Otwórz plik A i narzędziem „Zaznaczanie” zaznacz kreskę. Bez zmiany narzędzia otwórz plik B z menu Plik albo z „Ostatnich plików” i naciśnij Delete, potem przycisk usuwania zaznaczenia w panelu. → Ramka zaznaczenia znika po otwarciu B. Obie kreski B zostają, a Ctrl+Z nie ma czego cofać.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): (a) warstwa wraca z tekstem „abc”, (b) pierwsze Ctrl+Z usuwa warstwę, drugie tekst. H21 (RYS-13, DAN-03, Win; powtórzenie H17 i H19): (a) dwie warstwy rysunkowe. Narzędziem „Tekst” wpisz „abc” na aktywnej warstwie i nie kończ edycji. Usuń tę warstwę przyciskiem w panelu, potem Ctrl+Z. → Warstwa wraca z tekstem „abc”. (b) Wpisz „xyz”, nie kończ edycji i dodaj nową warstwę rysunkową. Naciśnij Ctrl+Z dwa razy. → Pierwsze Ctrl+Z usuwa nową warstwę, drugie tekst „xyz”.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: NIEZGODNY, usterka U1 (zapis nie działa)**; w wersji testowej z poprawionym CSP zgodny: tekst jest w pliku i na tablicy po otwarciu. Pytanie z trzema odpowiedziami przy Nowa i Otwórz jest zgodne także w niezmienionym programie. Powtórzyć po poprawce. H22 (RYS-13, DAN-01 K4, Win; usterka spoza zakresu, sekcja 6): w nowej lekcji, bez innych zmian, wpisz narzędziem „Tekst” słowo „test” i nie kończ edycji. Kliknij menu Plik → Nowa (albo Otwórz…). → Oczekiwane: pytanie o niezapisane zmiany z trzema odpowiedziami. Według analizy kodu pytania nie będzie, a tekst przepadnie. Właściciel decyduje, czy to poprawić. Wariant: wpisz tekst i bez kończenia edycji wybierz Plik → Zapisz, otwórz plik ponownie i sprawdź, czy tekst jest w lekcji.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): Delete usuwa kreskę po dodaniu tła, a po dodaniu warstwy rysunkowej nic. H23 (WAR-06, Win): narzędziem „Zaznaczanie” zaznacz kreskę, dodaj warstwę tła przyciskiem „Dodaj warstwę” i naciśnij Delete. → Kreska znika, bo aktywna warstwa rysunkowa się nie zmieniła. Potem dodaj nową warstwę rysunkową i naciśnij Delete. → Nic się nie usuwa, bo zaznaczenie skończyło się przy zmianie aktywnej warstwy.
- Otwarte z poprzednich raportów, bez zmian: R10 (klawiatura ekranowa Androida, RYS-13 K1; po P12), H10 / R11 (drugi przycisk boczny rysika), RYS-12 K2 (krok 1.12, P22).

## 8. Zalecenia
1. **(Niski, dokumentacja API, WAR-12 K1)** W opisie `ToolDefinition.deactivate` (`plugin.ts:174-180`) i w wierszu 1.2.0 w `docs/api/README.md` dopisać nowe sytuacje: otwarcie innej lekcji, dodanie warstwy typu wtyczki, usunięcie warstwy, na której pracuje narzędzie (warstwa jest jeszcze edytowalna w trakcie wywołania). Dopisać też, że `LayerHandle.execute` dla warstwy spoza dokumentu nie ma skutku. Wygenerować ponownie `docs/api/referencja`.
2. **(Średni, decyzja właściciela, RYS-13 / DAN-01 K4)** Tekst w trakcie wpisywania nie jest liczony jako niezapisana zmiana (P4, H22). Możliwe rozwiązania: rdzeń kończy pracę narzędzia (`finishTool`) przed sprawdzeniem `dirty` w `settleChanges` i przed zapisem lub autozapisem, albo pole tekstowe zatwierdza tekst przy utracie fokusu. Usterka istniała przed tą poprawką. Proponuję krótki krok poprawkowy albo dołączenie do kroku 1.7, po decyzji właściciela.
3. **(Niski, decyzja właściciela, WAR-06 K2)** Potwierdzić interpretację: polecenie ze starego uchwytu (warstwa usunięta albo lekcja wymieniona) jest ignorowane, nie zgłasza błędu. Zapis „próba kończy się błędem” w K2 dotyczy dostępu do obcej warstwy przez `DocumentAccess`, który nadal zgłasza `LayerAccessError`.
4. **(Przypomnienie)** Bez zmian otwarte: P22 (RYS-12 K2, RYS-14 K4), drugi przycisk boczny rysika (R11/H10), kanał śladu lasera dla dwóch okien (krok 1.12), powtórzenie testu WAR-06 K1 z prawdziwymi danymi tła i multimediów (kroki 1.8, 1.9), ograniczenie `lesson_read` / `lesson_write` przed krokiem 1.13.
