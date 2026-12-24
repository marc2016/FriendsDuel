# Design

## Context

Versteckspiel und Alien-Alarm laufen schon als Echtzeitspiele: leichte Schritte im Raum, Bewegungen an React vorbei und Phaser nur zum Zeichnen. Neu ist, dass die eigene Figur nie stehen bleibt und man oft auf den Fernseher statt auf das Handy schaut. Die Verzögerung ist deshalb das größte Risiko.

## Goals / Non-Goals

**Goals:** Das eigene Auto lenkt auf dem eigenen Gerät sofort. Der Fernseher zeigt das Lenken so früh, wie die Leitung es erlaubt. Alle sehen dasselbe Rennen.

**Non-Goals:** Echte Fahrphysik, Lenken durch Kippen.

## Decisions

1. **Der Server rechnet das Rennen, 20 Takte je Sekunde,** als leichte Schritte, und schickt nach jedem Takt allen dasselbe Bild.
2. **Das Gerät schickt nur Wechsel beim Lenken,** `steer <Takt> <Richtung>`, dazu `use` für das Extra. Der Takt sagt, ab wann das Lenken gilt.
3. **Jedes Gerät rechnet vom letzten Bild aus mit denselben Regeln weiter,** statt die Autos wie bei den anderen Spielen verspätet zu zeigen. Autos fahren gleichmäßig, darum stimmt die Vorschau fast immer. Abweichungen gleitet das Bild in kurzer Zeit aus. So kommt am Fernseher keine zusätzliche Verzögerung dazu.
4. **Das eigene Gerät ist dem Server ein Stück voraus,** gerade so weit, dass das Lenken rechtzeitig ankommt. Wie knapp es war, steht im Bild (`margin`), und das Gerät passt seinen Vorsprung daran an.
5. **Dieselbe Rechnung auf Server und Gerät** (`Car`, `Road` und `car.ts`, `road.ts`). Beispielfahrten in einer gemeinsamen Datei prüfen beide Seiten.
6. **Was Zufall oder Folgen hat, rechnet nur der Server:** Kisten, Fallen, Treffer, Zurücksetzen, Ziel.
7. **Strecken sind Punktlisten,** erzeugt aus wenigen Stützpunkten (`scripts/racing-tracks`). Das Skript bricht ab, wenn eine Kurve zu eng ist oder zwei Straßenstücke zu nah liegen.
8. **Der Fortschritt läuft an der Mittellinie entlang.** Der nächste Punkt wird nur in der Nähe des letzten gesucht. Wer sich zu weit von der Straße entfernt, steht wieder darauf. Damit gibt es keine Abkürzung, und niemand verfährt sich.
9. **Getroffene sind danach kurz sicher,** damit niemand von Falle zu Falle rutscht.
10. **Phaser zeichnet** wie bei den anderen Echtzeitspielen und wird nur für diese geladen.
11. **Getestet** wird die Fahrt an Einheitentests auf beiden Seiten, das Rennen mit Bots auf dem Server und der ganze Ablauf im Browser mit Rechner, Handy und Fernseher.

## Risks / Trade-offs

- **Verzögerung am Fernseher:** Leitung und Fernseher bleiben. Messbar ist hier nur der Weg über den Server, das Gefühl braucht ein Testspiel mit echten Handys.
- **Rechnen auf zwei Seiten:** Wer eine Regel ändert, muss sie auf beiden ändern. Die gemeinsamen Beispielfahrten schlagen sonst fehl.
- **Zwölf Autos:** Es wird eng, die Namen überdecken sich am Start.
