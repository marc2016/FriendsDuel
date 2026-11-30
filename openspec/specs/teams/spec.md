# teams Specification

## Purpose

Teams ordnen die Spieler eines Raums in zwei gegnerische Mannschaften und legen fest, in welcher Reihenfolge die Spieler eines Teams an die Reihe kommen.

## Requirements

### Requirement: Zwei Teams je Raum
Das System SHALL in jedem Raum genau zwei Teams führen, die durch Name und Farbe überall eindeutig unterscheidbar sind. Jeder Spieler gehört zu genau einem Team.

#### Scenario: Teams in der Lobby
- **GIVEN** ein Raum in der Lobby mit Spielern in beiden Teams
- **WHEN** ein Teilnehmer die Lobby ansieht
- **THEN** sieht er beide Teams mit Name, Farbe und den jeweils zugehörigen Spielern

### Requirement: Team wählen
Das System SHALL jeden Spieler beim Beitritt oder beim Eröffnen eines Raums ein Team wählen lassen und ihm in der Lobby erlauben, das Team zu wechseln.

#### Scenario: Teamwahl beim Beitritt
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher beitritt und dabei ein Team wählt
- **THEN** erscheint er für alle in diesem Team

#### Scenario: Teamwechsel in der Lobby
- **GIVEN** ein Spieler ist in einem Raum, der in der Lobby ist
- **WHEN** er das andere Team wählt
- **THEN** wechselt er das Team
- **AND** alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Teamwechsel während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** ein Spieler versucht, selbst das Team zu wechseln
- **THEN** wird der Wechsel abgelehnt

### Requirement: Raum-Admin verschiebt Spieler
Das System SHALL dem Raum-Admin erlauben, einen Spieler in das andere Team zu verschieben, in der Lobby und in der Rundenpause. Ein während des Abends verschobener Spieler wird ans Ende der Reihenfolge seines neuen Teams gestellt.

#### Scenario: Teams in der Lobby ausgleichen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Spieler verschiebt
- **THEN** gehört dieser Spieler ab sofort zum anderen Team
- **AND** alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Teams zwischen zwei Runden ausgleichen
- **GIVEN** ein Abend ist in der Rundenpause
- **WHEN** der Raum-Admin einen Spieler verschiebt
- **THEN** gehört dieser Spieler ab der nächsten Runde zum anderen Team
- **AND** er steht am Ende der Reihenfolge dieses Teams

#### Scenario: Verschieben mitten in einer Runde
- **GIVEN** eine Runde läuft
- **WHEN** der Raum-Admin versucht, einen Spieler zu verschieben
- **THEN** wird die Aktion abgelehnt
- **AND** er erhält den Hinweis, dass das erst nach der Runde möglich ist

### Requirement: Mindestbesetzung
Das System SHALL einen Abend nur starten lassen, wenn jedes Team mindestens einen verbundenen Spieler hat.

#### Scenario: Ein Team ist leer
- **GIVEN** ein Raum in der Lobby, in dem ein Team keinen verbundenen Spieler hat
- **WHEN** der Raum-Admin den Abend starten will
- **THEN** startet der Abend nicht
- **AND** der Raum-Admin sieht, welches Team noch Spieler braucht

### Requirement: Feste Reihenfolge im Team
Das System SHALL beim Start des Abends je Team eine Reihenfolge der Spieler festlegen und sie über den ganzen Abend beibehalten, damit Rundentypen reihum Spieler an die Reihe nehmen können. Die Reihenfolge ändert sich nur dadurch, dass Spieler hinzukommen, verschoben oder entfernt werden.

#### Scenario: Reihum durch die Runden
- **GIVEN** ein Team mit drei verbundenen Spielern und ein Rundentyp, der je Runde einen Spieler dieses Teams nach vorne holt
- **WHEN** drei Runden nacheinander gespielt werden
- **THEN** war jeder der drei Spieler genau einmal vorne

#### Scenario: Abwesender Spieler
- **GIVEN** der Spieler, der laut Reihenfolge an der Reihe wäre, ist nicht verbunden
- **WHEN** der Rundentyp den nächsten Spieler dieses Teams anfordert
- **THEN** wird der nächste verbundene Spieler desselben Teams genommen

### Requirement: Später Beitritt
Das System SHALL einem Besucher erlauben, auch während eines laufenden Abends beizutreten. Er wird ans Ende der Reihenfolge seines Teams gestellt und nimmt ab der nächsten Runde teil.

#### Scenario: Beitritt mitten in einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** ein Besucher beitritt und ein Team wählt
- **THEN** sieht er das Spiel sofort mit
- **BUT** er kann in dieser Runde nicht handeln

#### Scenario: Teilnahme ab der nächsten Runde
- **GIVEN** ein Spieler ist während einer laufenden Runde beigetreten
- **WHEN** die nächste Runde beginnt
- **THEN** ist er regulärer Spieler seines Teams am Ende der Reihenfolge
