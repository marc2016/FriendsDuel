## ADDED Requirements

### Requirement: Ein Abend beginnt mit dem Einzug über den roten Teppich
Das System SHALL im Look Pixel nach dem Start eines Abends vor der ersten Runde ein Intro zeigen, in dem nacheinander jede Spielerin und jeder Spieler des Raums mit der eigenen Figur in einer Limousine vorfährt, mit Namensschild über einen roten Teppich in das Showgebäude läuft und dabei von Fotografen fotografiert wird. Das Intro SHALL auf allen Geräten des Raums gleichzeitig laufen. Während des Intros SHALL die Zeit der ersten Runde stillstehen und niemand in der Runde handeln können. Das Intro SHALL von selbst enden, sobald alle eingezogen sind; der Raum-Admin SHALL es vorher überspringen können.

#### Scenario: Intro vor der ersten Runde
- **GIVEN** ein Raum im Look Pixel mit drei Spielern in zwei Teams
- **WHEN** der Raum-Admin den Abend startet
- **THEN** zeigen Fernseher und Handys das Intro mit drei Einzügen in der Reihenfolge der Teams
- **AND** die erste Runde zeigt noch kein Start-Band und keine ablaufende Zeit

#### Scenario: Runde startet nach dem Intro
- **GIVEN** das Intro eines Abends läuft
- **WHEN** der letzte Einzug vorbei ist
- **THEN** startet die erste Runde mit ihrem Start-Band
- **AND** ihre Zeit beginnt erst jetzt zu laufen

#### Scenario: Admin überspringt das Intro
- **GIVEN** das Intro eines Abends läuft
- **WHEN** der Raum-Admin „Intro überspringen“ wählt
- **THEN** endet das Intro auf allen Geräten und die erste Runde startet

#### Scenario: Neu laden während des Intros
- **GIVEN** das Intro läuft seit dem zweiten Einzug
- **WHEN** ein Handy die Seite neu lädt
- **THEN** zeigt es das Intro an derselben Stelle wie der Fernseher

#### Scenario: Andere Looks ohne Intro
- **GIVEN** ein Raum im Look Primetime
- **WHEN** der Raum-Admin den Abend startet
- **THEN** beginnt die erste Runde sofort

#### Scenario: Handeln während des Intros
- **GIVEN** das Intro eines Abends läuft
- **WHEN** ein Spieler buzzert
- **THEN** lehnt der Server das ab
