# Proposal

Issue: #197

## Why

Marc möchte, dass sich der Abend am Fernseher wie eine echte Fernsehshow anfühlt (20.12.2026). Bisher ist das Studio aus #112 ein festes Bild hinter der Oberfläche. Er wünscht sich mehr Pixel-Animationen wie beim roten Teppich und ein Studio mit Tiefe, in dem Leute vor und hinter den Möbeln laufen. Dazu gehören eine Talkshow-Ecke mit Sesseln, zu der die Show zwischen den Spielen zurückkehrt, ein eigener Spielbereich, ein Publikum, das man sieht, sowie Musik und Applaus. Die Entwürfe in #197 hat er freigegeben, zusammen mit seinen echten Figuren in den Sesseln.

## What Changes

- **Studio als Raum am Fernseher:** Ein durchgehendes, animiertes Pixel-Studio ersetzt am Fernseher das feste Bild: links die Talkshow-Ecke mit Sofas, Tisch, großem Fenster zur Skyline und „On Air“-Schild, rechts der Spielbereich mit LED-Wand und Team-Pulten, vorne eine Reihe Publikum. Die Kamera zeigt einen Ausschnitt.
- **Kamera folgt der Show:** In Lobby, Rundenpause und Ergebnis steht die Kamera in der Talkshow-Ecke, während einer Runde im Spielbereich. Beim Wechsel fährt sie in etwa 2,5 Sekunden hinüber. Bei reduzierter Bewegung schneidet sie hart.
- **Tiefe und Leben:** Ein Bühnenarbeiter läuft hinter den Sofas, eine Kamerafrau hinter den Pulten, Scheinwerfer schwenken, das „On Air“-Schild blinkt.
- **Echte Figuren in der Talkshow-Ecke:** In der Rundenpause sitzen die Figuren der Spieler auf dem Sofa ihres Teams. Die Punktestände stehen dann auf Tafeln statt auf Podesten.
- **Publikum und Applaus:** Das Publikum aus #129 sitzt vorne und klatscht bei Punkten, länger am Rundenende und beim Sieg.
- **Musik und Klänge:** Am Fernseher läuft in der Rundenpause leise Talkshow-Musik. Bei Punkten ist Applaus zu hören statt des bisherigen Tons, und die Kamerafahrt hat ein leises Rauschen. Die Musik und den Applaus hat Google Lyria erzeugt. Sie liegen als Audiodateien im Projekt.

Nicht Teil dieser Änderung (eigene Issues):

- Nahaufnahmen bei Interviews und Figuren, die von den Sofas zu den Pulten gehen.
- Eine gesprochene Stimme des Moderators.
- Das Studio auf den Handys. Sie behalten ihr Bühnenbild.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen „Studio als Raum am Fernseher“, „Talkshow-Ecke in der Rundenpause“ und „Musik in der Rundenpause“. Die Anforderung „Podeste links und rechts, Spiel in der Mitte“ gilt jetzt nur noch für Runde und Ergebnis.

## Impact

- **Oberfläche:** neue Zeichnung `web/src/looks/studioRoom/` und ein Hintergrund nur für die Zuschaueransicht. Die Rundenpause am Fernseher hat ein neues Layout, dazu kommen Klänge und Musik als Dateien unter `web/public/sounds/`.
- **Server und Protokoll:** keine Änderung.
- **Tests:** Unit-Tests für die Kamera und die Sitzplätze, Browser-Tests für die Rundenpause am Fernseher.
