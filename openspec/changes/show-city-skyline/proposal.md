# Proposal

Issue: #382

## Why

Der Hintergrund außerhalb des Studios ist ein dunkles Standbild, dessen Motiv hinter den Karten verschwindet; die VS-Medaille steht dort doppelt. Marc fand ihn nicht cool genug und wählte am 26.12.2026 aus vier Entwürfen die Skyline.

## What Changes

- **Stadt bei Nacht in Pixel:** hohe Häuser an den Rändern, blinkende Fenster, ein rotes und ein blaues Neonschild, Mond, Suchscheinwerfer, Luftschiff und Wasser, das alles spiegelt. Sie ersetzt das gezeichnete Studio auf Startseite, Bibliothek, Beitritt, Profil, Bestenliste und in Spielen ohne Studiowand.
- **Ruhe im Spiel:** Hinter einem laufenden Spiel und bei reduzierter Bewegung steht das Bild still.

Nicht Teil dieser Änderung: das Studio hinter Lobby, Spielen mit Studiowand und Fernseher, und das Tal im Trickfilm.

## Capabilities

### Modified Capabilities

- `room-looks`: Pixel zeigt außerhalb des Studios die Stadt.

## Impact

- **Oberfläche:** `web/src/looks/skyline/`, `PixelBackdrop.tsx`, `index.css`; `tvStudio.ts` entfällt.
- **Server und Protokoll:** keine Änderung.
