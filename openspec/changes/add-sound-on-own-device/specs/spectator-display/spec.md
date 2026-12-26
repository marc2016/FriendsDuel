# Spec Delta

## MODIFIED Requirements

### Requirement: Ton am Fernseher
Das System SHALL in der Zuschaueransicht zu den Show-Momenten Klänge abspielen: beim Buzzer, beim Start einer Runde, wenn ein Team Punkte bekommt, und eine Fanfare beim Sieg. Ein Klang SHALL nur live spielen, nie erneut nach Neuverbinden oder Neuladen. Die Ansichten der Spieler SHALL ohne Show-Klänge bleiben, solange der Spieler sie nicht nach `own-device-sound` für sein Gerät einschaltet. Die Titelmusik aus `title-music` bleibt davon unberührt.

#### Scenario: Buzzer am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** ein Spieler buzzert
- **THEN** spielt die Zuschaueransicht den Buzzer-Klang einmal ab

#### Scenario: Rundenstart am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** eine neue Runde beginnt
- **THEN** spielt die Zuschaueransicht den Klang für den Rundenstart einmal ab

#### Scenario: Punkte am Fernseher hörbar
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** ein Team Punkte bekommt
- **THEN** spielt die Zuschaueransicht den Klang für Punkte einmal ab

#### Scenario: Fanfare beim Sieg
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** nach der letzten Runde das Ergebnis erscheint
- **THEN** spielt die Zuschaueransicht die Fanfare einmal ab

#### Scenario: Kein Nachspielen nach Neuverbinden
- **GIVEN** in einer Runde hat ein Spieler gebuzzert, während die Zuschaueransicht getrennt war
- **WHEN** sich die Zuschaueransicht wieder verbindet und den aktuellen Stand zeigt
- **THEN** spielt sie keinen Klang für den verpassten Buzzer ab

#### Scenario: Keine Fanfare nach Neuladen beim Ergebnis
- **GIVEN** die Zuschaueransicht zeigt das Ergebnis, und die Fanfare ist schon gespielt
- **WHEN** die Seite neu geladen wird oder sich die Zuschaueransicht neu verbindet
- **THEN** zeigt sie wieder das Ergebnis
- **BUT** spielt die Fanfare nicht erneut ab

#### Scenario: Mehrere Bildschirme
- **GIVEN** in einem Raum sind zwei Zuschaueransichten mit freigeschaltetem, nicht stumm geschaltetem Ton geöffnet
- **WHEN** ein Spieler buzzert
- **THEN** spielt jede der beiden Zuschaueransichten den Buzzer-Klang ab

#### Scenario: Handys bleiben stumm
- **GIVEN** ein Raum mit einer Zuschaueransicht und mit Spielern, die die Show-Klänge auf ihrem Gerät nicht eingeschaltet haben
- **WHEN** ein Spieler buzzert und sein Team Punkte bekommt
- **THEN** spielt keine Ansicht eines Spielers einen Klang ab
- **BUT** die Zuschaueransicht spielt die Klänge ab

#### Scenario: Titelmusik beim Eröffner in der Lobby
- **GIVEN** ein Raum in der Lobby, beim Eröffner läuft die Titelmusik, kein Spieler hat die Show-Klänge eingeschaltet, und eine Zuschaueransicht ist geöffnet
- **WHEN** ein Mitspieler beitritt
- **THEN** spielt das Handy des Eröffners weiter die Titelmusik
- **BUT** kein Handy spielt einen Show-Klang, und die Zuschaueransicht spielt keine Titelmusik
