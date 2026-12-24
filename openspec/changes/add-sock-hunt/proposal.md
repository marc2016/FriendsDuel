# Proposal

Issue: #279

## Why

Marc wünscht sich eine Schießbude in der Art der alten Moorhuhn-Spiele. Bisher fehlt ein Spiel, in dem alle gleichzeitig auf dasselbe Bild zielen. Name, Figuren und Regeln sind eigene: Es fliegen Socken, geworfen wird mit Wäscheklammern.

## What Changes

- **Neuer Rundentyp „Sockenjagd“:** 90 Sekunden lang fliegen Socken in drei Entfernungen über einen Hinterhof, und alle werfen gleichzeitig.
- **Paare:** Fängt ein Team zwei gleiche Socken, gibt es einen Bonus.
- **Goldsocke und Katze:** Die eine bringt viele Punkte, die andere kostet welche.
- **Fünf Klammern,** dann eine Sekunde nachladen.
- **Punkte** nach dem Durchschnitt je Spieler eines Teams.
- **Bots** werfen je Stufe verschieden schnell und genau.
- **Online und am Tisch:** Der Fernseher zeigt den ganzen Hof, das Handy den Teil um das eigene Fadenkreuz mit Steuerknüppel und Wurfknopf. Antippen wirft auch. Am PC wird mit der Maus gezielt.

Nicht Teil dieser Änderung: Zielen durch Bewegen des Handys, weitere Höfe, eine Zielhilfe für gemischte Runden über die Hilfe des Steuerknüppels hinaus.

## Capabilities

### New Capabilities

- `sock-hunt-round`: der Rundentyp „Sockenjagd“ mit Einstellungen, Flügen, Würfen, Paaren, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neues Paket `de.friendsduel.round.sockhunt` mit 10 leichten Schritten je Sekunde.
- **Oberfläche:** Bausteine unter `web/src/rounds/sockHunt`, Zeichnungen unter `web/src/looks/sockHunt`. `StillPicture` und `useWatched` ziehen vom Alien-Alarm nach `web/src/rounds/moving`.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
