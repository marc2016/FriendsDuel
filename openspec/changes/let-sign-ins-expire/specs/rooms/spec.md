## ADDED Requirements

### Requirement: Platz-Schlüssel bleiben geheim
Das System MUST NOT den Schlüssel, mit dem ein Gerät auf seinen Platz zurückkehrt, lesbar speichern.

#### Scenario: Blick in die Datenbank
- **GIVEN** Anna hat einen Platz in einem Raum
- **WHEN** jemand die gespeicherten Daten des Raums liest
- **THEN** findet er darin nichts, womit er Annas Platz einnehmen kann

#### Scenario: Update des Servers
- **GIVEN** Anna hatte ihren Platz schon vor dem Update
- **WHEN** sie danach zurückkehrt
- **THEN** sitzt sie wieder auf ihrem Platz
