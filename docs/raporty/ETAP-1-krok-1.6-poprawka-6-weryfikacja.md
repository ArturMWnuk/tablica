# Raport weryfikacji: etap 1 krok 1.6-poprawka-6 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-25 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-6, od linii 650) |
| Commit | 17a8006cd243cbf32496ce495e73dd74bdf4c0ca (zmiany kroku: 0f6003c; 17a8006 zmienia tylko dokumenty) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Krok naprawia usterkę, dla której powstał. Nowy tekst pisany na dodanej warstwie nie ginie przy cofnięciu: pierwsze cofnięcie zabiera tekst, ponowienie go przywraca, drugie cofnięcie zabiera warstwę. Ponowienie usunięcia zostawia warstwę z tekstem. Potwierdzono to w testach projektu, w Chromium i WebKit oraz w zbudowanej aplikacji Tauri na Windows. Wszystkie uruchomione kontrole są zielone.

Oceny ID: **OK 3** (DAN-03, WAR-12, DAN-01), **CZĘŚCIOWO 1** (RYS-13), **BRAK 0**, **ODSTĘPSTWO 0**.

Wynik jest WARUNKOWO, bo jeden przypadek nadal gubi tekst. Gdy użytkownik zapisze tekst, otworzy go ponownie, dopisze coś i kliknie cofanie, dopisana część przepada i ponowienie jej nie przywraca. Dzieje się tak także przy cofnięciu, które zabiera warstwę, więc zdanie planu „wpisywany tekst trafia do historii” nie jest wtedy spełnione. Przyczyna leży we wtyczce rysunkowej i jest starsza niż ten krok (sekcja 6, pkt 1).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell. Lint, typy, Vitest, licencje npm i e2e uruchomiono w repozytorium. Build web, kontrole Rust, sondy i mutacje wykonano na kopii poza repozytorium, żeby nie ruszać programu otwartego przez właściciela. E2e uruchomiono osobno od kompilacji Rust.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 351/351 (21 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web (kopia) | `vite build` | OK, 7 plików identycznych z `app/dist` w repozytorium |
| Testy e2e | `pnpm test:e2e` | 114/114 (Chromium i WebKit, 1,7 min) |
| Format Rust (kopia) | `cargo fmt --check` | OK |
| Clippy (kopia) | `cargo clippy --all-targets -- -D warnings` | OK |
| Testy Rust (kopia) | `cargo test` | 13/13 |
| Licencje Rust (kopia) | `cargo deny check licenses` | OK |
| Build aplikacji (kopia) | `tauri build --debug --no-bundle --config` (inny identyfikator) | OK |
| Test dymny | `pnpm test:smoke` | **Nie uruchomiono** |

Testu dymnego nie uruchomiono, bo steruje plikiem `src-tauri/target/debug/tablica.exe`, który właściciel ma otwarty, i korzysta z tego samego katalogu odzyskiwania. Na laptopie nie ma też pasującego `msedgedriver`.

CI nie sprawdziło jeszcze tego kodu: commity 29ddbbb, 0f6003c i 17a8006 nie są wypchnięte.

### Zbudowana aplikacja
**Uruchomiono osobną kopię programu i sprawdzono w niej kryteria kroku: 22/22 sprawdzeń, w dwóch przebiegach.**

- **Bezpieczeństwo danych właściciela:** kopia ma identyfikator `io.github.arturmwnuk.tablica.audyt6`, osobny katalog `target` i osobny profil WebView2. Przed uruchomieniem potwierdzono, że plik exe zawiera tylko ten identyfikator, a po uruchomieniu program sam go podał.
- **Zgodność z kodem:** skrypt pobrany z działającego programu jest identyczny z buildem commita 17a8006 (skrót `0e332924ace2`).
- **Sterowanie:** CDP, WebView2 159, bez `msedgedriver`. Pytanie o zapis to prawdziwe okno systemowe, a jego przycisk wciśnięto tylko w procesie kopii.
- **Drugi przebieg:** powtórzono go po poprawieniu sondy C8, która w pierwszym przebiegu klikała niewłaściwą warstwę.

| Nr | Sprawdzone w aplikacji | Wynik |
|---|---|---|
| C1 | Test H28: tekst na dodanej warstwie, przyciski cofania i ponawiania, zapis do pliku | Tekst, potem warstwa; oba ponowienia przywracają wszystko; tekst „Zażółć” jest w pliku |
| C2 | Puste pole na dodanej warstwie | Warstwa znika jednym cofnięciem |
| C3 | Ponowienie usunięcia w trakcie pisania | Warstwa i tekst zostają, przycisk ponawiania nieaktywny, cofnięcie zabiera sam tekst |
| C4 | Cofnięcie dodania innej warstwy (multimedia) | Pole z tekstem zostaje otwarte |
| C5 | Ctrl+S z fokusem w polu | Tekst w pliku, brak znaku niezapisanych zmian |
| C6 | Tekst otwarty dwuklikiem „Zaznaczaniem”, Ctrl+S | Zmieniony tekst w pliku |
| C7 | To samo, Ctrl+N, odpowiedź „Anuluj” | Program pyta; lekcja i zmieniony tekst zostają |
| C8, C9 | Poprawka zapisanego tekstu i cofanie | **Poprawka przepada** (sekcja 6, pkt 1); poza liczbą 22 |
| C10 | Konsola | Brak błędów |

**Czego nie sprawdzono w aplikacji:**
- wersji wydaniowej z instalatora,
- gestów prawdziwymi palcami i pisania rysikiem (gesty sprawdzono tylko symulowanymi zdarzeniami w Chromium i WebKit),
- Linuksa i Androida,
- autozapisu oraz H26 i H27, które są poza zakresem.

### Dane właściciela
Program właściciela (PID 41676) działał przez cały czas i nie był sterowany. Plik exe ma tę samą datę i sumę SHA-256 (`E8D03F62…B6D0`). Pliki w `%APPDATA%\io.github.arturmwnuk.tablica\recovery` mają te same sumy co przed testami. Po testach usunięto tylko katalog `%LOCALAPPDATA%\io.github.arturmwnuk.tablica.audyt6`.

### Mutacje (na kopii poza repozytorium)
Vitest: 324 testy z `app/src`, `packages` i `tools/api-docs.test.ts`. E2e: testy RYS-13 w obu silnikach dla M1, M5 i M7.

| Mutacja | Wynik |
|---|---|
| M1: brak kończenia pracy przed cofnięciem (stan sprzed kroku) | Nie przechodzą 3 testy Vitest i test e2e z przyciskiem cofania |
| M2: tylko przy cofaniu | Nie przechodzą 2 testy |
| M3: tylko przy ponawianiu | Nie przechodzą 2 testy |
| M4: praca kończona także dla innej warstwy | Nie przechodzi `DAN-03: undoing the addition of another layer does not end the typing` |
| M5: po cofnięciu tekstu warstwa nie jest odrysowana | **Testy projektu przechodzą** (Vitest i e2e); wykrywa to tylko sonda audytora, sekcja 6, pkt 3 |
| M6: „Zaznaczanie” nie zapisuje tekstu | Nie przechodzą 2 nowe testy (Zapisz, Nowa) |
| M7: Zapisz nie kończy pracy narzędzia | Nie przechodzą 3 testy Vitest i e2e Ctrl+S |
| M8: Nowa, Otwórz i zamknięcie nie kończą pracy | Nie przechodzą 4 testy |
| M9: opis typów bez cofnięcia i ponowienia | Nie przechodzi `tools/api-docs.test.ts` |
| M10: przewodnik bez cofnięcia i ponowienia | **Testy przechodzą** (znane z raportu kroku 1.6-poprawka-5, zalecenie 3) |

### Sondy audytora
- **Vitest, 17 przypadków, wszystkie przeszły.** Objęły m.in. skróty i gesty, limit 10 kroków, dwie warstwy rysunkowe, wyczyszczony i niezmieniony tekst, warstwę zablokowaną i ukrytą, wyjątek w `deactivate()` oraz porównanie całej lekcji po każdym cofnięciu i ponowieniu.
- **Chromium i WebKit, 7 scenariuszy × 2 silniki, 14/14.** Przebieg w obu silnikach jest taki sam jak w aplikacji, także dla C8 i C9.

## 3. Zgodność z wymaganiami
Zakres planu pokrywa zalecenia 1, 2 i 4 z raportu kroku 1.6-poprawka-3. Zalecenie 3 jest w otwartych pytaniach.

### Zakres kroku
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-13 | Zakres 1: cofnięcie dodania warstwy narzędzia najpierw zapisuje wpisywany tekst; pierwsze cofnięcie zabiera tekst, ponowienie go przywraca, drugie zabiera warstwę | `app/src/lib/core/board.ts:126-129`, `:236-239`, `:483-490`; testy `RYS-13: undo takes the text typed on an added layer first, then the layer` (`editing.test.ts:1074`) i `RYS-13: undo while typing on an added layer takes the text, redo brings it back` (`e2e/editing.spec.ts:172`); M1, M3; C1 | CZĘŚCIOWO | Nowy tekst: OK. Poprawka wcześniej zapisanego tekstu ginie, gdy cofnięto już jego utworzenie (sekcja 6, pkt 1). |
| RYS-13, DAN-03 | Zakres 1: ponowienie usunięcia zapisuje tekst, czyści ponowienia i zostawia warstwę | `board.ts:487-490`, `app/src/lib/core/history.ts` (`execute`: `undone = []`); test `RYS-13: redo of a removal keeps the layer with the text typed on it` (`editing.test.ts:1094`); M1, M2; C3 | OK | Działa też dla poprawionego tekstu. Brak testu e2e, plan go nie wymaga. |
| DAN-03 | Zakres 1: puste pole i inna warstwa bez zmian zachowania | `board.ts:236-239`; testy `DAN-03: with nothing typed, undo and redo change the layers in one step` (`editing.test.ts:1108`) i `DAN-03: undoing the addition of another layer does not end the typing` (`:1124`); M4; C2, C4 | OK | |
| WAR-12 (K1) | Zakres 2: opis `deactivate`, wiersz 1.2.0 i przewodnik wymieniają cofnięcie dodania i ponowienie usunięcia; referencja wygenerowana | `packages/plugin-api/src/plugin.ts:182-194`, `docs/api/README.md:22`, `docs/api/jak-napisac-warstwe.md:167`, `docs/api/referencja/interfaces/ToolDefinition.md:56-69`; test `WAR-12: reference documentation is generated from the current types`; M9 | OK | |
| WAR-12 (K1) | Zakres 2: zdanie o edytowalnej warstwie jest prawdziwe w opisanych sytuacjach | `plugin.ts:187-191`; test `WAR-12: a command from deactivate is stored when undo or redo takes the layer away` (`editing.test.ts:1134`); sonda: 9 sytuacji | OK | W każdej sytuacji pierwsze wywołanie zastaje warstwę w lekcji, a polecenie jest zapisane. O drugim wywołaniu: sekcja 6, pkt 2. |
| — | Zakres 3: wiersze DAN-01 i RYS-13 w MACIERZ uzupełnione | `docs/MACIERZ.md:54`, `:83` | OK | Podane pliki i testy istnieją. |
| RYS-13, DAN-01 (K4) | Testy: tekst otwarty dwuklikiem „Zaznaczaniem”: Zapisz go zapisuje, Nowa pyta | `packages/layer-drawing/src/index.ts:105-116`, `app/src/lib/files/session.ts:174-189`, `:254-256`; testy `RYS-13: Save stores…` (`lesson-file.test.ts:350`) i `RYS-13: New asks…` (`:362`); M6, M7, M8; C6, C7 | OK | Test sprawdza treść zapisanego pliku. |
| RYS-13, DAN-01 (K4) | Testy: e2e Ctrl+S z fokusem w polu | `RYS-13, DAN-01 K4: Ctrl+S in the text field saves the text being typed` (`e2e/lesson-file.spec.ts:324`); M7; C5 | OK | Test otwiera zapisaną lekcję ponownie. |

### Kryteria ID (regresja)
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-13 | K1–K3 | `editing.test.ts:358-484`, `e2e/editing.spec.ts:134,153`, `geometry.test.ts:200` | OK | Klawiatura ekranowa Androida: ręcznie, H11 i R10 po P12. |
| DAN-03 | K1–K4 | `history.test.ts:84-295`, `history-layers.test.ts:75-186`, `:495-720`, `e2e/layers-history.spec.ts:156-275` | OK | |
| DAN-01 | K1–K4 | `lesson-format.test.ts`, `lesson-file.test.ts`, `e2e/lesson-file.spec.ts`, `src-tauri/src/files.rs` (`dan_01_*`) | OK | Strony, tła, multimedia i notatki w K1 powstaną w krokach 1.8, 1.9 i 1.12. |
| WAR-12 | K1–K4 w wersji v1 | `tools/api-docs.test.ts`, `tools/eslint-rules/boundaries.test.ts`, `app/src/composition/layers.test.ts`, `packages/plugin-api/src/api.test.ts` | OK | Typy i wersja API (1.3.0) bez zmian. Dokumentację końcową domyka krok 1.13. |

**Status w MACIERZ:** ZAIMPL. dla RYS-13, DAN-01 i DAN-03 oraz W TOKU dla WAR-12 są uzasadnione. Kryteria K1–K3 RYS-13 są spełnione, a brak dotyczy zakresu tego kroku. Drobne: wiersz DAN-03 nadal mówi, że progi D18 są „do zatwierdzenia”, a właściciel zatwierdził je 2026-11-19.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-6) | Vitest 351/351, e2e 114/114, cargo 13/13 | Bez regresji. Krok nie osłabił żadnego wcześniejszego testu. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `Board.step` działa na dowolnym narzędziu; test z osobną wtyczką (`editing.test.ts:1134`), reguła importów zielona. |
| Izolacja warstw (WAR-06) | OK | Tekst trafia na swoją warstwę; dwie warstwy rysunkowe sprawdzone sondą. |
| Brak tekstów UI na sztywno (UI-01) | OK | Krok nie dodaje tekstów interfejsu. |
| Wspólny mechanizm cofania (DAN-03) | OK | Zapisany tekst to zwykły krok historii. |
| Leniwe ładowanie (NF-03) | OK | Bez zmian. |
| Licencje zależności (NF-01) | OK | Brak nowych zależności. |
| Offline (NF-05) | OK | Krok nie dodaje dostępu do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
Nowych funkcji spoza planu nie ma. Ustalenia audytu:

1. **Poprawka zapisanego tekstu ginie po cofnięciu jego utworzenia (priorytet średni).**
   - **Jak powtórzyć:** wpisz „Stary”, naciśnij Escape, otwórz tekst ponownie, dopisz „ i nowy”, kliknij cofanie. Pole nadal pokazuje „Stary i nowy”, ale po Escape tablica jest pusta. Ponowienie przywraca samo „Stary”.
   - **Zasięg:** każda warstwa rysunkowa. Na dodanej warstwie drugie cofnięcie zabiera warstwę, a dopisany tekst przepada mimo poprawki z tego kroku. Potwierdzone w aplikacji Tauri, Chromium i WebKit.
   - **Przyczyna:** `packages/layer-drawing/src/text-tool.ts:96-99`. Przy kończeniu edycji wtyczka podmienia tekst o tym samym identyfikatorze, a po cofnięciu takiego tekstu już nie ma. Kod pochodzi z kroku 1.6, krok 1.6-poprawka-6 go nie zmieniał.
2. **`deactivate()` bywa wywoływane dwa razy (priorytet niski).** Przy dodaniu i usunięciu warstwy oraz otwarciu lekcji program woła hak przed zmianą i drugi raz po niej (`board.ts:215-221`). Przy usunięciu i otwarciu lekcji warstwy narzędzia już wtedy nie ma i jej polecenia są pomijane. Wbudowanym narzędziom to nie szkodzi. Opis API o tym nie mówi, a autor wtyczki może w drugim wywołaniu wykonać zmianę ponownie.
3. **Testy projektu nie sprawdzają, czy cofnięty tekst znika z ekranu (priorytet niski).** Gdyby warstwa przestała się odrysowywać po takim cofnięciu, żaden test by tego nie zauważył (M5). Dziś działa to poprawnie.
4. **Po kliknięciu cofania pole tekstowe może zostać otwarte bez fokusu (do wiadomości).** Dotyczy cofnięcia zmiany innej niż warstwa narzędzia (C4). Dalsze litery pojawią się dopiero po kliknięciu pola. Tak było już przed tym krokiem.

## 7. Testy ręczne dla właściciela
Windows (WebView2), aplikacja zbudowana z gałęzi `etap-1`. Program otwarty teraz przez właściciela zawiera ten kod. Numeracja kontynuuje H36.

- [ ] H28, powtórzenie (RYS-13, DAN-03, Windows): dodaj warstwę rysunkową, wpisz na niej tekst i bez kończenia edycji kliknij przycisk cofania, potem ponawiania, potem dwa razy cofania. → Pierwsze cofnięcie zabiera sam tekst, ponowienie go przywraca, następne dwa cofnięcia zabierają tekst i warstwę. (W kopii aplikacji sprawdzone automatycznie: zgodne.)
- [ ] H37 (RYS-13, DAN-03, Windows): dodaj warstwę rysunkową, usuń ją, cofnij usunięcie. Wybierz tę warstwę w panelu, wpisz na niej tekst i bez kończenia edycji kliknij ponawianie. → Warstwa z tekstem zostaje, przycisk ponawiania jest nieaktywny, cofnięcie zabiera sam tekst.
- [ ] H38 (RYS-13, usterka z sekcji 6, pkt 1, Windows): wpisz „Stary”, naciśnij Escape, kliknij tekst narzędziem „Tekst”, dopisz „ i nowy” i kliknij cofanie. Naciśnij Escape, potem kliknij ponawianie. → Oczekiwane: dopisany tekst nie ginie. Obecnie wraca samo „Stary”.
- [ ] H39 (RYS-13, DAN-03 D3, Android; po P12): dodaj warstwę rysunkową, wpisz na niej tekst z klawiatury ekranowej, stuknij tablicę dwoma palcami, potem trzema. → Pierwszy gest zabiera tekst, drugi go przywraca, warstwa zostaje.
- [ ] H40 (RYS-13, DAN-01 K4, DAN-03, Linux WebKitGTK; po P12): H28, H37 oraz Ctrl+S z fokusem w polu tekstowym i ponowne otwarcie lekcji. → Jak na Windows; tekst jest w pliku.
- Otwarte z poprzednich raportów i związane z tekstem: H11, H13, H24–H27. Pozostałe otwarte: H29–H36.

## 8. Zalecenia
1. **(Średni, RYS-13, wymaga zgody właściciela na krok poprawkowy)** Nie gubić poprawki tekstu, którego utworzenie cofnięto. Najprostsze rozwiązanie: gdy tekstu nie ma już na warstwie, zapisać zawartość pola jako nowy tekst. Dodać testy na zwykłej i na dodanej warstwie. Najlepiej przed krokiem 1.7 albo razem z nim.
2. **(Niski, WAR-12)** Dopisać w opisie `deactivate()` i w przewodniku, że hak może być wywołany ponownie, gdy warstwy już nie ma, więc powinien najpierw porzucić to, co trzyma otwarte. Najpóźniej w kroku 1.13.
3. **(Niski)** W teście e2e cofania na dodanej warstwie sprawdzać też piksele: tekst znika po cofnięciu i wraca po ponowieniu.
4. **(Niski)** Usunąć z wiersza DAN-03 w MACIERZ nieaktualne „progi stuknięcia D18 do zatwierdzenia”.
