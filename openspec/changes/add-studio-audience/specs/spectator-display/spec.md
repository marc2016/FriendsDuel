## ADDED Requirements

### Requirement: Publikum im Studio
Das System SHALL in der Zuschaueransicht vorne vor der Bühne eine Reihe Publikum zeigen. Das Publikum SHALL die Punktestände der Teams nicht verdecken. Ohne aktuellen Show-Moment SHALL das Publikum still sitzen.

#### Scenario: Publikum sichtbar
- **GIVEN** eine Zuschaueransicht eines Raums, in dem eine Runde läuft
- **WHEN** die Ansicht angezeigt wird
- **THEN** sitzt vorne vor der Bühne eine Reihe Publikum
- **AND** beide Punktestände sind vollständig lesbar

#### Scenario: Ruhe ohne Punkte
- **GIVEN** eine Zuschaueransicht während einer Frage, in der noch niemand Punkte bekommen hat
- **WHEN** die Ansicht angezeigt wird
- **THEN** sitzt das Publikum still
- **AND** das Applaus-Schild leuchtet nicht

### Requirement: Applaus bei Punkten
Das System SHALL in der Zuschaueransicht, wenn ein Team Punkte bekommt, das Publikum etwa 3 bis 4 Sekunden klatschen lassen, das Applaus-Schild aufleuchten lassen und einen Applaus-Klang abspielen. Am Ende einer Runde und beim Sieg SHALL das Publikum länger jubeln. Applaus SHALL nur bei Ereignissen spielen, die gerade live passieren, und nie erneut nach einem Neuverbinden oder Neuladen. Der Applaus-Klang SHALL den bisherigen Klang für Punkte ersetzen; der Jubel beim Sieg SHALL erst nach der Fanfare zu hören sein. Ist der Ton stumm geschaltet oder nicht freigeschaltet, SHALL der Applaus ohne Klang zu sehen sein. Die Ansichten der Spieler SHALL das Applaus-Schild zeigen und stumm bleiben.

#### Scenario: Team bekommt Punkte
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** Team Rot 10 Punkte bekommt
- **THEN** klatscht das Publikum
- **AND** das Applaus-Schild leuchtet
- **AND** der Applaus-Klang spielt einmal

#### Scenario: Applaus endet von selbst
- **GIVEN** das Publikum klatscht wegen Punkten
- **WHEN** etwa 4 Sekunden vergangen sind
- **THEN** sitzt das Publikum wieder still und das Schild leuchtet nicht mehr

#### Scenario: Jubel beim Sieg
- **GIVEN** eine Zuschaueransicht im letzten Moment eines Abends
- **WHEN** ein Team den Abend gewinnt
- **THEN** jubelt das Publikum länger als bei einzelnen Punkten
- **AND** der Jubel ist erst nach der Fanfare zu hören

#### Scenario: Jubel am Ende einer Runde
- **GIVEN** eine Zuschaueransicht während der letzten Frage einer Runde
- **WHEN** die Runde endet
- **THEN** jubelt das Publikum länger als bei einzelnen Punkten

#### Scenario: Ein Klang für Punkte
- **GIVEN** eine Zuschaueransicht mit freigeschaltetem, nicht stumm geschaltetem Ton
- **WHEN** Team Rot Punkte bekommt
- **THEN** spielt nur der Applaus-Klang
- **BUT** nicht zusätzlich der bisherige Klang für Punkte

#### Scenario: Stumm geschaltet
- **GIVEN** eine Zuschaueransicht mit stumm geschaltetem Ton
- **WHEN** Team Blau Punkte bekommt
- **THEN** klatscht das Publikum und das Schild leuchtet
- **BUT** kein Klang spielt

#### Scenario: Kein Applaus nach Neuladen
- **GIVEN** Team Rot hat gerade Punkte bekommen
- **WHEN** die Zuschaueransicht neu geladen wird
- **THEN** klatscht das Publikum nicht erneut für diese Punkte

#### Scenario: Handy bleibt stumm
- **GIVEN** ein Spieler hat den Raum auf seinem Handy offen
- **WHEN** sein Team Punkte bekommt
- **THEN** leuchtet auf dem Handy das Applaus-Schild
- **BUT** das Handy spielt keinen Klang
