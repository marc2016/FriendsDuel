# player-stats Specification

## Purpose

Für angemeldete Spieler hält das System fest, welche Abende sie gespielt und gewonnen haben. Es zeigt ihnen ihre Zahlen und ihren Verlauf und eine Bestenliste aller Konten auf dem Server.

## Requirements

### Requirement: Welche Abende zählen
Das System SHALL einen Abend für jedes Konto festhalten, dem beim Erscheinen des Ergebnisses ein Platz im Raum zugeordnet ist, auch wenn der Spieler gerade getrennt ist. Es zählt das Team, in dem der Platz in diesem Moment sitzt. Abende ohne Ergebnis, Abende vor der Einführung der Konten und Gastplätze MUST NOT zählen.

#### Scenario: Abend bis zum Ergebnis
- **GIVEN** in einem Raum sitzen der angemeldete Spieler „Marc“ im Team Rot und ein Gast
- **WHEN** die letzte Runde endet und das Ergebnis erscheint
- **THEN** ist für „Marc“ ein gespielter Abend mit Team Rot festgehalten
- **BUT** für den Gast wird nichts festgehalten

#### Scenario: Getrennt beim Ergebnis
- **GIVEN** der angemeldete Spieler „Marc“ hat einen Platz, ist aber gerade getrennt
- **WHEN** das Ergebnis erscheint
- **THEN** ist für „Marc“ der Abend festgehalten

#### Scenario: Später Beitritt und Teamwechsel
- **GIVEN** die angemeldete Spielerin „Anna“ ist in der dritten Runde ins Team Blau gekommen und wurde dann ins Team Rot verschoben
- **WHEN** das Ergebnis erscheint
- **THEN** ist für „Anna“ der Abend mit Team Rot festgehalten

#### Scenario: Vorher gegangen oder entfernt
- **GIVEN** der angemeldete Spieler „Ben“ hat den Raum in der zweiten Runde verlassen oder wurde vom Raum-Admin entfernt
- **WHEN** das Ergebnis erscheint
- **THEN** wird für „Ben“ kein Abend festgehalten

#### Scenario: Abend ohne Ergebnis
- **GIVEN** ein Abend mit angemeldeten Spielern läuft
- **WHEN** der Raum geschlossen wird oder abläuft, bevor das Ergebnis erscheint
- **THEN** wird für niemanden ein Abend festgehalten

#### Scenario: Ergebnis nur einmal gezählt
- **GIVEN** für einen Abend ist das Ergebnis erschienen und festgehalten
- **WHEN** jemand das Ergebnis neu lädt, sich neu verbindet oder der Server neu startet
- **THEN** zählt der Abend für jedes Konto genau einmal

#### Scenario: Revanche zählt neu
- **GIVEN** ein Raum hat einen Abend bis zum Ergebnis gespielt
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet und dieser ebenfalls bis zum Ergebnis gespielt wird
- **THEN** zählen beide Abende als eigene Abende

### Requirement: Gespielt, gewonnen und Siegquote
Das System SHALL für jedes Konto die Zahl der gespielten Abende, der gewonnenen Abende und die Siegquote (gewonnene geteilt durch gespielte Abende, auf ganze Prozent gerundet) zeigen. Ein Abend ist gewonnen, wenn das eigene Team Sieger ist. Ein Unentschieden SHALL als gespielt, aber nicht als gewonnen zählen.

#### Scenario: Zahlen im Profil
- **GIVEN** ein Konto hat 4 Abende gespielt, 2 davon gewonnen, 1 unentschieden und 1 verloren
- **WHEN** der angemeldete Spieler sein Profil öffnet
- **THEN** sieht er 4 gespielte Abende, 2 gewonnene Abende und eine Siegquote von 50 %

#### Scenario: Gerundete Siegquote
- **GIVEN** ein Konto hat 1 von 3 Abenden gewonnen
- **WHEN** der angemeldete Spieler sein Profil öffnet
- **THEN** sieht er eine Siegquote von 33 %

#### Scenario: Noch kein Abend
- **GIVEN** ein Konto hat noch keinen gezählten Abend
- **WHEN** der angemeldete Spieler sein Profil öffnet
- **THEN** sieht er 0 gespielte und 0 gewonnene Abende
- **AND** statt einer Siegquote einen Hinweis, dass noch kein Abend gezählt wurde

### Requirement: Verlauf vergangener Abende
Das System SHALL dem angemeldeten Spieler in seinem Profil alle gezählten Abende zeigen, die neuesten zuerst. Jeder Eintrag MUST Datum, eigenes Team, Ausgang (gewonnen, verloren oder unentschieden), Endstand beider Teams und alle Mitspieler beider Teams mit dem Spitznamen zeigen, den sie an diesem Abend hatten. Mitspieler sind alle Plätze, die beim Ergebnis im Raum waren, Gäste ebenso wie Konten.

#### Scenario: Eintrag im Verlauf
- **GIVEN** „Marc“ hat am 5. Dezember im Team Rot mit „Anna“ gegen die Gäste „Ben“ und „Clara“ gespielt und 120 zu 90 gewonnen
- **WHEN** er sein Profil öffnet
- **THEN** zeigt der Verlauf einen Eintrag vom 5. Dezember mit Team Rot, „gewonnen“, 120 zu 90, Rot: Marc und Anna, Blau: Ben und Clara

#### Scenario: Reihenfolge
- **GIVEN** ein Konto hat Abende am 1., 3. und 5. Dezember gespielt
- **WHEN** der Spieler sein Profil öffnet
- **THEN** steht der Abend vom 5. Dezember oben und der vom 1. Dezember unten

#### Scenario: Spitzname von damals
- **GIVEN** „Anna“ hat an einem Abend mitgespielt und ihren gespeicherten Spitznamen danach in „Anni“ geändert
- **WHEN** ein Mitspieler dieses Abends seinen Verlauf öffnet
- **THEN** steht sie dort als „Anna“

#### Scenario: Gelöschtes Konto eines Mitspielers
- **GIVEN** „Anna“ hat mit „Marc“ gespielt und danach ihr Konto gelöscht
- **WHEN** „Marc“ seinen Verlauf öffnet
- **THEN** steht der Abend unverändert in seinem Verlauf, mit „Anna“ als Mitspielerin

### Requirement: Profil nur für den Spieler selbst
Das System SHALL Profil, Zahlen und Verlauf eines Kontos nur dem dort angemeldeten Spieler zeigen.

#### Scenario: Nicht angemeldet
- **GIVEN** ein Besucher ist nicht angemeldet
- **WHEN** er die Profilseite öffnen will
- **THEN** sieht er kein Profil, sondern das Angebot, sich anzumelden oder zu registrieren

### Requirement: Bestenliste
Das System SHALL angemeldeten Spielern eine Bestenliste aller Konten mit mindestens einem gezählten Abend zeigen, mit Spitzname, gewonnenen und gespielten Abenden und Siegquote. Sortiert wird nach gewonnenen Abenden, bei Gleichheit nach Siegquote, dann nach gespielten Abenden. Konten, die in allen drei Werten gleich sind, SHALL sich denselben Platz teilen. Nicht angemeldete Besucher MUST die Bestenliste nicht sehen.

#### Scenario: Reihenfolge der Bestenliste
- **GIVEN** „Anna“ hat 5 von 8 Abenden gewonnen, „Ben“ 5 von 10 und „Clara“ 6 von 12
- **WHEN** ein angemeldeter Spieler die Bestenliste öffnet
- **THEN** steht „Clara“ auf Platz 1, „Anna“ auf Platz 2 und „Ben“ auf Platz 3

#### Scenario: Geteilter Platz
- **GIVEN** „Anna“ und „Ben“ haben beide 3 von 6 Abenden gewonnen, und niemand hat mehr Siege
- **WHEN** ein angemeldeter Spieler die Bestenliste öffnet
- **THEN** stehen beide auf Platz 1
- **AND** der nächste Spieler steht auf Platz 3

#### Scenario: Konto ohne Abend
- **GIVEN** „Dora“ hat sich registriert, aber noch keinen Abend bis zum Ergebnis gespielt
- **WHEN** ein angemeldeter Spieler die Bestenliste öffnet
- **THEN** steht „Dora“ nicht in der Bestenliste

#### Scenario: Gelöschtes Konto
- **GIVEN** „Ben“ stand in der Bestenliste und hat sein Konto gelöscht
- **WHEN** ein angemeldeter Spieler die Bestenliste öffnet
- **THEN** steht „Ben“ nicht mehr darin

#### Scenario: Ohne Anmeldung
- **GIVEN** ein Besucher ist nicht angemeldet
- **WHEN** er die Bestenliste öffnen will
- **THEN** sieht er keine Bestenliste, sondern das Angebot, sich anzumelden oder zu registrieren
