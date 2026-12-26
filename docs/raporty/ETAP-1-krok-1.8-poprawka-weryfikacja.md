# Raport weryfikacji: etap 1 krok 1.8-poprawka (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-26 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4 „Krok 1.8-poprawka”, kryteria OBS-01 K1 i K2, OBS-02 K2, TLO-07 K1, TLO-08 K1, DAN-03, WAR-03; decyzje P30, P31, D5, D14, D16) |
| Commit | 96961541e91465b0ef8c3b543001bcaf08619d2c (poprzedni stan: e710670) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Usterki U1, U3, U4 i U5 oraz luki T1 i T2 z raportu 1.8 są usunięte. Audytor odtworzył kroki z tamtego raportu w Chromium i WebKit i żadna usterka już nie występuje.

Jeden punkt planu nie jest spełniony dla ekranu dotykowego. Gdy widok jest poniżej 10 %, **przesuwanie dwoma palcami powiększa widok** (w pomiarach 1,6–2,8 raza), a plan wymaga, żeby przesuwanie nie zmieniało powiększenia (N1). Mysz, kółko i Spacja działają poprawnie.

Oceny: **OK 7** (OBS-02, TLO-07, TLO-08, DAN-03, WAR-03, WAR-12, UI-01), **CZĘŚCIOWO 1** (OBS-01), **BRAK 0**, **ODSTĘPSTWO 0**.

Kontrole są zielone z jednym wyjątkiem: w drugim z trzech pełnych przebiegów Playwright nie przeszedł test lasera RYS-12 w WebKit. Test jest niestabilny od dawna i krok go nie zmieniał (sekcja 4).

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Ryzen 5 7530U (6 rdzeni), Node 26.13.0, PowerShell, osobny worktree. Przed e2e aplikację zbudowano, a port 4173 był wolny, więc serwer uruchomił Playwright z tego worktree. Podczas pełnych przebiegów audytor nie uruchamiał nic innego.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK (także na końcu) |
| Typy | `pnpm typecheck` | OK (406 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 536/536 (28 plików); na końcu ponownie 536/536 |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Testy e2e, przebieg 1 | `pnpm test:e2e` | 192/192 (3,0 min) |
| Testy e2e, przebieg 2 | `pnpm test:e2e` | **191/192** (2,9 min): RYS-12 „the trail away from the pointer fades out smoothly”, WebKit, 2 wartości pośrednie zamiast ponad 3 |
| Testy e2e, przebieg 3 | `pnpm test:e2e` | 192/192 (2,8 min) |
| E2e bez 16 nowych testów, dwa razy | `playwright test --grep-invert …` | 176/176 i 176/176 |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Test dymny | `pnpm test:smoke` | **Pominięto** zgodnie ze zleceniem |

Kroku nie sprawdzono w aplikacji Tauri.

### Mutacje
Kod psuto w pamięci albo w buildzie poza repozytorium. Testy projektu wykryły 12 z 14 mutacji.

| Mutacja | Wynik |
|---|---|
| U1: dolna granica 10 % w „Pokaż całość” | Wykryta (4 testy Vitest, 4 z 4 e2e) |
| U1: przeskok do 10 % przy powiększaniu; brak granicy 10 % | Wykryte (1 i 3 testy) |
| U3: brak sprawdzenia wybranego rodzaju | Wykryta |
| U4: brak sprawdzenia strony, brak `page`, strona z chwili wczytania, obraz lekcji przypisany do strony | Wykryte (4 z 4) |
| U5: brak komunikatu, komunikat zostaje po odblokowaniu | Wykryte (2 z 2) |
| T1: wyłączone `precision.ts` | Wykryta: przy 1000 % kreska, elipsa i osie w obu silnikach (6 z 6), przy 100 % 3 z 6 |
| T2: nowa strona zawsze na końcu | Wykryta |
| API: brak sprawdzenia, czy strona z `page` istnieje | **Niewykryta** (T3) |
| API: `page` działa też dla warstwy z danymi na stronach | **Niewykryta** (T3) |

### Sondy audytora (poza repozytorium albo usunięte po użyciu)
- **Vitest:** 15 scenariuszy U1, U3, U4, U5 i pola `page` oraz osobny pomiar gestu dwoma palcami.
- **Przeglądarki:** kroki U1, U3, U4 i U5 w Chromium i WebKit, prawdziwe zdarzenia dotyku w Chromium, widoczność kresek w długich lekcjach.
- Dwie sondy trzeba było poprawić: zły selektor grubości pióra i pamięć podręczna Vitest, przez którą pierwsze wyniki mutacji były nieważne. Podane wyniki pochodzą z poprawionych przebiegów.

## 3. Zgodność z wymaganiami
Skróty testów: `P` = `app/src/composition/pages.test.ts`, `B` = `app/src/composition/background.test.ts`, `E` = `e2e/pages-background.spec.ts`. Skróty plików: `core/` = `app/src/lib/core/`, `tło/` = `packages/layer-background/src/`. Wymienione testy przeszły w uruchomieniu audytora.

### Wymagania
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| OBS-01 | K1 ±1 000 000 px bez błędów, powiększenie wg D5 | `packages/layer-drawing/src/precision.ts:8`, `core/input-router.ts:570`; `E:188`, `P:166`, `input.test.ts:356` | OK | T1 domknięta |
| OBS-01 | K2 „Pokaż całość” wg P31 | `core/board.ts:337`; `P:145`, `P:166`, `P:189`, `E:210` | **CZĘŚCIOWO** | N1: przesuwanie dwoma palcami poniżej 10 % zmienia powiększenie |
| OBS-02 | K2 miejsce nowej strony (test) | `core/pages.ts:156`; `P:297` | OK | T2 domknięta |
| TLO-07 | K1 ponowne kliknięcie nic nie zmienia | `tło/panel.ts:201`; `B:245` | OK | Sonda: każdy rodzaj tła, płótno i strona |
| TLO-08 | K1 obraz trafia na właściwe tło | `tło/index.ts:94`–`:129`; `B:326`, `B:342`, `B:351`, `B:371` | OK | N2 (rzadkie) |
| DAN-03 | Bez zbędnych kroków; cofnięcie pokazuje stronę zmiany | `core/board.ts:628`, `:645`, `:716`; `B:245`, `B:351` | OK | |
| WAR-03 | Zablokowane tło bez zmian, z komunikatem | `core/board.ts:627`, `tło/index.ts:125`, `tło/panel.ts:309`; `B:379` | OK | |
| WAR-12 | API 1.6.0 zgodne wstecz i opisane | `packages/plugin-api/src/plugin.ts:85`, `docs/api/`; `api.test.ts:33`, `tools/api-docs.test.ts:28`, `B:351` | OK w zakresie kroku | Brak testów dwóch opisanych zachowań (T3) |
| UI-01 | Nowy komunikat PL i EN | `packages/layer-background/manifest.json:42`, `:86`; `layers.test.ts:501` | OK | Klucze PL i EN identyczne (34) |

### Zakres prac z planu
| Punkt | Wynik | Sprawdzenie |
|---|---|---|
| 1. Cała treść w widoku, także poniżej 10 % | OK | 16 ekranów: 16 z 16 kresek; 12 ekranów odstępu: 2 z 2 (oba silniki, 1920 × 1080) |
| 1. Ręczne powiększanie w zakresie 10–1000 % | OK | Po powrocie do zakresu znów obowiązuje 10 % |
| 1. Przesuwanie nie zmienia powiększenia | **CZĘŚCIOWO** | Kółko, środkowy przycisk i Spacja: OK. Dwa palce: N1 |
| 1. Pomniejszanie nic nie robi | OK | Kółko i zsuwanie palców |
| 1. Powiększanie bez przeskoku | OK | Punkt pod wskaźnikiem zostaje na miejscu |
| 1. Zapis i odczyt widoku | OK | Także dla treści oddalonej o kilka milionów pikseli i bardzo małego okna |
| 2. U3 | OK | 4 kliknięcia i przesunięcie widoku: osie na miejscu, 1 krok cofania |
| 3. U4, usunięta strona | OK | Tło lekcji i pozostałe strony bez zmian, brak kroku cofania |
| 3. U4, zmiana strony | OK | Obraz na stronie, dla której go wybrano; cofnięcie ją pokazuje |
| 4. U5 | OK | Komunikat widoczny, po polsku i angielsku; znika po odblokowaniu |

### Testy wymagane w planie
Wszystkie istnieją, a ich nazwy odpowiadają treści. Dwa zastrzeżenia:
- Test `P:166` sprawdza przesuwanie tylko kółkiem, dlatego nie wykrył N1.
- Warianty 100 % testów kształtu (`E:188`) słabo pilnują `precision.ts`. Robią to warianty 1000 %, zgodnie z planem.

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.8) | Vitest 536/536, cargo 13/13, e2e 192/192 w dwóch z trzech przebiegów | Bez regresji |

W istniejących testach zmieniono tylko numer wersji API.

### Test RYS-12 „the trail away from the pointer fades out smoothly”
Wyjaśnienie wykonawcy jest trafne tylko częściowo. Test zależy od obciążenia, ale wystarcza obciążenie, które tworzy sam zestaw testów. Niepowodzenie powtórzyło się bez innych programów uruchomionych przez audytora.

- **Przyczyna:** test liczy klatki, w których ślad jest częściowo przezroczysty, i wymaga ich ponad 3. W pomiarach audytora WebKit widział ich 39 przy jednym procesie i 11 przy sześciu (mediany). Chromium widział 53 w obu przypadkach.
- **To nie jest skutek kroku:** kod lasera i test są bez zmian, a niepowodzenia dwóch testów lasera w WebKit opisano już wcześniej (`docs/STAN.md:142`). W nieudanym przebiegu nowe testy WebKit ruszyły dopiero po teście lasera.
- **Skala:** 1 niepowodzenie w 3 pełnych przebiegach audytora, tyle samo u wykonawcy. Bez nowych testów 0 na 2, ale to za mało, żeby wnioskować o wpływie.

### Nowy test bliski limitu czasu (T4)
Test `E:210` „content on 16 screens” trwa w WebKit **22,8–25,0 s przy limicie 30 s**. Następny najdłuższy test trwa około 13 s. Na wolniejszym komputerze lub w CI może nie zdążyć. Pozostałe nowe testy mieszczą się w typowych czasach, a cały zestaw wydłużył się o około pół minuty.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | `core/board.ts:645` rozróżnia tylko `dataScope`; `tools/eslint-rules/boundaries.test.ts` |
| Izolacja warstw (WAR-06) | OK | Polecenie nadal trafia tylko do własnej warstwy wtyczki |
| Brak tekstów UI na sztywno (UI-01) | OK | Komunikat w manifeście wtyczki tła |
| Wspólny mechanizm cofania (DAN-03) | OK | Obraz tła zapisywany przez `layer.execute` |
| Leniwe ładowanie (NF-03) | OK | Wtyczki nadal w osobnych plikach |
| Licencje zależności (NF-01) | OK | Bez nowych zależności, `pnpm-lock.yaml` bez zmian |
| Offline (NF-05) | OK | Brak odwołań do sieci |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

Dokumentacja, plan i ADR bez zmian w kroku. Liczba 36 wierszy ZAIMPL. się zgadza. Status ZAIMPL. dla OBS-01 nie jest w pełni uzasadniony do czasu usunięcia N1.

## 6. Usterki, luki, zmiana API i interpretacje

### N1. Przesuwanie dwoma palcami poniżej 10 % powiększa widok (priorytet średni, OBS-01 K2, P31, WEJ-03)
- **Kroki:** narysuj coś na 16 ekranach, kliknij „Pokaż całość” i przesuń widok dwoma palcami w bok, nie zmieniając odległości między nimi.
- **Wynik:** widok rośnie. W Chromium z prawdziwymi zdarzeniami dotyku 1,6–1,7 raza przy ruchu o 100–150 px. W Vitest przy ruchu o 150–200 px: z 5 % do około 10 %, z 3 % do 6–8 %. Ruch prostopadły do linii palców zmienia widok o 1–3 %. Przy 20 % i 100 % powiększenie się nie zmienia.
- **Przyczyna:** każdy palec wysyła osobne zdarzenie, więc odległość między palcami na przemian maleje i rośnie. `core/input-router.ts:576` pomija zmniejszenia, a zwiększenia stosuje, więc się sumują.
- **Skutek:** dotyczy tabletów i ekranów dotykowych. Na granicy 10 % to samo zjawisko istniało wcześniej, ale było małe (do 5 %).
- **Uwaga:** `docs/STAN.md` podaje, że poniżej 10 % przesuwanie zachowuje powiększenie. Dla dwóch palców to nieprawda.

### N2. Mylący komunikat po otwarciu innej lekcji w trakcie wczytywania obrazu (priorytet niski, TLO-08)
- **Kroki:** wybierz obraz tła i, zanim się wczyta, otwórz inną lekcję (warstwa tła o tym samym identyfikatorze).
- **Wynik:** obraz słusznie nie trafia do nowej lekcji, ale panel pokazuje „warstwa tła jest zablokowana lub ukryta”, choć nie jest. Komunikat widać tylko wtedy, gdy nowa lekcja ma rodzaj tła „Własny obraz”.
- **Przyczyna:** `tło/index.ts:127` sprawdza sam identyfikator warstwy, który w nowej lekcji jest taki sam.
- **Potwierdzenie:** Vitest ze sztucznie opóźnionym obrazem. W praktyce rzadkie.

### N3. Cienkie poziome linie znikają przy małym powiększeniu (priorytet niski, OBS-01 K2)
- **Wynik:** po „Pokaż całość” w lekcji na 30 ekranach widać 16 z 30 poziomych kresek 4 px w Chromium i 18 z 30 w WebKit. Na 16 ekranach kreski 2 px: 8 i 10 z 16.
- **Zakres:** pismo odręczne było widoczne zawsze, także na 50 ekranach i piórem 2 px. Zjawisko dotyczy równych, cienkich linii i występuje już powyżej 10 % (2 px na 9 ekranach: 8 z 9).
- **Ocena:** widok jest ustawiony poprawnie, linia ma po prostu ułamek piksela. Wykonawca zgłosił tylko bladość kresek, nie ich znikanie.

### Luki w testach
- **T3 (WAR-12):** dokumentacja API mówi, że `page` jest pomijane, gdy lekcja nie ma takiej strony, oraz że dotyczy tylko warstw z `dataScope: 'lesson'`. Oba zachowania działają (sonda), ale żaden test ich nie pilnuje.
- **T4 (OBS-01):** test bliski limitu czasu (sekcja 4).

### Zmiana API wtyczek na 1.6.0
**Ocena: dopuszczalny element techniczny służący U4 i DAN-03, nie wyjście poza plan.**
- **Potrzebna:** rdzeń przypisywał zmianę do strony widocznej w chwili wczytania. Wtyczka nie miała jak wskazać innej, a plan wymaga, żeby cofnięcie pokazało stronę obrazu. Mutacja bez tego pola łamie test `B:351`.
- **Zgodna wstecz:** pole jest opcjonalne, a bez niego wszystko działa jak w 1.5.0. Nowy ADR nie jest potrzebny.
- **Udokumentowana:** `docs/api/README.md`, przewodnik, wygenerowana referencja i CHANGELOG.
- **Ujawniona** w `docs/STAN.md` jako nieprzewidziana wprost w planie. Właściciel powinien przyjąć ją do wiadomości.

### Interpretacje
Zgłoszone w `docs/STAN.md` są zgodne z planem i kodem: kliknięcie dowolnego wybranego rodzaju tła nic nie robi, komunikat dotyczy też ukrytej warstwy i znika przy następnej zmianie w lekcji, a obraz należy do tła lekcji albo strony z chwili wyboru.

Niezgłoszone, znalezione przez audytora. Żadna nie łamie planu, do potwierdzenia przez właściciela:
1. Obraz odrzucony po usunięciu strony znika bez komunikatu. Jeśli użytkownik cofnie usunięcie dopiero po wczytaniu, strona wraca bez obrazu.
2. Obraz wybrany dla całej lekcji i wczytany po przejściu na inną stronę: cofnięcie pokazuje stronę widoczną w chwili wczytania, także gdy ma ona własne tło i nic się na niej nie zmienia.
3. Komunikat o blokadzie znika też po zmianie niezwiązanej z tłem, np. po narysowaniu kreski, choć warstwa nadal jest zablokowana.

Funkcji spoza dokumentacji i planu nie znaleziono.

## 7. Testy ręczne dla właściciela
Aplikacja zbudowana z kodu kroku. Gałąź `etap-1` jeszcze go nie zawiera.

- [ ] H71 (OBS-01, Windows, powtórzenie): na płótnie narysuj coś na co najmniej 12 kolejnych ekranach w dół i kliknij „Pokaż całość”. → Widać całą lekcję. Oceń, czy kreski są dość wyraźne, także cienkie linie i figury (N3).
- [ ] H75 (TLO-08, WAR-03, Windows): wybierz „Własny obraz”, zablokuj warstwę tła, wskaż plik. → Tło bez zmian, pod przyciskiem wyjaśnienie, które znika po odblokowaniu.
- [ ] H76 (OBS-01, Windows): w widoku z H71 przesuń tablicę kółkiem i Spacją z myszą, potem Ctrl + kółko w obie strony. → Przesuwanie nie zmienia wielkości, pomniejszanie nic nie robi, powiększanie jest płynne.
- [ ] H77 (OBS-01, DAN-01, Windows): zapisz lekcję w widoku z H71, uruchom program ponownie i otwórz ją. → Ten sam widok.
- [ ] H78 (TLO-07, Windows): „Układ współrzędnych”, przesuń widok, kliknij „Układ współrzędnych” ponownie. → Osie zostają, jedno cofnięcie przywraca poprzednie tło.
- [ ] H79 (OBS-01, WEJ-03, Android; po P12 i po poprawce N1): w widoku poniżej 10 % przesuń tablicę dwoma palcami. → Wielkość się nie zmienia.
- Wcześniejsze otwarte testy (H44–H49, H51–H70, H72–H74) bez zmian.

## 8. Zalecenia
1. **(Średni, OBS-01, WEJ-03)** Poprawić N1: liczyć powiększenie względem początku gestu zamiast sumować małe zmiany. Dodać test przesuwania dwoma palcami poniżej 10 % i na granicy 10 %. Najpóźniej przed testami na Androidzie.
2. **(Średni, testy)** Uniezależnić test lasera RYS-12 od liczby klatek, np. porównując krycie z upływem czasu. Obecnie co trzeci pełny przebieg może być czerwony.
3. **(Niski, testy)** Skrócić test „content on 16 screens” (T4) i dodać dwa testy pola `page` (T3).
4. **(Niski)** N2: odróżnić warstwę usuniętej lekcji od zablokowanej.
5. **(Niski)** N3: bez poprawki teraz, decyzja po H71.
6. Właściciel: potwierdzić trzy interpretacje z sekcji 6 i przyjąć do wiadomości API 1.6.0.
