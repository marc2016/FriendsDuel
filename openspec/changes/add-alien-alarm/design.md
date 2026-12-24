# Design

## Entscheidungen

1. **Dieselbe Grundlage wie das Versteckspiel.** Leichte Schritte im Raum, Bewegungen an React vorbei (`movements.ts`) und Phaser nur zum Zeichnen. Steuerknüppel, geglättete Bewegungen und der Start von Phaser sind nach `web/src/rounds/moving` gezogen.
2. **Das Gerät schickt nur Absichten** (`aim`, `send`). Aliens, Treffer, Hitze und Energie rechnet allein der Server. Der eigene Laser zeigt trotzdem sofort dorthin, wohin man zielt.
3. **10 Takte je Sekunde** reichen, weil die Verteidiger stehen und die Aliens langsam sind; dazwischen gleitet das Bild.
4. **Alle bekommen dasselbe Bild.** Nur der Geist soll verborgen sein. Das Bild sagt es mit `hidden`, und das Gerät zeichnet ihn für alle außer den Angreifern fast durchsichtig. Wer die Daten mitliest, kann ihn finden; das ist es nicht wert, zwei Bilder zu verschicken.
5. **Die Hälfte steht in jedem Befehl,** weil einer noch unterwegs sein kann, wenn getauscht wird.
6. **Energie der Angreifer nach der Zahl der Verteidiger,** gleich auf die Angreifer verteilt. So bleibt es auch bei ungleichen Teams spannend. Einer allein kann nicht alle Seiten bewachen, und viele stehen sich im Weg, deshalb wächst sie flacher als die Zahl der Verteidiger. Auf dem Bildschirm heißt sie Kristalle, weil auch die Station Energie hat.
7. **Druckwelle.** Verliert die Station ein Viertel ihrer Energie, fegt sie alle Aliens weg. Ohne sie entschied ein einziger Durchbruch die ganze Hälfte.
8. **Eine Störung trifft einen Laser, nie alle.** Es ist der nächste an der eigenen Seite, 3 Sekunden lang, und danach ist er 5 Sekunden sicher. So kann niemand ein Team dauerhaft lahmlegen.

## Risiken

- **Preise, Tempo und Energie** sind mit Bots abgestimmt und brauchen ein Testspiel. Sie stehen in `AlienKind` und `AlienAlarmRules`.
- **Zielen mit dem Steuerknüppel** ist ungenauer als mit Maus oder Finger. Dort hilft das Gerät um bis zu 10 Grad nach.
