# API wtyczek warstw Tablicy

Wersja API: **1.6.0** (pakiet `@tablica/plugin-api`). Wymaganie: WAR-12.

| Dokument | Zawartość |
|---|---|
| [Jak napisać warstwę](jak-napisac-warstwe.md) | Przewodnik krok po kroku z przykładem |
| [Referencja](referencja/README.md) | Opis wszystkich typów i funkcji, generowany z kodu (`pnpm docs:api`) |

Referencji nie edytuje się ręcznie. Po zmianie typów w `packages/plugin-api` uruchom `pnpm docs:api`; test `WAR-12: reference documentation is generated from the current types` pilnuje, żeby była aktualna.

## Zasady wersjonowania
- Wersja API ma postać SemVer `GŁÓWNA.POBOCZNA.POPRAWKA`.
- Wtyczka podaje w manifeście `apiVersion`, czyli wersję, dla której ją napisano.
- Program ładuje wtyczkę, gdy wersja główna jest taka sama, a wersja poboczna programu jest równa lub nowsza. W innym wypadku wtyczka nie jest ładowana, a użytkownik dostaje komunikat.
- Nowa wersja poboczna tylko dodaje możliwości. Zmiana niekompatybilna oznacza nową wersję główną i wymaga decyzji architektonicznej (ADR).

## Historia wersji
| Wersja | Krok | Zmiany |
|---|---|---|
| 1.6.0 | 1.8-poprawka | Polecenie warstwy z jednym zestawem danych na całą lekcję (`dataScope: 'lesson'`) może wskazać w opcjonalnym polu `page`, której strony dotyczy, gdy nie jest to strona widoczna teraz (np. obraz wczytał się po przejściu na inną stronę); cofnięcie i ponowienie pokazują tę stronę. Zgodne wstecz: wtyczki dla 1.0.0–1.5.0 działają bez zmian. |
| 1.5.0 | 1.8 | Strony lekcji: `layer.page` i `context.document.page()` (`PageInfo`), `dataScope` i `pageCommand` dla warstw z jednym zestawem danych na całą lekcję (`PageChange`); osadzone pliki `context.assets` (`AssetAccess`); `context.document.subscribe()` dla paneli; opcjonalne metody wtyczki `bounds` („Pokaż całość”) i `paint` (miniatury stron, `PaintRequest`). Zgodne wstecz: wtyczki dla 1.0.0–1.4.0 działają bez zmian, także na stronach (każda strona ma własne dane warstwy). |
| 1.4.0 | 1.7 | Narzędzie może mieć opcjonalną metodę `onGesture(event, layer)`, która dostaje gest dwoma palcami (`ToolGestureEvent`, punkty `ToolGesturePoint`); zwrócenie `true` na początku gestu przejmuje go w całości, a zwrócenie `false` zostawia go widokowi. Program nie cofa ani nie ponawia zmian, dopóki trwa przeciąganie lub przejęty gest (P28). Zgodne wstecz: wtyczki dla 1.0.0–1.3.0 działają bez zmian. |
| 1.3.0 | 1.6-poprawka-5 | Narzędzie może zgłosić polem `readOnly: true`, że nie zmienia danych warstwy; dostaje wtedy zdarzenia także na zablokowanej warstwie, a jego polecenia są tam nadal pomijane. Zgodne wstecz: wtyczki dla 1.0.0–1.2.0 działają bez zmian. |
| 1.2.0 | 1.6 | Zdarzenie narzędzia mówi, czy wciśnięty jest Shift (`shiftKey`: dodawanie do zaznaczenia, skalowanie proporcjonalne); narzędzie może mieć opcjonalną metodę `deactivate()`, wywoływaną, gdy przestaje być aktywne (zakończenie zaznaczenia lub wpisywanego tekstu; wywoływaną przy zmianie narzędzia, zmianie aktywnej warstwy typu wtyczki, dodaniu warstwy tego typu, usunięciu (także przez cofnięcie dodania lub ponowienie usunięcia), zablokowaniu lub ukryciu warstwy narzędzia, otwarciu innej lekcji oraz przed poleceniami Plik: Nowa, Otwórz, Zapisz, Zapisz jako, zamknięcie okna); `DocumentAccess.activeLayerId()` podaje aktywną warstwę typu wtyczki; polecenie `execute` dla warstwy, której nie ma już w dokumencie (usuniętej albo z poprzedniej lekcji), jest pomijane bez błędu. Zgodne wstecz: wtyczki dla 1.0.0 i 1.1.0 działają bez zmian. |
| 1.1.0 | 1.4 | Zdarzenie narzędzia ma nachylenie rysika (`tilt`) i przewidywane pozycje (`predicted`, typ `ToolPointerSample`); opis fazy `cancel`, zdarzeń scalonych i pomiaru opóźnienia rysowania. Zgodne wstecz: wtyczki dla 1.0.0 działają bez zmian. |
| 1.0.0 | 1.2 | Pierwsza wersja: rejestracja warstwy, kontener i kamera, narzędzia, skróty, panele, tłumaczenia, polecenia cofania, zapis z wersją formatu i migracjami. |
