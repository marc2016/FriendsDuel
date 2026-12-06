# Spec Delta

## ADDED Requirements

### Requirement: Liste aller Konten
Das System SHALL dem angemeldeten Hauptadmin alle Spielerkonten zeigen, je Konto mit Benutzername, gespeichertem Spitznamen, Datum der Registrierung und Zahl der gezählten Abende. Wer nicht als Hauptadmin angemeldet ist, MUST die Liste nicht abrufen können.

#### Scenario: Zwei Konten
- **GIVEN** es gibt die Konten „marc_l“ und „anna“, und der Hauptadmin ist angemeldet
- **WHEN** er im Admin-Bereich die Konten öffnet
- **THEN** sieht er beide Konten mit Benutzername, Spitzname, Datum der Registrierung und Zahl der Abende

#### Scenario: Noch keine Konten
- **GIVEN** es gibt kein Spielerkonto, und der Hauptadmin ist angemeldet
- **WHEN** er die Konten öffnet
- **THEN** sieht er den Hinweis, dass es noch keine Konten gibt

#### Scenario: Kontenliste ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet, auch nicht, wenn er mit einem Spielerkonto angemeldet ist
- **WHEN** er die Kontenliste abrufen, ein Passwort zurücksetzen oder ein Konto löschen will
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Angaben über Konten

### Requirement: Passwort zurücksetzen
Das System SHALL dem angemeldeten Hauptadmin erlauben, für ein Konto ein neues Passwort festzulegen, ohne das bisherige zu kennen. Für das neue Passwort gelten die Regeln der Registrierung. Danach MUST jedes Gerät, auf dem das Konto angemeldet war, abgemeldet sein. Statistik, Verlauf, Spitzname und Figur bleiben unverändert.

#### Scenario: Vergessenes Passwort
- **GIVEN** „marc_l“ hat sein Passwort vergessen und ist auf seinem Laptop noch angemeldet
- **WHEN** der Hauptadmin für „marc_l“ ein neues Passwort mit 9 Zeichen festlegt
- **THEN** kann sich „marc_l“ mit dem neuen Passwort anmelden
- **AND** das bisherige Passwort wird abgelehnt
- **AND** der Laptop ist abgemeldet
- **AND** seine Abende und sein Verlauf sind unverändert

#### Scenario: Neues Passwort zu kurz
- **WHEN** der Hauptadmin für ein Konto ein Passwort mit 7 Zeichen festlegen will
- **THEN** wird das mit dem Hinweis auf mindestens 8 Zeichen abgelehnt
- **AND** das bisherige Passwort gilt weiter

### Requirement: Konto durch den Hauptadmin löschen
Das System SHALL dem angemeldeten Hauptadmin erlauben, ein Konto nach einer Bestätigung zu löschen. Das Löschen MUST dieselbe Wirkung haben wie das Löschen durch den Spieler selbst: Anmeldung, gespeicherter Spitzname, gespeicherte Figur, Statistik und Verlauf sind entfernt, jedes Gerät des Kontos ist abgemeldet, und der Benutzername ist wieder frei.

#### Scenario: Konto gelöscht
- **GIVEN** es gibt das Konto „spam123“, und der Hauptadmin ist angemeldet
- **WHEN** er „spam123“ löscht und das Löschen bestätigt
- **THEN** steht „spam123“ nicht mehr in der Kontenliste
- **AND** eine Anmeldung als „spam123“ wird abgelehnt

#### Scenario: Löschen abgebrochen
- **GIVEN** der Hauptadmin will das Konto „anna“ löschen
- **WHEN** er die Bestätigung abbricht
- **THEN** bleibt „anna“ mit allen Angaben bestehen

#### Scenario: Gelöschtes Konto sitzt in einem Raum
- **GIVEN** „spam123“ sitzt in einem Raum, dessen Abend läuft
- **WHEN** der Hauptadmin das Konto löscht
- **THEN** spielt der Spieler auf seinem Platz als Gast weiter
- **AND** der Abend wird für ihn nicht festgehalten
