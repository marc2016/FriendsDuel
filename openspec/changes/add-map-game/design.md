# Design

## Entscheidungen

1. **Jeder steckt eine eigene Nadel, gewertet wird die nächste.** So bleibt es bei „wer am nächsten dran ist, gewinnt“, und auch in großen Teams hat jeder etwas zu tun.
2. **Entfernungen in ganzen Kilometern.** Gleichstand ist genau das, was alle auf dem Bildschirm lesen; dann bekommen beide Teams die Punkte.
3. **Volltreffer bis 10 km.** Auf dem Handy sind das etwa vier Bildpunkte, also zu schaffen, aber nicht zufällig.
4. **Auch eine lose Nadel zählt, wenn die Zeit endet.** Sonst verliert, wer gerade noch schiebt. Sie geht als leichter Schritt an den Server, niemand sonst erfährt davon.
5. **Ziehen verschiebt die Nadel neben dem Finger.** Der Finger verdeckt sonst genau die Stelle, auf die es ankommt. Ein Tipp setzt sie neu; Pfeiltasten gehen auch.
6. **Karte als Raster von 150 × 200 Zellen zu etwa 4,5 km.** Grad und Bildpunkte hängen linear zusammen, deshalb rechnen Server und Oberfläche ohne Kartenprojektion.
7. **Umrisse, Flüsse und Seen aus Natural Earth** (gemeinfrei), einmal per Skript erzeugt. Das Projekt hängt von keinem Kartenpaket ab.
8. **Koordinaten per Skript aus der Wikipedia,** nicht aus dem Gedächtnis. Orte ohne Koordinaten oder außerhalb der Karte fallen auf.

## Risiken

- **Große Ziele** wie Rügen oder die Lüneburger Heide haben nur einen Punkt in der Mitte. Wer am Rand steckt, liegt ein paar Kilometer daneben.
- **Zeit und Schwierigkeit** brauchen ein Testspiel.
