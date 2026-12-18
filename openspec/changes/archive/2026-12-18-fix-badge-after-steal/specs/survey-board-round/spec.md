## ADDED Requirements

### Requirement: Gewinner des Topfs ist für alle sichtbar
Das System SHALL allen Teilnehmern, auch der Zuschaueransicht, mit der Sicht der Runde das Team nennen, das den Topf der laufenden Frage bekommen hat, sobald er vergeben ist, und bis zum Ende dieser Frage. Vorher und nach dem Ende der Frage SHALL die Sicht keinen Gewinner des Topfs nennen.

#### Scenario: Gewinner des Topfs nach dem Neuladen
- **GIVEN** Team Rot hat beim Klauen den Topf gewonnen, und die Auflösung der Frage läuft
- **WHEN** ein Spieler sein Handy oder die Zuschaueransicht neu lädt
- **THEN** nennt die Sicht der Runde Team Rot als Gewinner des Topfs
- **AND** nach dem Ende der Frage nennt die Sicht keinen Gewinner des Topfs mehr, bis der nächste Topf vergeben ist

#### Scenario: Gewinner des Topfs vor der Entscheidung
- **GIVEN** Team Rot klaut, und Cem hat noch nicht eingereicht
- **WHEN** ein Spieler auf sein Handy schaut
- **THEN** nennt die Sicht der Runde keinen Gewinner des Topfs

### Requirement: Plakette am Fernseher nennt den Gewinner des Topfs
Das System SHALL in der Zuschaueransicht auf der Plakette, die sagt, was gerade geschieht, im Ergebnis nach vergebenem Topf „Topf für Team X“ in der Farbe des Teams X zeigen, das den Topf bekommt, und nie das Team, das ihn verloren hat. Ohne vergebenen Topf SHALL die Plakette im Ergebnis wie bisher das spielende Team oder das Duell nennen. Das SHALL in jedem Look gleich gelten.

#### Scenario: Plakette nach gelungenem Klauen
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Blau hat die Kontrolle und 3 Strikes, und Team Rot klaut
- **WHEN** Team Rot mit einer richtigen Antwort den Topf mit 68 Punkten gewinnt
- **THEN** zeigt die Plakette „Topf für Team Rot“ in der Farbe von Team Rot, während „Team Rot gewinnt den Topf mit 68 Punkten“ erscheint
- **BUT** sie zeigt nicht „Team Blau spielt“

#### Scenario: Plakette nach misslungenem Klauen
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Blau hat die Kontrolle und 3 Strikes, und Team Rot klaut
- **WHEN** Team Rot eine Antwort einreicht, die nicht auf dem Brett steht
- **THEN** zeigt die Plakette „Topf für Team Blau“ in der Farbe von Team Blau

#### Scenario: Plakette, wenn das Kontroll-Team alles findet
- **GIVEN** eine Zuschaueransicht ist geöffnet, Team Rot hat die Kontrolle, und nur noch „Duschen“ ist verdeckt
- **WHEN** Ben „Duschen“ eingibt
- **THEN** zeigt die Plakette „Topf für Team Rot“

#### Scenario: Plakette nach einem Strike bleibt beim spielenden Team
- **GIVEN** eine Zuschaueransicht ist geöffnet, und Team Blau hat die Kontrolle und einen Strike
- **WHEN** Carla eine Antwort eingibt, die nicht auf dem Brett steht
- **THEN** zeigt die Plakette während des Ergebnisses „Team Blau spielt“

#### Scenario: Gleiche Plakette in jedem Look
- **GIVEN** drei Räume mit den Looks Pixel, Primetime und Comic-Pop spielen dieselbe Frage, und in jedem klaut Team Rot erfolgreich gegen Team Blau
- **WHEN** ihre Zuschaueransichten das Ergebnis zeigen
- **THEN** zeigt jede die Plakette „Topf für Team Rot“
