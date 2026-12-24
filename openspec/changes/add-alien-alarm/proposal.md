# Proposal

Issue: #237

## Why

Marc wünscht sich ein Spiel, in dem ein Team in der Mitte mit Lasergewehren verteidigt und das andere von allen Seiten Aliens schickt, in einem dunklen Sci-Fi-Setting. Anders als bei der Turmverteidigung baut hier niemand etwas, sondern zielt selbst.

## What Changes

- **Neuer Rundentyp „Alien-Alarm“** mit zwei Hälften, in denen jedes Team einmal verteidigt und einmal angreift.
- **Eine Raumstation auf einem dunklen Mond:** Die Verteidiger stehen fest, zielen selbst und müssen aufpassen, dass ihr Laser nicht überhitzt.
- **Der Rand gehört den Angreifern:** Jeder bekommt ein gleich großes Stück in eigener Farbe und schickt von dort Krabbler, Glibber, Flitzer, Brocken, Geist und Königin.
- **Turbo und Störung** (#270): Sie wirken sofort und kosten wie die Aliens Kristalle, das Geld der Angreifer.
- **Punkte je Hälfte** nach der Energie, die der Station bleibt.
- **Bots** spielen auf beiden Seiten.
- **Online und am Tisch:** Der Fernseher zeigt das Feld groß, das eigene Gerät das ganze Feld und die Bedienung.

Nicht Teil dieser Änderung: Verteidiger, die laufen, weitere Aliens, Zusatzwaffen.

## Capabilities

### New Capabilities

- `alien-alarm-round`: der Rundentyp „Alien-Alarm“ mit Einstellungen, Feld, Verteidigung, Angriff, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neues Paket `de.friendsduel.round.alienalarm` mit 10 leichten Schritten je Sekunde.
- **Oberfläche:** Bausteine unter `web/src/rounds/alienAlarm`; was der Alien-Alarm mit dem Versteckspiel teilt, liegt jetzt in `web/src/rounds/moving`.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
