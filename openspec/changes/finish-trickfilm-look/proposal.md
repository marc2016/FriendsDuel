# Proposal

Issues: #296, #234, #297, #298

Übersicht: #242

## Why

Im Look Trickfilm waren Figuren, Wappen, roter Teppich, Knöpfe und Flächen weich und rund, große Teile des Abends aber noch Pixel: Die Pause sprang in das dunkle Pixel-Studio, Lobby und Spiele standen auf der Wiese statt in einem Studio, und Wand, Pulte, Schilder, Spielsymbole, Cover und Spielfelder hatten harte Kanten.

## What Changes

- **Möbel des Studios (#296):** Wand mit goldenem, rundem Rahmen, Pulte wie Polster, runde Punkteschilder, Lampen und Sprechblasen, Zeit als glatter Balken. Dazu drei Layoutfehler: „Unentschieden“ bleibt in einer Zeile, lange Spielnamen lassen auf dem Handy Platz für den Zähler, der Buzzer liegt nicht über dem Pult.
- **Studio (#234):** ein warmer Raum mit Bogenfenstern zum Tal, runder Holzbühne, Sofa-Ecke und Publikum. Kamera, Sitzplätze und Wege kommen aus denselben Zahlen wie in Pixel. Pause und Begrüßung finden dort auf den Sofas statt.
- **Symbole und Cover (#297):** weiche Spielsymbole, Cover, Menüsymbole und Glücksrad.
- **Spielfelder (#298):** weiche Zeichnungen der Felder; Pixel-Schlangen kam nach dem Umbau in #294 mit #332 dazu.

Pixel bleibt unverändert; Startseite und Admin-Bereich bleiben Pixel.

## Capabilities

### Modified Capabilities

- `room-looks`: Studio, Möbel, Symbole, Cover und Spielfelder folgen dem Look.

## Impact

- Nur Web: `web/src/looks/trickfilm/`, `StudioBackdrop`, `BreakPicture`, `SofaGreeting`, `GameIcon`, `GameCover`, `PixelIcon`, `Wheel` und die Felder der Spiele wählen nach Look. Keine Änderung an Server und Nachrichten.
