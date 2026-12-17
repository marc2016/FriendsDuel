# Tasks

## 1. Die Spiellogik eines Takts rechnet Münzen, Bewegung, Schüsse und Durchbrüche wie festgelegt

- [ ] 1.1 Die festen Werte der ersten Fassung stehen an einer Stelle, und die Gegnerfelder ergeben sich aus der Reihenfolge der Runde, auch bei ungleich großen Teams und nach dem Entfernen eines Spielers (Spec „Spielfelder und Gegnerfelder“, „Entfernte Spieler“; design.md, Entscheidung 1 – `TowerDefenseRules`, `Opponents`). Prüfbar an Unit-Tests von `Opponents` mit den Szenarien „Gleich große Teams“, „Ungleich große Teams“ und den neuen Gegnerfeldern aus „Spieler wird entfernt“.
- [ ] 1.2 Ein Takt gibt Einkommen, lässt Einheiten vorrücken, an Sperren einen Takt warten und unten durchbrechen, setzt geschickte Einheiten auf Reihe 1 und lässt Türme die unterste Einheit in Reichweite treffen (Spec „Ablauf eines Takts“, „Münzen und Einkommen“, „Wirkung des Turms“, „Wirkung der Sperre“; design.md, Entscheidung 1 – `Tick`). Prüfbar an Unit-Tests von `Tick` mit allen Szenarien dieser Anforderungen, darunter „Ein Turm hält eine einzelne Einheit auf“, „Zwei Einheiten gegen einen Turm“ und „Sperre verlängert den Weg“.

## 2. Vier Spieler spielen online eine Runde Turmverteidigung mit Standardeinstellungen bis zu den Punkten

- [ ] 2.1 Die Turmverteidigung steht immer in der Auswahl und beginnt mit 180 Sekunden und 20 Punkten; jeder Spieler der Runde bekommt ein leeres Feld und 40 Münzen (Spec „Turmverteidigung in der Auswahl“, „Spielfelder und Gegnerfelder“; design.md, Entscheidung 1). Prüfbar an den Szenarien als Server-Tests.
- [ ] 2.2 Spieler bauen Turm und Sperre auf ihrem eigenen Feld und schicken Einheiten auf ihr Gegnerfeld über `SUGGEST`; ungültige Züge werden mit den Meldungen der Spec abgelehnt, ohne Münzen zu kosten (Spec „Bauen auf dem eigenen Spielfeld“, „Ungültige Bauwünsche“, „Einheiten schicken“, „Münzen und Einkommen“ – Zu wenig Münzen; design.md, Entscheidung 2). Prüfbar an Unit-Tests von `Move` und an Tests von `checkInput` und `handle` mit jedem Szenario dieser Anforderungen.
- [ ] 2.3 Der Takt läuft einmal je Sekunde über `wakeUpAt`, Durchbrüche werden je Team gezählt und als Effekt gemeldet, mit Ablauf der Spieldauer folgt der Abpfiff mit 8 Sekunden Ergebnis, danach gibt die Runde die Punkte an Sieger oder bei Gleichstand an beide (Spec „Ablauf eines Takts“, „Abpfiff“, „Wertung“; design.md, Entscheidungen 1 und 4). Prüfbar an Tests über `handle` mit festen Zeitpunkten, darunter der letzte Takt zugleich mit dem Ende, und an `pointsOnceOver` für „Mehr Durchbrüche gewinnen“, „Gleichstand“ und „Einheit kurz vor dem Ziel“.
- [ ] 2.4 Jede Sicht enthält alle Felder mit Bauten, Einheiten, Münzen, Gegnerfeldern und Durchbrüchen, für Spieler zusätzlich den eigenen Spitznamen (Spec „Für alle sichtbar“; design.md, Entscheidung 3). Prüfbar an Tests von `viewFor` für Spieler beider Teams und die Zuschaueransicht.
- [ ] 2.5 Das Handy zeigt das eigene Feld groß mit antippbaren Plätzen, Münzen, Gegnerfeld, Durchbrüchen und den Knöpfen mit Preis, bedienbar nur, wenn Platz und Münzen passen, und darunter alle anderen Felder klein mit hervorgehobenem Gegnerfeld; nach dem Abpfiff zeigt es das Ergebnis statt der Knöpfe (Spec „Sicht auf dem Handy“; design.md, Entscheidung 5). Prüfbar an Komponententests von `FieldGrid` und `PhoneView` und an einem Browser-Test, in dem zwei Handys ohne Zuschaueransicht eine Runde von 60 Sekunden spielen: Turm bauen, Einheit schicken, Durchbruch sehen, Punkte nach dem Abpfiff.
- [ ] 2.6 Ein Probespiel mit mindestens vier Spielern zeigt, dass Turm, Sperre und Einheit sich lohnen und keine Seite von vornherein gewinnt; ist das nicht so, werden die Werte in `TowerDefenseRules` angepasst und die Szenarien der Spec mit ihnen (design.md, Risiken – feste Werte). Prüfbar an einer Notiz im PR der Umsetzung mit den gespielten Werten und dem Ergebnis.

## 3. Am Tisch zeigt der Hauptbildschirm alle Spielfelder nebeneinander

- [ ] 3.1 Die Zuschaueransicht zeigt alle Felder nebeneinander, Team Rot links und Team Blau rechts, jedes mit Spitzname, Münzen und Gegnerfeld, dazu die Durchbrüche beider Teams, ohne Eingabe und mit 12 Feldern bei 1920 × 1080 ohne Scrollen, nur mit Container-Einheiten und Look-Variablen (Spec „Sicht auf dem Hauptbildschirm“; design.md, Entscheidung 5). Prüfbar an Komponententests des `SpectatorView` mit 2 und 12 Feldern und am Browser-Test mit geöffneter Zuschaueransicht.
- [ ] 3.2 Die Show-Momente `breakthrough` und `finalWhistle` lassen den Rand des Feldes aufblitzen und Zähler und Ergebnis aufspringen; die Figur des durchbrochenen Feldes erschrickt, die Figuren eines Teams ohne Sieg schauen beim Abpfiff traurig (design.md, Entscheidung 4). Prüfbar an Komponententests mit Effekten und an einem Test von `avatarCues`.

## 4. Der Raum-Admin stellt Spieldauer und Punkte je Eintrag ein

- [ ] 4.1 Die Einstellungen werden mit Grenzen und deutschen Meldungen geprüft, das Formular bietet beide Zahlenfelder, und die Kurzbeschreibung zeigt „2:00 Min · 30 Punkte“ (Spec „Einstellungen der Turmverteidigung“; design.md, Entscheidungen 1 und 5). Prüfbar an den Szenarien als Server-Tests und an einem Komponententest von `SettingsFields` und `summary`.

## 5. Die Runde verhält sich bei Anhalten, Entfernen, Verbindungsverlust, spätem Beitritt und Neustart wie die anderen Rundentypen

- [ ] 5.1 Im angehaltenen Spiel wird kein Zug angenommen, kein Takt läuft und keine Spielzeit vergeht; wer die Verbindung verliert, behält sein Feld; ein entfernter Spieler verliert sein Feld, seine wartenden Einheiten verfallen, die Gegnerfelder gelten neu, gezählte Durchbrüche bleiben; ein Team ohne Spieler lässt die Runde weiterlaufen; wer später beitritt, spielt ab der nächsten Runde (Spec „Anhalten und später Beitritt“, „Entfernte Spieler“; design.md, Entscheidung 1). Prüfbar an den Szenarien als Raum-Tests.
- [ ] 5.2 Eine laufende Runde übersteht einen Neustart mit Feldern, Bauten, Einheiten, Münzen, Durchbrüchen und Restzeit, und der nächste Takt liegt nach dem Fortsetzen eine Sekunde nach dem letzten (Spec „Laufende Runde übersteht einen Neustart“; design.md, Entscheidung 1). Prüfbar an einem Test, der den Zustand mit Jackson speichert, wieder liest und nach dem Fortsetzen mit denselben Werten weiterspielt.
- [ ] 5.3 Ein Takt in einem Raum mit 12 Spielern, vollen Feldern und offener Zuschaueransicht ist samt Speichern und Senden deutlich kürzer als eine Sekunde (design.md, Entscheidung 6 und Risiken). Prüfbar an einer Messung im Raum-Test oder im Probespiel, mit dem Ergebnis im PR der Umsetzung.

## Workflow follow-up

- Die Änderung nach bestandener Prüfung archivieren.
