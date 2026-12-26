## ADDED Requirements

### Requirement: Bremse beim Raten von Raum-Codes
Das System SHALL nach 20 verschiedenen falschen Raum-Codes von derselben Herkunft innerhalb von 10 Minuten das Suchen, Beitreten und Zuschauen von dort für 10 Sekunden ablehnen und die Wartezeit mit jedem weiteren falschen Code verdoppeln, höchstens auf eine Minute. Derselbe falsche Code SHALL nur einmal zählen. Die Rückkehr auf den eigenen Platz SHALL davon unberührt bleiben.

#### Scenario: Viele falsche Codes
- **GIVEN** ein Gerät hat 20 verschiedene falsche Codes versucht
- **WHEN** es gleich danach den richtigen Code eines Raums eingibt
- **THEN** wird das mit der verbleibenden Wartezeit abgelehnt
- **BUT** ein Gerät mit anderer Netzadresse findet den Raum

#### Scenario: Alter Link nach Verbindungsabbrüchen
- **GIVEN** ein Bildschirm fragt nach jedem Verbindungsaufbau nach demselben, nicht mehr bestehenden Raum
- **WHEN** jemand von derselben Herkunft den richtigen Code eines anderen Raums eingibt
- **THEN** findet er den Raum
