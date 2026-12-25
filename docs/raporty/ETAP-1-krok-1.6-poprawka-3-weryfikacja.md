# Raport weryfikacji: etap 1 krok 1.6-poprawka-3 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-25 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4, krok 1.6-poprawka-3) |
| Commit | 427290b2c2df9a26a362242daf099be6d02f3e3c (zmiany kroku: 9c8a6eb; kod zawiera też kroki 1.6-poprawka-4 i 1.6-poprawka-5, których ten raport nie ocenia) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Główna część kroku działa. Tekst w trakcie pisania trafia do pliku przy Zapisz i Zapisz jako, a Nowa, Otwórz (także z Ostatnich plików) i zamknięcie lekcji pytają o niego. Potwierdzają to testy projektu, sprawdzenie tych testów przez mutację oraz sondy audytora w Vitest, Chromium i WebKit. Wszystkie kontrole są zielone: Vitest 344/344, e2e 110/110, cargo test 13/13. Oceny ID: **OK 2** (RYS-13, DAN-01), **CZĘŚCIOWO 1** (WAR-12), **BRAK 0**, **ODSTĘPSTWO 0**.

Wynik jest WARUNKOWO, bo opis `deactivate()` nie wymienia wszystkich sytuacji wywołania haka, a jedno jego zdanie jest nieprawdziwe. Przy cofnięciu dodania warstwy i ponowieniu jej usunięcia hak działa dopiero po wyjęciu warstwy z lekcji, więc „warstwa jest wtedy jeszcze edytowalna” się nie zgadza. Skutek dla użytkownika: tekst pisany na takiej warstwie przepada (usterka starsza niż ten krok, sekcja 6).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0 (portable), PowerShell. Commit 427290b, czyste drzewo robocze. E2e uruchomione osobno od kompilacji Rust.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK |
| Typy | `pnpm typecheck` | OK (tsc ×2; svelte-check: 380 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 344/344 (21 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` | 110/110 (Chromium i WebKit, 1,9 min) |
| Lint Rust | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |

Nie uruchomiono: `pnpm test:smoke` (zbudowana aplikacja Tauri).

### Mutacje (na kopii poza repozytorium)
| Mutacja w `app/src/lib/files/session.ts` | Wynik |
|---|---|
| M1: usunięte `finishTool()` z `settleChanges` | Nie przechodzą 3 testy: Nowa, Otwórz, zamknięcie |
| M2: usunięte `finishTool()` z `saveTo` | Nie przechodzi test Zapisz |

Testy kroku rzeczywiście pilnują obu zmian.

### Sondy audytora (na kopii poza repozytorium)
Vitest, 18 przypadków (A1–A15), wszystkie przeszły:
- **A1:** poprawiony istniejący tekst, Zapisz do znanego pliku → w pliku nowa treść, 2 kroki historii.
- **A2:** anulowane „Zapisz jako” → tekst zostaje na tablicy, lekcja niezapisana; drugie „Zapisz jako” zapisuje oba teksty.
- **A3:** Nowa, Otwórz, zamknięcie z odpowiedzią „Zapisz” → tekst w pliku, jedno pytanie.
- **A4:** Nowa i zamknięcie, „Zapisz”, nieudany zapis → operacja anulowana, tekst zostaje.
- **A5:** „Nie zapisuj” → nowa lekcja bez tekstu, pusta historia.
- **A6:** tekst otwarty dwuklikiem narzędziem „Zaznaczanie” (aktywne jest zaznaczanie, nie tekst) → Nowa pyta, Zapisz zapisuje.
- **A7:** Ostatnie pliki → pytanie.
- **A8:** puste pole albo tekst otwarty bez zmian → brak zbędnego pytania.
- **A9:** aktywna warstwa tła w trakcie pisania → Zapisz zapisuje tekst na warstwie rysunkowej.
- **A10:** po Zapisz zaznaczenie znika (Delete nic nie usuwa); bez `finishTool()` w `saveTo` zostaje. Zob. sekcja 6.
- **A11:** autozapis w trakcie pisania nie tworzy kopii i nie zamyka pola. Zob. sekcja 6.
- **A12, A13:** cofnięcie dodania i ponowienie usunięcia warstwy w trakcie pisania na niej → tekst przepada. Zob. sekcja 6.
- **A14:** wtyczka testowa z hakiem: przy pięciu poleceniach Plik i przy dodaniu warstwy polecenie z `deactivate()` jest zapisane, przy cofnięciu dodania warstwy jest pominięte.
- **A15:** wyjątek w `deactivate()` przy Zapisz → wtyczka uszkodzona, plik zapisany z jej danymi.

Przeglądarka, 5 scenariuszy × 2 silniki, 10/10:
- **E1:** Ctrl+S z fokusem w polu zapisuje „Zażółć”, a po ponownym otwarciu tekst jest w lekcji.
- **E2:** Nowa i Otwórz z menu oraz Ctrl+N i Ctrl+O pytają w trakcie pisania.
- **E3:** Zapisz i Zapisz jako z menu zapisują tekst.
- **E4:** potwierdza A12 przyciskami cofnij i ponów.
- **E5:** potwierdza A6 prawdziwym dwuklikiem.

## 3. Zgodność z wymaganiami
Zakres planu pokrywa zalecenia 1 i 2 z raportu kroku 1.6-poprawka-2. Zalecenie 3 zamknęła decyzja P27 (2026-12-25).

| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-13, DAN-01 K4 | Zakres 1: Zapisz i Zapisz jako kończą pracę narzędzia, tekst trafia do pliku | `app/src/lib/files/session.ts:254-256`, `app/src/lib/core/board.ts:240-243`, `packages/layer-drawing/src/index.ts:105-116`; test `RYS-13: Save stores a text being typed (1.6-poprawka-3)` (`lesson-file.test.ts:309`); M2; A1, A2, A6, E1, E3 | OK | Test projektu odczytuje zapisany plik. „Zapisz jako” idzie tą samą metodą `saveTo`, ale własny test z tekstem ma tylko w sondach. |
| RYS-13, DAN-01 K4 | Zakres 1: Nowa, Otwórz i zamknięcie okna pytają o wpisywany tekst | `session.ts:174-189` (`finishTool()` przed `dirty`), wywołania `:208`, `:218`, `:334`; okno: `app/src/composition/main.ts:53-58`; test `RYS-13: %s asks about a text being typed as an unsaved change` (`lesson-file.test.ts:320`, trzy przypadki); M1; A3–A8, E2 | OK | Zamknięcie sprawdzone na poziomie sesji (`close()`), nie prawdziwego okna: test ręczny H24. |
| WAR-12 (K1) | Zakres 2: opis `ToolDefinition.deactivate`, wiersz 1.2.0 i przewodnik wymieniają wszystkie sytuacje wywołania haka | `packages/plugin-api/src/plugin.ts:182-192`, `docs/api/README.md:22`, `docs/api/jak-napisac-warstwe.md:167`, `docs/api/referencja/interfaces/ToolDefinition.md:60`; test `WAR-12: reference documentation is generated from the current types` | CZĘŚCIOWO | Sytuacje z zalecenia 1 i polecenia Plik są opisane. Brakuje cofnięcia dodania i ponowienia usunięcia warstwy narzędzia. Hak wywołuje wtedy `followToolLayer` (`board.ts:196`, `:210-216`) po wyjęciu warstwy, a `execute` jest pomijane (`board.ts:397`; A14). Zdanie „The layer is still editable during the call” (`plugin.ts:187`) i jego odpowiednik w przewodniku są więc w tym przypadku nieprawdziwe. |
| WAR-12 (K1) | Zakres 2: opis pomijania poleceń starego uchwytu | `plugin.ts:64-70`, `docs/api/README.md:22`, `jak-napisac-warstwe.md:167`; działanie: `board.ts:394-399`, test `WAR-06: a layer handle kept from a replaced lesson changes nothing` | OK | Zgodne z P27. |
| RYS-13, DAN-01 | Zakres 3: testy Zapisz, Nowa, Otwórz, zamknięcie | `lesson-file.test.ts:309-333`; M1, M2 | OK | Brak e2e dla tego zachowania; plan go nie wymaga. |
| RYS-13 | K1–K3 (regresja) | Testy RYS-13 w `geometry.test.ts`, `editing.test.ts`, `e2e/editing.spec.ts` | OK | Klawiatura ekranowa Androida: ręcznie, R10 po P12. |
| DAN-01 | K1–K4 (regresja) | `lesson-format.test.ts`, `lesson-file.test.ts`, `e2e/lesson-file.spec.ts`, `src-tauri/src/files.rs` (`dan_01_*`) | OK | Strony, tła, multimedia i notatki w K1 powstaną w krokach 1.8, 1.9 i 1.12. |
| WAR-12 | K2–K4 (regresja) | `tools/eslint-rules/boundaries.test.ts`, `layers.test.ts`, `core.test.ts`, `api.test.ts` | OK | Całość WAR-12 domyka krok 1.13. |

**Status w MACIERZ:** ZAIMPL. dla RYS-13 i DAN-01 oraz W TOKU dla WAR-12 są uzasadnione. Drobne: wiersz DAN-01 nie wspomina o tej zmianie, a wiersz RYS-13 podaje `lesson-file.test.ts` tylko w uwagach, nie w kolumnie testów.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.6-poprawka-5) | Vitest 344/344, e2e 110/110, cargo 13/13 | Bez regresji zaliczonych kryteriów. Kroki 1.6-poprawka-4 i 1.6-poprawka-5 nie psują kroku 3: oba wywołania `finishTool()` i testy są bez zmian. |

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `finishTool()` działa na dowolnym aktywnym narzędziu; reguła importów w lint zielona. |
| Izolacja warstw (WAR-06) | OK | Tekst trafia na swoją warstwę także przy aktywnej warstwie tła (A9). |
| Brak tekstów UI na sztywno (UI-01) | OK | Krok nie dodaje tekstów interfejsu. |
| Wspólny mechanizm cofania (DAN-03) | OK | Tekst zapisany przez polecenie Plik to zwykły krok historii (A1). |
| Leniwe ładowanie (NF-03) | OK | Moduł formatu nadal ładowany przy pierwszym zapisie (`session.ts:17`). |
| Licencje zależności (NF-01) | OK | Krok 3 nie dodaje zależności. |
| Offline (NF-05) | OK | Bez zmian sieciowych w kroku 3. |
| Wykluczenia WYK-01–05 nienaruszone | OK | Brak funkcji z zakresu wykluczeń. |

## 6. Elementy spoza dokumentacji
Nowych funkcji spoza planu nie ma. Zachowania do wiadomości lub decyzji właściciela:

1. **Tekst ginie przy cofnięciu dodania warstwy (usterka starsza niż ten krok).** Dodaj warstwę rysunkową, pisz na niej i bez kończenia edycji kliknij przycisk cofania. Warstwa znika razem z tekstem, a ponowienie przywraca ją pustą (E4, Chromium i WebKit). To samo przy ponowieniu usunięcia warstwy (A13). `Board.undo` i `redo` nie kończą najpierw pracy narzędzia.
2. **Po Ctrl+S pole tekstowe się zamyka (skutek planu).** Dalsze litery nigdzie nie trafiają, dopóki użytkownik znów nie kliknie tekstu (E1). Przed krokiem pole zostawało otwarte, ale tekst nie był zapisywany.
3. **Zapisz kończy też zaznaczenie (skutek planu).** Po Ctrl+S Delete nie usuwa wcześniej zaznaczonej kreski (A10).
4. **Autozapis pomija tekst w trakcie pisania.** Jeśli nic innego się nie zmieniło, kopia nie powstaje (A11), więc po awarii tekst przepada. Wykonawca zapisał to w `docs/STAN.md`, ale w planie nie ma na to decyzji. Dotyczy DAN-02, poza zakresem kroku.

## 7. Testy ręczne dla właściciela
Windows (WebView2), zbudowana aplikacja z gałęzi `etap-1`, commit 427290b. Numeracja kontynuuje H23.

- [ ] H24 (RYS-13, DAN-01 K4, Windows): w nowej lekcji wpisz narzędziem „Tekst” słowo „test” i bez kończenia edycji zamknij okno krzyżykiem. Odpowiedz „Anuluj”. Zamknij ponownie i odpowiedz „Zapisz”, podaj nazwę pliku. Uruchom program i otwórz ten plik. → Pytanie pojawia się za każdym razem. Po „Anuluj” program działa, a tekst jest na tablicy. Po „Zapisz” okno się zamyka, a tekst jest w pliku.
- [ ] H25 (RYS-13, DAN-01 K4, Windows): wpisz „Zażółć” i bez kończenia edycji naciśnij Ctrl+S, podaj nazwę. Kliknij tekst, dopisz „ gęślą” i znów naciśnij Ctrl+S. Otwórz plik ponownie. → W pliku jest „Zażółć gęślą”, drugi zapis nie pyta o nazwę.
- [ ] H26 (RYS-13, ocena wygody, Windows): pisz tekst, w połowie zdania naciśnij Ctrl+S i pisz dalej bez klikania. → Obecnie pole zamyka się po zapisie, a dalsze litery się nie pojawiają. Oceń, czy tak ma być.
- [ ] H27 (RYS-14, ocena wygody, Windows): zaznacz kreskę, naciśnij Ctrl+S, potem Delete. → Obecnie zaznaczenie znika przy zapisie, a kreska zostaje. Oceń, czy tak ma być.
- [ ] H28 (RYS-13, DAN-03, Windows; usterka z sekcji 6, pkt 1): dodaj warstwę rysunkową, wpisz na niej tekst i bez kończenia edycji kliknij przycisk cofania, potem ponawiania. → Oczekiwane: tekst nie ginie. Obecnie warstwa wraca pusta.
- Otwarte z poprzednich raportów: H22 (wykonany automatycznie, czeka na akceptację właściciela), R10 (klawiatura ekranowa Androida, po P12).

## 8. Zalecenia
1. **(Niski, WAR-12 K1)** Uzupełnić opis `ToolDefinition.deactivate`, wiersz 1.2.0 i przewodnik o cofnięcie dodania i ponowienie usunięcia warstwy narzędzia. Napisać, że warstwy nie ma już wtedy w lekcji i polecenia są pomijane, albo usunąć tę różnicę według zalecenia 2.
2. **(Średni, RYS-13 / DAN-03, decyzja właściciela)** Kończyć pracę narzędzia przed krokiem cofania lub ponawiania, który wyjmuje jego warstwę z lekcji. Do ustalenia, co wtedy cofa pierwsze kliknięcie: sam tekst czy dodanie warstwy. Wystarczy krótki krok poprawkowy albo dołączenie do kroku 1.7, z testem.
3. **(Niski, decyzja właściciela)** Potwierdzić zamykanie pola tekstowego i zaznaczenia przy Zapisz (H26, H27) oraz pomijanie wpisywanego tekstu przez autozapis (sekcja 6, pkt 4).
4. **(Niski)** Dodać do projektu test tekstu otwartego dwuklikiem narzędziem „Zaznaczanie” (jak A6) i e2e Ctrl+S z fokusem w polu (jak E1). Uzupełnić wiersze DAN-01 i RYS-13 w MACIERZ.
