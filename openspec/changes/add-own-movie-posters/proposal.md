# Proposal

Issue: #289

## Why

„Filmplakate“ gibt es bisher nur mit einem TMDB-Schlüssel; wer keinen einrichtet, sieht das Spiel nicht. Marc wünscht sich (24.12.2026) eigene, ähnliche Plakate und dass sie sich Quadrat für Quadrat aufdecken.

## What Changes

- **100 eigene Plakate:** selbst gezeichnete Motive im Pixel-Look, die auf die Handlung bekannter Filme anspielen, ohne Titel und ohne Nachbildung echter Plakate. Sie sind der Standard neuer Einträge.
- **Ohne Schlüssel spielbar:** „Filmplakate“ steht immer in der Auswahl. TMDB bleibt als zweite Quelle wählbar, solange ein Schlüssel eingerichtet ist.
- **Quadrat für Quadrat:** Bei der Art „Quadrat für Quadrat“ (bisher „Kacheln“) erscheint mit jeder Stufe genau ein Quadrat mehr; sie ist der neue Standard. „verpixelt“ und „beides“ bleiben.
- **Quellenangabe** nur noch, wenn die Plakate von TMDB kommen.

Nicht Teil dieser Änderung:

- KI-Bots, die sich die eigenen Plakate ansehen.
- Eigene Plakate zum Hochladen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `poster-round`: Verfügbarkeit, Einstellungen, Filme, Aufdecken, Punkte, Titelabgleich und Quellenangabe.

## Impact

- **Server:** Liste der eigenen Filme samt Bildern, neue Einstellung für die Quelle, neue Stufen für die Quadrate. Gespeicherte Einträge ohne Quelle bleiben bei TMDB.
- **Oberfläche:** Auswahl der Quelle, Quellenangabe je nach Quelle, neues Beispiel auf der Ansagekarte.
- **Doku:** README, `docs/betrieb.md`, `docs/entwicklung.md`.
