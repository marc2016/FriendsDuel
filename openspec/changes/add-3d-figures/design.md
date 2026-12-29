# Design

## Entscheidungen

- **Modelle als Python-Skript für Blender** statt als `.blend`-Datei: Jede Änderung ist im Diff lesbar, und derselbe Stand ergibt dieselbe Datei. `figures.glb` ist eingecheckt, damit Docker und CI kein Blender brauchen.
- **Ein Skelett für alle:** Alle Knochen haben die Achsen der Welt. Eine Statur ändert nur den Platz von Schultern und Beinen und hält hängende Arme vom Bauch weg, deshalb passt jede Bewegung zu jeder Statur.
- **Eine Figur ist ein Netz:** `FigureKit` setzt die gewählten Teile zu einem Netz mit gefärbten Punkten zusammen (höchstens drei Materialien: matt, glänzend, Glas). So kostet eine Figur wenige Zeichenaufrufe, auch auf einem Fernseher. Das Gesicht ist ein eigenes Netz und wird je Stimmung getauscht.
- **Farben nach Rolle:** Die Modelle nennen nur die Rolle einer Fläche (`skin`, `top`, `top_shade`), die Farbe steht in `palette.json`. Ein Web-Test vergleicht sie mit `web/src/avatar/parts.ts` und schlägt fehl, wenn dort ein Teil oder eine Farbe dazukommt.
- **Längere Beine als in den flachen Looks:** Die flachen Figuren haben sehr kurze Beine. In 3D sind sie länger, damit die Figuren gehen und auf einem 0,45 m hohen Sofa sitzen können.
- **Arme strecken sich beim Hochheben** wie in Pixel, sonst reichten die Hände nicht über den Kopf.

## Risiken

- Eine Figur hat etwa 7.000 bis 13.000 Dreiecke. Die Bildrate mit 12 Spielern ist auf echten Fernsehern noch nicht gemessen; das gehört zu #423.
