# Raport weryfikacji: etap 1 krok 1.8-poprawka-2 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-27 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4 „Krok 1.8-poprawka-2”, kryteria OBS-01 K2, WEJ-03 K2, TLO-08 K1, RYS-12 K1, WAR-12; decyzje P31, D1, D5) |
| Commit | f0bae06ab0ea9104a602d8faf366daa570f29849 (poprzedni stan: a29d51d) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Usterki N1 i N2 są usunięte, a testy T3, T4 i test zanikania lasera spełniają plan. Audytor odtworzył N1 i N2 według kroków z poprzedniego raportu i żadna już nie występuje. Braków w działaniu programu, które łamałyby plan, nie znaleziono.

Wynik jest warunkowy z powodu stabilności testów, która jest celem kroku. W pierwszym z sześciu pełnych przebiegów Playwright nie przeszedł **inny test lasera**: „the laser works on a locked drawing layer, the pen does not” w WebKit (A1). Pięć następnych przebiegów było zielonych.

Oceny ID: **OK 5** (OBS-01, WEJ-03, TLO-08, WAR-12, RYS-12, wszystkie w zakresie kroku), **CZĘŚCIOWO 0**, **BRAK 0**, **ODSTĘPSTWO 0**. Wymaganie planu „trzy pełne przebiegi bez niepowodzeń”: CZĘŚCIOWO.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0, PowerShell, osobny worktree. Aplikację zbudowano przed e2e. Port 4173 był wolny, a serwer uruchomiony przez Playwright podawał build z tego worktree (sprawdzona ścieżka procesu i nazwy plików).

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK (także na końcu, z raportem) |
| Typy | `pnpm typecheck` | OK (406 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 554/554 (28 plików) |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Testy e2e, 6 pełnych przebiegów | `pnpm test:e2e` | **5 z 6 zielonych** (tabela niżej) |
| Test dymny | `pnpm test:smoke` | **Pominięto** zgodnie ze zleceniem |

### Pełne przebiegi Playwright
Zestaw ma 194 testy. Jeden jest zawsze pomijany: test dotyku w WebKit, bo prawdziwy dotyk można wysłać tylko w Chromium. Limit czasu testu to 30 s. Czasy testów dotyczą WebKit.

| Przebieg | Wynik | Czas | Najdłuższy test | „16 screens” | „fades out smoothly” |
|---|---|---|---|---|---|
| 1 | **192 zaliczone, 1 niezaliczony** | 3,2 min | 19,1 s (test niezaliczony) | 5,7 s | 12,2 s |
| 2 | 193 zaliczone | 2,4 min | 10,3 s (TLO-08 JPG) | 3,3 s | 7,8 s |
| 3 | 193 zaliczone | 2,6 min | 12,1 s (TLO-08 JPG) | 3,7 s | 7,4 s |
| 4 | 193 zaliczone | 2,6 min | 12,1 s (OBS-01, 1 000 000 px) | 4,6 s | 8,2 s |
| 5 | 193 zaliczone | 2,3 min | 11,0 s (OBS-02, strony) | 3,4 s | 7,9 s |
| 6 | 193 zaliczone | 2,4 min | 10,9 s (OBS-01, elipsa 1000 %) | 4,5 s | 6,7 s |

W trakcie przebiegów 1–3 audytor wykonywał krótkie, lekkie polecenia (odczyt plików, zapis skryptów poza repozytorium). Przebieg 1 był wyraźnie wolniejszy od pozostałych, więc to obciążenie mogło się przyczynić do niepowodzenia. W trakcie przebiegów 4–6 nie działo się nic innego.

### Mutacje
Kod psuto w pamięci albo w buildzie poza repozytorium.

| Obszar | Wykryte | Niewykryte |
|---|---|---|
| N1, gest (11 mutacji) | 8: sumowanie kroków (9 testów), brak nowego początku po dojściu i po podniesieniu palca, pominięta zmiana widoku przez coś innego, granica zawsze 10 %, granica od bieżącego powiększenia, brak dolnej i brak górnej granicy | 3: dwie nie zmieniają działania; trzecia to palce zaczynające w jednym punkcie (A3) |
| N2, obraz (6 mutacji) | 3: porównanie samego identyfikatora, brak sprawdzenia po wczytaniu, brak komunikatu o blokadzie | 3 (A3) |
| T3, pole `page` (2 mutacje) | 2 | 0 |
| Laser, e2e w obu silnikach (7 mutacji) | 5: ślad znikający od razu, w 4 skokach, zanikanie w 1 s, 2,2 s i 3 s | 2: 10 skoków co 200 ms i 20 skoków co 100 ms (A4) |
| „Pokaż całość” z granicą 10 %, e2e | „content on 16 screens” i „two drawings” w obu silnikach | — |
| N1 (sumowanie), e2e | Test dotyku w Chromium | — |

Każdy z 11 rodzajów psucia podanych w `docs/STAN.md` jest rzeczywiście wykrywany. Przy trzech zestawach Vitest naraz w dwóch mutacjach N1 nie przeszedł też niezwiązany test RYS-05 (`shapes.test.ts`). Powtórzony osobno z jedną z tych mutacji przeszedł, więc przyczyną było najpewniej obciążenie.

### Sondy audytora (poza repozytorium albo usunięte po użyciu)
- **Vitest:** 12 scenariuszy gestów i 6 grup scenariuszy obrazu, na obecnym i na poprzednim kodzie.
- **Przeglądarki:** N1 w Chromium (prawdziwy i symulowany dotyk) i WebKit (symulowany), N2 oraz prawdziwe komunikaty w obu silnikach.
- **Obciążenie:** trzy testy lasera w WebKit po 6 razy w starej i nowej wersji, 12 procesów: 36/36.

## 3. Zgodność z wymaganiami
Skróty: `I` = `app/src/composition/input.test.ts`, `B` = `app/src/composition/background.test.ts`, `P` = `app/src/composition/pages.test.ts`, `E` = `e2e/pages-background.spec.ts`, `core/` = `app/src/lib/core/`, `tło/` = `packages/layer-background/src/`. Wymienione testy przeszły w uruchomieniu audytora.

### Wymagania
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| OBS-01 | K2, P31: widok poniżej 10 % | `core/input-router.ts:569`, `:598`; `I:220`, `I:236`, `E:244`, `E:323` | OK | N1 usunięta. Status ZAIMPL. jest teraz uzasadniony |
| WEJ-03 | K2: przesuwanie i pinch dwoma palcami | `core/input-router.ts:548`, `:569`; `I:220`, `I:236`, `I:268`, `E:323` | OK | K3 ręczny (R12, H79) |
| TLO-08 | K1: obraz trafia na właściwe tło | `tło/index.ts:104`, `:110`, `:116`; `B:383`, `B:404` | OK | N2 usunięta; A2 to rzadki przypadek poza literą planu |
| WAR-12 | Testy pola `page` (API 1.6.0) | `core/board.ts:645`; `P:314` (dwa warianty) | OK | API bez zmian; wymaganie zostaje W TOKU do 1.13 |
| RYS-12 | K1: płynne zanikanie wg D1 (test) | `packages/layer-drawing/src/laser.ts:22` (bez zmian); `e2e/editing.spec.ts:309` | OK | K2 w kroku 1.12 (P22). Drugi test lasera: A1 |

### Zakres prac z planu
| Punkt | Wynik | Sprawdzenie |
|---|---|---|
| 1. Przesuwanie nie zmienia powiększenia (poniżej 10 %, 10 %, 1000 %) | OK | 275 kombinacji (11 powiększeń od 0,3 % do 1000 %, 5 kierunków, 5 kolejności zdarzeń): największa zmiana powiększenia rzędu 10⁻¹⁶, błąd położenia rzędu 10⁻¹³ px. Poprzedni kod: do 3,9 raza |
| 1. Powiększenie zależy od odległości względem początku gestu | OK | Kolejność i liczba zdarzeń nie zmieniają wyniku; 200 kroków z drganiem palców: bez zmiany |
| 1. Poniżej 10 % zsuwanie nic nie robi, rozsuwanie bez przeskoku | OK | Punkt między palcami zostaje na miejscu |
| 2. Obraz nie trafia do innej lekcji, bez mylącego komunikatu | OK | 24 warianty: ten sam identyfikator, inny typ warstwy, brak warstwy tła, warstwa zablokowana, nieznana wtyczka, tryb stron; plik dobry i uszkodzony; lekcja otwarta i w trakcie otwierania |
| 2. Komunikat przy zablokowanej lub ukrytej warstwie zostaje | OK | Vitest oraz Chromium i WebKit; blokada i ukrycie przed wyborem i w trakcie wczytywania |
| 3. T3: dwa testy pola `page` | OK | Obie mutacje wykryte |
| 4. T4: skrócony test „content on 16 screens” | OK | 3,3–5,7 s w WebKit (wcześniej 22,8–25,0 s). Test nadal rysuje na 16 ekranach, liczy 16 kresek i sprawdza równe odstępy |
| 5. RYS-12: test niezależny od liczby klatek | OK | Test sam przesuwa zegar strony; Vitest i e2e wykrywają ślad znikający skokowo i zanikający w innym czasie |

### Testy wymagane w planie
| Test | Wynik | Uwagi |
|---|---|---|
| Przesuwanie wzdłuż i w poprzek linii palców przy 5, 10, 100 i 1000 % | OK | `I:220`, 12 wariantów, każdy w obu kolejnościach palców |
| Zsuwanie i rozsuwanie poniżej 10 % | OK | `I:236` |
| E2e z dotykiem w Chromium | OK | `E:323`; wykrywa powrót N1 |
| Inna lekcja otwarta w trakcie wczytywania | OK | `B:383`, dwa warianty |
| Dwa testy z punktu 3 | OK | `P:314` |
| Testy sprawdzone celowym psuciem kodu | OK | Potwierdzone własnymi mutacjami |
| Trzy pełne przebiegi bez niepowodzeń | **CZĘŚCIOWO** | Przebiegi 2–6 zielone, przebieg 1 nie (A1) |

Nazwy testów odpowiadają temu, co testy sprawdzają.

### Odtworzenie N1 i N2
- **N1:** lekcja na 16 ekranach, „Pokaż całość”, przesunięcie o ±150 px prawdziwym dotykiem w Chromium. Szerokość rysunku po ruchu to 1,00 poprzedniej (wcześniej 1,6–1,7), a widok przesuwa się dokładnie o 150 px. W WebKit tak samo, z dotykiem symulowanym.
- **N2:** zapisana lekcja z tłem „Własny obraz” otwarta ponownie w trakcie wczytywania obrazu. Tło bez zmian, brak komunikatu, brak kroku cofania, w obu silnikach i także dla nieobsługiwanego pliku.

### Pozostałe przypadki gestu
| Przypadek | Wynik |
|---|---|
| Trzeci palec, podniesienie jednego, potem nowy palec | Powiększenie bez zmian przy 5, 10, 100 i 1000 % |
| „Pokaż całość”, „100 %”, Ctrl + kółko i przewijanie w trakcie gestu | Widok zostaje przy nowym powiększeniu i dalej się przesuwa |
| Palce zaczynają w jednym punkcie albo się mijają | Bez błędu i bez nieprawidłowego widoku |
| Gest przejęty przez linijkę, potem trzeci palec | Widok stoi, dopóki gest należy do linijki, potem przesuwa się bez zmiany powiększenia |
| Tryb stron i zmiana strony w trakcie gestu | Powiększenie bez zmian; zsuwanie zatrzymuje się na 10 % |
| Przerwany dotyk, położenie rysika w trakcie gestu | Powiększenie bez zmian |
| Zwykły pinch i kółko | Zwykły pinch zmienia powiększenie proporcjonalnie do odległości palców; kółko jak przed krokiem (te same wartości na starym i nowym kodzie) |

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.8-poprawka) | Vitest 554/554, cargo 13/13, e2e zielone w 5 z 6 przebiegów | Bez regresji w działaniu programu |

Krok zmienił dwa istniejące testy:
- **„the trail away from the pointer fades out smoothly”:** nie jest słabszy od poprzedniego. Każda z 10 próbek musi leżeć na prostej z D1 z dokładnością do 5 z 255. Nowy test wykrywa też zanikanie w 2,2 s i w 1 s. Poprzedni sprawdzał tylko, że ślad słabnie i ma ponad 3 wartości pośrednie.
- **„content on 16 screens”:** rysowanie idzie teraz przez zdarzenia wysłane naraz, ale przechodzą one przez ten sam potok wejścia. Test nadal wykrywa „Pokaż całość” z granicą 10 %.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | Zmiana w `core/input-router.ts` nie odwołuje się do warstw; `tools/eslint-rules/boundaries.test.ts` |
| Izolacja warstw (WAR-06) | OK | `tło/index.ts:104` sprawdza właściciela warstwy przed odczytem danych |
| Brak tekstów UI na sztywno (UI-01) | OK | Bez nowych tekstów |
| Wspólny mechanizm cofania (DAN-03) | OK | Obraz nadal zapisywany przez `layer.execute` |
| Leniwe ładowanie (NF-03) | OK | Wtyczki nadal w osobnych plikach |
| Licencje zależności (NF-01) | OK | Bez nowych zależności, `pnpm-lock.yaml` bez zmian |
| Offline (NF-05) | OK | Brak odwołań do sieci |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

API wtyczek, `docs/api/`, format lekcji, kod lasera, plan i ADR nie zmieniły się w kroku.

### MACIERZ, STAN i CHANGELOG
Wyniki kontroli i czasy podane w STAN są wiarygodne, a liczba 36 wierszy ZAIMPL. się zgadza. Trzy drobne nieścisłości:
- Interpretacja o powrocie poniżej 10 % jest tylko w dzienniku STAN. Nie ma jej w „Otwartych pytaniach”, choć wymaga potwierdzenia właściciela.
- STAN podaje, że zanikanie w czasie rzeczywistym sprawdza osobny test lasera. Ten test sprawdza tylko, że ślad znika najpóźniej po 5 s; przechodzi też, gdy ślad zanika w 1 s, 2,2 s albo w 4 skokach.
- W MACIERZ test e2e WEJ-03 jest w uwagach, a nie w kolumnie „Testy”.

## 6. Usterki, luki i interpretacje

### A1. Drugi test lasera zależy od szybkości komputera (priorytet średni, testy, RYS-12, WAR-03)
- **Miejsce:** `e2e/editing.spec.ts:354`, test „the laser works on a locked drawing layer, the pen does not”. Tak samo zbudowana jest asercja w wierszu 301 (test „the laser draws nothing on the board”).
- **Wynik:** w przebiegu 1 w WebKit krycie śladu wyniosło 0 zamiast więcej niż 0.
- **Przyczyna:** test rysuje i odczytuje ślad w czasie rzeczywistym, a ślad znika po 2 s. W zapisie nieudanego testu sam ruch myszy trwał 1,7 s, a odczyt kolejne 2,6 s, więc ślad zdążył zniknąć.
- **To nie jest skutek kroku:** warunek jest taki sam od kroku 1.6-poprawka-5, a program działa poprawnie. Krok objął tylko jeden z trzech testów lasera.
- **Odtworzenie:** pełny przebieg na obciążonym komputerze. Próba z samymi testami lasera (12 procesów) przeszła 36/36, więc zjawisko jest rzadkie.

### A2. Komunikat o złym pliku w innej lekcji po błędzie odczytu (priorytet niski, TLO-08)
- **Kroki:** wybierz obraz tła, w trakcie odczytu pliku otwórz inną lekcję, a odczyt kończy się błędem, np. plik usunięto lub odłączono dysk.
- **Wynik:** nowa lekcja pokazuje „nie udało się odczytać obrazu”, choć jej to nie dotyczy.
- **Przyczyna:** błąd z `tło/index.ts:109` omija sprawdzenie w wierszu 110, a `tło/panel.ts:311` zamienia go na komunikat.
- **Ocena:** plan zakazuje komunikatu o blokadzie, więc go nie łamie. Zdanie w CHANGELOG „ani o złym pliku” nie jest jednak prawdziwe w tym przypadku. Potwierdzone tylko w Vitest.
- **Zjawisko pokrewne, sprzed kroku:** komunikat o złym pliku pokazany wcześniej zostaje w panelu po otwarciu innej lekcji.

### A3. Luki w testach (priorytet niski)
Działanie jest poprawne (sondy), ale żaden test go nie pilnuje:
- inna lekcja otwarta w trakcie odczytu pliku (`tło/index.ts:110`),
- warstwa o tym samym identyfikatorze, ale innego typu,
- warstwa tła usunięta w trakcie wczytywania,
- palce zaczynające gest w jednym punkcie (`core/input-router.ts:572`), w praktyce prawie niemożliwe.

### A4. Test zanikania nie widzi drobnych skoków (priorytet niski, testy)
Test odczytuje krycie co 200 ms, więc nie wykrywa śladu zmieniającego się w 10 równych skokach co 200 ms. Poprzednia wersja też by go nie wykryła (7 wartości pośrednich). Skoki widoczne jako skoki (4 i mniej) są wykrywane, więc plan jest spełniony. Wystarczyłby nierówny odstęp próbek.

### Interpretacje
**Ujawniona przez wykonawcę:** w geście zaczętym poniżej 10 % ponowne zsunięcie palców wraca najwyżej do powiększenia z początku gestu. **Ocena: uzasadniona.** Wynika wprost ze zdania planu o początku gestu. Granica 10 % liczona od bieżącego powiększenia przywraca N1 (mutacja). Skutek: w jednym geście można zejść np. z 20 % do 5 %, ale nigdy niżej, niż widok był na początku. Do potwierdzenia przez właściciela.

**Nieujawnione, znalezione przez audytora.** Nie łamią planu, do potwierdzenia przez właściciela:
1. Na granicach zakresu ruch „w drugą stronę” zaczyna działać dopiero po powrocie palców do odległości, przy której osiągnięto granicę. Przykład: gest zaczęty przy 1000 %, palce rozsunięte trzykrotnie i zsunięte z powrotem. Widok zostaje przy 1000 %, a przed krokiem pomniejszał się do 333 %.
2. To samo poniżej 10 %: po zsunięciu palców rozsuwanie działa dopiero, gdy palce są dalej od siebie niż na początku gestu.
3. Obraz odrzucony po otwarciu innej lekcji albo usunięciu warstwy tła znika bez komunikatu. Jeśli użytkownik cofnie usunięcie warstwy dopiero po wczytaniu, wraca ona bez obrazu. Jeśli cofnie je wcześniej, obraz zostaje ustawiony.

Punkty 1 i 2 to typowe zachowanie gestu liczonego od jego początku i skutek wymagania planu, ale zmieniają także zwykłe powiększanie dwoma palcami przy 10 % i 1000 %.

Funkcji spoza dokumentacji i planu nie znaleziono.

### Czego nie sprawdzono
- Aplikacji Tauri, tabletu z Androidem i innego prawdziwego ekranu dotykowego.
- Prawdziwego dotyku w WebKit (tylko zdarzenia symulowane).
- `pnpm test:smoke` (zgodnie ze zleceniem) i CI (niczego nie wypchnięto).

## 7. Testy ręczne dla właściciela
Gałąź `etap-1` nie zawiera jeszcze tego kroku ani kroku 1.8-poprawka. Aplikację trzeba zbudować z commita f0bae06.

- [ ] H79 (OBS-01, WEJ-03, Android, po P12): otwórz długą lekcję, kliknij „Pokaż całość” i przesuń tablicę dwoma palcami w bok i w dół. → Wielkość się nie zmienia.
- [ ] H80 (OBS-01, WEJ-03, Android, po P12): w tym samym widoku zsuń palce, a potem je rozsuń. → Zsuwanie nic nie robi, rozsuwanie powiększa płynnie, bez przeskoku.
- [ ] H81 (OBS-01, WEJ-03, Android, po P12): powiększ dwoma palcami do 1000 %, rozsuń palce jeszcze dalej i zsuń je w tym samym geście. → Widok zaczyna się pomniejszać dopiero po chwili. Oceń, czy to nie przeszkadza (interpretacja 1).
- Wcześniejsze otwarte testy (H44–H49, H51–H78) bez zmian. H71 i H75–H78 można wykonać na Windows na tej samej wersji.

## 8. Zalecenia
1. **(Średni, testy)** A1: uniezależnić od szybkości komputera także dwa pozostałe testy lasera (`e2e/editing.spec.ts:301`, `:354`), np. tym samym sterowaniem zegarem strony. Dopóki to nie nastąpi, pełny przebieg może czasem być czerwony bez błędu w programie.
2. **(Niski)** A2: sprawdzać zamknięcie lekcji także po błędzie odczytu pliku. Przy okazji czyścić komunikat o złym pliku po otwarciu innej lekcji.
3. **(Niski, testy)** A3: dodać testy otwarcia lekcji w trakcie odczytu pliku, warstwy innego typu i usuniętej warstwy. A4: próbkować ślad w nierównych odstępach.
4. **(Niski, dokumentacja)** Dopisać interpretacje z sekcji 6 do „Otwartych pytań” w STAN, poprawić zdanie o teście w czasie rzeczywistym i kolumnę „Testy” wiersza WEJ-03 w MACIERZ.
5. Właściciel: potwierdzić interpretacje i zdecydować, czy A1 poprawić teraz, czy razem z następnym krokiem.
