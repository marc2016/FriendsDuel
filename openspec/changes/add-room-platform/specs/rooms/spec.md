# Spec Delta

## Purpose

Räume sind die abgeschlossenen Spielorte von FriendsDuel: Jeder kann einen eröffnen, andere per Link oder Code einladen und nach einem Verbindungsabbruch auf seinen Platz zurückkehren.

## ADDED Requirements

### Requirement: Raum eröffnen
Das System SHALL jedem Besucher erlauben, ohne Konto einen neuen Raum zu eröffnen. Der Eröffnende gibt dabei einen Spitznamen an, wird Spieler in diesem Raum und erhält die Rolle Raum-Admin.

#### Scenario: Besucher eröffnet einen Raum
- **WHEN** ein Besucher auf der Startseite einen Spitznamen eingibt und einen Raum eröffnet
- **THEN** entsteht ein neuer Raum in der Lobby, der Besucher ist darin Spieler und Raum-Admin

#### Scenario: Mehrere Räume gleichzeitig
- **WHEN** zwei Besucher unabhängig voneinander je einen Raum eröffnen
- **THEN** bestehen beide Räume nebeneinander, und Teilnehmer, Playlist und Punktestand des einen sind im anderen nicht sichtbar

### Requirement: Raum-Code und Einladungslink
Das System SHALL jedem Raum einen eindeutigen, kurzen Code geben, der sich gut abtippen lässt, und einen Einladungslink, der diesen Code enthält. Code und Link SHALL für alle Teilnehmer des Raums sichtbar sein.

#### Scenario: Beitritt über den Link
- **WHEN** jemand den Einladungslink eines bestehenden Raums öffnet
- **THEN** sieht er die Beitrittsseite genau dieses Raums, ohne den Code eintippen zu müssen

#### Scenario: Beitritt über den Code
- **WHEN** jemand auf der Startseite den Code eines bestehenden Raums eingibt
- **THEN** gelangt er zur Beitrittsseite dieses Raums

#### Scenario: Unbekannter Code
- **WHEN** jemand einen Code eingibt oder einen Link öffnet, zu dem es keinen Raum gibt
- **THEN** erhält er eine verständliche Meldung, dass der Raum nicht existiert, und kann einen anderen Code eingeben oder selbst einen Raum eröffnen

### Requirement: Als Spieler beitreten
Das System SHALL einem Besucher erlauben, einem bestehenden Raum mit einem Spitznamen als Spieler beizutreten. Der Spitzname MUST 2 bis 20 Zeichen lang und im Raum eindeutig sein.

#### Scenario: Erfolgreicher Beitritt
- **WHEN** ein Besucher auf der Beitrittsseite einen gültigen, im Raum noch freien Spitznamen eingibt
- **THEN** ist er Spieler in diesem Raum und für alle anderen Teilnehmer sichtbar

#### Scenario: Spitzname vergeben
- **WHEN** ein Besucher einen Spitznamen eingibt, den schon ein anderer Spieler im Raum trägt
- **THEN** wird der Beitritt abgelehnt, und er erhält die Meldung, dass der Name vergeben ist

#### Scenario: Spitzname zu kurz oder zu lang
- **WHEN** ein Besucher einen Spitznamen mit weniger als 2 oder mehr als 20 Zeichen eingibt
- **THEN** wird der Beitritt abgelehnt, und er erhält eine Meldung mit der erlaubten Länge

### Requirement: Obergrenze an Spielern
Das System SHALL je Raum höchstens 12 Spieler zulassen. Zuschaueransichten zählen dabei nicht mit.

#### Scenario: Raum ist voll
- **WHEN** ein Besucher einem Raum beitreten will, in dem bereits 12 Spieler sind
- **THEN** wird der Beitritt abgelehnt, und er erhält die Meldung, dass der Raum voll ist

### Requirement: Rückkehr auf den eigenen Platz
Das System SHALL einen Spieler nach einem Verbindungsabbruch wiedererkennen und ihm denselben Platz zurückgeben, mit Spitzname, Team und Rolle. Solange er getrennt ist, SHALL er für die anderen als abwesend erkennbar sein.

#### Scenario: Wiederverbinden nach Bildschirmsperre
- **WHEN** das Handy eines Spielers die Verbindung verliert und sie im selben Browser wieder aufbaut
- **THEN** sitzt der Spieler ohne erneute Eingabe wieder auf seinem Platz und sieht sofort den aktuellen Stand des Spiels

#### Scenario: Abwesenheit ist sichtbar
- **WHEN** ein Spieler die Verbindung verliert
- **THEN** sehen alle anderen Teilnehmer ihn als abwesend, sein Platz bleibt aber erhalten

#### Scenario: Platz lässt sich nicht übernehmen
- **WHEN** jemand mit einem anderen Browser versucht, unter dem Spitznamen eines vorhandenen Spielers beizutreten
- **THEN** wird das als vergebener Spitzname abgelehnt, und der vorhandene Platz bleibt unberührt

### Requirement: Raum verlassen
Das System SHALL einem Spieler in der Lobby erlauben, den Raum zu verlassen. Sein Platz wird dabei frei.

#### Scenario: Spieler verlässt die Lobby
- **WHEN** ein Spieler in der Lobby den Raum verlässt
- **THEN** verschwindet er für alle aus dem Raum, und sein Spitzname ist wieder frei

### Requirement: Raum-Admin verwaltet Teilnehmer
Das System SHALL dem Raum-Admin erlauben, einen Spieler aus dem Raum zu entfernen. Der entfernte Spieler SHALL darüber informiert werden.

#### Scenario: Spieler wird entfernt
- **WHEN** der Raum-Admin einen Spieler entfernt
- **THEN** verliert dieser seinen Platz, landet auf der Startseite und sieht eine Meldung, dass er entfernt wurde

#### Scenario: Nicht-Admin versucht zu entfernen
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, einen anderen Spieler zu entfernen
- **THEN** wird die Aktion abgelehnt, und der Raum bleibt unverändert

### Requirement: Übergang der Raum-Admin-Rolle
Das System SHALL die Rolle Raum-Admin an den verbundenen Spieler weitergeben, der am längsten im Raum ist, sobald der bisherige Raum-Admin den Raum verlässt oder 2 Minuten ununterbrochen getrennt ist. Es MUST zu jeder Zeit höchstens einen Raum-Admin je Raum geben.

#### Scenario: Raum-Admin bleibt kurz weg
- **WHEN** der Raum-Admin die Verbindung verliert und innerhalb von 2 Minuten zurückkehrt
- **THEN** behält er die Rolle

#### Scenario: Raum-Admin bleibt lange weg
- **WHEN** der Raum-Admin 2 Minuten ununterbrochen getrennt ist und mindestens ein anderer Spieler verbunden ist
- **THEN** geht die Rolle an den verbundenen Spieler, der am längsten im Raum ist, und alle Teilnehmer sehen, wer jetzt Raum-Admin ist

#### Scenario: Früherer Raum-Admin kehrt später zurück
- **WHEN** der frühere Raum-Admin nach dem Übergang der Rolle zurückkehrt
- **THEN** sitzt er wieder auf seinem Platz als gewöhnlicher Spieler

### Requirement: Lebensdauer eines Raums
Das System SHALL einen Raum und seinen Spielstand über einen Neustart des Servers hinweg erhalten. Es SHALL einen Raum löschen, in dem 24 Stunden lang niemand verbunden war.

#### Scenario: Neustart während eines Spiels
- **WHEN** der Server während eines laufenden Abends neu startet und die Teilnehmer sich wieder verbinden
- **THEN** besteht der Raum mit denselben Spielern, Teams, Punkten und derselben Stelle im Ablauf weiter

#### Scenario: Verlassener Raum
- **WHEN** in einem Raum 24 Stunden lang kein Teilnehmer verbunden war
- **THEN** wird der Raum gelöscht, und sein Code führt danach zur Meldung, dass der Raum nicht existiert
