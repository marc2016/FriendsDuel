# Design

## Entscheidungen

1. **Karten als Raster von 200 mal 150 Zellen,** vorab aus Natural Earth gerechnet. So passen sie zum Pixel-Look, und der Server braucht keine Geodaten.
2. **Die Schichten gehen einzeln an die Geräte.** Land, Grenzen, Ort und Buchstabe stehen erst in der Ansicht, wenn sie dran sind, der Name erst, wenn das eigene Team ihn hat.
3. **4, 3, 2 und 1 Punkte.** Nur mit der Form zu raten, lohnt sich am meisten.
4. **Ein Versuch je Hinweis.** Sonst gewinnt, wer am schnellsten Länder aufzählt. Haben alle geraten, kommt der nächste Hinweis sofort.
5. **Die erste richtige Antwort zählt fürs Team, das andere rät weiter.** Den Namen sehen bis dahin nur die, die ihn schon haben.
6. **Verwechslungen stehen im Katalog.** „Island“ ist kein Tippfehler von „Irland“. Das Skript rechnet sie aus allen Namen aus.
7. **Verrät der Ort die Antwort, bleibt sein Name weg,** etwa Algier oder Mexiko-Stadt. Der Punkt auf der Karte ist trotzdem ein Hinweis.
8. **Die Karte wird auf dem Handy kleiner, wenn die Tastatur aufgeht,** damit Karte und Feld zusammen zu sehen sind.
9. **Strittige Grenzen fehlen.** Länder, deren Umriss von der Sicht auf einen Konflikt abhängt, sind nicht im Katalog.

## Risiken

- **Zeiten und Stufen** brauchen ein Testspiel. Die Stufe eines Landes ist geschätzt.
