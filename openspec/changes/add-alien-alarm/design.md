# Design

## Entscheidungen

1. **Dieselbe Grundlage wie das Versteckspiel.** Leichte Schritte im Raum, Bewegungen an React vorbei (`movements.ts`) und Phaser nur zum Zeichnen. Steuerknüppel, geglättete Bewegungen und der Start von Phaser sind nach `web/src/rounds/moving` gezogen.
2. **Das Gerät schickt nur Absichten** (`aim`, `send`). Aliens, Treffer, Hitze und Energie rechnet allein der Server. Der eigene Laser zeigt trotzdem sofort dorthin, wohin man zielt.
3. **10 Takte je Sekunde** reichen, weil die Verteidiger stehen und die Aliens langsam sind; dazwischen gleitet das Bild.
4. **Alle bekommen dasselbe Bild.** Nichts auf dem Feld ist geheim.
5. **Die Hälfte steht in jedem Befehl,** weil einer noch unterwegs sein kann, wenn getauscht wird.
6. **Energie der Angreifer nach der Zahl der Verteidiger,** gleich auf die Angreifer verteilt. So bleibt es auch bei ungleichen Teams spannend. Einer allein kann nicht alle Seiten bewachen, deshalb zählt der erste weniger.
7. **Druckwelle.** Verliert die Station ein Viertel ihrer Energie, fegt sie alle Aliens weg. Ohne sie entschied ein einziger Durchbruch die ganze Hälfte.

## Risiken

- **Preise, Tempo und Energie** sind mit Bots abgestimmt und brauchen ein Testspiel. Sie stehen in `AlienKind` und `AlienAlarmRules`.
- **Zielen mit dem Steuerknüppel** ist ungenauer als mit Maus oder Finger. Dort hilft das Gerät um bis zu 10 Grad nach.
