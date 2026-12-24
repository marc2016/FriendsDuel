# Design

## Context

Die Zuschaueransicht (`web/src/pages/SpectatorPage.tsx`) liegt heute auf dem festen Bühnenbild aus `web/src/looks/tvStudio.ts`. Die Entwürfe und ihre Zeichnung stehen in `docs/ui-vorschlaege/studio-raum/scene.js`, die Hörproben in `docs/screenshots/studio-room/sounds/`. Klänge spielt `web/src/sound/useSpectatorSound.ts` zu live empfangenen Show-Momenten.

## Goals / Non-Goals

**Goals:** ein lebendiges Studio nur am Fernseher, ohne Änderung an Server und Protokoll. Die Figuren der Spieler sitzen in der Rundenpause in der Talkshow-Ecke.

**Non-Goals:** Nahaufnahmen bei Interviews, Wege der Figuren, Stimme des Moderators, Studio auf Handys.

## Decisions

### 1. Eine Leinwand mit Welt und Kamera
`web/src/looks/studioRoom/studioRoom.ts` zeichnet eine Welt von 620 × 180 Studio-Pixeln in Ebenen von hinten nach vorne. Die Kamera zeigt einen Ausschnitt von 240 × 135 bei doppelter Auflösung (480 × 270 Bildpunkte auf der Leinwand). CSS vergrößert die Leinwand ohne Glättung bildschirmfüllend. Die Figuren der Spieler kommen aus `pixelFigure` und werden im eigenen Raster (32 × 44) gezeichnet, also doppelt so fein wie das Studio, wie in den Entwürfen.

### 2. Kamera als reine Funktion der Zeit
`cameraAt(from, to, startedAt, now)` liefert die Kameraposition mit sanftem Anfahren und Abbremsen über 2,5 s. Der Hintergrund merkt sich beim Phasenwechsel Start und Ziel. So ist die Fahrt ohne Browser testbar.

### 3. Sofas statt Einzelsessel
Jedes Team hat ein Sofa von 100 Studio-Pixeln Breite. `seatsOf(count)` verteilt bis zu 12 Figuren gleichmäßig darauf. Bei vielen Spielern rücken sie zusammen und überlappen sich leicht. So passen auch 8 Spieler eines Teams.

### 4. Rundenpause am Fernseher
In der Rundenpause zeigt die Oberfläche statt der Podeste eine Leiste „Punktestand“ mit zwei Tafeln oben. Darunter bleibt die Mitte frei für die Talkshow-Ecke. Unten stehen Ankündigungskarte und Moderator, kleiner als bisher. Die Figuren sitzen in der Leinwand. Weil die Leinwand für Screenreader verborgen ist, nennt die Punkte-Leiste die Spieler jedes Teams.

### 5. Klänge als Dateien
Musik, Applaus und Rauschen liegen als MP3 unter `web/public/sounds/` (von Google Lyria erzeugt, Herkunft in `docs/betrieb.md`). `SoundBoard` lädt sie per `fetch` und `decodeAudioData` erst nach dem Freischalten. Die Musik läuft über einen eigenen Lautstärkeregler auf 0,25 und blendet in 1,5 s aus.

### 6. Reduzierte Bewegung
Bei `prefers-reduced-motion` zeichnet der Hintergrund nur bei Änderungen und hält die Zeit an. Die Kamera springt.

## Risks / Trade-offs

- [Leinwand kostet Rechenzeit] → höchstens 30 Bilder je Sekunde, kleine Leinwand, Pause, wenn die Seite verdeckt ist.
- [Doppelte Figuren] → In Runde und Ergebnis sitzt niemand auf den Sofas, die Figuren stehen auf den Podesten der Oberfläche.
