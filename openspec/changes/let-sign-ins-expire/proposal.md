# Proposal

Issue: #117

## Why

Wer sich einmal anmeldet, bleibt für immer angemeldet, auch auf einem längst vergessenen Gerät. Und die Schlüssel, mit denen Spieler auf ihren Platz zurückkehren, liegen lesbar in der Datenbank: Wer eine Sicherung in die Hand bekommt, könnte fremde Plätze einnehmen.

## What Changes

- **Anmeldungen laufen ab:** nach 90 Tagen ohne Besuch. Jeder Besuch beginnt die Frist neu.
- **Platz-Schlüssel nur als Hash:** wie schon bei den Anmeldungen.

Nicht Teil dieser Änderung: eine Übersicht der angemeldeten Geräte.

## Capabilities

### Modified Capabilities

- `player-accounts`: Ablauf der Anmeldung.
- `rooms`: Platz-Schlüssel werden nicht lesbar gespeichert.

## Impact

- **Datenbank:** eine Migration. Wer angemeldet ist oder einen Platz hat, behält beides. Zurück auf eine ältere Version geht es nur mit einer Sicherung von vorher.
- **Doku:** `docs/betrieb.md`.
