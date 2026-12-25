# Proposal

Issue: #345

## Why

Steht in einer Frage ein Fehler oder passt ein Begriff nicht zu einem entspannten Abend, braucht es heute eine Datenbank-Migration und ein Update. Wer den Server betreibt, soll Inhalte selbst suchen, korrigieren, ausschalten und ergänzen können.

## What Changes

- **Suchen:** alle Fragen, Begriffe und Karten nach Text, Spiel, Paket und Stand.
- **Aus- und einschalten:** direkt in der Liste oder im Eintrag.
- **Korrigieren:** ein Formular je Eintrag, geprüft nach den Regeln des Spiels.
- **Ergänzen:** neue Einträge in vorhandenen Paketen.
- **Nachlesen:** jede Änderung steht im Protokoll.

Nicht Teil dieser Änderung:

- Einträge löschen und Pakete anlegen.
- Bilder hochladen, neue Umrisse für „Ländersache“ und die Plakate von „Filmplakate“.
- Meldungen von Spielern (#343); sie öffnen einen Eintrag über seine Adresse.

## Capabilities

### Modified Capabilities

- `site-admin`: Inhalte der Spiele pflegen.

## Impact

- **Server und Protokoll:** neue Nachrichten des Admin-Bereichs, keine neue Tabelle und keine Migration.
- **Oberfläche:** Abschnitt „Inhalte“ im Admin-Bereich.
- **Betrieb:** Korrekturen liegen in der Datenbank; ein Update kann mitgelieferte Einträge überschreiben.
