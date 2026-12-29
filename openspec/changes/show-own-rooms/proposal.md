# Proposal

Issue: #460

## Why

Wer angemeldet spielt, findet seine Räume heute nur über den Raum-Code oder das Gerät wieder, auf dem er zuletzt saß. Räume, die niemand mehr braucht, bleiben stehen, bis 24 Stunden lang niemand verbunden war.

## What Changes

- **Übersicht „Meine Räume“:** Angemeldete Spieler sehen auf der Startseite und im Profil alle offenen Räume, in denen sie einen Platz haben.
- **Reinspringen:** Aus der Übersicht geht es ohne Raum-Code zurück auf den eigenen Platz, auf jedem Gerät, auf dem man angemeldet ist.
- **Schließen:** Als Raum-Admin schließt man einen Raum direkt aus der Übersicht, mit Rückfrage.

Nicht Teil dieser Änderung: Räume, in denen man als Gast ohne Anmeldung sitzt, bereits geschlossene Räume und ein Schließen durch Spieler, die nicht Raum-Admin sind.

## Capabilities

### Modified Capabilities

- `player-accounts`: Übersicht der eigenen Räume mit Reinspringen und Schließen.

## Impact

- **Spieler:** Startseite und Profil bekommen einen Bereich dazu. Ohne offene Räume sieht die Startseite aus wie bisher.
- **Datenbank:** keine Migration.
