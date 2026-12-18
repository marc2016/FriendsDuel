# Spec Delta

## MODIFIED Requirements

### Requirement: Team wählen
Das System SHALL jeden Spieler beim Beitritt oder beim Eröffnen eines Raums ein Team wählen lassen und ihm in der Lobby erlauben, das Team zu wechseln. Beim Schnellstart aus dem Spielekatalog SHALL das Team ohne Rückfrage gesetzt werden, wie es `game-catalog` in „Platz beim Schnellstart für angemeldete Spieler“ und „Platz beim Schnellstart für Gäste“ festlegt; der Spieler SHALL es danach in der Lobby wechseln können.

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

#### Scenario: Team nach einem Schnellstart wechseln
- **GIVEN** ein Gast sitzt nach einem Schnellstart in Team Rot in der Lobby
- **WHEN** er Team Blau wählt
- **THEN** wechselt er zu Team Blau
- **AND** alle Teilnehmer sehen die neue Aufteilung
