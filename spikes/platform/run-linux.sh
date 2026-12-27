#!/usr/bin/env bash
# Runs the step 1.1 prototypes on Linux: automatic checks, then the manual survey, first with
# native Wayland windows and then through XWayland. Results: wyniki-linux.tar.gz (JSON only).
#   ./run-linux.sh            all runs
#   ./run-linux.sh wayland    one of them (wayland or x11)
set -u
cd "$(dirname "$0")"

binary=./tablica-spike-platform
if [ ! -x "$binary" ]; then
  if ! command -v cargo > /dev/null; then
    echo "Brak pliku tablica-spike-platform i brak Rusta (cargo). Szczegóły w README.md." >&2
    exit 1
  fi
  cargo build --locked || exit 1
  binary=./target/debug/tablica-spike-platform
fi

export SPIKE_RESULTS="$PWD/results"
mkdir -p "$SPIKE_RESULTS"
backends=("$@")
if [ ${#backends[@]} -eq 0 ]; then
  if [ "${XDG_SESSION_TYPE:-}" = wayland ]; then backends=(wayland x11); else backends=(x11); fi
fi

for backend in "${backends[@]}"; do
  echo "== $backend: sprawdzenie automatyczne (około 2 minut, nie ruszaj myszy)"
  if ! GDK_BACKEND=$backend timeout 300 "$binary" --auto; then
    echo "   Przebieg automatyczny ($backend) nie skończył się poprawnie. Idziemy dalej."
  fi
  echo "== $backend: ankieta. Odpowiedz na pytania w oknie i zamknij je."
  GDK_BACKEND=$backend "$binary"
done

if tar -czf wyniki-linux.tar.gz -C "$SPIKE_RESULTS" $(cd "$SPIKE_RESULTS" && ls -- *-linux-*.json); then
  echo "Gotowe. Wyślij plik: $PWD/wyniki-linux.tar.gz"
fi
