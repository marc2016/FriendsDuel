# Proposal

Issue: #277

## Why

Marc wünscht sich ein Autorennen, in dem man den anderen Ölpfützen und Bananenschalen in den Weg legt. Bisher gibt es kein Spiel, in dem alle gleichzeitig um den Platz fahren.

## What Changes

- **Neuer Rundentyp „Pixel-Rennen“:** Alle fahren gleichzeitig ein Rennen über einstellbar viele Runden, normal drei, auf einer von drei Strecken.
- **Nur lenken:** Gas gibt das Auto von selbst. Neben der Straße ist es langsam, Autos schubsen sich, niemand scheidet aus.
- **Kisten mit vier Extras:** Öl, Bananenschale, Turbo und Seifenblase. Wer hinten liegt, bekommt eher etwas Starkes.
- **Nachfrist:** Nach dem ersten Auto im Ziel haben alle anderen noch 20 Sekunden.
- **Punkte nach Platz,** gezählt als Durchschnitt je Team, damit ungleich große Teams gerecht bleiben.
- **Bots** fahren mit, je Stufe genauer.
- **Online und am Tisch:** Der Fernseher und der Rechner zeigen die ganze Strecke, das Handy das eigene Auto von nahem und die Lenkknöpfe.

Nicht Teil dieser Änderung: Lenken durch Kippen des Handys, eigene Autos aussuchen, mehrere Läufe je Runde, Strecken selbst bauen.

## Capabilities

### New Capabilities

- `pixel-race-round`: der Rundentyp „Pixel-Rennen“ mit Einstellungen, Strecken, Lenken, Extras, Wertung, Bots und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server und Oberfläche:** ein neuer Rundentyp in der Playlist und in der Spielebibliothek.
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
