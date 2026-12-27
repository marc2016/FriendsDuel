# Proposal

Issue: #399

## Why

Marc wünscht sich ein Siedel-Spiel nach Art der bekannten Brettspiele, aber abgeschwächt. Bisher fehlt ein Aufbauspiel mit etwas Taktik. Ein richtiges Brettspiel dieser Art dauert am Abend zu lange, und bei vielen Spielern warten die meisten.

## What Changes

- **Neuer Rundentyp „Insel-Duell“:** Zwei Teams besiedeln dieselbe Insel aus 17 sechseckigen Feldern, höchstens 12 Runden lang.
- **Ernte:** Zwei Würfel bestimmen je Runde, welche Felder Holz, Lehm, Korn oder Stein liefern. Kein Team geht leer aus.
- **Bauen:** Beide Teams bauen gleichzeitig aus dem Vorrat ihres Teams: Wege, Dörfer und Burgen. Drei gleiche Rohstoffe lassen sich gegen einen anderen tauschen.
- **Abwechseln und Tipps:** Jede Runde baut ein anderer Spieler für das Team, die übrigen zeigen ihm, wo sie bauen würden.
- **Siegpunkte** für Dörfer, Burgen und die längste Straße. Wer zuerst genug hat oder am Ende vorne liegt, gewinnt.
- **Bots** spielen mit.
- **Online und am Tisch:** Der Fernseher zeigt die ganze Insel. Handy und Rechner zeigen sie ebenfalls ganz und tragen die Steuerung.

Nicht Teil dieser Änderung: Räuber, Handel zwischen den Teams, Häfen, Entwicklungskarten, andere Inselformen. Name, Grafik und Texte sind eigene, nichts stammt aus einem bestehenden Spiel.

## Capabilities

### New Capabilities

- `island-duel-round`: der Rundentyp „Insel-Duell“ mit Insel, Gründung, Ernte, Bauen, Tauschen, Tipps, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** ein neuer Rundentyp.
- **Oberfläche:** Ansichten für Fernseher, Handy und Rechner in beiden Looks.
- **Moderator:** braucht eine neue Aufnahme mit dem Namen des Spiels.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
