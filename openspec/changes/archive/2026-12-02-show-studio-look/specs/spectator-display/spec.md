# Spec Delta

## ADDED Requirements

### Requirement: Ton am Fernseher
Das System SHALL in der Zuschaueransicht zu den Show-Momenten Klänge abspielen: beim Buzzer, beim Start einer Runde, wenn ein Team Punkte bekommt, und eine Fanfare beim Sieg. Ein Klang SHALL nur spielen, wenn sein Ereignis gerade live passiert, und nie erneut nach einem Neuverbinden oder Neuladen. Nur die Zuschaueransicht SHALL Ton abspielen; die Ansichten der Spieler SHALL stumm bleiben.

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
- **GIVEN** ein Raum mit Spielern und einer Zuschaueransicht
- **WHEN** ein Spieler buzzert und sein Team Punkte bekommt
- **THEN** spielt keine Ansicht eines Spielers einen Klang ab
- **BUT** die Zuschaueransicht spielt die Klänge ab

### Requirement: Ton freischalten
Das System SHALL den Ton in der Zuschaueransicht von Anfang an eingeschaltet führen. Solange der Browser Ton erst nach einer Berührung oder einem Klick erlaubt, SHALL die Zuschaueransicht nach jedem Öffnen oder Neuladen einmal sichtbar darum bitten. Das Spielgeschehen SHALL dabei ohne diese Berührung vollständig angezeigt und aktualisiert werden. Ereignisse vor dem Freischalten SHALL danach nicht nachträglich erklingen.

#### Scenario: Erstes Öffnen am Fernseher
- **GIVEN** ein Gerät hat die Zuschaueransicht noch nie stumm geschaltet
- **WHEN** jemand die Zuschaueransicht eines Raums öffnet
- **THEN** zeigt sie das aktuelle Spielgeschehen
- **AND** bittet sichtbar um eine Berührung oder einen Klick, um den Ton einzuschalten

#### Scenario: Freischalten per Klick
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **WHEN** jemand einmal auf die Ansicht klickt oder tippt
- **THEN** verschwindet die Bitte
- **AND** die folgenden Show-Momente sind zu hören

#### Scenario: Ohne Freischalten
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **AND** niemand berührt oder klickt die Ansicht
- **WHEN** ein Spieler buzzert und die Runde weiterläuft
- **THEN** zeigt die Zuschaueransicht den Buzzer und den neuen Stand
- **BUT** spielt keinen Klang ab

#### Scenario: Kein Nachspielen nach dem Freischalten
- **GIVEN** eine Zuschaueransicht bittet um das Freischalten des Tons
- **AND** ein Spieler hat inzwischen gebuzzert
- **WHEN** jemand danach auf die Ansicht klickt oder tippt
- **THEN** spielt sie keinen Klang für den früheren Buzzer ab

### Requirement: Ton stumm schalten
Die Zuschaueransicht SHALL einen Schalter zum Stumm- und Wiedereinschalten des Tons anbieten. Dieser Zustand SHALL auf dem Gerät auch über ein Neuladen erhalten bleiben. Freischalten und Stummschalten sind Einstellungen der Anzeige und keine Spielaktionen; sie SHALL das Spielgeschehen nicht verändern.

#### Scenario: Stumm geschaltet
- **GIVEN** in einer Zuschaueransicht ist der Ton stumm geschaltet
- **WHEN** ein Spieler buzzert
- **THEN** spielt sie keinen Klang ab
- **AND** zeigt den Buzzer wie sonst auch

#### Scenario: Stumm übersteht Neuladen
- **GIVEN** auf einem Gerät wurde die Zuschaueransicht stumm geschaltet
- **WHEN** die Seite auf diesem Gerät neu geladen wird
- **THEN** ist der Ton weiterhin stumm geschaltet
- **AND** die Zuschaueransicht bittet nicht um das Freischalten des Tons

#### Scenario: Schalter ist keine Spielaktion
- **GIVEN** ein laufender Abend mit einer Zuschaueransicht
- **WHEN** jemand in der Zuschaueransicht den Ton stumm oder wieder einschaltet
- **THEN** bleiben Punktestand, Runde und Zeit für alle Teilnehmer unverändert
