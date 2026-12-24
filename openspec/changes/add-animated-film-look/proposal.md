# Proposal

Issue: #174

## Why

Christian wünscht sich neben Pixel einen zweiten Look, in dem alles aussieht wie in einem 3D-Animationsfilm: weich, rund, warm und glänzend. Die Plattform hat den Look als Eigenschaft des Raums behalten (`keep-only-pixel-look`), damit ein Look wieder dazukommen kann.

## What Changes

- **Neuer Look „Trickfilm“** (`animated`): ein sonniges Tal zur goldenen Stunde als Bühne (tiefblauer Himmel, warmer Horizont, tief stehende Sonne, runde Wolken, sanfte Hügel, glimmende Lichter), pralle, glänzende Flächen mit großen Rundungen, hellem Rand oben und weichem Schatten unten, warme, satte Farben und die runden Schriften Nunito (Text) und Fredoka (Titel und Zahlen).
- **Look-Wahl kommt zurück:** Der Raum-Admin wählt im Raum-Menü im Abschnitt „Raum“ zwischen Pixel und Trickfilm; alle Geräte im Raum folgen sofort. Pixel bleibt Standard, Startseite und Admin-Bereich bleiben Pixel.
- Figuren, Logo und Spiel-Cover bleiben in diesem Schritt Pixel-Art; im Trickfilm stehen sie im weichen Licht des Tals.

## Capabilities

### Modified Capabilities

- `room-looks`: zwei Looks, Pixel und Trickfilm; der Raum-Admin wählt den Look, alle Geräte folgen sofort.

## Impact

- Server: `RoomLook` bekommt `ANIMATED`; `SetRoomLook` und `Room.withLookSetBy` kommen zurück.
- Web: `AnimatedBackdrop`, Variablen und Bausteine unter `[data-look='animated']` in `web/src/index.css`, Look-Wahl in `RoomSection`; die Handy-Anordnung der Spielseite gilt in Pixel und Trickfilm.
- Abhängigkeiten: `@fontsource-variable/nunito`, `@fontsource-variable/fredoka` (beide OFL).
- E2E: `every-look.spec.ts` prüft Kontrast, Handy-Breite und Überdeckung auch in Trickfilm; `room-look.spec.ts` prüft die Wahl.
