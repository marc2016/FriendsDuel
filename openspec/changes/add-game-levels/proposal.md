# Proposal

Issue: #80

## Why

Die Spielebibliothek zeigt inzwischen über zwanzig Spiele, sagt aber nicht, welche sofort für alle laufen und welche Erfahrung brauchen. Wer etwas Bestimmtes sucht, muss alle Karten durchsehen.

## What Changes

- **Stufe je Spiel:** Jedes Spiel gehört zu Anfänger, Mittel oder Experte. Marc hat die Einteilung der ersten 14 Spiele bestätigt; die übrigen folgen den Vorschlägen aus ihren Issues.
- **Spielebibliothek:** Karten und Details zeigen die Stufe. Man kann nach Stufe filtern und nach Spielen suchen.
- **Playlist-Editor:** Er zeigt dieselbe Stufe und bietet denselben Filter und dieselbe Suche, damit sich ein Abend mit nur einer Stufe planen lässt.

Nicht Teil der Änderung: ein Filter nach Dauer oder Besetzung, eine von Spielern änderbare Stufe und die Stufe in der Abstimmung über die Spiele.

## Capabilities

### Modified Capabilities

- `game-presentation`: Jedes Spiel hat eine Stufe.
- `game-library`: Stufe zeigen, danach filtern, Spiele suchen.
- `room-settings`: Dasselbe in der Spielebibliothek des Playlist-Editors.

## Impact

Vertrag der Rundentypen, Protokoll, Spielebibliothek, Spieldetails und Playlist-Editor. Jedes neue Spiel muss eine Stufe nennen. Die Datenbank bleibt gleich.
