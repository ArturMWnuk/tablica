# Historia zmian

Format zgodny z [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/), wersjonowanie zgodne z [SemVer](https://semver.org/lang/pl/).
Każdy wpis zawiera identyfikatory wymagań z `docs/DOKUMENTACJA.md`.

## [Niewydane]
### Dodano
- Dokumentacja programu (wersja 1.1) i workflow projektu.
- Szkielet programu: Tauri 2 + Svelte 5 + TypeScript, okno z pustą tablicą (PLAT-01, PLAT-02, PLAT-03).
- Przełącznik języka interfejsu (polski / angielski) z językiem domyślnym według systemu; teksty z plików tłumaczeń (UI-01, infrastruktura).
- Przełącznik motywu (jasny / ciemny / systemowy) oparty na tokenach kolorów (UI-02, infrastruktura).
- Licencja GPL-3.0 i automatyczna kontrola licencji zależności npm i Cargo (NF-01).
- CI GitHub Actions: kontrole jakości, test dymny aplikacji, instalatory Windows (NSIS, MSI), Linux (AppImage, deb) i APK Androida (PLAT-01, PLAT-02, PLAT-03).
- System warstw: lekcja ma uporządkowaną listę warstw wyświetlanych jedna na drugiej ze wspólnym przesuwaniem i powiększaniem; nowa lekcja zawiera warstwy tła, multimediów i rysunkową (na razie bez narzędzi) (WAR-01).
- Izolacja warstw: wtyczka zmienia wyłącznie własne warstwy, a narzędzie działa tylko na aktywnej warstwie swojego typu; błąd we wtyczce oznacza warstwę jako uszkodzoną, pozostałe działają, a dane warstwy są zachowane (WAR-06).
- API wtyczek warstw w wersji 1.0 (`@tablica/plugin-api`) z dokumentacją w `docs/api/`, wtyczką testową i regułą lint granic modułów; wtyczka dla niezgodnej wersji API nie jest ładowana, a użytkownik dostaje komunikat (WAR-12).
- Cofanie i ponawianie wszystkich zmian dokumentu we wspólnej, chronologicznej historii: Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z, przyciski oraz stuknięcie dwoma (cofnij) i trzema palcami (ponów); domyślnie 50 kroków, liczba ustawiana w zakresie 10–500 (DAN-03).
- Panel warstw: ukrywanie i pokazywanie (WAR-02), blokowanie przed edycją (WAR-03), zmiana kolejności przyciskami i przeciąganiem (WAR-04), suwak krycia 0–100 % co 5 % (WAR-05); kolejność i krycie można cofać, widoczność i blokada to ustawienia widoku (D12).
- Dodawanie warstwy wybranego typu (nad aktywną) i usuwanie warstwy w panelu warstw; obie operacje można cofnąć, a usunięta warstwa wraca z danymi; zablokowanej i ostatniej warstwy nie da się usunąć (DAN-03, WAR-01, WAR-03).
- Ukryta warstwa nie przyjmuje poleceń wtyczki także ze skrótów i paneli (WAR-02); cofanie i ponawianie zmian zablokowanej lub ukrytej warstwy jest wstrzymane z komunikatem (WAR-03, DAN-03); przesunięcie suwaka krycia z powrotem do wartości początkowej nie zostawia kroku cofania (DAN-03).
- Pióro z naciskiem (grubość zależy od nacisku i nachylenia rysika, wygładzana kreska) oraz zakreślacz (krycie 40 %, stała grubość, nie zasłania tego, co pod nim); panel z paletą 13 kolorów, dowolnym kolorem i grubością 1–50 px; każda kreska to jeden krok cofania (RYS-01, RYS-02, WEJ-05).
- Obsługa wejścia: rysik, ekran dotykowy, mysz i klawiatura. Jeden palec rysuje, dopóki nie użyto rysika (przełącznik w ustawieniach); dwa palce przesuwają i powiększają widok; kółko przewija, Ctrl + kółko powiększa, środkowy przycisk lub Spacja z przeciąganiem przesuwa widok; dotyk dłoni przy rysiku jest ignorowany (WEJ-01, WEJ-02, WEJ-03, WEJ-04, WEJ-06).
- Rysowanie bez opóźnienia: zdarzenia scalone i przewidywane, przyrostowe rysowanie bieżącej kreski i wbudowany pomiar opóźnienia (p95 ≤ 4 ms) (NF-04).
- Pasek narzędzi i panele ustawień narzędzi z wtyczek (RYS-01, WEJ-04).
- API wtyczek 1.1 (zgodne wstecz): nachylenie rysika i przewidywane pozycje w zdarzeniach narzędzi (WAR-12).
- Zapis i odczyt lekcji w pliku `.tablica` (archiwum ZIP z wersją formatu i migracjami): warstwy z ustawieniami i numerami, kreski i widok tablicy. Menu Plik z poleceniami Nowa, Otwórz, Zapisz, Zapisz jako i Ostatnie pliki oraz skróty Ctrl+N, Ctrl+O, Ctrl+S, Ctrl+Shift+S. Zapis atomowy (plik tymczasowy i zamiana), więc przerwany zapis nie psuje poprzedniej wersji pliku. Uszkodzony plik albo plik z nowszej wersji programu daje komunikat zamiast awarii. Dane warstw bez zainstalowanej wtyczki i dane z nowszej wersji wtyczki są zachowywane bez zmian. Przy niezapisanych zmianach Nowa, Otwórz i zamknięcie okna pytają: Zapisz / Nie zapisuj / Anuluj; „Zapisz” w lekcji bez pliku otwiera okno „Zapisz jako”, a jego anulowanie anuluje całą operację (DAN-01).
- Autozapis: domyślnie co 2 minuty, odstęp 1–60 minut albo wyłączony w pasku ustawień. Kopia zapasowa trafia do osobnego katalogu odzyskiwania, a plik lekcji zmienia się tylko przy „Zapisz”. Po nieprawidłowym zamknięciu programu przy starcie pojawia się propozycja przywrócenia ostatniego autozapisu. Odmowa nie usuwa kopii, tylko przenosi ją do archiwum w katalogu odzyskiwania (zachowywanych jest 5 ostatnich); kopia, której nie da się odczytać (uszkodzona albo z nowszej wersji programu), jest zachowywana bez limitu (DAN-02).
- Tryb deweloperski: `tablicaDiagnostics.breakPlugin(id)` w konsoli wywołuje awarię wtyczki, do testu ręcznego odzyskiwania danych uszkodzonej warstwy (WAR-06, DAN-03).
- Prototypy ryzyk technicznych kroku 1.1 w `spikes/platform/` (poza programem) i raport `docs/etapy/ETAP-1-prototypy.md`: część Windows (przygotowanie TLO-02, TLO-03, MM-02, MM-05, MM-09, WEJ-02, NF-04).
- Gumka warstwy rysunkowej w dwóch trybach: usuwanie całych kresek (tolerancja 8 px ekranu) i wycinanie fragmentu (4 rozmiary); jedno przeciągnięcie to jeden krok cofania (RYS-03, RYS-04).
- Końcówka gumki rysika wymazuje gumką warstwy rysunkowej i oddaje pióro po podniesieniu (WEJ-05).
- Wskaźnik laserowy: ślad zanika w ciągu 2 s i nie trafia do lekcji ani do historii cofania (RYS-12, częściowo: tryb prezentacji i dwóch monitorów w kroku 1.12).
- Tekst z klawiatury: pole na tablicy z polskimi znakami, rozmiar, kolor, pogrubienie, kursywa, ponowna edycja dwuklikiem; zapis w lekcji (format warstwy rysunkowej 3, migracja z 2) (RYS-13).
- Zaznaczanie kliknięciem, prostokątem i lassem (Shift dodaje), przesuwanie, skalowanie uchwytami (Shift proporcjonalnie) i usuwanie (Delete, Backspace, przycisk); każda operacja to jeden krok cofania (RYS-14, częściowo: figury i narzędzia matematyczne w kroku 1.7).
- Test izolacji warstw z gumką i zaznaczaniem: dane tła i multimediów bez zmian (WAR-06).
- API wtyczek 1.2.0 (zgodne wstecz): `shiftKey` w zdarzeniu narzędzia i opcjonalne `deactivate()` narzędzia (WAR-12).
- Wskaźnik laserowy działa także wtedy, gdy warstwa rysunkowa jest zablokowana (RYS-12, WAR-03).
- API wtyczek 1.3.0 (zgodne wstecz): narzędzie może zgłosić polem `readOnly`, że nie zmienia danych warstwy, i działa wtedy na zablokowanej warstwie (WAR-12).
- Figury: linia, strzałka z grotem na jednym lub obu końcach, prostokąt, elipsa i wielokąt; kolor i grubość konturu, wypełnienie, Shift (kąty co 15°, kwadrat, koło), uchwyty wierzchołków i rozmiaru zaraz po narysowaniu (RYS-05).
- Przyrządy: linijka (RYS-06), ekierki 45° i 30°/60° (RYS-07), kątomierz z pomiarem kąta (RYS-08) i cyrkiel (RYS-09). Przesuwa się je i obraca uchwytem lub dwoma palcami (Shift co 15°), a kreska pióra prowadzona bliżej niż 20 px od krawędzi układa się wzdłuż niej. Przyrządy nie są częścią lekcji.
- Układ współrzędnych z regulowanym zakresem, siatką i opisami osi (RYS-10) oraz oś liczbowa z punktami i przedziałami o końcach otwartych i zamkniętych (RYS-11).
- Zaznaczanie, przesuwanie, skalowanie i usuwanie działa też na figurach, układzie współrzędnych i osi liczbowej (RYS-14); nowe elementy są zapisywane w lekcji (format warstwy rysunkowej 4, starsze lekcje nadal się otwierają) (DAN-01).
- API wtyczek 1.4.0 (zgodne wstecz): narzędzie może przejąć gest dwoma palcami metodą `onGesture` (WAR-12).
- Nieskończone płótno: przyciski „100 %” i „Pokaż całość”; kreski i wzory tła rysują się tak samo także bardzo daleko od początku tablicy (OBS-01).
- Tryb stron wybierany w menu Plik przy tworzeniu lekcji: 16:9, A4 poziomo lub pionowo. Panel miniatur z dodawaniem, duplikowaniem, usuwaniem i zmianą kolejności stron; przechodzenie przyciskami oraz PgDn i PgUp; operacje na stronach można cofnąć (OBS-02, DAN-03).
- Tło tablicy: dowolny kolor (TLO-01), kratka (TLO-04), linie z opcjonalnym marginesem (TLO-05), papier milimetrowy (TLO-06), układ współrzędnych z podziałką (TLO-07) i własny obraz PNG, JPG lub SVG w pięciu trybach (TLO-08). Kolor linii ustawia się niezależnie od koloru tła, a w trybie stron pojedyncza strona może mieć własne tło.
- Strony, tła i osadzone obrazy są zapisywane w pliku lekcji (schemat lekcji 2; starsze lekcje nadal się otwierają) (DAN-01, TLO-08).
- API wtyczek 1.5.0 (zgodne wstecz): strony lekcji, osadzone pliki, powiadomienia o zmianach dokumentu, granice i rysowanie zawartości warstwy (WAR-12).
- API wtyczek 1.6.0 (zgodne wstecz): polecenie warstwy wspólnej dla całej lekcji może wskazać stronę, której dotyczy (WAR-12).

### Zmieniono
- Cofanie i ponawianie nic nie robią w trakcie przeciągania na tablicy (rysowania, wymazywania, przesuwania, skalowania); działają znów po puszczeniu przycisku lub podniesieniu rysika (DAN-03, RYS-03, RYS-14).

### Poprawiono
- Przesuwanie tablicy dwoma palcami nie zmienia powiększenia także w bardzo małym widoku (poniżej 10 %) i na granicach zakresu 10–1000 % (OBS-01, WEJ-03).
- Otwarcie innej lekcji w trakcie wczytywania obrazu tła nie pokazuje mylącego komunikatu o zablokowanej warstwie ani o złym pliku, także gdy odczyt pliku się nie uda. Wcześniejszy komunikat o złym pliku znika po otwarciu innej lekcji (TLO-08).
- „Pokaż całość” pokazuje całą treść także w bardzo długiej lekcji, w razie potrzeby poniżej 10 %; wcześniej część treści, a czasem cała, zostawała poza ekranem. Ręczne powiększanie nadal działa w zakresie 10–1000 % (OBS-01).
- Ponowne kliknięcie tła „Układ współrzędnych” nie przesuwa osi i nie dodaje kroku cofania (TLO-07, DAN-03).
- Obraz tła, który wczytał się po usunięciu swojej strony, nie staje się tłem całej lekcji, a po przejściu na inną stronę cofnięcie pokazuje stronę, której dotyczy (TLO-08, DAN-03).
- Wybór obrazu tła na zablokowanej lub ukrytej warstwie daje komunikat z wyjaśnieniem (TLO-08, WAR-03).
- Wartość wpisana w panelu układu współrzędnych lub osi liczbowej (zakres, krok, opis osi) działa także wtedy, gdy zamiast Enter lub Tab od razu kliknie się tablicę; Delete usuwa potem zaznaczony obiekt. Tak samo działają pozostałe pola tekstowe paneli i paska ustawień (RYS-10, RYS-11).
- Przerwany łuk cyrkla (schowanie cyrkla lub zmiana aktywnej warstwy w trakcie obrotu) znika z ekranu (RYS-09).
- Delete w trakcie przeciągania przedziału na osi liczbowej nic nie robi, więc oś nie znika i nie wraca po puszczeniu przycisku (RYS-11, RYS-14).
- Poprawka wpisywana w zapisanym wcześniej tekście nie ginie, gdy w trakcie edycji cofnięto utworzenie tego tekstu: zostaje zapisana jako nowy tekst (RYS-13, DAN-03).
- Tekst pisany na nowo dodanej warstwie nie ginie po cofnięciu: pierwsze cofnięcie zabiera sam tekst, który można przywrócić, a drugie warstwę; ponowienie usunięcia warstwy nie usuwa świeżo wpisanego na niej tekstu (RYS-13, DAN-03).
- Opis metody `deactivate()` w API wtyczek wymienia także cofnięcie dodania i ponowienie usunięcia warstwy (WAR-12).
- Zbudowany program zapisuje lekcje i autozapis: zasady bezpieczeństwa okna blokowały przesyłanie danych pliku i każdy zapis kończył się błędem (DAN-01, DAN-02).
- Nazwy narzędzi w pasku zmieniają się od razu po zmianie języka (UI-01).
- Ustawienia paska, które nie mieszczą się w szerokości okna, przechodzą do następnego wiersza, więc wybór języka i motywu jest zawsze dostępny (UI-01, UI-02).
- Tekst w trakcie pisania jest zapisywany przez Zapisz i Zapisz jako, a Nowa, Otwórz i zamknięcie okna pytają o niego jak o każdą niezapisaną zmianę (RYS-13, DAN-01).
- Otwarcie lekcji (także tej samej ponownie), dodanie i usunięcie warstwy kończą zaznaczenie i zapisują wpisywany tekst we właściwej kolejności historii; polecenia wtyczki dla warstwy spoza dokumentu nie mają skutku (WAR-06, RYS-13, RYS-14).
- Zaznaczenie i wpisywany tekst działają tylko na aktywnej warstwie: zmiana aktywnej warstwy kończy zaznaczenie i zapisuje tekst na jego warstwie, a zablokowanie lub ukrycie warstwy w trakcie pisania nie gubi tekstu (WAR-06, RYS-13, RYS-14).
- Tolerancja gumki i zaznaczania liczona od widocznej krawędzi kreski, także przy dużym nacisku i nachyleniu (RYS-03, RYS-04, RYS-14).
- Odstęp autozapisu poza zakresem 1–60 minut jest odrzucany także poza paskiem ustawień (DAN-02).
- Data w pytaniu o przywrócenie autozapisu jest podawana w języku programu, a nie systemu (DAN-02, UI-01).
- Przytrzymany skrót pliku (np. Ctrl+S) uruchamia polecenie tylko raz (DAN-01).
- Na Linuksie po zapisie lekcji na dysk trafia także wpis katalogu, więc zapisany plik przetrwa nagłą utratę zasilania (DAN-01).
- Kontrola licencji npm obejmuje zależności wszystkich pakietów programu, także wtyczek warstw (NF-01).
- Awaria wtyczki zachowuje najnowsze dane także warstw usuniętych, które można przywrócić cofnięciem; po cofnięciu usunięcia warstwa jest oznaczona jako uszkodzona i zapisuje się z tymi danymi (DAN-03).
- Warstwa dodana i cofnięta, zanim wtyczka zdążyła się wczytać, po ponowieniu nie zostaje w stanie „Wczytywanie”, także gdy wczytanie się nie powiedzie (DAN-03).
- Komunikat o wstrzymanym cofaniu na zablokowanej lub ukrytej warstwie podaje nazwę warstwy tak jak panel warstw, z numerem przy kilku warstwach jednego typu (WAR-03).
- Spacja z przeciąganiem przesuwa widok także po kliknięciu przycisku paska narzędzi (w WebView2 i Android WebView fokus zostawał na przycisku i przeciągnięcie rysowało kreskę); przyciski obsługiwane z klawiatury działają jak dotąd (WEJ-04).
- Nazwa warstwy nie zmienia się przy przesuwaniu jej w stosie: numer jest nadawany raz, przy dodaniu warstwy (pierwsza warstwa danego typu bez numeru, kolejne 2, 3, …), nie jest używany ponownie po usunięciu warstwy i zapisuje się w lekcji (WAR-01, WAR-04).
- Spacja z przeciąganiem przesuwa widok także po użyciu myszą suwaka grubości, pola wyboru lub selektora koloru, a Spacja nie przełącza wtedy tej kontrolki; pola tekstowe i listy rozwijane działają jak dotąd (WEJ-04).
- Panel warstw nie zapętla się przy wczytywaniu wtyczek: wcześniej interfejs zamierał na moment i zgłaszał błąd, bo odczyt stanu panelu czytał stan, który sam zapisuje (WAR-01).
