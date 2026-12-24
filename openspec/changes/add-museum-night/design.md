# Design

## Entscheidungen

1. **Dieselbe Grundlage wie das Versteckspiel.** 20 leichte Schritte je Sekunde, Bewegungen an React vorbei (`movements.ts`), die eigene Figur läuft sofort, Phaser zeichnet nur. `Walker`, `StepAllowance`, `WorldMap` und `Ways` ziehen auf dem Server nach `round/walking`, ihre Gegenstücke in der Oberfläche nach `rounds/moving`. Eine Kopie hätte zwei Stellen, die gleich rechnen müssen.
2. **Ein Gebäude, das ganz auf den Fernseher passt:** 720 × 480 Punkte, sechs Säle, jeder mit Durchgängen zu allen Nachbarn, damit niemand in einer Sackgasse steckt. Es steht in `museum/museum.json`, gleich auf Server und Oberfläche.
3. **Zwei Ausgänge und eine sichere Matte.** Sonst wartet ein Wächter einfach vor der Tür.
4. **Der Server rechnet das Licht.** `Light` prüft Entfernung, Winkel und ob eine Wand dazwischen ist. Das Gerät zeichnet dasselbe Licht, etwas knapper, damit niemand außerhalb des gezeichneten Lichts erscheint.
5. **Alles, was das Wachteam erfährt, geht durch `Sight`.** Dort steht auch, wann eine Lücke an der Wand bekannt wird. Eine fehlende Stelle würde sonst verraten, wo gerade jemand war.
6. **Knöpfe als Zustand.** `hang on|off` und `turn -1|0|1` sagen, was gerade gehalten wird. Den Fortschritt rechnet nur der Server.
7. **Leer ist man schneller als ein Wächter, beladen nicht.** So lohnt es sich, ein Bild früh hinauszubringen.
8. **Bots im Wachteam lesen `Sight`** und nicht den ganzen Zustand. Bots im Schleichteam sehen die Lichter, wie Menschen auch.

## Risiken

- **Tempo, Sichtweite und Zeiten** sind mit Bots abgestimmt und brauchen ein Testspiel, vor allem 1 gegen 1. Sie stehen in `MuseumNightRules`.
- **Licht mit Wänden auf schwachen Handys.** Das Bild des Lichts hat nur 180 × 120 Punkte, und jedes Licht prüft nur Punkte und Wände in seiner Reichweite.

### Die Taschenlampen werden mit jedem Wächter kürzer

Das Gebäude ist immer gleich groß. Mit sechs Wächtern wäre es fast überall hell; Bots brachten dann nur 18 % der Bilder hinaus. Ein Wächter leuchtet deshalb 160 Pixel weit minus 20 je Wächter, mindestens 80. Die Zahl der Wächter steht damit auch für die Anzeige fest.
