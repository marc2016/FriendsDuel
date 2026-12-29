# Proposal

Issue: #424

Teil der 3D-Show mit Godot (#436), baut auf dem ersten Schritt (#423) auf.

## Why

Die 3D-Show soll die Spieler zeigen, die wirklich im Raum sind. Dafür braucht jede Figur aus dem Baukasten ein Gegenstück in 3D, das stehen, gehen, sitzen und reagieren kann.

## What Changes

- **Figuren in 3D:** vier Staturen auf einem gemeinsamen Skelett, alle 12 Frisuren und Kopfbedeckungen, 6 Oberteile, 4 Extras und alle Farben des Baukastens, dazu der Schal in der Farbe des Teams.
- **Roboter und Moderator** als eigene Figuren auf demselben Skelett.
- **Bewegungen:** stehen, gehen (schnell: rennen), sitzen, winken, jubeln, erschrecken, traurig sein und etwas hochheben; die Reaktionen gibt es auch im Sitzen. Das Gesicht folgt der Bewegung, ruhige Figuren blinzeln.
- **Eine Schnittstelle für alle Szenen:** die Klasse `Figure`, beschrieben in `stage3d/figures/README.md`.

## Capabilities

### Modified Capabilities

- `player-avatars`: gespeicherte Figuren gibt es auch in 3D.

## Impact

- `stage3d/figures/`: Modelle (`figures.glb`), ihre Bauanleitung für Blender (`blender/`), Farben (`palette.json`) und die Klassen `Figure` und `FigureKit`.
- Web: nur ein Test, der Baukasten und Modelle vergleicht. Server, Nachrichten und Handys bleiben, wie sie sind.
- Alle Modelle und Bewegungen sind selbst gemacht, es kommt nichts Fremdes dazu.
