# Raport weryfikacji: etap 1 krok 1.6-poprawka-7 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-25 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-7, od linii 658) |
| Commit | 9f70a1cf7602da615fde4392231b7809d0226fa2 |
| **Wynik** | **ZALICZONY** |

## 1. Podsumowanie
Usterka z raportu kroku 1.6-poprawka-6 jest usunięta. Gdy w trakcie poprawiania tekstu cofnięto jego utworzenie, poprawka zostaje na tablicy jako jeden tekst w tym samym miejscu. Jedno cofnięcie zabiera cały ten tekst, a ponowienie go przywraca. Potwierdzono to w testach projektu, w Chromium i WebKit oraz w osobnej kopii zbudowanej aplikacji Tauri na Windows (36/36 sprawdzeń).

Oceny ID: **OK 2** (RYS-13, DAN-03), CZĘŚCIOWO 0, BRAK 0, ODSTĘPSTWO 0. Wszystkie uruchomione kontrole są zielone, regresji nie ma.

Nie znaleziono drogi, na której wpisywany tekst ginie albo się podwaja. Sekcja 6 opisuje trzy sprawy niskiego priorytetu. Dwie z nich to usterki w kodzie starszym niż ten krok, trzecia to luka w testach.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell. Lint, typy, Vitest, licencje npm i e2e uruchomiono w repozytorium. Build web, kontrole Rust, sondy i mutacje wykonano na kopii poza repozytorium. E2e działało osobno od kompilacji Rust.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 357/357 (21 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web (kopia) | `vite build` | OK, 7 plików identycznych z `app/dist` w repozytorium |
| Testy e2e | `pnpm test:e2e` | 116/116 (Chromium i WebKit, 1,9 min) |
| Format Rust (kopia) | `cargo fmt --check` | OK |
| Clippy (kopia) | `cargo clippy --all-targets -- -D warnings` | OK |
| Testy Rust (kopia) | `cargo test` | 13/13 |
| Licencje Rust (kopia) | `cargo deny --offline check licenses` | OK |
| Build aplikacji (kopia) | `tauri build --debug --no-bundle --config` (inny identyfikator) | OK |
| Test dymny | `pnpm test:smoke` | **Nie uruchomiono** |

Testu dymnego nie uruchomiono zgodnie ze zleceniem: steruje programem właściciela i korzysta z jego katalogu odzyskiwania.

CI nie sprawdziło jeszcze tego kodu. Gałąź `etap-1` ma 5 niewypchniętych commitów (od 29ddbbb do 9f70a1c).

### Zbudowana aplikacja
**Sprawdzono osobną kopię programu na Windows: 36/36 sprawdzeń w jednym przebiegu.**

- **Bezpieczeństwo danych właściciela:** kopia ma identyfikator `io.github.arturmwnuk.tablica.audyt7`, osobny katalog `target` i osobny profil WebView2. Identyfikator potwierdzono w pliku exe przed uruchomieniem i w działającym programie.
- **Zgodność z kodem:** skrypt główny (`391666fda7a2`) i skrypt warstwy rysunkowej z poprawką (`f2b44e014c39`), pobrane z działającego programu, są identyczne z `app/dist`.
- **Sterowanie:** CDP, WebView2 159, bez `msedgedriver`. Pytanie o zapis to prawdziwe okno systemowe.

| Nr | Sprawdzone w aplikacji | Wynik |
|---|---|---|
| C1 | Test H38, tekst otwarty narzędziami „Tekst”, „Zaznaczanie” i „Lasso” | Poprawka zostaje, ponawianie nieaktywne, jedno cofnięcie zabiera cały tekst, ponowienie go przywraca, w pliku jest jeden tekst |
| C2 | To samo na dodanej warstwie | Drugie cofnięcie zabiera poprawiony tekst, następne warstwę; ponowienia przywracają wszystko |
| C3 | Niezmieniony tekst i puste pole | Nic się nie zapisuje, ponowienie przywraca „Stary” |
| C4 | Ponowienie, które usuwa poprawiany tekst | Poprawka zostaje, jeden tekst w pliku |
| C5 | Zmiana samego stylu, wyjście przez wybór gumki | Tekst zostaje pogrubiony |
| C6 | Ctrl+S i Ctrl+N po cofnięciu utworzenia | Poprawka jest w pliku; Nowa pyta, a po „Anuluj” poprawka zostaje |
| C7 | Regresja kroku 1.6-poprawka-6 (H28, H37) | Zgodne |
| C8 | Konsola | Brak błędów |

**Czego nie sprawdzono w aplikacji:**
- wersji wydaniowej z instalatora,
- prawdziwych gestów palcami i rysika (stuknięcia dwoma i trzema palcami sprawdzono tylko symulacją w Vitest),
- Linuksa i Androida,
- autozapisu oraz H26 i H27, które są poza zakresem.

### Dane właściciela
Programu właściciela nie uruchamiano. Jego plik exe ma tę samą datę i sumę SHA-256 (`0CD483FA…1830`). W katalogach danych właściciela jest tyle samo plików (630) o tych samych rozmiarach i datach. Po testach usunięto tylko `%LOCALAPPDATA%\io.github.arturmwnuk.tablica.audyt7`.

### Mutacje (na kopii poza repozytorium)
Vitest projektu: 327 testów z `app/src` i `packages`.

| Mutacja | Testy projektu |
|---|---|
| N1: `text-tool.ts` sprzed kroku | Nie przechodzą 3 testy Vitest i nowy test e2e w Chromium i WebKit (zgodne z deklaracją w STAN) |
| N2: poprawka zawsze jako nowy tekst | Nie przechodzą 4 testy, w tym test podwójnego tekstu |
| N3: zapis także niezmienionego tekstu | Nie przechodzi 1 test |
| N4: zmiana samego stylu nie liczy się jako zmiana | **Przechodzą** (sekcja 6, pkt 3); wykrywa to sonda audytora |
| N5: nowy tekst dostaje stary identyfikator | Przechodzą; zachowanie widoczne dla użytkownika takie samo |
| N6: brak kończenia pracy przed cofnięciem warstwy (stan sprzed kroku 1.6-poprawka-6) | Nie przechodzą 4 testy |

### Sondy audytora
- **Vitest, 25 przypadków, wszystkie przeszły; dwa z nich tylko zapisują zachowanie opisane w sekcji 6, pkt 1 i 2.** Trzy narzędzia otwierające tekst, 13 sposobów opuszczenia pola (m.in. gumka, gumka rysika, blokada, ukrycie, dodanie i usunięcie warstwy), 5 poleceń Plik, cofnięte przesunięcie, limit 10 kroków, gesty, dwie warstwy rysunkowe, 30 powtórzeń z rzędu.
- **Test losowy (jeden z 25 przypadków):** 400 przebiegów, 9518 operacji, 1127 zamkniętych pól. Żaden wpisany tekst nie zginął i żaden się nie podwoił. Na kodzie sprzed kroku ten sam test wykrywa usterkę.
- **Chromium i WebKit, 9 scenariuszy × 2 silniki, 18/18.** Osiem scenariuszy sprawdza piksele i treść. Dziewiąty tylko zapisuje zachowanie opisane w sekcji 6, pkt 1.

## 3. Zgodność z wymaganiami

### Zakres kroku
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-13, DAN-03 | Zakres 1: zmieniona zawartość pola zapisuje się jako nowy tekst w tym samym miejscu; zapis czyści ponowienia, cofnięcie zabiera cały tekst | `packages/layer-drawing/src/text-tool.ts:89-106`, `app/src/lib/core/history.ts:104`; testy `RYS-13: a changed text is stored as a new one when undo took it away while editing` (`editing.test.ts:1204`) i `RYS-13: a correction is kept when undo takes the text away while editing` (`e2e/editing.spec.ts:199`); N1; C1 | OK | Test sprawdza miejsce, treść, brak ponowień i historię. |
| RYS-13, DAN-03 | Zakres 1: tekst usunięty przez ponowienie | `text-tool.ts:91-103`; test `RYS-13: a changed text is stored when redo removed it while editing` (`editing.test.ts:1248`); N1; C4 | OK | |
| RYS-13, DAN-03 | Zakres 2: dodana warstwa, najpierw tekst, potem warstwa | `app/src/lib/core/board.ts:483-490`, `text-tool.ts:89-106`; test `RYS-13: on an added layer undo takes the changed text first, then the layer` (`editing.test.ts:1224`); N1, N6; C2 | OK | Lekcja po cofnięciach i ponowieniach jest identyczna (sonda). |
| DAN-03 | Zakres 3: puste pole i niezmieniony tekst nic nie zapisują, ponowienie przywraca tekst | `text-tool.ts:86-99`, `:106`; test `DAN-03: an unchanged text or an empty field (%j) stores nothing, so the undo holds` (`editing.test.ts:1263`, 2 przypadki); N3; C3 | OK | Tak samo pole z samymi spacjami (sonda). |
| RYS-13 | Bez podwójnego tekstu, gdy cofnięto tylko wcześniejszą poprawkę | `text-tool.ts:91-102`; test `RYS-13: undo of an earlier correction does not duplicate the text being edited` (`editing.test.ts:1286`); N2 | OK | |
| — | Testy wymagane w planie | `editing.test.ts:1187-1299`, `e2e/editing.spec.ts:199` | OK | Wszystkie wymienione przypadki mają test. |

### Pokrewne drogi (sprawdzone sondami)
| Droga | Wynik |
|---|---|
| Tekst otwarty „Zaznaczaniem” lub „Lassem” | OK (Vitest, Chromium, WebKit, aplikacja) |
| Zmiana samego stylu | OK, tekst zostaje z nowym stylem |
| Gumka z paska, gumka rysika, wymazanie kreski po zapisaniu poprawki | OK, poprawka zostaje |
| Zapisz, Zapisz jako, Nowa, Otwórz, zamknięcie okna | OK, poprawka jest w pliku, a program pyta o zmiany |
| Cofnięcie, a potem ponowienie w trakcie tej samej edycji | OK, jeden tekst z tym samym identyfikatorem |
| Cofnięte przesunięcie poprawianego tekstu | OK, jeden tekst w miejscu pola |

### Kryteria ID (regresja)
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-13 | K1–K3 | `editing.test.ts:358-484`, `e2e/editing.spec.ts:134`, `:153`, `geometry.test.ts:200` | OK | Klawiatura ekranowa Androida: ręcznie, H11 i R10 po P12. |
| DAN-03 | K1–K4 | `history.test.ts:84-295`, `history-layers.test.ts:75-186`, `:451-848`, `e2e/layers-history.spec.ts:156-275` | OK | |
| RYS-13, DAN-03 | Krok 1.6-poprawka-6: cofnięcie dodania i ponowienie usunięcia warstwy w trakcie pisania | `board.ts:483-490`; `editing.test.ts:1074`, `:1094`, `:1108`, `:1124`, `e2e/editing.spec.ts:172`; N6; C7 | OK | |

**Status w MACIERZ:** ZAIMPL. dla RYS-13 i DAN-03 jest uzasadnione, a nowe uwagi są zgodne z kodem.

**Wzmianka o D18 w MACIERZ:** dopuszczalna. Zmiana dotyczy tylko opisu i jest prawdziwa: właściciel zatwierdził D18 2026-11-19 (plan, linia 793). Plan wyłącza zalecenie 4 z zakresu kroku, ale `docs/STAN.md` już przed tym krokiem przewidywał tę poprawkę „przy najbliższej zmianie MACIERZ”, a wykonawca ją odnotował. Zalecenie 4 jest zamknięte.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-7) | Vitest 357/357, e2e 116/116, cargo 13/13 | Bez regresji. Krok tylko dodaje testy, żadnego nie zmienia ani nie osłabia. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Zmiana tylko we wtyczce; rdzeń i API bez zmian, reguła importów zielona. |
| Izolacja warstw (WAR-06) | OK | Poprawka wraca na swoją warstwę także po zmianie aktywnej (sonda). |
| Brak tekstów UI na sztywno (UI-01) | OK | Krok nie dodaje tekstów interfejsu. |
| Wspólny mechanizm cofania (DAN-03) | OK | Zapis idzie przez `layer.execute(replaceContent(…))`. |
| Leniwe ładowanie (NF-03) | OK | Bez zmian; poprawka jest w skrypcie ładowanym leniwie. |
| Licencje zależności (NF-01) | OK | Brak nowych zależności. |
| Offline (NF-05) | OK | Krok nie dodaje dostępu do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
Krok nie dodaje funkcji spoza planu. Zmianę samego stylu traktuje jak zmianę tekstu, co jest zgodne z wcześniejszym działaniem edycji. Ustalenia audytu:

1. **Cofnięcie lub ponowienie w trakcie przeciągania jest nadpisywane (priorytet niski, DAN-03, RYS-03, RYS-14).** Nie dotyczy tekstu w trakcie pisania.
   - **Jak powtórzyć:** narysuj kreskę, wpisz tekst i cofnij go. Zacznij wymazywać kreskę, z wciśniętym przyciskiem myszy naciśnij Ctrl+Y i puść przycisk na kresce. Tekst wraca na chwilę i znika. Pierwsze cofnięcie przywraca samą kreskę, dopiero drugie cofnięcie i ponowienie przywracają tekst.
   - **Odwrotnie:** Ctrl+Z w trakcie przesuwania kreski „Zaznaczaniem” nie usuwa tekstu, bo tekst wraca po puszczeniu przycisku.
   - **Przyczyna:** gumka i zaznaczanie zapisują całą zawartość warstwy zapamiętaną na początku ruchu (`packages/layer-drawing/src/editing.ts:39`, `:55`, `selection.ts:196`, `:269`). Kod pochodzi z kroku 1.6. Gumkę potwierdzono w Vitest, Chromium i WebKit, zaznaczanie w Vitest.
2. **Pusty krok historii (priorytet niski, DAN-03).** Gdy cofnięcie przywróci starszą treść tekstu, a użytkownik wpisze w polu dokładnie tę samą treść, program zapisuje krok, który nic nie zmienia, i czyści ponowienia (`text-tool.ts:99`, porównanie z tekstem z chwili otwarcia). Tekst nie ginie. Tak było już przed tym krokiem.
3. **Brak testu zmiany samego stylu (priorytet niski, RYS-13).** Gdyby program przestał zapisywać taką zmianę, testy projektu by tego nie wykryły (N4). Dziś działa to poprawnie.

## 7. Testy ręczne dla właściciela
Windows (WebView2), aplikacja zbudowana z gałęzi `etap-1`. Program właściciela z 22:15:27 powstał po ostatniej zmianie kodu tego kroku. Audytor go nie uruchamiał, więc poniższe wyniki dotyczą osobnej kopii. Numeracja kontynuuje H40.

- [ ] H38, powtórzenie (RYS-13, DAN-03, Windows): wpisz „Stary”, naciśnij Escape, kliknij tekst narzędziem „Tekst”, dopisz „ i nowy” i kliknij cofanie. Naciśnij Escape, potem jeszcze raz kliknij cofanie i ponawianie. → Po Escape na tablicy jest „Stary i nowy”, a ponawianie jest nieaktywne. Cofnięcie zabiera cały tekst, ponowienie przywraca „Stary i nowy”. (W kopii aplikacji sprawdzone automatycznie: zgodne.)
- [ ] H41 (RYS-13, DAN-03, Windows): dodaj warstwę rysunkową, wpisz na niej „Stary”, naciśnij Escape, otwórz tekst dwuklikiem narzędziem „Zaznaczanie”, dopisz „ i nowy” i kliknij cofanie trzy razy. → Pierwsze cofnięcie zabiera „Stary” spod pola, a pole zostaje. Drugie zabiera tekst z polem, trzecie warstwę. Dwa ponowienia przywracają warstwę z tekstem „Stary i nowy”. (W kopii aplikacji sprawdzone automatycznie tekstem otwartym narzędziem „Tekst”: zgodne.)
- [ ] H42 (RYS-13, DAN-03, Windows): wpisz „Stary”, naciśnij Escape, otwórz tekst narzędziem „Tekst”, nic nie zmieniaj, kliknij cofanie, naciśnij Escape i kliknij ponawianie. Powtórz z wyczyszczonym polem. → Po Escape tablica jest pusta, ponowienie przywraca „Stary”. (W kopii aplikacji sprawdzone automatycznie: zgodne.)
- [ ] H43 (RYS-13, DAN-03, Linux WebKitGTK i Android; po P12): H38; na Androidzie z klawiaturą ekranową i przyciskiem cofania. → Jak na Windows.
- Otwarte z poprzednich raportów i związane z tekstem: H11, H13, H24–H28, H37, H39, H40. H28 i H37 są w kopii aplikacji zgodne (C7). Pozostałe otwarte: H29–H36.

## 8. Zalecenia
Żadne nie blokuje kroku 1.7.

1. **(Niski, DAN-03, RYS-03, RYS-14)** Nie nadpisywać cofnięcia i ponowienia wykonanego w trakcie przeciągania (sekcja 6, pkt 1), na przykład przerywać ruch gumki i zaznaczania albo wstrzymywać cofanie do puszczenia przycisku. Wymaga zgody właściciela. Warto rozważyć w kroku 1.7, bo figury będą przesuwane tym samym mechanizmem.
2. **(Niski, RYS-13)** Dodać test zmiany samego stylu istniejącego tekstu, także po cofnięciu jego utworzenia.
3. **(Niski, DAN-03)** Nie zapisywać kroku, gdy tekst w polu jest taki sam jak tekst na warstwie (sekcja 6, pkt 2).
4. Nadal otwarte zalecenia 2 i 3 z raportu kroku 1.6-poprawka-6: opis `deactivate()` (najpóźniej krok 1.13) i test znikania tekstu z ekranu na dodanej warstwie.
