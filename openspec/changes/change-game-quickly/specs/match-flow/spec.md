# Spec Delta

## ADDED Requirements

### Requirement: Spiel ohne Playlist wechseln
Das System SHALL dem Raum-Admin „Spiel wechseln“ anbieten, solange die Playlist höchstens ein Spiel hat und die Spieler nicht über die Spiele abstimmen. Das gewählte Spiel SHALL das bisherige ersetzen. In der Lobby SHALL es auf den Start warten, während oder nach einem Spiel SHALL es sofort angekündigt werden, ohne Intro und mit 0 Punkten.

#### Scenario: In der Lobby
- **GIVEN** Anna hat ein schnelles Schätzduell eröffnet
- **WHEN** sie „Spiel wechseln“ und dann „Tabu“ wählt
- **THEN** steht für alle Tabu statt des Schätzduells bereit

#### Scenario: Mitten im Spiel
- **GIVEN** Anna und Ben spielen das Schätzduell
- **WHEN** Anna zu „Mehrheit gewinnt“ wechselt
- **THEN** sehen beide sofort die Ankündigung von „Mehrheit gewinnt“
- **AND** beide Teams haben 0 Punkte

#### Scenario: Nach dem Spiel
- **GIVEN** das Ergebnis des Schätzduells steht da
- **WHEN** Anna zum Tipp-Rennen wechselt
- **THEN** wird es angekündigt, ohne dass sie in die Lobby zurückmuss

#### Scenario: Allein mit Bots
- **GIVEN** Anna spielt allein mit Bots, die Tabu nicht können
- **WHEN** sie die Spiele ansieht
- **THEN** steht bei Tabu „Nur mit Freunden“, und sie kann es nicht wählen

#### Scenario: Abend mit Playlist
- **GIVEN** die Playlist hat zwei Spiele
- **THEN** gibt es „Spiel wechseln“ nicht
