# Design

## Context

Das Bühnenbild wird heute im Browser auf eine kleine Leinwand gezeichnet (`web/src/looks/pixelStage.ts`: breit 320×180 mit Horizont bei 66 %, hoch 130×282 bei 86 %) und von `PixelBackdrop` über CSS-Variablen ohne Glättung hochskaliert. Farben dürfen nur unter `web/src/looks/` stehen. Vorlage für das Studio: `docs/ui-vorschlaege/fernsehstudio/studio.js` (Branch `claude/project-thread-a4umoa`).

## Goals / Non-Goals

**Goals:** Studio statt Himmel an genau einer Stelle tauschen; Teamboden, Größen und Skalierung bleiben.

**Non-Goals:** Animation des Studios, Kamerawechsel, eigene Bilder je Spiel.

## Decisions

### Neues Zeichenprogramm statt Bilddatei
`paintPixelStage` wird durch `paintTvStudio` ersetzt, mit derselben Signatur (Malfläche, Breite, Höhe, Horizontanteil). Gezeichnet werden: Wand in dunklen Bändern mit Paneelfugen, Traverse mit Scheinwerfern und gerasterten Lichtkegeln, LED-Wand mit Glühbirnenrahmen und VS-Medaille in Rot, Gold und Blau, Leuchtsäulen in den Teamfarben, zwei Kameras auf Stativen (die linke mit rotem Licht), ein Kamerakran nur in der breiten Fassung, „On Air“-Schild mit eigener 4×5-Pixelschrift, Bühnenkante und der bestehende Teamboden. Alternative Bilddatei verworfen: zwei Größen, kein Zugriff auf die Farben unter `looks/`.

### LED-Wand bleibt dunkel
Die Fläche hinter Fragen und Tafeln ist fast schwarzes Violett, Lichtkegel liegen hinter der LED-Wand. So bleiben die Tafeln aus #99 lesbar und die Kontrastprüfungen unverändert.

### Hohe Fassung vereinfacht
Im Hochformat nur drei Scheinwerfer und eine Kamera, kein Kran: auf 130 Pixeln Breite würde sonst alles übereinander liegen.

## Risks / Trade-offs

- [Lichtkegel wirken unruhig hinter Figuren] → Kegel in dunklen Tönen und nur jeder dritte Pixel.
- [Screenshots in Tests und README ändern sich] → README-Screenshots mit `scripts/readme-screenshots.cjs` neu aufnehmen.
