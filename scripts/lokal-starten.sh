#!/usr/bin/env bash
# Startet FriendsDuel zum Ausprobieren auf diesem Rechner: Server und Oberfläche in einem Terminal.
# Danach http://localhost:5173 öffnen. Strg+C beendet beides.
# Braucht Java 21, Node 22 und ein laufendes Docker (für die Datenbank).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

for tool in java node npm docker; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "Es fehlt: $tool. Siehe docs/entwicklung.md, Voraussetzungen." >&2
    exit 1
  fi
done
if ! docker info >/dev/null 2>&1; then
  echo "Docker läuft nicht. Bitte Docker starten und das Skript noch einmal aufrufen." >&2
  exit 1
fi

pids=()
stop() {
  for pid in "${pids[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap stop EXIT INT TERM

echo "Starte den Server auf Port 8080 ..."
(cd "$root/server" && ./mvnw -q spring-boot:run) &
pids+=($!)

if [ ! -d "$root/web/node_modules" ]; then
  echo "Installiere die Pakete der Oberfläche (nur beim ersten Mal) ..."
  (cd "$root/web" && npm install)
fi

echo "Starte die Oberfläche auf Port 5173 ..."
(cd "$root/web" && npm run dev) &
pids+=($!)

echo
echo "Gleich fertig: http://localhost:5173 im Browser öffnen. Strg+C beendet FriendsDuel."
echo "Mitspieler im selben WLAN öffnen die Adresse dieses Rechners mit Port 5173."
wait
