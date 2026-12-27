# Raport weryfikacji: etap 1 krok 1.8-poprawka-3 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-27 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4 „Krok 1.8-poprawka-3”, kryteria RYS-12 K1, WAR-03 K1, TLO-08 K1, WEJ-03 K2; decyzje D1, P24) |
| Commit | d7efe22dcc0f9e80b6e2f709a9c8d43ca2d86641 (poprzedni stan: 6ddc817) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Cel kroku jest osiągnięty. Testy lasera nie zależą już od szybkości komputera: trzy pełne przebiegi Playwright z rzędu są zielone, a testy lasera przechodzą także na mocno obciążonym komputerze. Żadne ich sprawdzenie nie zostało osłabione, a kod lasera się nie zmienił. Luki A3 i A4 są zamknięte.

Usterka A2 jest usunięta w obu opisanych sytuacjach. Wynik jest warunkowy z dwóch drobnych powodów, oba w TLO-08:
- w jednym bardzo rzadkim przypadku stary komunikat o złym pliku nadal zostaje po otwarciu innej lekcji (B1),
- skutek uboczny ujawniony przez wykonawcę odbiega od litery planu i wymaga zgody właściciela (interpretacja 1).

Oceny ID w zakresie kroku: **OK 3** (RYS-12, WAR-03, WEJ-03), **CZĘŚCIOWO 1** (TLO-08), **BRAK 0**, **ODSTĘPSTWO 0**.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0, PowerShell, osobny worktree. Port 4173 był wolny, a aplikację zbudowano przed testami e2e.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK (także na końcu, z raportem) |
| Typy | `pnpm typecheck` | OK (407 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 561/561 (28 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Testy e2e, 3 pełne przebiegi | `pnpm test:e2e` | **3 z 3 zielone** (tabela niżej) |
| Test dymny | `pnpm test:smoke` | **Pominięto** zgodnie ze zleceniem |

### Pełne przebiegi Playwright
Zestaw ma 194 testy. Jeden jest zawsze pomijany: test dotyku w WebKit. Przebiegi szły jeden po drugim i audytor nie uruchamiał w tym czasie niczego innego. Limit czasu testu to 30 s.

| Przebieg | Wynik | Czas | Najdłuższy test | Testy lasera w WebKit |
|---|---|---|---|---|
| 1 | 193 zaliczone, 1 pominięty | 2,3 min | 10,7 s (TLO-08 PNG) | 4,8–6,6 s |
| 2 | 193 zaliczone, 1 pominięty | 2,5 min | 10,5 s (TLO-08 JPG) | 4,6–7,1 s |
| 3 | 193 zaliczone, 1 pominięty | 2,4 min | 11,2 s (TLO-08 JPG) | 5,1–7,3 s |

### Sondy audytora
Wszystkie sondy i zepsute wersje kodu działały na kopii projektu poza repozytorium. Kopia bez zmian daje build o tych samych nazwach plików co worktree.

- **Obciążenie:** trzy testy lasera po 5 razy w obu silnikach, 12 procesów i 12 dodatkowych programów zajmujących procesor: 30/30.
- **Spowolnienie każdej operacji testu o 0,4 s:** wszystkie testy lasera zielone.
- **Odczyt śladu opóźniony o 2,5 s:** dwa testy z A1 przechodzą w nowej wersji, a w starej nie, w obu silnikach. Potwierdza to twierdzenie z `docs/STAN.md`. Test zanikania przekracza wtedy limit 30 s w obu wersjach (uwaga B4).
- **Komunikat o pliku:** 16 scenariuszy w Vitest oraz sonda w Chromium i WebKit, na obecnym i poprzednim kodzie wtyczki.

## 3. Zgodność z wymaganiami
Skróty: `I` = `app/src/composition/input.test.ts`, `B` = `app/src/composition/background.test.ts`, `L` = `e2e/editing.spec.ts`, `tło/` = `packages/layer-background/src/`. Wymienione testy przeszły w uruchomieniu audytora.

### Wymagania
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| RYS-12 | K1: ślad zanika płynnie w 2 s (D1), nie trafia do dokumentu ani historii (testy) | `packages/layer-drawing/src/laser.ts:22` (bez zmian); `L:300`, `L:325`, `L:351` | OK | K2 w kroku 1.12 (P22), status W TOKU jest właściwy |
| WAR-03 | K1: na zablokowanej warstwie działa tylko laser (test) | `app/src/lib/core/board.ts:811` (bez zmian); `L:351` | OK | |
| TLO-08 | K1 w zakresie A2: komunikat o złym pliku a inna lekcja | `tło/index.ts:104`–`:110`, `tło/panel.ts:375`, `tło/presence.ts:9`; `B:427`, `B:442`, `B:460`, `B:479` | CZĘŚCIOWO | Działa we wszystkich typowych przypadkach; wyjątek: B1. Samo wstawianie obrazu działa poprawnie |
| WEJ-03 | K2: palce zaczynające gest w jednym punkcie (test) | `app/src/lib/core/input-router.ts:572`, `:576` (bez zmian); `I:287` | OK | K3 ręczny (R12) |

### Zakres prac z planu
| Punkt | Wynik | Sprawdzenie |
|---|---|---|
| A1. Dwa testy lasera niezależne od szybkości komputera | OK | Zegar strony stoi i przesuwa go tylko test. Obciążenie i spowolnienie: bez niepowodzeń |
| A1. Testy sprawdzają to samo co wcześniej | OK | Każde dawne sprawdzenie zostało (tabela niżej) |
| A1. Kod lasera bez zmian | OK | `packages/layer-drawing` nie zmienił się w kroku |
| A2. Brak komunikatu w innej lekcji po błędzie odczytu | OK | Usterka odtworzona na poprzednim kodzie, na obecnym nie występuje: Vitest, Chromium i WebKit |
| A2. Wcześniejszy komunikat znika po otwarciu innej lekcji | **CZĘŚCIOWO** | Jak wyżej, z wyjątkiem B1 |
| A2. W tej samej lekcji komunikat zostaje | OK | Zostaje po rysowaniu, cofaniu, ponawianiu, blokadzie, ukryciu, dodaniu i przesunięciu warstwy, zmianie tła i zmianie strony. Wyjątek: usunięcie warstwy tła (interpretacja 1) |
| A3. Testy czterech przypadków | OK | Każdy wykrywa odpowiednie psucie kodu |
| A4. Nierówne odstępy odczytu | OK | Wykrywane są skoki co 200 ms i także co 100 ms; poprzednia wersja nie wykrywała żadnych z nich |

### Testy wymagane w planie
| Test | Wynik |
|---|---|
| Błąd odczytu pliku po otwarciu innej lekcji | OK (`B:427`: plik nieczytelny, zły i dobry) |
| Błąd odczytu pliku bez otwierania innej lekcji | OK (`B:442`) |
| Testy sprawdzone celowym psuciem kodu | OK, potwierdzone własnym psuciem |
| Testy z punktu 1 przy spowolnionym odczycie śladu | OK |
| Trzy pełne przebiegi Playwright bez niepowodzeń | OK |

### Testy lasera przed zmianą i po niej
Kod psuto na 11 sposobów, a stare i nowe testy uruchamiano obok siebie w Chromium i WebKit. Wyniki w obu silnikach były takie same.

| Zepsuty laser | Stare testy | Nowe testy |
|---|---|---|
| Ślad w 10 skokach co 200 ms | nie wykrywają | wykrywają |
| Ślad w 20 skokach co 100 ms | nie wykrywają | wykrywają |
| Zanikanie w 2,2 s | 1 test | 2 testy |
| Zanikanie w 1,8 s | 1 test | 2 testy |
| Ślad znika od razu po puszczeniu przycisku | 1 test | 2 testy |
| Ślad nie znika do końca | 2 testy | 2 testy |
| Ślad zaczyna zanikać z opóźnieniem | 1 test | 1 test |
| Ślad niewidoczny, zostaje sam punkt | 3 testy | 3 testy |
| Laser rysuje też kreskę | 1 test | 1 test |
| Laser nie działa na zablokowanej warstwie | 1 test | 1 test |
| Pióro rysuje na zablokowanej warstwie | 1 test | 1 test |

Nowe testy wykryły wszystko, co stare, i dwa przypadki więcej. Jedna różnica: żaden test nie mierzy już zanikania na prawdziwym zegarze przeglądarki. Program używa tego samego zegara, którym steruje test, więc nie jest to luka w kryterium. Płynność na oko ocenia właściciel w istniejącym teście H5.

### Psucie kodu w A2 i A3 (Vitest)
Wykryto 12 z 13 zmian (czternasta nie liczy się, bo kod się nie kompilował):
- **A2 i A3, tło (10 z 10):** błąd odczytu omijający sprawdzenie lekcji, brak sprawdzenia po odczycie, brak sprawdzenia po wczytaniu, porównanie samego identyfikatora, pominięty typ warstwy, pominięte sprawdzenie obecności warstwy, komunikat nieczyszczony, komunikat znikający przy każdej zmianie, brak komunikatu po błędzie odczytu i brak komunikatu o złym pliku.
- **A3, gest (2 z 3):** brak nowego początku gestu i brak ochrony przed dzieleniem przez zero.
- **Niewykryte:** brak ochrony, gdy palce w trakcie gestu zejdą się w jednym punkcie. Plan tego nie wymaga (B5).

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.8-poprawka-2) | Vitest 561/561, testy Rust 13/13, e2e 3 × 193/193 | Bez regresji |

Krok zmienił trzy istniejące testy, wszystkie lasera. Żaden nie jest słabszy.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Krok nie zmienia rdzenia. `tło/presence.ts` korzysta tylko z publicznego API |
| Izolacja warstw (WAR-06) | OK | `tło/presence.ts:14` sprawdza właściciela warstwy przed odczytem danych |
| Brak tekstów UI na sztywno (UI-01) | OK | Bez nowych tekstów |
| Wspólny mechanizm cofania (DAN-03) | OK | Obraz nadal zapisywany przez `layer.execute`; komunikat nie dodaje kroków |
| Leniwe ładowanie (NF-03) | OK | Wtyczki nadal w osobnych plikach |
| Licencje zależności (NF-01) | OK | Bez nowych zależności, `pnpm-lock.yaml` bez zmian |
| Offline (NF-05) | OK | Brak odwołań do sieci |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

API wtyczek, `docs/api/`, format lekcji, plan, dokumentacja i ADR nie zmieniły się w kroku.

### MACIERZ, STAN i CHANGELOG
Wyniki kontroli, liczby i opisy w STAN są zgodne z tym, co zmierzył audytor. Drobne uwagi:
- CHANGELOG i MACIERZ podają bez zastrzeżeń, że komunikat znika po otwarciu innej lekcji. Nie jest to prawda tylko w przypadku B1.
- Skutek uboczny A2 jest w dzienniku STAN, ale nie ma go w „Otwartych pytaniach”, choć wymaga zgody właściciela.
- Wiersz WAR-03 w MACIERZ nie wymienia testu lasera na zablokowanej warstwie (`e2e/editing.spec.ts`), choć krok ma to ID.

## 6. Usterki, interpretacje i elementy spoza dokumentacji

### B1. Komunikat zostaje w innej lekcji po usunięciu i przywróceniu warstwy tła (priorytet niski, TLO-08)
- **Kroki:** wybierz obraz tła, w trakcie odczytu pliku usuń warstwę tła i cofnij usunięcie. Plik okazuje się zły albo nieczytelny, więc pojawia się komunikat. Otwórz inną lekcję.
- **Wynik:** komunikat zostaje w nowej lekcji. Potwierdzone w Vitest, Chromium i WebKit.
- **Przyczyna:** `tło/panel.ts:375`–`:378` zapomina warstwę (`asked = undefined`) w chwili jej usunięcia. Komunikat pokazany później nie ma już przypisanej lekcji, więc nic go nie czyści.
- **Skutek:** mylący tekst, bez zmian w danych. Znika po wyborze następnego pliku. Poprzedni kod zachowywał się tak samo. Trzeba zmieścić dwie czynności w czasie odczytu pliku, więc w praktyce prawie się to nie zdarza.
- **Naprawa:** zapamiętać warstwę ponownie w chwili pokazania komunikatu (`tło/panel.ts:317`) i dodać test.

### Zjawiska sprzed kroku, poza jego zakresem (priorytet niski)
- **B2. Dwa pliki wybrane jeden po drugim:** gdy pierwszy, zły, odczytuje się dłużej niż drugi, dobry, obraz jest ustawiony, ale pod przyciskiem pojawia się komunikat o złym pliku (`tło/panel.ts:317`).
- **B3. Komunikat o blokadzie nie znika po odblokowaniu:** gdy po jego pokazaniu zakończy się odczyt pliku wybranego w poprzedniej lekcji (`tło/panel.ts:318`). Znika po otwarciu innej lekcji.

Jedna poprawka usuwa B2 i B3: wynik wcześniejszego wyboru pomijać, gdy wybrano już następny plik.

### Uwagi do testów (priorytet niski)
- **B4.** Komentarz w `e2e/editing.spec.ts:56` mówi, że nic nie zależy od szybkości komputera. Zostaje limit 30 s: test zanikania czyta ślad 12 razy, więc przekracza limit, gdy każdy odczyt trwa około 2,5 s. W przebiegach trwał najwyżej 7,3 s, więc zapas jest duży.
- **B5.** Żaden test nie pilnuje palców, które w trakcie gestu zejdą się w jednym punkcie (`core/input-router.ts:576`). Kod działa poprawnie.

### Interpretacje do potwierdzenia przez właściciela
1. **Ujawniona przez wykonawcę:** komunikat o złym pliku znika też po usunięciu warstwy tła, dla której wybrano plik, i nie wraca po cofnięciu usunięcia. Plan mówi, że w lekcji, w której wybrano plik, komunikat zostaje. **Ocena: rozsądne.** Komunikat dotyczył warstwy, której już nie ma, a po jej usunięciu ustawienia tła i tak się chowają. Różnicę widać tylko po cofnięciu albo przy drugiej warstwie tła.
2. **Nieujawniona, znaleziona przez audytora:** przy dwóch warstwach tła komunikat zostaje widoczny po przełączeniu na drugą warstwę, choć dotyczy pierwszej. Tak było też przed krokiem.

Funkcji spoza dokumentacji i planu nie znaleziono. Nowy plik `presence.ts` to wspólne sprawdzenie potrzebne do A2.

### Czego nie sprawdzono
- Aplikacji Tauri i prawdziwego błędu odczytu z dysku (błąd był symulowany).
- Tabletu z Androidem i innego prawdziwego ekranu dotykowego.
- `pnpm test:smoke` (zgodnie ze zleceniem) i CI (niczego nie wypchnięto).

## 7. Testy ręczne dla właściciela
Nowych testów ręcznych nie ma: krok zmienia głównie testy, a zmiana komunikatu jest sprawdzona w obu silnikach przeglądarki. Wcześniejsze otwarte testy bez zmian: H44–H49, H51–H81 z poprzednich raportów (H79–H81 na Androidzie, po P12).

## 8. Zalecenia
1. **(Niski)** B1: poprawić przy najbliższej zmianie wtyczki tła, razem z B2 i B3. Osobny krok nie jest konieczny.
2. **(Niski, dokumentacja)** Dopisać interpretacje 1 i 2 do „Otwartych pytań” w STAN oraz test lasera do wiersza WAR-03 w MACIERZ.
3. **(Niski, testy)** B4 i B5: doprecyzować komentarz i dodać krótki test przy okazji zmian w tych plikach.
4. Właściciel: potwierdzić interpretację 1 i zdecydować, czy B1 przyjąć do wiadomości, czy zlecić poprawkę. Zdaniem audytora B1 nie musi wstrzymywać dalszych prac.
