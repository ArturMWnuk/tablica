# Jak napisać warstwę

Przewodnik dla autorów wtyczek warstw, API w wersji **1.0**. Pełny opis typów: [referencja](referencja/README.md).

Każda warstwa Tablicy, także rysunkowa, tło i multimedia, jest wtyczką. Wtyczka korzysta **wyłącznie** z pakietu `@tablica/plugin-api`. Nie importuje kodu programu ani innych wtyczek.

## 1. Pakiet wtyczki
Wtyczka to dwa pliki:

```
moja-warstwa/
├─ manifest.json     opis wtyczki
└─ src/index.ts      moduł ESM z wtyczką jako eksportem domyślnym
```

### Manifest
```json
{
  "id": "moja-warstwa",
  "version": "1.0.0",
  "apiVersion": "1.0.0",
  "translations": {
    "pl": { "name": "Moja warstwa", "description": "Jedno zdanie o warstwie." },
    "en": { "name": "My layer", "description": "One sentence about the layer." }
  }
}
```

| Pole | Znaczenie |
|---|---|
| `id` | Identyfikator w stylu `kebab-case`, unikalny. Jest jednocześnie typem warstwy i przestrzenią nazw tłumaczeń. |
| `version` | Wersja wtyczki (SemVer), niezależna od wersji programu. |
| `apiVersion` | Wersja API, dla której napisano wtyczkę. Zasady zgodności: [README](README.md). |
| `translations` | Teksty interfejsu po polsku i angielsku. Klucze `name` i `description` są obowiązkowe. |
| `permissions` | Zarezerwowane. W API 1.x puste albo pominięte. |

Poprawność manifestu sprawdzisz w testach funkcją `validateManifest(manifest)`. Pusta lista oznacza poprawny manifest. Program wykonuje tę samą kontrolę przed załadowaniem wtyczki.

## 2. Moduł wtyczki
Moduł eksportuje domyślnie obiekt `LayerPlugin`. Funkcja `defineLayerPlugin` daje podpowiedzi typów.

```ts
import { defineLayerPlugin, type LayerCommand } from '@tablica/plugin-api';

interface Box { id: string; x: number; y: number; size: number }
interface Data { boxes: Box[] }

export default defineLayerPlugin<Data>({
  schemaVersion: 1,
  createData: () => ({ boxes: [] }),
  serialize: (data) => ({ boxes: data.boxes.map((box) => ({ ...box })) }),
  deserialize: (json, schemaVersion) => ({ boxes: readBoxes(json, schemaVersion) }),
  activate(context) {
    // narzędzia, skróty, panele (punkt 6)
  },
  mountLayer(layer) {
    const root = document.createElement('div');
    layer.container.append(root);
    return {
      render() {
        // rysuj z layer.data i layer.camera (punkt 4)
      },
      unmount() {
        root.remove();
      },
    };
  },
});
```

### Cykl życia
1. Program czyta manifest i sprawdza zgodność wersji API. Moduł nie jest jeszcze ładowany.
2. Gdy lekcja pierwszy raz potrzebuje warstwy tego typu, program ładuje moduł i raz wywołuje `activate(context)`.
3. Dla każdej warstwy tego typu w lekcji program tworzy dane (`createData` dla nowej warstwy albo `deserialize` dla zapisanej) i wywołuje `mountLayer(layer)`.
4. Program wywołuje `render()` po zamontowaniu, po każdej zmianie danych warstwy, po zmianie kamery, po zmianie rozmiaru tablicy i po zmianie języka interfejsu.
5. Przy usuwaniu warstwy (lub po błędzie wtyczki) program wywołuje `unmount()` i czyści kontener.

Lekcja może mieć dowolną liczbę warstw jednego typu. Wtyczka nie może trzymać danych warstwy w zmiennych modułu; dane każdej warstwy są w `layer.data`.

## 3. Dane, zapis i migracje
- `createData()` zwraca dane nowej, pustej warstwy.
- `serialize(data)` zwraca JSON zapisywany w pliku lekcji. Nie może zmieniać `data`.
- `deserialize(json, schemaVersion)` odtwarza dane. `schemaVersion` to wersja formatu, w której dane zapisano.
- `schemaVersion` wtyczki to bieżąca wersja formatu. Gdy zmieniasz format, zwiększ ją i obsłuż starsze wersje w `deserialize` (migracja). Przykład: wtyczka testowa (`packages/test-fixture-layer`) w wersji 2 czyta też format z wersji 1.
- Dane zapisane w **nowszej** wersji formatu, niż zna wtyczka (lekcja z nowszej wersji wtyczki), nie trafiają do `deserialize`: program oznacza warstwę jako uszkodzoną, informuje użytkownika i zapisuje jej dane bez zmian, żeby nie zgubić tego, czego starsza wtyczka nie rozumie.
- W pliku lekcji `.tablica` (archiwum ZIP) dane każdej warstwy leżą we własnym wpisie `layers/<id>.json`, a w lekcji ze stronami we wpisach `layers/<id>/<strona>.json`. Wtyczka nie czyta ani nie zapisuje pliku sama: dostaje i oddaje wyłącznie swoje dane JSON.

## 4. Kontener i kamera
Każda warstwa dostaje własny kontener (`layer.container`), który pokrywa całą tablicę. Wtyczka sama wybiera technikę: canvas, SVG albo elementy HTML. Kolejność kontenerów odpowiada kolejności warstw w lekcji.

Wszystkie warstwy dzielą jedną kamerę (`layer.camera`). Punkt tablicy `p` jest wyświetlany w miejscu `p * zoom + (x, y)`:

```ts
const position = layer.camera.worldToScreen({ x: box.x, y: box.y });
const size = box.size * layer.camera.state.zoom;
```

Wtyczka nie zmienia kamery. Przesuwanie i powiększanie obsługuje program, a potem wywołuje `render()` wszystkich warstw.

## 5. Zmiany danych i cofanie
Dane warstwy zmienia się **wyłącznie** przez polecenia. Każde polecenie trafia do wspólnej historii cofania programu.

```ts
function addBox(x: number, y: number): LayerCommand<Data> {
  const box = { id: crypto.randomUUID(), x, y, size: 20 };
  return {
    apply: (data) => { data.boxes.push({ ...box }); },
    revert: (data) => { data.boxes = data.boxes.filter((item) => item.id !== box.id); },
  };
}

layer.execute(addBox(10, 20));
```

`apply` i `revert` muszą być dokładnymi odwrotnościami i zmieniać tylko przekazane dane. Program wywołuje `apply` także przy ponawianiu. Po wykonaniu, cofnięciu i ponowieniu polecenia program sam wywołuje `render()`.

Historia ma limit kroków ustawiany przez użytkownika (domyślnie 50); najstarsze polecenia są z niej usuwane. Cofanie (Ctrl+Z), ponawianie (Ctrl+Y, Ctrl+Shift+Z), przyciski i gesty obsługuje program; wtyczka nie może zająć tych skrótów. Od naciśnięcia do podniesienia wskaźnika (i w trakcie gestu przejętego przez `onGesture`) program niczego nie cofa ani nie ponawia, więc dane, na których narzędzie zaczęło przeciąganie, nie zmienią się pod nim przez historię.

**Ustawienia warstwy należą do programu.** Widoczność, blokadę, krycie i kolejność warstw zmienia użytkownik w panelu warstw. Wtyczka nie musi ich obsługiwać:
- na **zablokowanej** i **ukrytej** warstwie `execute` niczego nie zmienia i niczego nie zapisuje w historii (także z poziomu skrótów i paneli), a narzędzia nie dostają zdarzeń (wyjątek na zablokowanej warstwie: narzędzie z `readOnly: true`, od API 1.3);
- program nie wywołuje `render()` **ukrytej** warstwy (wywoła go po ponownym pokazaniu);
- kroków historii zmieniających zawartość zablokowanej lub ukrytej warstwy program nie cofa ani nie ponawia, dopóki użytkownik jej nie odblokuje lub nie pokaże;
- użytkownik może dodawać i usuwać warstwy; usunięcie jest cofane, a dane warstwy wracają bez zmian (program przechowuje je sam, wtyczka nie musi nic robić);
- krycie całej warstwy program nakłada na jej kontener.

## 6. Narzędzia, skróty i panele
Rejestruje się je w `activate(context)`.

```ts
activate(context) {
  context.registerTool<Data>({
    id: 'box',
    labelKey: 'tool.box',
    onPointer(event, layer) {
      if (event.phase === 'down') layer.execute(addBox(event.world.x, event.world.y));
    },
  });

  context.registerShortcut({
    id: 'add-box',
    keys: 'Ctrl+Alt+B',
    labelKey: 'shortcut.addBox',
    run() {
      const own = context.document.layers().filter(
        (info) => info.pluginId === context.pluginId && info.status === 'ready',
      );
      const top = own.at(-1);
      if (top) context.document.layer<Data>(top.id).execute(addBox(0, 0));
    },
  });

  context.registerPanel({
    id: 'summary',
    titleKey: 'panel.title',
    mount(element) {
      const text = document.createElement('p');
      text.textContent = context.t('panel.count', { count: 0 });
      element.append(text);
      return () => text.remove();
    },
  });
}
```

- **Narzędzie** dostaje zdarzenia tylko wtedy, gdy jest aktywne, i zawsze razem z aktywną warstwą typu tej wtyczki. Zdarzenie zawiera pozycję na tablicy (`world`), w kontenerze (`screen`), rodzaj urządzenia, nacisk, nachylenie rysika (`tilt`, od API 1.1), przyciski, przewidywane pozycje (`predicted`, od API 1.1) i stan klawisza Shift (`shiftKey`, od API 1.2).
- **Narzędzie, które nic nie zmienia** (od API 1.3): pole `readOnly: true` zgłasza, że narzędzie nigdy nie zmienia danych warstwy, np. wskaźnik laserowy. Program dostarcza mu zdarzenia także na zablokowanej warstwie (na ukrytej nie). Blokada nadal chroni dane: polecenie `execute` takiego narzędzia na zablokowanej warstwie jest pomijane.
- **Koniec pracy narzędzia** (od API 1.2): opcjonalna metoda `deactivate()` narzędzia jest wywoływana, gdy użytkownik wybiera inne narzędzie, gdy końcówka gumki rysika na chwilę przejmuje pracę, gdy aktywna staje się inna warstwa typu wtyczki, tuż przed dodaniem warstwy tego typu, przed usunięciem (także przez cofnięcie dodania lub ponowienie usunięcia), zablokowaniem lub ukryciem warstwy, na której narzędzie pracuje, przed otwarciem innej lekcji i przed poleceniami Plik (Nowa, Otwórz, Zapisz, Zapisz jako, zamknięcie okna). Warstwa narzędzia jest wtedy jeszcze w lekcji i da się edytować, chyba że użytkownik zablokował lub ukrył ją wcześniej, więc zmiana wykonana w `deactivate()` trafia do lekcji i do zapisu. Przed cofnięciem lub ponowieniem taka zmiana staje się najnowszym krokiem historii: cofnięcie zabiera najpierw ją, a ponowienie nie ma już czego powtórzyć. Polecenie `execute` przez uchwyt warstwy, której nie ma już w dokumencie, jest pomijane. Aktywną warstwę typu wtyczki podaje `context.document.activeLayerId()`. Zakończ w niej to, co narzędzie trzyma otwarte (zaznaczenie, wpisywany tekst); zmiany zapisuj jak zawsze przez `execute`.
- Potok wejścia programu rozstrzyga, co trafia do narzędzia: rysik, mysz (lewy przycisk) i palec (jeden palec, dopóki w sesji nie użyto rysika). Gesty dwoma palcami (jeśli nie przejmie ich `onGesture`), kółko myszy, środkowy przycisk i Spacja z przeciąganiem przesuwają i powiększają widok, a dotyk dłoni przy rysiku jest odrzucany. Narzędzie nie musi tego obsługiwać.
- **Gest dwoma palcami** (od API 1.4): opcjonalna metoda `onGesture(event, layer)` narzędzia dostaje gest, zanim zajmie się nim widok. Przy fazie `start` zwróć `true`, żeby go przejąć (np. palce leżą na przedmiocie, który przesuwasz i obracasz), albo `false`, żeby zostawić go widokowi. Przejęty gest daje dalej fazy `move` i na końcu `end` albo `cancel` (trzeci palec, rysik, utrata dotyku); przy `cancel` przywróć stan sprzed gestu. Zdarzenie zawiera położenie obu palców na tablicy (`world`) i w kontenerze (`screen`). Na zablokowanej i ukrytej warstwie obowiązują te same zasady co dla `onPointer`.
- Faza `cancel` kończy gest bez wyniku (np. drugi palec zamienił rysowanie w gest widoku). Narzędzie porzuca wtedy to, co zaczęło, i nie wykonuje polecenia.
- Szybki ruch przychodzi jako kolejne zdarzenia `move` dla każdej próbki (zdarzenia scalone). Obsługuj je synchronicznie i rysuj nowy fragment od razu: program mierzy czas od zdarzenia do końca `onPointer` (opóźnienie rysowania, próg p95 ≤ 4 ms). Pozycje `predicted` służą tylko do chwilowego podglądu; nie zapisuj ich.
- Gotową kreskę zapisuj jednym poleceniem przy `up`, nie przy każdym ruchu: jedno pociągnięcie to jeden krok cofania.
- Nacisk myszy i palca ma stałą wartość 0,5; nachylenie urządzeń bez czujnika wynosi 0.
- **Skrót** to kombinacja modyfikatorów `Ctrl`, `Alt`, `Shift`, `Meta` i klawisza (`KeyboardEvent.key`, bez rozróżniania wielkości liter). Kombinacja zajęta przez inną wtyczkę nie zostanie przypisana, a użytkownik dostanie komunikat.
- **Panel** buduje się w przekazanym elemencie dowolną techniką. `mount` zwraca funkcję, która go usuwa.

## 7. Tłumaczenia
Wszystkie teksty widoczne dla użytkownika pochodzą z `translations` w manifeście. W kodzie używaj `context.t(klucz)` albo `layer.t(klucz)`, podając klucz bez identyfikatora wtyczki. Parametry wstawia się w miejsce `{nazwa}`:

```json
"pl": { "panel": { "count": "Kwadraty: {count}" } }
```
```ts
context.t('panel.count', { count: 3 }); // "Kwadraty: 3"
```

Pola `labelKey` i `titleKey` narzędzi, skrótów i paneli to też klucze tłumaczeń wtyczki.

## 8. Izolacja warstw
- Wtyczka zmienia tylko dane własnych warstw. `context.document.layers()` pokazuje wszystkie warstwy lekcji (identyfikator, typ, stan), ale `context.document.layer(id)` zwraca uchwyt wyłącznie do warstwy tej wtyczki. Próba sięgnięcia po cudzą warstwę kończy się błędem `LayerAccessError`.
- Wtyczka rysuje tylko we własnym kontenerze.
- Wtyczki działają w tym samym kontekście JavaScript co program (ADR-008), więc te zasady są umową API, a nie piaskownicą. Wtyczki z katalogu są sprawdzane sumami kontrolnymi, a instalacja z pliku pokazuje ostrzeżenie.

## 9. Błędy
Program przechwytuje wyjątki z kodu wtyczki:
- błąd w `mountLayer`, `render`, `deserialize`, narzędziu lub poleceniu oznacza **tę warstwę** jako uszkodzoną,
- błąd w `activate`, skrócie lub panelu oznacza **całą wtyczkę** jako niedziałającą,
- pozostałe warstwy działają dalej, a użytkownik dostaje komunikat,
- dane uszkodzonej warstwy są zachowane: przy zapisie lekcji trafia do pliku ostatnia wersja, którą udało się zserializować.

## 10. Testowanie wtyczki
- `validateManifest(manifest)` w testach jednostkowych.
- Polecenia testuj bez programu: wywołaj `apply` i `revert` na danych i porównaj wynik.
- Wzorcowa wtyczka testowa programu: `packages/test-fixture-layer`. Napisano ją wyłącznie według tego przewodnika i referencji; testy integracyjne programu (`app/src/composition/layers.test.ts`) sprawdzają na niej całe API.

## 11. Strony, osadzone pliki i podgląd (od API 1.5)
Lekcja jest nieskończonym płótnem albo ma strony jednakowego rozmiaru. Bieżącą stronę podaje `layer.page` i `context.document.page()` (`undefined` na płótnie); strona zajmuje na tablicy obszar od (0, 0) do (`width`, `height`).

- **Dane na stronach.** Domyślnie (`dataScope: 'page'`) każda strona ma własny zestaw danych warstwy. Program sam go tworzy (`createData`), kopiuje, usuwa i podstawia w `layer.data`, a po zmianie strony wywołuje `render()`. Wtyczka nie musi nic robić.
- **Jeden zestaw danych na lekcję.** Z `dataScope: 'lesson'` warstwa ma wspólne dane dla wszystkich stron, np. tło. Różnice między stronami trzymaj pod identyfikatorami stron, a w `pageCommand(data, change)` zwróć polecenie, które kopiuje lub usuwa ustawienia razem ze stroną. Program wykonuje je w tym samym kroku cofania. Gdy polecenie dotyczy innej strony niż widoczna (np. użytkownik zmienił stronę w trakcie wczytywania), podaj w nim `page` (od API 1.6): cofnięcie i ponowienie pokażą tę stronę.
- **Osadzone pliki.** `context.assets.add(bytes, type)` osadza plik w lekcji i zwraca jego identyfikator. Zapisz identyfikator w danych warstwy: plik należy do lekcji, dopóki dane którejś warstwy go zawierają. `context.assets.url(id)` daje adres do atrybutu `src`, ważny do otwarcia innej lekcji; nie zapisuj go w danych.
- **Panele.** `context.document.subscribe(listener)` powiadamia o każdej zmianie lekcji, warstw i strony. W funkcji zwracanej przez `mount` wywołaj zwróconą funkcję, żeby zakończyć powiadomienia.
- **„Pokaż całość”.** Opcjonalna metoda `bounds(data)` zwraca prostokąt obejmujący zawartość warstwy albo `undefined`, gdy nic nie ma krawędzi.
- **Miniatury.** Opcjonalna metoda `paint({ data, page, context, camera, width, height })` rysuje zawartość warstwy na przekazanym płótnie, bez zaznaczenia i innych elementów chwilowych. Bez niej warstwy brakuje na miniaturach stron.

Przykład wszystkich tych części: wtyczka tła (`packages/layer-background`).

## 12. Co dojdzie w kolejnych wersjach pobocznych
API 1.0 obejmuje rejestrację warstwy, kontener i kamerę, narzędzia, skróty, panele, tłumaczenia, polecenia cofania oraz zapis z wersją formatu i migracjami. API 1.1 dodało do zdarzeń narzędzi nachylenie rysika i przewidywane pozycje, API 1.2 stan klawisza Shift i metodę `deactivate()` narzędzia, API 1.3 pole `readOnly` narzędzia, API 1.4 metodę `onGesture` narzędzia, API 1.5 strony, osadzone pliki i rysowanie podglądu, a API 1.6 pole `page` polecenia. Kolejne kroki etapu 1 dodadzą zgodnie z planem, jako zmiany zgodne wstecz: eksport PDF/PNG oraz instalację wtyczek z pliku i z katalogu.
