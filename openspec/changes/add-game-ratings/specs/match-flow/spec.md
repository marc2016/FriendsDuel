## ADDED Requirements

### Requirement: Mitspieler bewerten das Spiel
Ist im Raum „Spiele bewerten“ an, SHALL das System nach jedem zu Ende gespielten Spiel, auch nach dem letzten, jedem verbundenen Menschen, der mitgespielt hat, für die eingestellte Anzeigedauer ein Pop-up zeigen, in dem er 1 bis 5 Sterne vergeben oder das Bewerten ablehnen kann. Jeder SHALL je Spiel höchstens einmal antworten. Glücksrad, Aufdecken des nächsten Spiels und die nächste Runde SHALL warten, bis alle Gefragten geantwortet haben oder die Zeit um ist; der Raum-Admin SHALL vorher weitermachen können. Die Zuschaueransicht SHALL kein Pop-up zeigen. Nach einem übersprungenen Spiel SHALL nicht gefragt werden.

#### Scenario: Bewertung nach einem Spiel
- **GIVEN** „Spiele bewerten“ ist an mit 8 Sekunden
- **WHEN** ein Spiel zu Ende gespielt ist
- **THEN** sieht jeder Mitspieler 8 Sekunden lang das Pop-up

#### Scenario: Alle haben geantwortet
- **GIVEN** Anna und Ben sehen das Pop-up
- **WHEN** Anna 5 Sterne vergibt und Ben „Nicht bewerten“ drückt
- **THEN** endet die Bewertung sofort

#### Scenario: Einstellung aus
- **GIVEN** „Spiele bewerten“ ist aus
- **WHEN** ein Spiel zu Ende gespielt ist
- **THEN** erscheint kein Pop-up

#### Scenario: Glücksrad wartet
- **GIVEN** der Abend läuft mit Glücksrad und „Spiele bewerten“ ist an
- **WHEN** ein Spiel zu Ende gespielt ist
- **THEN** dreht sich das Rad erst nach der Bewertung

#### Scenario: Übersprungenes Spiel
- **WHEN** der Raum-Admin ein Spiel überspringt
- **THEN** erscheint kein Pop-up
