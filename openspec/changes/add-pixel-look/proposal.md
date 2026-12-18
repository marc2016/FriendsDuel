# Proposal

Issue: #34

## Why

Marc hat in Issue #34 den Entwurf für einen Retro-Arcade-Look gesehen und will ihn sofort, und zwar als Standard-Look: neue Räume und alle Bildschirme ohne Raum sollen so aussehen.

## What Changes

- **Neuer Look „Pixel“** neben Primetime und Comic-Pop. Er ist der Standard-Look: neue Räume, gespeicherte Räume ohne Look, Startseite, Hauptadmin-Bereich und Beitrittslinks zu unbekannten Räumen zeigen Pixel.
- **Bühne:** ein Bild aus wenigen hundert Pixeln, ohne Glättung hochskaliert: Sternenhimmel in harten Farbbändern, gestreifte Retro-Sonne, Skyline mit Fenstern und ein Gitterboden bis zum Horizont, links rot, rechts blau, in der Mitte gold. Darüber Scanlines. Hochkant-Bildschirme bekommen ein eigenes, hohes Bild.
- **Nichts ist rund:** Ecken, Buzzer und Markierungen sind eckig. Flächen sind Blöcke mit heller Kante oben links, dunkler unten rechts, schwarzer Kontur und hartem Schatten.
- **Schriften:** „Pixelify Sans“ für Text, „Press Start 2P“ für Zahlen, Raum-Code, Rundentitel und Buzzer.
- **Fernseher wie Primetime aufgebaut:** Kopfleiste mit Runde und Raum-Code, Raum-Code in Einzelzeichen in der Lobby, Team-Tafeln unter den Figuren, Statusleiste. Das Handy ordnet die Runde wie Primetime (Brett und Buzzer als Hauptsache).
- **Grenzen bleiben:** Kontrast mindestens 4,5 zu 1, kein waagerechtes Scrollen bei 360 × 640, keine Überdeckung am Fernseher, keine Bewegung bei abgeschalteten Animationen.

Nicht Teil dieser Änderung: Figuren im Pixel-Stil (#31), neue Show-Momente oder Töne.

## Capabilities

### Modified Capabilities

- `room-looks`: drei Looks statt zwei, Pixel ist der Standard-Look und gilt für Bildschirme ohne Raum.

## Impact

- Server: neuer Wert `PIXEL` („pixel“) in `RoomLook`, Standard in `Room`.
- Web: `PixelBackdrop` und `pixelStage.ts` in `web/src/looks/`, Variablen und Bausteine unter `[data-look='pixel']` in `web/src/index.css`, Schriften über `@fontsource`.
- Vorlage: `docs/ui-vorschlaege/pixel/`.
- Hinweis: Die noch nicht archivierte Änderung `add-broadcast-primetime-look` beschreibt dieselbe Anforderung „Verfügbare Looks“ noch mit zwei Looks. Beim Archivieren gilt der Stand dieser Änderung.
