# site-admin Specification

## Purpose

Der Hauptadmin ist der Betreiber der ganzen FriendsDuel-Seite: Er behält den Überblick über alle Räume und kann Räume schließen, ohne selbst in laufende Spiele einzugreifen.

## Requirements

### Requirement: Anmeldung des Hauptadmins
Das System SHALL den Hauptadmin über ein Geheimnis anmelden, das der Betreiber in der Server-Konfiguration festlegt. Ist kein Geheimnis festgelegt, MUST der Admin-Bereich für niemanden zugänglich sein.

#### Scenario: Richtiges Geheimnis
- **GIVEN** der Betreiber hat ein Geheimnis festgelegt
- **WHEN** jemand im Admin-Bereich dieses Geheimnis eingibt
- **THEN** ist er als Hauptadmin angemeldet
- **AND** er sieht die Übersicht der Räume

#### Scenario: Falsches Geheimnis
- **GIVEN** der Betreiber hat ein Geheimnis festgelegt
- **WHEN** jemand im Admin-Bereich ein anderes Geheimnis eingibt
- **THEN** wird die Anmeldung abgelehnt
- **AND** er erhält keinerlei Angaben über Räume

#### Scenario: Kein Geheimnis festgelegt
- **GIVEN** der Betreiber hat kein Geheimnis festgelegt
- **WHEN** jemand den Admin-Bereich öffnet und irgendein Geheimnis eingibt
- **THEN** wird die Anmeldung abgelehnt

### Requirement: Schutz vor Durchprobieren
Das System SHALL nach 5 fehlgeschlagenen Anmeldeversuchen von derselben Herkunft weitere Versuche von dort für 5 Minuten ablehnen. Herkunft ist die Netzadresse des anfragenden Geräts, nicht die eines vorgeschalteten Proxys.

#### Scenario: Zu viele Fehlversuche
- **GIVEN** von derselben Herkunft wurden 5 falsche Geheimnisse hintereinander eingegeben
- **WHEN** von dort innerhalb von 5 Minuten das richtige Geheimnis eingegeben wird
- **THEN** wird die Anmeldung abgelehnt

#### Scenario: Andere Herkunft bleibt unberührt
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** von einem Gerät mit anderer Netzadresse das richtige Geheimnis eingegeben wird
- **THEN** gelingt die Anmeldung

#### Scenario: Sperre läuft ab
- **GIVEN** eine Herkunft ist wegen 5 Fehlversuchen gesperrt
- **WHEN** 5 Minuten vergangen sind und von dort das richtige Geheimnis eingegeben wird
- **THEN** gelingt die Anmeldung

### Requirement: Übersicht aller Räume
Das System SHALL dem angemeldeten Hauptadmin alle bestehenden Räume zeigen, je Raum mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Zeitpunkt der Eröffnung und der letzten Aktivität.

#### Scenario: Zwei Räume laufen
- **GIVEN** zwei Räume bestehen und der Hauptadmin ist angemeldet
- **WHEN** er die Übersicht öffnet
- **THEN** sieht er beide Räume mit ihren Angaben

#### Scenario: Übersicht ohne Anmeldung
- **GIVEN** jemand ist nicht als Hauptadmin angemeldet
- **WHEN** er die Übersicht der Räume abrufen oder einen Raum schließen will
- **THEN** wird das abgelehnt
- **AND** er erhält keinerlei Angaben über Räume

#### Scenario: Übersicht bleibt aktuell
- **GIVEN** der Hauptadmin hat die Übersicht geöffnet
- **WHEN** ein neuer Raum eröffnet wird
- **THEN** erscheint der neue Raum in der Übersicht, ohne dass er die Seite neu laden muss

### Requirement: Raum schließen
Das System SHALL dem Hauptadmin erlauben, einen Raum zu schließen. Der Raum wird dabei gelöscht, und alle Teilnehmer SHALL darüber informiert werden.

#### Scenario: Hauptadmin schließt einen Raum
- **GIVEN** ein Raum mit verbundenen Spielern und einer Zuschaueransicht
- **WHEN** der Hauptadmin diesen Raum schließt und die Rückfrage bestätigt
- **THEN** landen alle Spieler und Zuschaueransichten dieses Raums auf der Startseite mit der Meldung, dass der Raum geschlossen wurde
- **AND** der Code des Raums ist nicht mehr gültig

#### Scenario: Rückfrage abgebrochen
- **GIVEN** der Hauptadmin hat das Schließen eines Raums angestoßen
- **WHEN** er die Rückfrage abbricht
- **THEN** besteht der Raum unverändert weiter

### Requirement: Kein Eingriff in laufende Spiele
Das System MUST dem Hauptadmin keine Möglichkeit geben, in einem Raum Punkte zu ändern, Runden zu steuern oder verdeckte Inhalte einer laufenden Runde einzusehen. Diese Eingriffe bleiben dem Raum-Admin vorbehalten oder sind niemandem möglich.

#### Scenario: Hauptadmin betrachtet einen laufenden Raum
- **GIVEN** in einem Raum läuft ein Abend und der Hauptadmin ist angemeldet
- **WHEN** er diesen Raum in der Übersicht ansieht
- **THEN** werden ihm keine Funktionen zum Ändern von Punkten oder zum Steuern von Runden angeboten
- **AND** er sieht keine verdeckten Inhalte der laufenden Runde

### Requirement: Hauptadmin ist kein Teilnehmer
Das System SHALL den Hauptadmin getrennt von den Rollen in einem Raum führen. Die Anmeldung als Hauptadmin verschafft keinen Spielerplatz und keine Rechte eines Raum-Admins.

#### Scenario: Hauptadmin will mitspielen
- **GIVEN** jemand ist als Hauptadmin angemeldet
- **WHEN** er in einem Raum mitspielen möchte
- **THEN** tritt er dem Raum wie jeder andere Besucher mit Spitzname und Team bei
- **BUT** er erhält dadurch nicht die Rolle Raum-Admin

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
