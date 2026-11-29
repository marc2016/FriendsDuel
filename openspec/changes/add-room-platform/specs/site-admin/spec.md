# Spec Delta

## Purpose

Der Hauptadmin ist der Betreiber der ganzen FriendsDuel-Seite: Er behält den Überblick über alle Räume und kann Räume schließen, ohne selbst in laufende Spiele einzugreifen.

## ADDED Requirements

### Requirement: Anmeldung des Hauptadmins
Das System SHALL den Hauptadmin über ein Geheimnis anmelden, das der Betreiber in der Server-Konfiguration festlegt. Ist kein Geheimnis festgelegt, MUST der Admin-Bereich für niemanden zugänglich sein.

#### Scenario: Richtiges Geheimnis
- **WHEN** jemand im Admin-Bereich das festgelegte Geheimnis eingibt
- **THEN** ist er als Hauptadmin angemeldet und sieht die Übersicht der Räume

#### Scenario: Falsches Geheimnis
- **WHEN** jemand ein falsches Geheimnis eingibt
- **THEN** wird die Anmeldung abgelehnt, und er erhält keinerlei Angaben über Räume

#### Scenario: Kein Geheimnis festgelegt
- **WHEN** der Betreiber kein Geheimnis festgelegt hat und jemand den Admin-Bereich öffnet
- **THEN** ist keine Anmeldung möglich

### Requirement: Schutz vor Durchprobieren
Das System SHALL nach 5 fehlgeschlagenen Anmeldeversuchen von derselben Herkunft weitere Versuche von dort für 5 Minuten ablehnen.

#### Scenario: Zu viele Fehlversuche
- **WHEN** von derselben Herkunft 5 falsche Geheimnisse hintereinander eingegeben wurden
- **THEN** wird jeder weitere Versuch von dort 5 Minuten lang abgelehnt, auch mit dem richtigen Geheimnis

### Requirement: Übersicht aller Räume
Das System SHALL dem angemeldeten Hauptadmin alle bestehenden Räume zeigen, je Raum mit Code, Stand im Ablauf, Zahl der Spieler und der Verbundenen, Zeitpunkt der Eröffnung und der letzten Aktivität.

#### Scenario: Zwei Räume laufen
- **WHEN** zwei Räume bestehen und der Hauptadmin die Übersicht öffnet
- **THEN** sieht er beide Räume mit ihren Angaben

#### Scenario: Übersicht bleibt aktuell
- **WHEN** ein neuer Raum eröffnet wird, während der Hauptadmin die Übersicht geöffnet hat
- **THEN** erscheint der neue Raum in der Übersicht, ohne dass er die Seite neu laden muss

### Requirement: Raum schließen
Das System SHALL dem Hauptadmin erlauben, einen Raum zu schließen. Der Raum wird dabei gelöscht, und alle Teilnehmer SHALL darüber informiert werden.

#### Scenario: Hauptadmin schließt einen Raum
- **WHEN** der Hauptadmin einen Raum schließt und die Rückfrage bestätigt
- **THEN** landen alle Spieler und Zuschaueransichten dieses Raums auf der Startseite mit der Meldung, dass der Raum geschlossen wurde, und der Code des Raums ist nicht mehr gültig

### Requirement: Kein Eingriff in laufende Spiele
Das System MUST dem Hauptadmin keine Möglichkeit geben, in einem Raum Punkte zu ändern, Runden zu steuern oder verdeckte Inhalte einer laufenden Runde einzusehen. Diese Eingriffe bleiben dem Raum-Admin vorbehalten oder sind niemandem möglich.

#### Scenario: Hauptadmin betrachtet einen laufenden Raum
- **WHEN** der Hauptadmin in der Übersicht einen Raum mit laufendem Abend ansieht
- **THEN** werden ihm keine Funktionen zum Ändern von Punkten oder zum Steuern von Runden angeboten, und er sieht keine verdeckten Inhalte der laufenden Runde

### Requirement: Hauptadmin ist kein Teilnehmer
Das System SHALL den Hauptadmin getrennt von den Rollen in einem Raum führen. Die Anmeldung als Hauptadmin verschafft keinen Spielerplatz und keine Rechte eines Raum-Admins.

#### Scenario: Hauptadmin will mitspielen
- **WHEN** der Hauptadmin in einem Raum mitspielen möchte
- **THEN** tritt er dem Raum wie jeder andere Besucher mit Spitzname und Team bei
