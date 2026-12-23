# Proposal

Issue: #212

## Why

Marc möchte, dass Lobby, Spiele und Punkte so aussehen, als stünden die Teams im Studio und alles liefe dort auf einem riesigen Monitor (22.12.2026). Bisher liegen Podeste, Punkte und Spiel als eigene Kästen vor dem Studio. Freigegeben hat er zwei Kameras: eine breite Wand über den Teams als Grundbild und eine hohe Wand zwischen den Teams für Spiele mit Spielfeld. Dazu wünscht er sich kleine Animationen und Anzeigen, die zur Pixelgrafik passen.

## What Changes

- **LED-Wand:** Das Spiel läuft auf einer Wand mit Rahmen und Lämpchen. Runde, Name des Spiels und Multiplikator stehen in ihrem Kopf statt in der Leiste darüber.
- **Zwei Kameras am Fernseher:** Von weitem hängt die Wand breit über beiden Teams, die an ihren Pulten stehen, der Moderator dazwischen. Von nahem steht sie hoch zwischen den Teams, und die Punkte hängen auf Schildern darüber. Ein Rundentyp wählt die Kamera, Vorgabe ist die nahe.
- **Schätzduell als erstes Spiel mit der breiten Wand**, am Fernseher und auf dem eigenen Bildschirm am PC und Handy. Am PC sitzen Eingabe und Knöpfe in der Leiste ganz unten.
- **Lichtband statt Zeitbalken** unter der Wand und eine **Lampe am Pult**, die angeht, sobald jemand fertig ist.
- **Kleine Animationen:** Das Team, das punktet, jubelt, seine Anzeige leuchtet auf, die Lichttürme pulsieren beim Applaus, die letzten Sekunden blinken. Bei reduzierter Bewegung steht alles still.

Nicht Teil dieser Änderung (eigene Issues): Lobby (#213), die übrigen Fragespiele (#214), eigene Bildschirme der Spiele mit Spielfeld (#215), Zwischenstand und Siegerehrung (#216). Das Handy erkennt noch nicht, ob ein Fernseher zuschaut.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen „Spiel auf der LED-Wand“, „Kamera nach Rundentyp“, „Lampe am Pult“, „Kleine Animationen im Studio“ und „Eigener Bildschirm im Studio“.

## Impact

Nur die Web-App: `web/src/components/stage/`, `TaskPanelMain.tsx`, `MatchPage.tsx`, `looks/studioRoom/` und das Schätzduell. Server und Protokoll bleiben gleich.
