# Raport weryfikacji: etap 1 krok 1.6-poprawka (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-02 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4: krok 1.6 i 1.6-poprawka; sekcja 7: P16, P18, P22) |
| Commit | 7473e9b (zmiany kroku: `git diff 1763adc..7473e9b`, commity c50783e i 7473e9b) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Poprawka wykonuje wszystkie punkty zakresu z planu (zalecenia 1, 4, 5, 6, 7 i 9 raportu 1.6). Rdzeń wywołuje `deactivate()` narzędzia przy zmianie aktywnej warstwy jego typu oraz tuż przed zablokowaniem lub ukryciem tej warstwy. Usuwanie zaznaczenia sprawdza `DocumentAccess.activeLayerId()`, a tolerancja trafienia liczy się od obrysu kreski. Wszystkie kontrole są zielone: Vitest 327/327, e2e 102/102, Rust 12/12. Regresji kryteriów kroku 1.6 nie ma.

Sonda audytora znalazła jednak przypadek, którego mechanizm nie obejmuje. Wystarczy otworzyć lekcję o **tych samych identyfikatorach warstw**: tę samą lekcję ponownie albo inną wersję tego samego pliku, na przykład z „Ostatnich plików”. Zaznaczenie z poprzedniej lekcji wtedy przetrwa, a Delete nadpisuje warstwę nowej lekcji nieaktualną zawartością. Stąd WAR-06 K2 oceniam jako CZĘŚCIOWO. Cofanie przywraca stan, ale dzienniczek STAN deklaruje obsługę „otwarcia lekcji”.

Liczby (ID): OK 4 (RYS-03, RYS-04, RYS-13, WEJ-05), CZĘŚCIOWO 1 (WAR-06), BRAK 0, ODSTĘPSTWO 2 (RYS-12, RYS-14; P22 otwarte, bez zmian).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Uruchomione kolejno w worktree na commicie 7473e9b (Windows 11, Node 26.13 portable).

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint | `pnpm lint` (eslint + prettier --check) | OK, kod wyjścia 0, „All matched files use Prettier code style!” |
| Typy | `pnpm typecheck` (tsc + svelte-check) | OK, 380 plików, 0 błędów, 0 ostrzeżeń |
| Testy jednostkowe/integracyjne | `pnpm test` (Vitest) | 327/327 (19 plików); w kroku 1.6 było 319, przybyło 8 |
| Licencje | `pnpm check:licenses` | OK, 235 pakietów zgodnych z GPL-3.0 |
| Build | `pnpm build:web` | OK (vite, 392 ms) |
| Testy e2e | `pnpm test:e2e` (po buildzie, Chromium + WebKit) | 102/102 |
| Lint Rust | `pnpm lint:rust` (cargo fmt --check, clippy -D warnings) | OK, kod wyjścia 0 |
| Testy Rust | `pnpm test:rust` | 12/12 (`files::tests`) |

Sondy audytora: tymczasowy plik `app/src/composition/zz-audit-probe.test.ts`, usunięty po audycie. Drzewo robocze jest czyste (`git status`).
- **S1** (ustalenie z sekcji 3): warstwy `d1`, `d2`. Wersja A lekcji ma na `d2` jedną kreskę (y=10), wersja B ma dwie (y=10 i y=200), identyfikatory warstw są te same. Po `openDocument(A)` zaznaczam kreskę na `d2` narzędziem „Zaznaczanie”. Potem `openDocument(B)` i Delete. Wynik: na `d2` w lekcji B zostaje **0 kresek z 2**, serializacja się zmienia, w historii przybywa 1 krok. Niezaznaczona kreska y=200, której w lekcji A w ogóle nie było, znika.
- **S2**: tekst wpisywany na `d1`, potem `board.addLayer('layer-drawing')`. Tekst zostaje zapisany na `d1`, ale w historii trafia **po** dodaniu warstwy. Pierwsze Ctrl+Z usuwa więc tekst, a dopiero drugie nową warstwę.
- **S3**: kreska piórem z naciskiem 1,0, narzędzie „Zaznaczanie”, kliknięcie 11 px od osi i Delete. Kreska zostaje zaznaczona i usunięta (próg 3,2 + 8 = 11,2), czyli tolerancja zaznaczania też liczy się od obrysu.
- **S4**: zaznaczenie na `d1`, ukrycie innej warstwy (`d2`), Delete. Zaznaczenie działa nadal (kreska usunięta), więc ukrycie warstwy innej niż ta, na której pracuje narzędzie, go nie przerywa.

## 3. Zgodność z wymaganiami
Zakres poprawki według planu (sekcja 4, krok 1.6-poprawka): WAR-06 (K2), RYS-13, RYS-03, RYS-04, RYS-14, czyli zalecenia 1, 4, 5, 6, 7 i 9. Sprawdziłem też brak regresji pozostałych kryteriów kroku 1.6 (RYS-12, WEJ-05 K3, WAR-03 K1 dziedziczone). Wpis planu dla poprawki nie pomija żadnego zalecenia, które przypisał sobie w zakresie. Zalecenia 2, 3 i 8 są jawnie wyłączone („Poza zakresem”).

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| WAR-06 | K2 narzędzie działa wyłącznie na aktywnej warstwie swojego typu (zmiana aktywnej warstwy, zakres 1) | `app/src/lib/core/board.ts:191-213` (`toolLayer`, `followToolLayer` na `document.changed`, `deactivateTool`), `board.ts:686` (`activeLayerId`), `packages/layer-drawing/src/selection.ts:90-97` (strażnik w `deleteSelected`), `packages/layer-drawing/src/index.ts:84, 105-108`; testy „WAR-06: a selection on a layer that is no longer active is not deleted” (`editing.test.ts:688`: Delete i przycisk panelu, serializacja bez zmian, po powrocie na `d1` stare zaznaczenie nie działa), „WAR-06: a text being typed is stored on its own layer when another layer becomes active” (`:711`), „WAR-06: the deactivate hook runs on a tool change, a change of the active layer, lock and hide” (`:740`: warstwa innego typu i blokada innej warstwy typu nie wywołują haka) | CZĘŚCIOWO | Zmiana aktywnej warstwy w panelu, dodanie i usunięcie warstwy oraz „Nowa” (nowe identyfikatory) kończą zaznaczenie. **Brak (S1):** `followToolLayer` porównuje tylko identyfikator warstwy. Po `openDocument` z tymi samymi identyfikatorami (ponowne otwarcie pliku, inna wersja tej samej lekcji) hak nie jest wywoływany. `SelectionTool` trzyma uchwyt starego rekordu, a strażnik `selection.layer.id !== activeLayerId()` przepuszcza go, bo identyfikator się zgadza. `Board.execute` kieruje polecenie po identyfikatorze do nowego rekordu, a `replaceContent` nadpisuje warstwę nowej lekcji nieaktualną zawartością (0 z 2 kresek). STAN (dziennik 1.6-poprawka) deklaruje obsługę „otwarcia lekcji”. Strażnik w `deleteSelected` nie ma własnego testu, bo w teście zaznaczenie znika wcześniej przez `deactivate()`. Część K2 o API (zapis cudzej warstwy) bez zmian OK (`layers.test.ts`, WAR-06) |
| WAR-06 | K2 blokada i ukrycie warstwy narzędzia (zakres 2) | `board.ts:223-230` (`finishToolOn`), `board.ts:404-419` (wywołanie **przed** `setVisible`/`setLocked`); testy `:740` (licznik wywołań 2 i 3 przy blokadzie i ukryciu warstwy narzędzia), „WAR-03: a selection made before locking cannot be deleted or moved” (`:658`, nadal przechodzi) | OK | Odblokowanie i pokazanie warstwy nie wywołują haka, co jest poprawne |
| WAR-06 | K1 gumka i zaznaczanie (także skalowanie) nie zmieniają tła i multimediów (zalecenie 6) | test „WAR-06: scaling with a corner handle does not change other layers” (`editing.test.ts:855`: skalowanie rzeczywiście zaszło, bo ostatni punkt to `[302, 176]`; porównanie JSON `bg` i `media` po operacji i po cofnięciu); wcześniejszy test `:549` przechodzi | OK | Dane tła i multimediów są nadal szkieletowe. Powtórzyć w krokach 1.8 i 1.9 (zalecenie 6, część druga, nadal aktualne) |
| WAR-06 | K3 błąd w `deactivate()` (zalecenie 7) | `board.ts:215-221` (`try/catch`, `breakPlugin`); test „WAR-06: an error in deactivate marks the plugin as broken; the program keeps working” (`:786`: wtyczka `broken`, warstwa `broken`, komunikat `notice.pluginFailed`, pióro aktywne i rysuje) | OK | Hak rejestru jest sprawdzany pośrednio przez `tools.setActive` (`:740`, czwarte wywołanie), czego zalecenie 7 wymagało |
| RYS-13 | K1 wpisywany tekst nie ginie przy blokadzie i ukryciu warstwy (zalecenie 5) | `board.ts:404-419`, `index.ts:115` (`deactivate: text.commit`), `text-tool.ts:75-103`; testy „RYS-13: a text being typed is kept when the layer is going to lock” / „…hide” (`:724`, tekst „Zachowany” na warstwie, edytor zamknięty) | OK | `text-tool.ts:79-80`: tekst nie jest zapisywany, gdy warstwa zniknęła z dokumentu (usunięcie, nowa lekcja). Przy usunięciu warstwy to zgodne z intencją, ale po cofnięciu usunięcia tekstu nie będzie. Właściciel może to sprawdzić w H17 |
| RYS-13 | K1–K3 bez regresji | testy RYS-13 z kroku 1.6 (`editing.test.ts`) i e2e „RYS-13: a click opens a field…”, „RYS-13: a double click with the selection tool…” przechodzą | OK | Android: H11 z raportu 1.6 nadal otwarte (po P12) |
| RYS-03 | K1 tolerancja 8 px od widocznej krawędzi (zalecenie 4) | `packages/layer-drawing/src/geometry.ts:68-73` (`strokeRadius`: maksimum `widthFactor` po punktach), `:166, 215`; test „RYS-03: a stroke drawn with full pressure is hit 8 px from its visible edge” (`:832`: szerokość 4, nacisk 1,0, czynnik 1,6; 11,5 px nie trafia, 11 px trafia) | OK | Test rozróżnia stary i nowy sposób liczenia (przy nominalnej szerokości próg wynosi 10 px, więc 11 px by nie trafiło). Nachylenie nie jest testowane, ale `widthFactor` obejmuje je tym samym wzorem co rysowanie (`stroke.ts:56-57`) |
| RYS-03 | K2 jedno przeciągnięcie = jeden krok cofania (regresja) | testy RYS-03 z kroku 1.6 przechodzą | OK | |
| RYS-04 | K1 zasięg gumki fragmentu od obrysu (zalecenie 4) | `geometry.ts:253` (`reach = radius + strokeRadius`), `geometry.ts:79` (`strokeBounds`) | OK | Brak testu cięcia kreski z naciskiem 1,0 (zalecenie 4 mówiło o „teście z naciskiem 1,0”, wykonano go dla RYS-03). K1–K3 z kroku 1.6: testy i e2e przechodzą |
| RYS-14 | K1 tolerancja kliknięcia zaznaczania od obrysu (zalecenie 4) | `geometry.ts:166` (`hitElement`); sonda S3 (11 px od osi przy nacisku 1,0 zaznacza) | OK | Opis bloku testów mówi „RYS-03, RYS-14”, ale test sprawdza tylko gumkę, a zaznaczanie potwierdza dopiero sonda S3. Ramka zaznaczenia (`strokeBounds`) jest teraz szersza dla kresek z naciskiem, co jest spójne z obrysem |
| RYS-14 | K1–K3 bez regresji | testy RYS-14 z kroku 1.6 i e2e „RYS-14: …” przechodzą | OK | K4: ODSTĘPSTWO bez zmian (P22) |
| RYS-12 | K1 bez regresji; K2 | testy RYS-12 z kroku 1.6 i e2e przechodzą; K2 nadal bez implementacji (krok 1.12) | ODSTĘPSTWO (K2) | P22 otwarte, nie jest przedmiotem poprawki. Laser nie ma `deactivate()`, więc ślad na poprzedniej warstwie zanika sam. Bez wpływu na dokument |
| WEJ-05 | K3 bez regresji | testy „WEJ-05: the composition root…”, „WEJ-05: the eraser end erases…” i e2e „WEJ-05: the eraser end of a pen…” przechodzą | OK | |
| — | Zalecenie 9: literówka | `e2e/editing.spec.ts:251` („`buttons` 32”) | OK | |
| — | Notatka WEJ-02 w MACIERZ | `docs/MACIERZ.md`, wiersz WEJ-02 (drugi przycisk boczny nadal rysuje piórem, do ustalenia przy R11) | OK | |

Liczby (kryteria w zakresie poprawki i regresji): OK 13, CZĘŚCIOWO 1, BRAK 0, ODSTĘPSTWO 1 (RYS-12 K2; RYS-14 K4 ujęte w wierszu RYS-14).
Liczby (ID): OK 4 (RYS-03, RYS-04, RYS-13, WEJ-05), CZĘŚCIOWO 1 (WAR-06), BRAK 0, ODSTĘPSTWO 2 (RYS-12, RYS-14).

**Status w MACIERZ:** przywrócenie WAR-06 do ZAIMPL. jest przedwczesne z powodu S1. Proponuję W TOKU do czasu poprawki albo do decyzji właściciela (zalecenie 1). Pozostałe statusy są uzasadnione: RYS-03, RYS-04, RYS-13 i WEJ-05 ZAIMPL., RYS-12 i RYS-14 W TOKU.

**API wtyczek 1.2.0 (ocena):**
- `DocumentAccess.activeLayerId()` jest metodą wymaganą w interfejsie, ale `DocumentAccess` dostarcza rdzeń, a wtyczka tylko z niej korzysta. Wtyczki 1.0.0 i 1.1.0 jej nie wołają i działają bez zmian, co potwierdza test „WAR-12: plugins written for API 1.0.0 and 1.1.0 keep working on the current API 1.2.0”. Dodanie jest więc zgodne wstecz dla wtyczek.
- Rozszerzenie sytuacji, w których wołane jest `deactivate()`, nie łamie kontraktu, bo metoda jest opcjonalna, a jej opis mówi „finish or drop what the tool keeps open”.
- Wersja 1.2.0 nie została wydana: w repozytorium nie ma tagów, a CHANGELOG ma tylko sekcję „[Niewydane]”. Uzupełnienie tej samej wersji jest więc dopuszczalne i ADR nie jest potrzebny.
- Dokumentacja jest spójna: `docs/api/README.md` (historia 1.2.0), przewodnik `jak-napisac-warstwe.md:166`, referencja `DocumentAccess.md` (nowa metoda z `@since 1.2.0`) i `ToolDefinition.md` (nowy opis `deactivate`) zgadzają się z `packages/plugin-api/src/plugin.ts:171-178, 232-237`. Testy `tools/api-docs.test.ts` („reference documentation is generated from the current types”, „every export…”, „the guide … covers every part of the API”) przechodzą.
- Uwaga: wtyczka testowa (fixture T9) nie korzysta z `activeLayerId()`. Kryterium tego nie wymaga.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6) | Vitest: wszystkie pliki (`core`, `history-layers`, `layers`, `input`, `drawing`, `editing`, `lesson-format`, `lesson-file`, `recent-files`, `stroke`, `api`, `boundaries`, `api-docs`, licencje i inne) | 327/327, bez awarii; wszystkie 319 testów kroku 1.6 przechodzą |
| 1 | e2e: `shell`, `layers-history`, `drawing`, `lesson-file`, `editing` (Chromium i WebKit) | 102/102 |
| 1 | Rust: `files::tests` | 12/12 |

Poprzednich etapów nie ma (to etap 1). Oczekiwania istniejących testów nie zostały zmienione: diff testów to tylko dodane bloki, parametr `id` w pomocniczym `data()` i komentarz w e2e.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `board.ts` operuje na `ToolDefinition`/`Contribution` i `pluginId`, bez odwołań do `layer-drawing`. Wtyczka korzysta tylko z publicznego `context.document` (`index.ts:81-84`). Testy `boundaries` przechodzą |
| Izolacja warstw (WAR-06) | CZĘŚCIOWO | Między wtyczkami OK. W obrębie typu warstwy: S1, czyli stare zaznaczenie po otwarciu lekcji o tych samych identyfikatorach zmienia warstwę nowej lekcji |
| Brak tekstów UI na sztywno (UI-01) | OK | Poprawka nie dodaje tekstów interfejsu |
| Wspólny mechanizm cofania (DAN-03) | OK | Tekst zapisywany w `deactivate()` idzie przez `layer.execute(replaceContent(...))`. Kolejność w historii przy dodaniu warstwy w trakcie pisania jest odwrotna niż kolejność czynności (S2): niski priorytet, sekcja 8 |
| Leniwe ładowanie (NF-03) | OK | Bez zmian w ładowaniu, build dzieli fragmenty jak wcześniej |
| Licencje zależności (NF-01) | OK | Brak zmian w `package.json`, `pnpm-lock.yaml` i `Cargo.toml` w zakresie `1763adc..7473e9b`; `check:licenses` 235 OK |
| Offline (NF-05) | OK | Brak nowych odwołań sieciowych |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak |

## 6. Elementy spoza dokumentacji
- `text-tool.ts:79-80`: tekst nie jest zapisywany, gdy jego warstwy nie ma już w dokumencie (usunięcie warstwy w trakcie pisania, nowa lekcja). Plan tego nie opisuje, ale wynika to z zakresu 1 i jest rozsądne. Skutek: po cofnięciu usunięcia warstwy wpisanego tekstu nie ma (H17).
- Nie znalazłem funkcji wykraczających poza zakres poprawki.

## 7. Testy ręczne dla właściciela
Do wykonania w aplikacji Tauri (`pnpm tauri dev`, Windows 11, WebView2). Testy H1–H8 i H10–H14 z raportu 1.6 pozostają aktualne. Poniżej są testy nowe lub zmienione przez poprawkę.

- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): ramka znika po zmianie warstwy, Delete i przycisk nic nie usuwają, także po powrocie. H9 (WAR-06 K2, Win; zmieniony): dodaj drugą warstwę rysunkową. Na pierwszej narysuj kreskę i zaznacz ją narzędziem „Zaznaczanie”. W panelu warstw ustaw aktywną drugą warstwę i naciśnij Delete. Kliknij przycisk „Usuń zaznaczone”. Wróć na pierwszą warstwę i naciśnij Delete. → Po zmianie aktywnej warstwy ramka zaznaczenia znika. Delete i przycisk niczego nie usuwają, także po powrocie na pierwszą warstwę. W historii nie przybywa kroków.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): tekst zostaje na swojej warstwie przy zmianie warstwy, blokadzie i ukryciu. H15 (WAR-06, RYS-13, Win): dwie warstwy rysunkowe. Na pierwszej „Tekst”, kliknij i wpisz „Pierwsza”, nie kończ edycji. W panelu warstw kliknij drugą warstwę. Potem znowu pisz tekst na drugiej warstwie, nie kończ edycji, i kliknij kłódkę (blokada) tej warstwy. Powtórz z ukryciem (oko). → Za każdym razem pole tekstowe znika, a tekst zostaje na warstwie, na której go pisano. Po odblokowaniu lub pokazaniu warstwy tekst jest widoczny. Jedno Ctrl+Z usuwa ostatni tekst.
- [ ] **ZASTĄPIONY** przez H20 z raportu kroku 1.6-poprawka-2. H16 (WAR-06, DAN-01, Win; ilustracja S1): zapisz lekcję z jedną kreską (plik A). Dorysuj drugą kreskę i zapisz jako plik B. Otwórz plik A, narzędziem „Zaznaczanie” zaznacz kreskę. Bez zmiany narzędzia otwórz plik B z menu Plik lub z „Ostatnich plików” i naciśnij Delete. → Oczekiwane: nic się nie usuwa, bo zaznaczenie z poprzedniej lekcji nie powinno działać. **Dziś (sonda S1)** znikają obie kreski lekcji B. Ctrl+Z przywraca stan.
- [ ] **ZASTĄPIONY** przez H21 (a) z raportu kroku 1.6-poprawka-2. H17 (RYS-13, Win): dwie warstwy rysunkowe. Pisz tekst na aktywnej warstwie, nie kończ edycji, i usuń tę warstwę przyciskiem w panelu. Ctrl+Z. → Warstwa wraca. Wpisanego tekstu na niej nie ma. Właściciel ocenia, czy to akceptowalne.
- [ ] **WYNIK AUTOMATYCZNY 2026-12-25: ZGODNY** (do akceptacji właściciela): rysik **symulowany** (nacisk i pochylenie), trafienie 6 px od obrysu, przerwa na całą szerokość. Prawdziwy rysik i tablet do sprawdzenia przez właściciela. H18 (RYS-03, RYS-04, RYS-14; WEJ-05, tablet graficzny lub rysik, Win; po P12 na Androidzie): narysuj rysikiem grubą kreskę z mocnym naciskiem i pochyleniem. Gumką „Cała kreska” kliknij ok. 6 px od widocznej krawędzi. Cofnij. Gumką „Fragment” przetnij kreskę. Cofnij. „Zaznaczanie”: kliknij ok. 6 px od krawędzi. → Gumka i zaznaczanie trafiają w kreskę, licząc od widocznej krawędzi, a nie od osi. Przerwa po gumce fragmentu obejmuje całą szerokość obrysu, bez cienkich resztek przy brzegach.
- [ ] **ZASTĄPIONY** przez H21 (b) z raportu kroku 1.6-poprawka-2. H19 (DAN-03, Win; ilustracja S2): „Tekst”, kliknij i wpisz „abc”, nie kończ edycji. Dodaj nową warstwę rysunkową. Ctrl+Z, potem jeszcze raz Ctrl+Z. → Dziś pierwsze Ctrl+Z usuwa tekst, a drugie nową warstwę. Właściciel ocenia, czy taka kolejność jest akceptowalna (intuicyjnie najpierw powinna zniknąć warstwa).

## 8. Zalecenia
1. **(Średni, przed ZAIMPL. WAR-06)** Stare zaznaczenie po otwarciu lekcji (S1, H16). Zaznaczenie i edycja tekstu powinny się kończyć przy każdej wymianie dokumentu (`openDocument`, także przywrócenie autozapisu), a nie tylko przy zmianie identyfikatora warstwy. Możliwe rozwiązania:
   - wywołać `deactivate()` aktywnego narzędzia w `Board.openDocument` przed `document.reset`, albo
   - porównywać w `followToolLayer` rekord, a nie sam identyfikator, albo
   - czyścić zaznaczenie w `unmount` warstwy (`index.ts:164-168` robi to dziś tylko dla tekstu).

   Do tego test: dwie wersje lekcji z tymi samymi identyfikatorami warstw, zaznaczenie w pierwszej, `openDocument(druga)`, Delete, serializacja bez zmian. Do czasu poprawki WAR-06 w MACIERZ powinno wrócić na W TOKU albo właściciel świadomie przyjmuje ryzyko (zmiana jest cofalna).
2. **(Niski)** Dodać test strażnika w `SelectionTool.deleteSelected` (`selection.ts:93-97`), niezależny od `deactivate()`, np. test jednostkowy z `activeLayerId` zwracającym inną warstwę. Dziś ścieżka jest martwa w testach.
3. **(Niski)** Dodać testy tolerancji przy nacisku 1,0 dla zaznaczania (RYS-14) i dla gumki fragmentu (RYS-04). Dziś pokrywa je tylko sonda S3 i przegląd kodu.
4. **(Niski, decyzja właściciela)** Kolejność w historii, gdy dodanie warstwy kończy pisanie tekstu (S2, H19). Gdyby zapisywać tekst przed wykonaniem polecenia struktury, na przykład wywołując `deactivate()` w `Board.addLayer` przed `history.execute`, kolejność cofania odpowiadałaby kolejności czynności.
5. **(Przypomnienie)** Bez zmian otwarte: P22 (RYS-12 K2, RYS-14 K4), drugi przycisk boczny rysika (R11/H10), kanał śladu lasera dla dwóch okien (krok 1.12), powtórzenie testu WAR-06 K1 z prawdziwymi danymi tła i multimediów (kroki 1.8, 1.9).
