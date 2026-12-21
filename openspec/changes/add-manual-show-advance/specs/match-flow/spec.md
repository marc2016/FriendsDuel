## ADDED Requirements

### Requirement: Der Raum-Admin macht nach jeder Frage weiter
Ist im Raum „Automatisch weiter“ aus, SHALL das System in jedem Spiel mit Fragen nach der Auflösung jeder Frage anhalten, auch nach der letzten Frage einer Runde, und erst weitermachen, wenn der Raum-Admin „Weiter“ drückt. Während des Halts SHALL die Zeit der Runde stillstehen, alle Geräte SHALL zeigen, dass der Raum-Admin gleich weitermacht, und nur der Raum-Admin SHALL „Weiter“ sehen. Ebenso SHALL der Abend nach der Begrüßung durch den Moderator stehen bleiben, bis der Raum-Admin „Weiter“ drückt. Ist „Automatisch weiter“ an, SHALL die Show ohne diese Halte weiterlaufen.

#### Scenario: Halt nach der Auflösung
- **GIVEN** „Automatisch weiter“ ist aus
- **AND** im Schätzduell läuft die Auflösung der ersten von drei Fragen
- **WHEN** die Auflösung vorbei ist
- **THEN** beginnt die zweite Frage noch nicht
- **AND** alle Geräte zeigen, dass der Raum-Admin gleich weitermacht

#### Scenario: Weiter durch den Admin
- **GIVEN** die Show hält nach der Auflösung einer Frage
- **WHEN** der Raum-Admin „Weiter“ drückt
- **THEN** beginnt die nächste Frage sofort mit ihrer vollen Zeit

#### Scenario: Halt nach der letzten Frage
- **GIVEN** „Automatisch weiter“ ist aus und die letzte Frage einer Runde ist aufgelöst
- **WHEN** der Raum-Admin „Weiter“ drückt
- **THEN** beginnt erst jetzt die Rundenpause

#### Scenario: Ein Spieler will weitermachen
- **GIVEN** die Show hält nach der Auflösung einer Frage
- **WHEN** ein Spieler ohne die Rolle Raum-Admin weitermachen will
- **THEN** lehnt das System ab und die Show hält weiter

#### Scenario: Halt nach der Begrüßung
- **GIVEN** „Automatisch weiter“ ist aus und der Moderator hat alle Gäste begrüßt
- **WHEN** die Zeit der Begrüßung vorbei ist
- **THEN** geht der Abend noch nicht weiter
- **AND** er geht weiter, sobald der Raum-Admin „Weiter“ drückt

#### Scenario: Automatisch weiter
- **GIVEN** „Automatisch weiter“ ist an
- **WHEN** die Auflösung einer Frage vorbei ist
- **THEN** beginnt die nächste Frage von selbst

#### Scenario: Überspringen während des Halts
- **GIVEN** die Show hält nach der Auflösung einer Frage
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** endet die Runde und der Halt ist vorbei
