# match-flow Delta

## ADDED Requirements

### Requirement: Weg zurück ins Spiel
Setzt der Raum-Admin einen angehaltenen Abend fort, SHALL das System den Abend erst nach dem Weg zurück ins Spiel weiterlaufen lassen, standardmäßig drei Sekunden später. Bis dahin SHALL jedes Zeitlimit stillstehen und keine Spielaktion gewertet werden.

#### Scenario: Zeit läuft erst nach dem Rückweg weiter
- **GIVEN** der Abend ist angehalten und ein Zeitlimit hat noch 12 Sekunden
- **WHEN** der Raum-Admin fortsetzt
- **THEN** bleibt das Zeitlimit während des Rückwegs bei 12 Sekunden
- **AND** läuft danach mit 12 Sekunden weiter

#### Scenario: Aktion während des Rückwegs
- **GIVEN** der Raum-Admin hat fortgesetzt und der Rückweg läuft noch
- **WHEN** ein Spieler eine Antwort abschickt
- **THEN** wird sie nicht gewertet

#### Scenario: Ein Team fällt während des Rückwegs aus
- **GIVEN** der Raum-Admin hat fortgesetzt und der Rückweg läuft noch
- **WHEN** der letzte verbundene Spieler eines Teams die Verbindung verliert
- **THEN** bleibt der Abend angehalten und alle sehen, welches Team fehlt

#### Scenario: Szenen der Show enden sofort
- **GIVEN** der Einzug der Gäste läuft
- **WHEN** der Raum-Admin fortsetzt
- **THEN** geht der Abend ohne Rückweg weiter
