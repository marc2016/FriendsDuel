# Proposal

Issue: #392

## Why

Christian wünscht sich eine Schneeballschlacht. Bisher fehlt ein Spiel, in dem sich beide Teams gegenüberstehen, gleichzeitig aufeinander zielen und zwischen sicheren kleinen und riskanten großen Würfen wählen.

## What Changes

- **Neuer Rundentyp „Schneeballschlacht“:** Zwei Teams stehen sich 90 Sekunden lang auf einem rechteckigen Feld gegenüber, das etwa so groß ist wie ein Tennisplatz. Rot steht links, Blau rechts, wie die Punktetafeln am Fernseher. Alle spielen gleichzeitig.
- **Schneebälle der Größe 1 bis 5:** Jeder beginnt mit drei Bällen der Größe 2 und formt neue. Größere bringen mehr Punkte und frieren länger ein, zerfallen aber öfter im Flug und fallen dann wirkungslos senkrecht zu Boden.
- **Ballistische Flugbahnen,** flach oder hoch geworfen.
- **Sehr langsames Gehen:** Beim Werfen und solange der eigene Ball fliegt, steht man ganz still.
- **Schneemauern,** die unter Treffern zerfallen, und **Riesenschneebälle** an Ballons, die sich abschalten lassen.
- **Punkte** für das Team mit dem besseren Durchschnitt je Spieler.
- **Bots** spielen mit.
- **Online und am Tisch:** Der Fernseher zeigt das ganze Feld. Handy und Rechner zeigen es ebenfalls ganz und tragen die Steuerung.

Nicht Teil dieser Änderung: Treffer im eigenen Team, Luftwiderstand und Wind, weitere Felder, Ansagen des Moderators während des Spiels.

## Capabilities

### New Capabilities

- `snowball-fight-round`: der Rundentyp „Schneeballschlacht“ mit Aufstellung, Bewegung, Schneebällen, Flug, Treffern, Mauern, Riesenschneebällen, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** ein neuer Rundentyp mit leichten Schritten, solange Bälle fliegen.
- **Oberfläche:** Ansichten für Fernseher, Handy und Rechner in beiden Looks. Lange Spieltitel bekommen am Handy eine eigene Zeile über der Rundenzahl.
- **Moderator:** braucht eine neue Aufnahme mit dem Namen des Spiels.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
