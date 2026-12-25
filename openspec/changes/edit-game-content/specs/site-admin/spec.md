## ADDED Requirements

### Requirement: Inhalte suchen
Das System SHALL dem angemeldeten Hauptadmin die Einträge aller Spiele mit Katalog zeigen, je Eintrag mit Titel, Spiel, Paket und ob er eingeschaltet ist. Er SHALL sie nach Text, Spiel, Paket und Stand eingrenzen können. Einträge, die ihr Spiel wegen eines Regelverstoßes auslässt, SHALL das System als nicht spielbar kennzeichnen.

#### Scenario: Eintrag über ein Wort finden
- **GIVEN** der Hauptadmin ist angemeldet
- **WHEN** er nach einem Wort sucht, das nur in den Antworten einer Frage vorkommt
- **THEN** sieht er diese Frage mit Spiel und Paket

#### Scenario: Ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet
- **WHEN** er Inhalte suchen, öffnen oder ändern will
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Inhalte

### Requirement: Inhalte aus- und einschalten
Das System SHALL dem Hauptadmin erlauben, jeden Eintrag aus- und wieder einzuschalten. Ein ausgeschalteter Eintrag MUST ab der nächsten Runde nicht mehr vorkommen. Löschen SHALL das System nicht anbieten.

#### Scenario: Eintrag ausschalten
- **GIVEN** ein Eintrag ist eingeschaltet
- **WHEN** der Hauptadmin ihn ausschaltet
- **THEN** kommt er in keiner danach begonnenen Runde vor
- **AND** der Hauptadmin findet ihn unter den ausgeschalteten Einträgen

### Requirement: Inhalte korrigieren und ergänzen
Das System SHALL dem Hauptadmin erlauben, Einträge zu korrigieren und neue in vorhandenen Paketen anzulegen. Es MUST dabei die Regeln des Spiels prüfen und einen Eintrag, der dagegen verstößt, mit verständlichen Gründen ablehnen. Umrisse für „Ländersache“ lassen sich nur korrigieren, nicht ergänzen.

#### Scenario: Frage korrigieren
- **GIVEN** eine Frage hat eine falsche Antwort
- **WHEN** der Hauptadmin die Antwort ändert und speichert
- **THEN** gilt in jeder danach begonnenen Runde die neue Antwort

#### Scenario: Verstoß gegen die Regeln
- **GIVEN** der Hauptadmin bearbeitet einen Eintrag
- **WHEN** er ihn so speichert, dass das Spiel ihn nicht spielen könnte
- **THEN** bleibt der gespeicherte Eintrag unverändert
- **AND** er sieht, was fehlt, und seine Eingaben stehen noch da

#### Scenario: Neuer Eintrag
- **GIVEN** der Hauptadmin ist angemeldet
- **WHEN** er einen vollständigen neuen Eintrag für ein Spiel anlegt
- **THEN** ist der Eintrag eingeschaltet und kann ab der nächsten Runde vorkommen

#### Scenario: Zwei Super-Admins zugleich
- **GIVEN** zwei Super-Admins haben denselben Eintrag geöffnet, und der erste hat gespeichert
- **WHEN** der zweite speichert
- **THEN** wird das mit einem Hinweis abgelehnt
- **AND** die Änderung des ersten bleibt erhalten

### Requirement: Inhalte im Protokoll
Das System SHALL jede Korrektur, Ergänzung, Aus- und Einschaltung mit Spiel und Titel ins Protokoll schreiben.

#### Scenario: Ausschalten nachlesen
- **GIVEN** ein Super-Admin hat einen Eintrag ausgeschaltet
- **WHEN** ein Hauptadmin das Protokoll öffnet
- **THEN** sieht er Zeitpunkt, Handelnden, Spiel und Titel des Eintrags
