# Proposal

Issue: #198

## Why

Das Studio steht als Raum mit Kamerafahrten, aber die Figuren erscheinen am Anfang des Abends einfach an ihren Pulten, der Moderator steht still neben der Karte, und in der Pause bleibt die Kamera weit weg, auch wenn er jemanden direkt anspricht. Die Entwürfe zu #197 sahen dafür Nahaufnahmen und Wege vor.

## What Changes

- **Nahaufnahme beim Interview:** Spricht der Moderator in der Pause einen Gast an, geht er zu ihm, die Kamera fährt nah heran, und eine Bauchbinde nennt Namen und Team. Nach acht Sekunden sind wieder alle zu sehen.
- **Weg zu den Pulten:** Nach der Begrüßung stehen alle von den Sofas auf und gehen mit dem Moderator drei Sekunden lang zum Spielbereich.
- **Moderator in Bewegung:** Vor jedem Spiel kommt er von den Sofas herüber und geht neben der Karte ab und zu ein paar Schritte.

Nicht Teil dieser Änderung:

- Sofas zwischen den Spielen ohne Pause; Marc hat sich am 23.12.2026 dagegen entschieden. Interviews gibt es deshalb in der Pause.
- Neue Sätze des Moderators und seine Stimme (#199).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen „Nahaufnahme beim Interview“, „Weg zu den Pulten“ und „Moderator in Bewegung“.

## Impact

- **Alle Bildschirme** in beiden Looks.
- **Server und Betrieb:** keine Änderung. Der Weg zu den Pulten liegt über der ersten Ankündigung, die ohnehin auf „Annehmen“ wartet.
