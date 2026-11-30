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
