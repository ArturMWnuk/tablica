# Prototypy kroku 1.1 (spike)

Narzędzie deweloperskie z kroku 1.1 planu etapu 1 (`docs/etapy/ETAP-1-plan.md`). **Nie jest częścią programu Tablica**: ma osobny crate, osobny `Cargo.lock` i nie trafia do instalatorów. Wyniki opisuje `docs/etapy/ETAP-1-prototypy.md`.

## Co sprawdza

| Prototyp                                                                                     | Strona                                        | Wymaganie     |
| -------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------- |
| Przezroczyste okno, tryb przepuszczania, mini-pasek w osobnym oknie, skrót Ctrl+Shift+Spacja | `overlay.html`, `minibar.html`, `target.html` | TLO-02        |
| Zrzut ekranu (xcap), zaznaczanie fragmentu na zamrożonym obrazie, Esc                        | `select.html`                                 | MM-09         |
| YouTube IFrame API (youtube.com i youtube-nocookie.com)                                      | `youtube.html`                                | MM-05         |
| MP4 H.264 w `<video>` (plik `ui/media/sample-h264.mp4` i nagranie MediaRecorder)             | `video.html`                                  | MM-02         |
| Nacisk rysika, zdarzenia scalone i przewidywane, opóźnienie zdarzenie → segment              | `pen.html`                                    | WEJ-02, NF-04 |

## Uruchomienie

```bash
cargo run --manifest-path spikes/platform/Cargo.toml
```

Okno główne ma przyciski do każdego prototypu (sprawdzenie ręczne).

```bash
cargo run --manifest-path spikes/platform/Cargo.toml -- --auto
```

Przebieg automatyczny zapisuje `results/auto-<system>.json`. **Na Windows przejmuje mysz i klawiaturę na około 2 minuty** (SendInput i syntetyczne pióro `InjectSyntheticPointerInput`). Na innych systemach wykonuje tylko sprawdzenia bez wstrzykiwania wejścia; na resztę odpowiada się w ankiecie w oknie głównym (`results/manual-<system>.json`).

## Linux (Pop!_OS 24.04)

Potrzebne: komputer z Pop!_OS, tablet Wacom, internet i około 30 minut. Program sprawdza okna Wayland, a potem te same okna przez XWayland (X11).

1. Zainstaluj biblioteki:

   ```bash
   sudo apt install libwebkit2gtk-4.1-0 libpipewire-0.3-0 gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-libav
   ```

2. Pobierz artefakt `tablica-prototypy-linux` z przebiegu „Prototypes (Linux)” w zakładce Actions repozytorium, rozpakuj plik zip, a potem:

   ```bash
   tar -xzf tablica-prototypy.tar.gz && cd tablica-prototypy && ./run-linux.sh
   ```

3. W czasie sprawdzenia automatycznego (około 2 minut) nie ruszaj myszy. Jeśli system zapyta o zgodę na zrzut ekranu, zezwól i zapamiętaj to do ankiety.
4. Gdy pojawi się okno z ankietą, otwórz przeglądarkę obok i odpowiedz na pytania. Okno pokazuje, czy to przebieg `linux-wayland`, czy `linux-x11`. Po zamknięciu okna zaczyna się drugi przebieg.
5. Wyślij plik `wyniki-linux.tar.gz`. Zawiera tylko wyniki w JSON, bez zrzutów ekranu.

Gdy coś pójdzie nie tak:

- Nakładka zasłania wszystko i nie ma mini-paska: kliknij ją i naciśnij Esc, a jeśli to nie pomoże, wróć do terminala (Alt+Tab) i naciśnij Ctrl+C.
- Okna są puste: `WEBKIT_DISABLE_DMABUF_RENDERER=1 ./run-linux.sh` i dopisz to w uwadze.
- Powtórzenie jednego przebiegu: `./run-linux.sh wayland` albo `./run-linux.sh x11`.

Budowanie na miejscu zamiast artefaktu: Rust oraz pakiety z kroku „System libraries” w `.github/workflows/spike-linux.yml`, potem `./run-linux.sh` w tym katalogu.

Kontrola licencji zależności: `cargo deny --manifest-path spikes/platform/Cargo.toml check licenses`.
