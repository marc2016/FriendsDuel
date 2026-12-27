# Proposal

Issue: #402

## Why

Marc wünscht sich ein Golfspiel: eine Bahn aus Feldern mit Fairway, Rough, Bunker und Grün, und jeder Spieler hat fünf Karten, mit denen er von Loch zu Loch haushalten muss. Bisher fehlt ein Spiel, in dem man vorausplant, was man jetzt ausgibt und was man sich aufhebt.

## What Changes

- **Neuer Rundentyp „Kartengolf“:** Alle spielen gleichzeitig dieselbe Bahn, jeder mit seinem eigenen Ball.
- **Eine Karte ist ein Schlag.** Ihre Zahl sagt, wie weit der Ball fliegt. Der Boden unter dem Ball verändert die Weite.
- **Fünf Karten zum Haushalten:** Neue gibt es erst, wenn alle fünf gespielt sind, auch über mehrere Löcher hinweg.
- **Punkte je Loch** für das Team mit weniger Schlägen je Spieler.
- **Zwölf Bahnen**, auch gespiegelt. **Bots** spielen mit.
- **Online und am Tisch:** Der Fernseher zeigt die Bahn mit allen Bällen. Handy und Rechner zeigen sie auch und dazu die eigenen Karten.

Nicht Teil dieser Änderung: Wasser und Bäume, Wind, Karten mit Sonderwirkung, ein Editor für Bahnen, Zusammenstöße von Bällen.

## Capabilities

### New Capabilities

- `card-golf-round`: der Rundentyp „Kartengolf“ mit Bahnen, Karten, Schlägen, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server und Oberfläche:** ein neuer Rundentyp mit Ansichten für Fernseher, Handy und Rechner in beiden Looks.
- **Moderator:** braucht eine neue Aufnahme mit dem Namen des Spiels.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
