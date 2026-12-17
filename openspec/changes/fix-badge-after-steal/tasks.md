# Tasks

## 1. Nach jeder Entscheidung über den Topf nennt die Sicht der Runde das Team, das ihn bekommt

- [x] 1.1 Die Auflösung einer Frage merkt sich das Team, das den Topf bekommt, auf allen vier Wegen (alle gefunden, dritter Strike ohne Klauen, Klauen gelungen, Klauen misslungen), und die Sicht für alle Empfänger nennt es in `VERDICT` vor der Auflösung und in `REVEAL`, sonst nicht (Spec „Gewinner des Topfs ist für alle sichtbar“; design.md, Entscheidungen 1 und 2). Prüfbar an Server-Tests je Weg in `SurveyBoardStealTest` und `SurveyBoardTeamPlayTest`, die das Team der Sicht mit dem Team des Effekts `potWon` vergleichen.
- [x] 1.2 Ein gespeicherter Zustand ohne Gewinner des Topfs wird weiter gelesen und spielt weiter (design.md, Entscheidung 4). Prüfbar an einem Test, der einen `Reveal` ohne das Feld mit Jackson liest und bis zur nächsten Frage weiterspielt.

## 2. Die Plakette am Fernseher nennt nach dem Klauen das Team mit dem Topf, in jedem Look

- [x] 2.1 Die Plakette zeigt im Ergebnis nach vergebenem Topf „Topf für Team X“ in der Farbe dieses Teams und sonst die bisherigen Plaketten (Spec „Plakette am Fernseher nennt den Gewinner des Topfs“; design.md, Entscheidung 3). Prüfbar an Komponententests der Plakette für gelungenes und misslungenes Klauen, alle gefunden, Strike im Teamspiel und Ausgang des Duells, darunter der Fall aus Issue #12 (Blau mit Kontrolle, Rot klaut, Plakette „Topf für Team Rot“ statt „Team Blau spielt“).
- [ ] 2.2 Die Plakette sieht in Pixel, Primetime und Comic-Pop gleich aus wie die übrigen Team-Plaketten und bleibt einzeilig im Kopf der Runde (Spec „Plakette am Fernseher nennt den Gewinner des Topfs“ – „Gleiche Plakette in jedem Look“). Prüfbar daran, dass der Durchlauf in allen Looks (`web/e2e/every-look.spec.ts`) mit Kontrast und ohne Überdeckung grün bleibt.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
