# Spec Delta

## MODIFIED Requirements

### Requirement: Obergrenze an Spielern
Das System SHALL je Raum höchstens so viele Spieler zulassen, wie der Raum-Admin als Zahl der Spielerplätze festgelegt hat. Die Zahl liegt zwischen 2 und 12 und beträgt beim Eröffnen 12. Der Raum-Admin SHALL sie nur in der Lobby ändern können und nicht unter die Zahl der Spieler setzen, die gerade im Raum sind. Zuschaueransichten zählen dabei nicht mit.

#### Scenario: Raum ist voll
- **GIVEN** in einem Raum mit 12 Spielerplätzen sind bereits 12 Spieler
- **WHEN** ein Besucher diesem Raum als Spieler beitreten will
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält die Meldung, dass der Raum voll ist

#### Scenario: Weniger Plätze festgelegt
- **GIVEN** ein Raum in der Lobby mit 4 Spielern
- **WHEN** der Raum-Admin die Zahl der Spielerplätze auf 6 setzt und danach drei Besucher nacheinander beitreten wollen
- **THEN** treten die ersten beiden bei
- **AND** der dritte erhält die Meldung, dass der Raum voll ist

#### Scenario: Weniger Plätze als Spieler
- **GIVEN** ein Raum in der Lobby mit 5 Spielern
- **WHEN** der Raum-Admin die Zahl der Spielerplätze auf 4 setzen will
- **THEN** wird die Änderung abgelehnt
- **AND** er erhält die Meldung, dass schon 5 Spieler im Raum sind

#### Scenario: Zahl außerhalb des Bereichs
- **GIVEN** ein Raum in der Lobby mit 12 Spielerplätzen
- **WHEN** der Raum-Admin die Zahl auf 1 oder auf 13 setzen will
- **THEN** wird die Änderung abgelehnt
- **AND** die Zahl bleibt 12

#### Scenario: Änderung während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** der Raum-Admin die Zahl der Spielerplätze ändern will
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Zahl der Spielerplätze ändern will
- **THEN** wird die Änderung abgelehnt

## ADDED Requirements

### Requirement: Raum-Admin schließt den Raum
Das System SHALL dem Raum-Admin erlauben, seinen Raum in jeder Phase nach einer Rückfrage zu schließen. Der Raum wird dabei gelöscht, und alle Spieler und Zuschaueransichten SHALL wie beim Schließen durch den Hauptadmin auf der Startseite mit der Meldung landen, dass der Raum geschlossen wurde.

#### Scenario: Raum-Admin schließt den Raum
- **GIVEN** ein Raum mit verbundenen Spielern und einer Zuschaueransicht
- **WHEN** der Raum-Admin den Raum schließt und die Rückfrage bestätigt
- **THEN** landen alle Spieler und Zuschaueransichten dieses Raums auf der Startseite mit der Meldung, dass der Raum geschlossen wurde
- **AND** der Code des Raums ist nicht mehr gültig

#### Scenario: Schließen während einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin den Raum schließt und die Rückfrage bestätigt
- **THEN** endet der Abend ohne Ergebnis und der Raum ist gelöscht

#### Scenario: Rückfrage abgebrochen
- **GIVEN** der Raum-Admin hat das Schließen seines Raums angestoßen
- **WHEN** er die Rückfrage abbricht
- **THEN** besteht der Raum unverändert weiter

#### Scenario: Schließen durch Nicht-Admin
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er versucht, den Raum zu schließen
- **THEN** wird die Aktion abgelehnt
- **AND** der Raum besteht unverändert weiter

### Requirement: Raum-Admin übergibt die Rolle
Das System SHALL dem Raum-Admin erlauben, die Rolle Raum-Admin in jeder Phase an einen anderen verbundenen Spieler seines Raums zu übergeben. Der bisherige Raum-Admin bleibt danach als gewöhnlicher Spieler auf seinem Platz. Es MUST auch dabei zu jeder Zeit höchstens einen Raum-Admin je Raum geben.

#### Scenario: Rolle übergeben
- **GIVEN** ein Raum mit dem Raum-Admin „Anna“ und dem verbundenen Spieler „Marc“
- **WHEN** Anna die Rolle Raum-Admin an Marc übergibt
- **THEN** ist Marc Raum-Admin und Anna gewöhnliche Spielerin auf ihrem Platz
- **AND** alle Teilnehmer sehen, dass Marc jetzt Raum-Admin ist

#### Scenario: Übergabe während einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** der Raum-Admin die Rolle an einen anderen verbundenen Spieler übergibt
- **THEN** ist dieser Spieler Raum-Admin
- **AND** die Runde läuft unverändert weiter

#### Scenario: Übergabe an einen abwesenden Spieler
- **GIVEN** ein Spieler des Raums ist gerade getrennt
- **WHEN** der Raum-Admin die Rolle an diesen Spieler übergeben will
- **THEN** wird die Übergabe abgelehnt
- **AND** er erhält die Meldung, dass die Rolle nur an verbundene Spieler gehen kann

#### Scenario: Übergabe durch Nicht-Admin
- **GIVEN** ein Spieler ohne die Rolle Raum-Admin sitzt in einem Raum
- **WHEN** er versucht, die Rolle an einen anderen Spieler zu übergeben
- **THEN** wird die Aktion abgelehnt
- **AND** der Raum-Admin bleibt derselbe

#### Scenario: Früherer Raum-Admin nach der Übergabe
- **GIVEN** der Raum-Admin hat die Rolle an einen anderen Spieler übergeben
- **WHEN** der frühere Raum-Admin die Verbindung verliert und zurückkehrt
- **THEN** sitzt er wieder auf seinem Platz als gewöhnlicher Spieler
- **BUT** die Rolle Raum-Admin bleibt beim neuen Inhaber
