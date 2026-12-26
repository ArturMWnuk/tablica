# Raport weryfikacji: etap 1 krok 1.8 (wersja raportu v1)

| Pole | Wartość |
|---|---|
| Data | 2026-12-26 |
| Wersja dokumentacji | 1.1 |
| Plan | `docs/etapy/ETAP-1-plan.md` (sekcja 4 „Krok 1.8”, kryteria OBS-01, OBS-02, TLO-01, TLO-04–TLO-08; decyzje P6, P7, P28, P30, D5, D14, D16) |
| Commit | a9da38714fff2947e287397411f4b8c51b103601 (poprzedni stan: 112d0d9) |
| **Wynik** | **WARUNKOWO** |

## 1. Podsumowanie
Krok działa zgodnie z planem poza jednym kryterium. W długiej lekcji na nieskończonym płótnie przycisk „Pokaż całość” (OBS-01 K2) nie pokazuje całości, a czasem pokazuje pusty ekran. Ograniczenie wynika z najmniejszego powiększenia 10 % (D5). Nie ma go na liście interpretacji w `docs/STAN.md`, więc wymaga decyzji właściciela.

Oceny ID z zakresu kroku: **OK 7** (OBS-02, TLO-01, TLO-04–TLO-08), **CZĘŚCIOWO 1** (OBS-01), **BRAK 0**, **ODSTĘPSTWO 0**. Wymagania, na które krok wpływa (DAN-01, DAN-03, WAR-06, WAR-12, UI-01), są OK w zakresie kroku.

Wszystkie uruchomione kontrole są zielone. Regresji ani naruszeń niezmienników nie znaleziono. Pozostałe usterki (sekcja 6) mają niski priorytet.

## 2. Kontrole automatyczne (uruchomione przez audytora)
Środowisko: Windows 11, Node 26.13.0, PowerShell, osobny worktree. Pełny przebieg e2e uruchomiono po buildzie, bez równoległej kompilacji.

| Kontrola | Polecenie | Wynik |
|---|---|---|
| Lint + Prettier | `pnpm lint` | OK (także na końcu) |
| Typy | `pnpm typecheck` | OK (svelte-check: 406 plików, 0 błędów, 0 ostrzeżeń) |
| Testy jednostkowe/integracyjne | `pnpm test` | 523/523 (28 plików); powtórzone na końcu: 523/523 |
| Licencje npm | `pnpm check:licenses` | OK, 235 pakietów |
| Build web | `pnpm build:web` | OK |
| Testy e2e | `pnpm test:e2e` | 176/176 (Chromium i WebKit, 2,5 min), bez powtórek |
| Nowe testy e2e, 5 powtórzeń | `playwright test pages-background --repeat-each=5` | 130/130 |
| Format Rust i Clippy | `pnpm lint:rust` | OK |
| Testy Rust | `pnpm test:rust` | 13/13 |
| Licencje Rust | `pnpm check:licenses:rust` | OK |
| Test dymny | `pnpm test:smoke` | **Pominięto** |

Testu dymnego nie uruchomiono zgodnie ze zleceniem, bo steruje programem właściciela. **Kroku nie sprawdzono więc w aplikacji Tauri.**

### Mutacje
Zmiany wprowadzano w pamięci, pliki repozytorium pozostały bez zmian. Uruchamiano 124 testy Vitest (strony, tła, pliki lekcji). **Testy wykryły 20 z 22 mutacji**, między innymi:
- wspólne dane skopiowanej strony i strona niezapisana w pliku,
- brak migracji ze schematu 1,
- brak obrazu w pliku lekcji i pomijanie go przy otwarciu,
- zmianę strony w trakcie pracy narzędzia,
- wzór rysowany poza stroną, złe położenie osi i marginesu.

Nie wykryły dwóch, także po uruchomieniu `e2e/pages-background.spec.ts` na zmienionym buildzie (26/26 w obu przypadkach): zob. sekcja 6, T1 i T2.

### Sondy audytora (usunięte po użyciu)
- **Test losowy (Vitest):** 51 lekcji i 1275 operacji na stronach, tłach, obrazach, warstwach i rysunku. Każde cofnięcie i ponowienie oddało dokładnie poprzednią treść, a zapis i odczyt niczego nie zmieniły.
- **Lekcja z poprzedniej wersji:** plik zapisany kodem z 112d0d9 (kreska, zakreślenie, figura, układ, oś, widok, przezroczystość) otwiera się bez zmian jako nieskończone płótno. Dochodzą tylko numery wersji i domyślne tło.
- **Przeglądarki:** 14 scenariuszy w Chromium i WebKit oraz dodatkowe pomiary „Pokaż całość”, miniatur, powtórzonych kliknięć i zablokowanego tła.

Trzy sondy zakończyły się najpierw błędem samej sondy, nie programu. Dwie po poprawieniu przeszły, trzecią (wielokąt) pominięto.

## 3. Zgodność z wymaganiami
Skróty testów: `P` = `app/src/composition/pages.test.ts`, `B` = `app/src/composition/background.test.ts`, `M` = `packages/layer-background/src/paint.test.ts`, `E` = `e2e/pages-background.spec.ts`. Skróty plików: `core/` = `app/src/lib/core/`, `tło/` = `packages/layer-background/src/`. Wymienione testy przeszły w uruchomieniu audytora.

### Kryteria kroku
| ID | Kryterium | Dowód (plik:linia, test) | Wynik | Uwagi |
|---|---|---|---|---|
| OBS-01 | K1 przesuwanie bez ograniczeń, ±1 000 000 px, powiększenie 10–1000 % | `core/input-router.ts:60`, `packages/layer-drawing/src/precision.ts`; `P:68`, `P:85`, `E:100`; sonda pikseli | OK | Sonda porównała kreski, figury, tekst, osie i wzory przy 10, 100 i 1000 %. Różnice to najwyżej zaokrąglenie o piksel. Test projektu jest słabszy (T1). |
| OBS-01 | K2 „100 %” i „pokaż całość” | `core/board.ts:337`, `:354`; `P:95`, `P:105`, `P:125`, `E:133` | **CZĘŚCIOWO** | „100 %” działa. „Pokaż całość” zawodzi, gdy treść nie mieści się przy 10 % (U1). |
| OBS-02 | K1 formaty P7, przyciski, PgDn/PgUp | `core/document.ts:10`, `:19`, `core/pages.ts:145`, `:150`, `core/board.ts:818`; `P:154`, `P:201`, `E:163`, `E:182` | OK | |
| OBS-02 | K2 dodawanie, zarządzanie wg D16 | `core/pages.ts:156`–`:215`, `app/src/components/PagesPanel.svelte`; `P:236`, `P:262`, `E:182`, `E:218` | OK | Miniatury w WebKit: U2. Miejsce nowej strony bez testu: T2. |
| OBS-02 | K3 tryb przy tworzeniu, bez zmiany później (P6) | `app/src/components/FileMenu.svelte`, `core/pages.ts:132`; `P:140`, `P:165`, `E:163` | OK | |
| TLO-01 | K1 dowolny kolor, linie niezależnie | `tło/panel.ts:123`, `tło/paint.ts:340`; `B:90`, `B:111`, `M:115`, `M:121`, `E:255` | OK | |
| TLO-01 | K2 zapis w lekcji, zakres wg D16 | `tło/model.ts:111`, `:126`, `:136`; `B:121`, `B:141`, `B:158` | OK | |
| TLO-04 | K1 oczko (5 mm), kolor linii | `tło/model.ts:50`, `:61`, `tło/paint.ts:118`; `M:129`, `B:186` | OK | |
| TLO-04 | K2 skaluje się i jest nieskończona | `tło/paint.ts:118`; `M:136`, `M:143`, `E:269` | OK | |
| TLO-05 | K1 odstęp, opcjonalny margines | `tło/paint.ts:126`; `M:168`, `M:174`, `B:186`, `B:207`, `E:269` | OK | |
| TLO-06 | K1 linie co 1, 5 i 10 mm, trzy grubości | `tło/paint.ts:140`; `M:183`, `M:201`, `E:269` | OK | |
| TLO-07 | K1 osie, podziałka z etykietami, siatka, jednostka | `tło/paint.ts:165`, `:183`; `M:210`, `M:219`, `M:231`, `M:240`, `M:251`, `B:218`, `E:269` | OK | Zbędne kroki cofania: U3. |
| TLO-08 | K1 PNG, JPG, SVG i pięć trybów | `tło/images.ts`, `tło/paint.ts:242`, `:280`, `:299`; `B:227`, `B:248`, `B:258`, `M:267`–`M:290`, `E:292` | OK | Nietypowe pliki SVG: U6. |
| TLO-08 | K2 obraz w pliku lekcji | `core/assets.ts:39`, `:66`, `app/src/lib/files/session.ts`; `B:227`, `B:292`; sonda zapisu i odczytu | OK | Sonda: obrazy JPG i SVG po ponownym otwarciu są takie same co do piksela, z CSP programu. |

### Wymagania, na które krok wpływa
| ID | Sprawdzone | Dowód | Wynik |
|---|---|---|---|
| DAN-01 | K1 strony, tła i widok po zapisie i odczycie; K2 schemat 2 i migracja z 1 | `app/src/lib/files/lesson-format.ts:60`, `:186`; `P:391`, `P:414`, `P:425`, `P:441`, `P:453`; `lesson-format.test.ts` „a lesson of schema 1 (before the pages) opens as an infinite canvas”; lekcja z 112d0d9 | OK |
| DAN-03 | Operacje na stronach i tłach w jednej historii | `core/pages.ts:28`, `:66`, `core/board.ts:693`; `P:328`, `P:357`, `P:372`; test losowy | OK (uwagi U3, U4) |
| WAR-12 | API 1.5.0 zgodne wstecz | `packages/plugin-api/src/plugin.ts`; `P:474`, `api.test.ts` | OK w zakresie kroku (domknięcie w 1.13) |
| WAR-06 | Tło i rysunek nie zmieniają się nawzajem | `P:493`, `B:317` | OK |
| UI-01 | Teksty stron, widoku i tła PL i EN | `app/src/lib/i18n/locales/pl.json`, `en.json`, `packages/layer-background/manifest.json` | OK |

### Decyzje P30, P28 i P6
| Decyzja | Dowód | Wynik |
|---|---|---|
| P30 (1) obraz przyklejony do tablicy, kafelki na całym płótnie | `B:258`, `M:274`, `M:290` | OK |
| P30 (2) przyciemnione otoczenie strony | `core/layer-host.ts:96`; `P:273`, `E:218`; zrzuty w obu motywach | OK |
| P30 (3) usuwanie strony mimo zablokowanej warstwy, z cofaniem | `P:262` | OK |
| P28 strony nie zmieniają się w trakcie pracy narzędzia | `core/pages.ts:133`; `P:286` | OK |
| P6 płótno nie ma stron, a trybu nie da się zmienić | `P:140` | OK |

## 4. Regresja poprzednich etapów
| Etap | Testy | Wynik |
|---|---|---|
| 1 (kroki 1.0–1.7-poprawka) | Vitest 523/523, e2e 176/176, cargo 13/13 | Bez regresji |

Zmiany w istniejących testach dotyczą tylko numerów wersji (wtyczka rysunkowa 0.5.0, schemat lekcji 2, API 1.5.0). Istniejących testów e2e nie zmieniono.

Opóźnienie rysowania (sonda, 480 zdarzeń pióra): z 10 stronami i papierem milimetrowym p95 to 0,5 ms w Chromium i 1 ms w WebKit, nie więcej niż na płótnie.

## 5. Niezmienniki architektury i wymagania przekrojowe
| Reguła | Wynik | Dowód / uwagi |
|---|---|---|
| Rdzeń nie zna konkretnych warstw (WAR-12) | OK | W `app/src/lib/core` nie ma importów ani nazw warstw. Wymienia je tylko `app/src/composition`. |
| Izolacja warstw (WAR-06) | OK | `P:493`, `B:317` |
| Brak tekstów UI na sztywno (UI-01) | OK | Nowe teksty w `pl.json`, `en.json` i manifeście wtyczki tła. |
| Wspólny mechanizm cofania (DAN-03) | OK | Strony i tła przez `History`. Pokazanie strony nie jest zmianą lekcji. |
| Leniwe ładowanie (NF-03) | OK | Wtyczki w osobnych plikach (tło 15,5 kB, rysunek 78,3 kB). |
| Licencje zależności (NF-01) | OK | Bez nowych zależności, `pnpm-lock.yaml` i `Cargo.toml` bez zmian. |
| Offline (NF-05) | OK | Brak odwołań do sieci. |
| Wykluczenia WYK-01–05 nienaruszone | OK | |

Status ZAIMPL. dla OBS-01 w MACIERZ nie jest w pełni uzasadniony do czasu rozstrzygnięcia U1. Liczba 36 wierszy ZAIMPL. się zgadza.

## 6. Usterki, luki w testach i interpretacje
Nie znaleziono funkcji spoza dokumentacji i planu.

### U1. „Pokaż całość” nie pokazuje całej długiej lekcji (priorytet średni, OBS-01 K2)
- **Kroki:** na nieskończonym płótnie rysuj na kolejnych ekranach w dół, razem na 16 ekranach. Kliknij „Pokaż całość”.
- **Wynik:** widać 10 z 16 kresek, ze środka lekcji. Przy dwóch kreskach oddalonych o 12 ekranów **tablica jest pusta**, choć lekcja ma treść. Przy 8 i 9 ekranach działa poprawnie.
- **Przyczyna:** `core/board.ts:349` nie schodzi poniżej 10 % (D5) i ustawia widok na środek treści.
- **Potwierdzenie:** Chromium i WebKit, okno 1920 × 1080, po dwa pomiary poprawne i dwa błędne w każdym silniku.
- **Decyzja właściciela:** czy (a) „Pokaż całość” może pomniejszyć widok poniżej 10 %, czy (b) limit zostaje, a przycisk pokazuje przynajmniej część treści, np. najbliższą.

### U2. Puste miniatury kratki w WebKit (priorytet niski, OBS-02 K2)
- **Kroki:** nowa lekcja A4 pionowo, tło „Kratka”.
- **Wynik:** w WebKit na miniaturze nie widać żadnej linii. Przy zwykłej gęstości ekranu tak samo znika papier milimetrowy, a przy podwójnej prawie znikają osie (1 % pikseli wobec 24 % w Chromium). Strona 16:9 wygląda poprawnie, choć nierówno.
- **Przyczyna:** czterokrotne zmniejszenie obrazu w jednym kroku (`core/thumbnails.ts:97`) gubi cienkie linie. Dokładnego mechanizmu w WebKit nie ustalono.
- **Skutek:** może dotyczyć Linuksa (WebKitGTK), do sprawdzenia w H74. Windows i Android używają silnika Chromium.

### U3. Ponowne kliknięcie „Układ współrzędnych” dodaje krok cofania (priorytet niski, TLO-07, DAN-03)
- **Kroki:** kliknij cztery razy „Układ współrzędnych” w panelu tła.
- **Wynik:** powstają 4 kroki cofania, a dla „Kratki” jeden. Na stronie i przy nieprzesuniętym widoku dodatkowe kroki nic nie zmieniają na ekranie. Po przesunięciu widoku na płótnie osie przeskakują na jego środek.
- **Przyczyna:** `tło/index.ts:91` tworzy nowy punkt, a `tło/panel.ts:171` porównuje go jako obiekt, nie po wartościach.
- **Potwierdzenie:** Chromium, WebKit i Vitest.

### U4. Zmiana stron w trakcie wczytywania obrazu (priorytet niski, TLO-08, DAN-03)
- **Kroki:** na stronie z własnym tłem wybierz obraz i usuń tę stronę, zanim się wczyta.
- **Wynik:** obraz staje się tłem całej lekcji. Jeśli w tym czasie tylko przejdziesz na inną stronę, obraz trafia we właściwe miejsce, ale cofnięcie pokazuje złą stronę.
- **Przyczyna:** `tło/index.ts:98`–`:108` zapamiętuje stronę, ale nie sprawdza, czy nadal istnieje.
- **Potwierdzenie:** Vitest ze sztucznie opóźnionym obrazem. W praktyce rzadkie.

### U5. Wybór obrazu na zablokowanym tle bez komunikatu (priorytet niski, TLO-08, WAR-03)
- **Kroki:** wybierz „Własny obraz”, zablokuj warstwę tła i wskaż plik.
- **Wynik:** nic się nie zmienia, co jest poprawne (WAR-03), ale użytkownik nie dostaje wyjaśnienia.
- **Potwierdzenie:** Chromium, WebKit i Vitest.

### U6. Niektóre poprawne pliki SVG są odrzucane (priorytet niski, TLO-08 K1)
- **Wynik:** SVG z komentarzem dłuższym niż 4096 bajtów na początku oraz SVG z przedrostkiem (`<svg:svg>`) dają komunikat „nie udało się odczytać obrazu”. Typowe pliki, także bez rozmiaru lub z rozmiarem w procentach, działają.
- **Przyczyna:** `tło/images.ts` szuka znacznika `<svg` tylko w pierwszych 4096 bajtach.
- **Potwierdzenie:** Chromium i WebKit.

### U7. Dane usuniętych stron zostają w pamięci (priorytet niski)
Po 40 rundach dodawania i usuwania z limitem 10 kroków cofania zostało 21 stron i 41 zestawów danych. Do pliku nic zbędnego nie trafia, a pamięć zwalnia otwarcie lekcji.

### Luki w testach
- **T1 (OBS-01 K1):** żaden test nie pilnuje malowania daleko od początku tablicy (`packages/layer-drawing/src/precision.ts`). Po jego wyłączeniu wszystkie testy przechodzą, a sonda wykrywa zniekształcenia kresek, figur i osi, największe przy 1000 %. Test `E:100` sprawdza tylko 100 % z tolerancją 1 px.
- **T2 (OBS-02 K2):** test `P:236` ma w nazwie „pages are added after the current one”, ale dodaje stronę tylko wtedy, gdy bieżąca jest ostatnia. Dodawanie zawsze na końcu przechodzi testy. Kod działa poprawnie (`core/pages.ts:160`).

### Interpretacje zgłoszone w `docs/STAN.md`
Wszystkie 12 mieści się w dokumentacji i planie. Kod robi to, co opisują.

| Nr | Ocena |
|---|---|
| 1–10, 12 | Zgodne. Do zwykłego potwierdzenia przez właściciela. |
| 11 („Pokaż całość”) | Niepełna: nie mówi, co się dzieje, gdy treść nie mieści się przy 10 % (U1). **Wymaga decyzji.** |

### Interpretacje niezgłoszone, znalezione przez audytora
Żadna nie łamie planu. Do potwierdzenia razem z pozostałymi:
1. Nowa strona powstaje za bieżącą, a przy zmianie strony zostają powiększenie i położenie widoku.
2. Poza stroną da się rysować. Kreski są tam przyciemnione i nie ma ich na miniaturze.
3. PgUp i PgDn nie działają, gdy fokus ma pole tekstowe panelu lub lista. Przy pisaniu na tablicy klawisze zostają w tekście.
4. „Tylko ta strona” zaczyna od kopii tła lekcji, a „Jak w całej lekcji” usuwa ustawienia strony (da się cofnąć).
5. Domyślny tryb obrazu to „dopasuj”. „Środek” pokazuje 1 piksel obrazu jako 1 piksel tablicy przy 100 %.
6. Obszar obrazu na płótnie ustala się tylko przy wyborze pliku. Zmiana trybu go nie zmienia.
7. Ponowne kliknięcie „Układ współrzędnych” przenosi osie na środek widoku (U3).
8. Długości ustawia się co 0,5 mm: kratka 1–100, linie 2–100, jednostka osi 2–200 mm. Oś y rośnie w górę.
9. Pokazanie innej strony nie jest niezapisaną zmianą, a nieużywany obraz nie trafia do pliku.

## 7. Testy ręczne dla właściciela
Aplikacja zbudowana z gałęzi `etap-1`. Plan nie ma w tym kroku kryteriów [R]. Testy H62–H70 z `docs/STAN.md` (wpis z 2026-12-26) pozostają do wykonania na Windows, numeracja jest kontynuowana.

- [ ] H62 (OBS-01): przesuń widok daleko od rysunku, kliknij „Pokaż całość”, potem „100 %”. → Rysunek wraca, powiększenie wraca do 100 %.
- [ ] H63 (OBS-02): Plik → Nowa ze stronami 16:9, A4 poziomo i pionowo, w obu motywach. → Otoczenie strony jest przyciemnione, a strona czytelna.
- [ ] H64 (OBS-02): dodaj, zduplikuj, przestaw i usuń strony, cofnij każdą operację, użyj PgUp i PgDn. → Każda operacja cofa się jednym krokiem, miniatury odpowiadają treści.
- [ ] H65 (OBS-02, rysik): pisz na lekcji z około 10 stronami. → Tak samo płynnie jak na płótnie.
- [ ] H66 (TLO-01): ustaw kolor tła z palety, próbnika i kodu, użyj „Tylko ta strona” i „Jak w całej lekcji”. → Zmienia się odpowiednio jedna strona lub cała lekcja.
- [ ] H67 (TLO-04–TLO-07): obejrzyj cztery wzory przy 10 %, 100 % i 1000 %, zmień odstęp i kolor linii. → Linie są czytelne i się nie zlewają.
- [ ] H68 (TLO-08): własne zdjęcie JPG, PNG i SVG w pięciu trybach, na płótnie i na stronie. → Obraz wypełnia obszar zgodnie z trybem.
- [ ] H69 (DAN-01, TLO-08): zapisz lekcję ze stronami i obrazem, przenieś plik obrazu, uruchom program ponownie i otwórz lekcję. → Strony i obraz są na miejscu.
- [ ] H70 (DAN-01): otwórz lekcję zapisaną przed krokiem 1.8. → Otwiera się bez zmian jako nieskończone płótno.
- [ ] H71 (OBS-01, Windows): na płótnie narysuj coś na co najmniej 12 kolejnych ekranach w dół i kliknij „Pokaż całość”. → Dziś widać tylko środkową część (U1). Oceń, czy to przeszkadza.
- [ ] H72 (TLO-08, Windows): ustaw jako tło zdjęcie z telefonu zrobione pionowo. → Zdjęcie nie jest obrócone (audytor nie sprawdzał zdjęć z zapisanym obrotem).
- [ ] H73 (OBS-02, WEJ-03, Android; po P12): obsłuż panel stron i przyciski widoku palcem, wybierz obraz tła z galerii. → Przyciski dają się trafić, panel nie zasłania tablicy, obraz się wczytuje.
- [ ] H74 (OBS-02, TLO-04–TLO-08, Linux WebKitGTK; po P12): powtórz H63, H64 i H67–H69, obejrzyj miniatury A4 z kratką. → Jak na Windows. Zapisz, czy wzór widać na miniaturze (U2).
- Wcześniejsze otwarte testy (H44–H49, H51–H61) bez zmian.

## 8. Zalecenia
1. **(Średni, OBS-01 K2)** Właściciel rozstrzyga U1. Potem krok poprawkowy z testem dla lekcji dłuższej niż 10 ekranów i dla dwóch odległych rysunków.
2. **(Niski, testy)** W tym samym kroku domknąć T1 (daleko od początku także przy 1000 %, z porównaniem kształtu) i T2 (dodanie strony, gdy bieżąca nie jest ostatnia).
3. **(Niski, TLO-07, TLO-08)** Tamże U3 (porównywać początek osi po wartościach), U4 (sprawdzić, czy strona istnieje) i U5 (komunikat przy zablokowanym tle).
4. **(Niski, OBS-02)** U2: zmniejszać miniatury w dwóch krokach. Najpóźniej przed wydaniem na Linuksa.
5. **(Niski)** U6 i U7 bez pilnego terminu.
6. Potwierdzić interpretacje: 12 z `docs/STAN.md` i 9 z sekcji 6.
