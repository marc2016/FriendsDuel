# Proposal

Issue: #113

## Why

Wer viele Raum-Codes durchprobiert, findet irgendwann einen fremden Raum und kann dort still zuschauen. Die Spieler merken davon nichts.

## What Changes

- **Bremse:** Nach vielen verschiedenen falschen Codes muss ein Gerät vor dem nächsten Versuch warten. Vertippen bleibt ohne Folgen.
- **Zuschauer sichtbar:** Alle Spieler sehen, wie viele Geräte ihrem Raum zuschauen.

Nicht Teil dieser Änderung: ein längerer Raum-Code. Mit der Bremse dauert es Jahre, einen der 33 Millionen Codes zu treffen, und fünf Zeichen lassen sich gut abtippen. Ebenfalls nicht: Zuschauer einzeln entfernen.

## Capabilities

### Modified Capabilities

- `rooms`: Bremse nach vielen falschen Codes.
- `spectator-display`: Zahl der Zuschaueransichten für die Spieler.

## Impact

- **Server und Protokoll:** eine neue Nachricht mit der Zahl der Zuschaueransichten.
- **Oberfläche:** Anzeige im Menü des Handys und in der Leiste großer Bildschirme.
- **Doku:** `docs/betrieb.md`.
