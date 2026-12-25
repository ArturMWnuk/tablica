# Etap 1: testy z list ręcznych wykonane automatycznie (Windows, 2026-12-25)

Wykonał Claude na polecenie właściciela. Pola wyboru w raportach kroków pozostają **niezaznaczone**: akceptacja należy do właściciela (`docs/WORKFLOW.md`, bramka B4).

## 1. Wynik
Z 40 testów: **20 zgodnych**, 1 zgodny z uwagą (W5f), 1 obserwacja (F7), **18 niezgodnych z jednej wspólnej przyczyny (U1)**. Po usunięciu tej przyczyny w wersji testowej wszystkie 18 przeszły.

## 2. Usterki
### U1 (krytyczna): zbudowany program nie zapisuje lekcji ani autozapisu (DAN-01, DAN-02)
- **Objaw:** każde „Zapisz” kończy się komunikatem „Nie udało się zapisać pliku…”, plik nie powstaje. Autozapis też nie powstaje, więc po awarii nie ma czego przywrócić. „Zapisz” w pytaniu o niezapisane zmiany nie pozwala dokończyć operacji.
- **Przyczyna:** CSP w `src-tauri/tauri.conf.json` (od kroku 1.0) nie dopuszcza połączeń z `http://ipc.localhost`. WebView2 blokuje pierwsze wywołanie, Tauri przechodzi na zapasowy kanał, który przesyła dane jako JSON, a `raw_body` w `src-tauri/src/files.rs` przyjmuje tylko surowe bajty i zwraca „expected raw bytes”.
- **Dowód:** dziennik konsoli i zdarzenia CSP w programie; zapis nie działa także bez podłączonych narzędzi, z prawdziwej klawiatury. Ten sam kod z dopisanym `connect-src 'self' ipc: http://ipc.localhost` zapisuje poprawnie.
- **Dlaczego nie wykryto wcześniej:** e2e działa w przeglądarce z zastępczą platformą plików, a test dymny aplikacji nie zapisuje pliku. W `pnpm tauri dev` strona pochodzi z serwera deweloperskiego, więc CSP najpewniej tam nie obowiązuje (nie sprawdzano).
- **Android (z analizy kodu, nie sprawdzono):** Tauri nie używa tam kanału surowych bajtów, więc sama zmiana CSP nie wystarczy; `raw_body` musi przyjmować także JSON. Linux ma to samo CSP (nie sprawdzono).
- **Zalecenie:** krok poprawkowy: CSP, obsługa JSON w `raw_body`, test zapisu i odczytu w teście dymnym zbudowanej aplikacji (CI: Linux).

### U2 (średnia): nazwy narzędzi nie zmieniają języka od razu (UI-01)
Po przełączeniu na angielski pasek narzędzi nadal pokazuje „Pióro, Zakreślacz…”, a reszta interfejsu jest po angielsku. Nazwy zmieniają się dopiero po zmianie narzędzia. Miejsce: `app/src/components/ToolBar.svelte`.

### U3 (średnia): pasek ustawień nie mieści się w domyślnym oknie (UI-01, UI-02)
W oknie 1280 px pasek ma 1576 px, a strona nie przewija się w poziomie. Pola wyboru języka (od 1331 px) i motywu (od 1473 px) są poza oknem i nie da się ich kliknąć. W oknie na cały ekran 1920 px mieszczą się.

## 3. Uwagi bez oceny usterki
- **W5f:** pierwszy Escape po zmianie koloru cofa kolor i zostawia okno wyboru otwarte; zamyka je drugi. Tak działa okno koloru w WebView2.
- **F7:** drugi egzemplarz pyta o przywrócenie kopii działającego pierwszego.
- **G10:** pytanie o przywrócenie ma przyciski w języku systemu („Tak / Nie”), także gdy program jest po angielsku.

## 4. Sposób wykonania i ograniczenia
- Prawdziwa aplikacja Tauri w WebView2 159, Windows 11, kompilacja debug z kodu fbe9bb0, osobne identyfikatory i profile (dane zainstalowanej Tablicy nietknięte).
- Interfejs sterowany przez CDP, okna systemowe przez komunikaty Windows, H3 i W5f prawdziwą klawiaturą i myszą.
- **Zgodne** wykonano na niezmienionej konfiguracji. Wyjątek: G11, F6 i G9 sprawdzono w obu wersjach.
- **Niezgodne:** w niezmienionym programie wykonano F1, F1a, F2, F2a, P2, H8, H20, H22, G1–G5 (niepowodzenie przy zapisie). Dla G6, G7, G8 i G10 wynika to z braku autozapisu (kontrola F7), a dla Q4 z braku zapisu; tych pięciu nie powtarzano osobno.
- Q4 wykonano z interfejsem w trybie deweloperskim (`breakPlugin`), ale w zbudowanej aplikacji, nie w `pnpm tauri dev`.
- H18 z rysikiem symulowanym; H5 zmierzone, bez oceny na oko.

## 5. Lista
| Test | Raport kroku | Wynik |
|---|---|---|
| W5f | 1.4-poprawka-2 | ZGODNY z uwagą |
| W5g | 1.4-poprawka-2 | ZGODNY |
| W5h | 1.4-poprawka-2 | ZGODNY |
| W5i | 1.4-poprawka-2 | ZGODNY |
| W5j | 1.4-poprawka-2 | ZGODNY |
| F1 | 1.5 | NIEZGODNY (U1) |
| F1a | 1.5 | NIEZGODNY (U1) |
| F2 | 1.5 | NIEZGODNY (U1) |
| F2a | 1.5 | NIEZGODNY (U1) |
| F3a | 1.5 | ZGODNY |
| F6 | 1.5 | ZGODNY |
| Q4 | 1.5 | NIEZGODNY (U1) |
| P2 | 1.5 | NIEZGODNY (U1) |
| F7 | 1.5 | OBSERWACJA |
| G1 | 1.5-poprawka | NIEZGODNY (U1) |
| G2 | 1.5-poprawka | NIEZGODNY (U1) |
| G3 | 1.5-poprawka | NIEZGODNY (U1) |
| G4 | 1.5-poprawka | NIEZGODNY (U1) |
| G5 | 1.5-poprawka | NIEZGODNY (U1) |
| G6 | 1.5-poprawka | NIEZGODNY (U1) |
| G7 | 1.5-poprawka | NIEZGODNY (U1) |
| G8 | 1.5-poprawka | NIEZGODNY (U1) |
| G9 | 1.5-poprawka | ZGODNY |
| G10 | 1.5-poprawka | NIEZGODNY (U1) |
| G11 | 1.5-poprawka | ZGODNY |
| H1 | 1.6 | ZGODNY |
| H2 | 1.6 | ZGODNY |
| H3 | 1.6 | ZGODNY |
| H4 | 1.6 | ZGODNY |
| H5 | 1.6 | ZGODNY |
| H6 | 1.6 | ZGODNY |
| H7 | 1.6 | ZGODNY |
| H8 | 1.6 | NIEZGODNY (U1) |
| H9 | 1.6-poprawka | ZGODNY |
| H15 | 1.6-poprawka | ZGODNY |
| H18 | 1.6-poprawka | ZGODNY |
| H20 | 1.6-poprawka-2 | NIEZGODNY (U1) |
| H21 | 1.6-poprawka-2 | ZGODNY |
| H22 | 1.6-poprawka-2 | NIEZGODNY (U1) |
| H23 | 1.6-poprawka-2 | ZGODNY |

## 6. Powtórzenie po kroku 1.6-poprawka-4 (2026-12-25)
Aplikacja zbudowana z poprawionego repozytorium, bez zmian w CSP na potrzeby testów.
- **U1 usunięta:** wszystkie 18 niezgodnych testów jest teraz zgodnych. G4 i G5 nie przeszły w pierwszym przebiegu, gdy równolegle działały testy przejmujące klawiaturę i mysz; powtórzone osobno przeszły 3 razy na 3.
- **U2 i U3 usunięte:** nazwy narzędzi zmieniają się od razu, a wszystkie kontrolki paska mieszczą się w oknie 1280 px (dwa wiersze, 78 px wysokości).
- Testy zgodne wcześniej powtórzone po zmianie paska: bez zmian wyników (W5f z tą samą uwagą).
- Nie sprawdzono: Linux i Android; nowy test dymny w WebDriver (na tym komputerze sterownik nie pasuje do wersji WebView2, ten sam przebieg wykonano innym sterownikiem). Uruchomi go CI po wypchnięciu.
