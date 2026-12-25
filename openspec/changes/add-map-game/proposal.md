# Proposal

Issue: #291

## Why

Eine Karte versteht jeder ohne Erklärung, und über „Wo liegt eigentlich Kassel?“ wird sofort geredet. Bisher gibt es kein Spiel mit einer Karte.

## What Changes

- **Neuer Rundentyp „Wo liegt das?“:** Ein Ort wird genannt, alle stecken gleichzeitig und geheim eine Nadel in eine Deutschlandkarte ohne Namen. Die nächste holt die Punkte für ihr Team, ein Volltreffer bringt einen Bonus.
- **Pixel-Karte** mit Bundesländern, Rhein, Elbe, Donau, Oder und Bodensee als Hilfe. Die Grenzen der Bundesländer lassen sich ausschalten.
- **743 Orte in 6 Paketen:** große Städte, kleinere Städte, Sehenswürdigkeiten, Natur, kuriose Ortsnamen und „Woher kommt das?“. Die Koordinaten stammen aus der deutschen Wikipedia.
- **Bots** spielen mit; KI-Bots fragen das Sprachmodell nach den Koordinaten.

Nicht Teil dieser Änderung: andere Länder, eigene Orte der Spieler, Heranzoomen.

## Capabilities

### New Capabilities

- `map-pin-round`: der Rundentyp mit Einstellungen, Ablauf, Wertung, Bots und Sichten.
- `map-place-catalog`: der Katalog der Orte mit Paketen, Regeln und Auswahl.

### Modified Capabilities

Keine.

## Impact

- **Server:** neue Pakete `de.friendsduel.round.mappin` und `de.friendsduel.places`.
- **Datenbank:** drei neue Tabellen und der Startbestand, zwei Flyway-Migrationen.
- **Oberfläche:** Bausteine unter `web/src/rounds/mapPin`.
- **Skripte:** `scripts/germany-map` erzeugt Karte und Pakete.
- **Vertrag der Rundentypen:** keine Änderung.
