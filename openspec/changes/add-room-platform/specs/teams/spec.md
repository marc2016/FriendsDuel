# Spec Delta

## Purpose

Teams ordnen die Spieler eines Raums in zwei gegnerische Mannschaften und legen fest, in welcher Reihenfolge die Spieler eines Teams an die Reihe kommen.

## ADDED Requirements

### Requirement: Zwei Teams je Raum
Das System SHALL in jedem Raum genau zwei Teams führen, die durch Name und Farbe überall eindeutig unterscheidbar sind. Jeder Spieler gehört zu genau einem Team.

#### Scenario: Teams in der Lobby
- **WHEN** ein Teilnehmer die Lobby eines Raums sieht
- **THEN** sieht er beide Teams mit Name, Farbe und den jeweils zugehörigen Spielern

### Requirement: Team wählen
Das System SHALL jeden Spieler beim Beitritt ein Team wählen lassen und ihm in der Lobby erlauben, das Team zu wechseln.

#### Scenario: Teamwahl beim Beitritt
- **WHEN** ein Besucher einem Raum beitritt und dabei ein Team wählt
- **THEN** erscheint er für alle in diesem Team

#### Scenario: Teamwechsel in der Lobby
- **WHEN** ein Spieler in der Lobby das andere Team wählt
- **THEN** wechselt er das Team, und alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Teamwechsel während des Abends
- **WHEN** ein Spieler außerhalb der Lobby versucht, selbst das Team zu wechseln
- **THEN** wird der Wechsel abgelehnt

### Requirement: Raum-Admin verschiebt Spieler
Das System SHALL dem Raum-Admin erlauben, einen Spieler in das andere Team zu verschieben, in der Lobby und zwischen zwei Runden.

#### Scenario: Teams ausgleichen
- **WHEN** der Raum-Admin in der Lobby oder in der Pause zwischen zwei Runden einen Spieler verschiebt
- **THEN** gehört dieser Spieler ab sofort zum anderen Team, und alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Verschieben mitten in einer Runde
- **WHEN** der Raum-Admin versucht, während einer laufenden Runde einen Spieler zu verschieben
- **THEN** wird die Aktion abgelehnt, und er erhält den Hinweis, dass das erst nach der Runde möglich ist

### Requirement: Mindestbesetzung
Das System SHALL einen Abend nur starten lassen, wenn jedes Team mindestens einen verbundenen Spieler hat.

#### Scenario: Ein Team ist leer
- **WHEN** der Raum-Admin den Abend starten will und ein Team keinen verbundenen Spieler hat
- **THEN** startet der Abend nicht, und der Raum-Admin sieht, welches Team noch Spieler braucht

### Requirement: Feste Reihenfolge im Team
Das System SHALL beim Start des Abends je Team eine Reihenfolge der Spieler festlegen und sie über den ganzen Abend beibehalten, damit Rundentypen reihum Spieler an die Reihe nehmen können.

#### Scenario: Reihum durch die Runden
- **WHEN** ein Rundentyp in aufeinanderfolgenden Runden jeweils den nächsten Spieler eines Teams nach vorne holt
- **THEN** kommt jeder Spieler des Teams einmal an die Reihe, bevor einer zum zweiten Mal dran ist

#### Scenario: Abwesender Spieler
- **WHEN** der Spieler, der an der Reihe wäre, nicht verbunden ist
- **THEN** wird der nächste verbundene Spieler desselben Teams genommen

### Requirement: Später Beitritt
Das System SHALL einem Besucher erlauben, auch während eines laufenden Abends beizutreten. Er wird ans Ende der Reihenfolge seines Teams gestellt und nimmt ab der nächsten Runde teil.

#### Scenario: Beitritt mitten in einer Runde
- **WHEN** ein Besucher während einer laufenden Runde beitritt
- **THEN** sieht er das Spiel sofort mit, kann in dieser Runde aber nicht handeln, und ab der nächsten Runde ist er regulärer Spieler seines Teams
