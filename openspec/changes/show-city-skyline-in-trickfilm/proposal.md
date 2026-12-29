# Proposal

Issue: #458

## Why

In Pixel steht hinter der Startseite die Stadt bei Nacht, im Trickfilm ein Tal mit Hügeln. Marc möchte die Skyline auch im Trickfilm (29.12.2026).

## What Changes

- **Stadt in der Abenddämmerung im Trickfilm:** dieselbe Stadt wie in Pixel, gezeichnet wie ein 3D-Animationsfilm: runde Häuser, Leuchtschilder in den Teamfarben, Mond, Wolken, Scheinwerfer, Luftschiff und Wasser, das alles spiegelt. Sie ersetzt das Tal überall, wo Pixel seine Stadt zeigt.
- **3D-Show:** zeigt auf diesen Seiten Trickfilm und damit ebenfalls die Stadt.
- **Ruhe im Spiel:** Hinter einem laufenden Spiel und bei reduzierter Bewegung steht das Bild still.

Nicht Teil dieser Änderung: das Studio des Trickfilms, dessen Fenster weiter auf das Tal blicken, und der Einzug mit rotem Teppich.

## Capabilities

### Modified Capabilities

- `room-looks`: Trickfilm zeigt außerhalb des Studios die Stadt.

## Impact

- **Oberfläche:** `web/src/looks/softSkyline/`, `AnimatedBackdrop.tsx`, `trickfilm/skyline.css`, `index.css`.
- **Server und Protokoll:** keine Änderung.
