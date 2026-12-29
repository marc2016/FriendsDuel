# Proposal

Issue: #457

## Why

In einem schnellen Raum gibt es keine Playlist, nur ein Spiel. Wer danach oder mittendrin etwas anderes spielen will, muss heute das Spiel beenden, in die Lobby zurück, in den Einstellungen den Eintrag austauschen und neu starten. Das sind zu viele Schritte für eine schnelle Runde.

## What Changes

- **Spiel wechseln:** Hat die Playlist höchstens ein Spiel, zeigt der Raum-Admin in der Lobby, während des Spiels, in der Rundenpause und beim Ergebnis mit einem Knopf alle Spiele, mit Suche und Schwierigkeit.
- **Ein Tipp genügt:** In der Lobby steht das neue Spiel bereit. Während oder nach einem Spiel wird es sofort angekündigt. Raum, Teams und Bots bleiben.
- **Punkte:** Das neue Spiel beginnt bei 0. Ein abgebrochenes Spiel zählt für niemanden und gilt in der Statistik als übersprungen.

Nicht Teil der Änderung: Spiele in einem Abend mit Playlist oder Abstimmung austauschen und Punkte über mehrere schnelle Spiele sammeln.

## Capabilities

### Modified Capabilities

- `match-flow`: Neue Anforderung „Spiel ohne Playlist wechseln“.

## Impact

Lobby, Leiste des Raum-Admins, Ergebnis, Protokoll und Ablauf auf dem Server. Die Datenbank bleibt gleich.
