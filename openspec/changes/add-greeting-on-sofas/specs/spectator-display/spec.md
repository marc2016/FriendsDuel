## ADDED Requirements

### Requirement: Begrüßung auf den Sofas
Im Look Pixel SHALL die Begrüßung der Gäste vor der ersten Runde in der Talkshow-Ecke des Studios stattfinden: Alle Spieler sitzen auf dem Sofa ihres Teams, der Moderator steht beim begrüßten Gast, und der Name dieses Gastes ist hervorgehoben. Das Handy SHALL das Sofa des begrüßten Gastes zeigen, alle anderen Bildschirme beide Sofas.

#### Scenario: Der Moderator geht von Gast zu Gast
- **GIVEN** ein Raum im Look Pixel mit Anna und Ben in Team Rot und Carla in Team Blau
- **WHEN** die Begrüßung von Anna zu Ben wechselt
- **THEN** sitzen weiterhin alle drei auf den Sofas
- **AND** der Moderator geht zu Ben, und Bens Name ist hervorgehoben

#### Scenario: Look ohne eigenes Studio
- **GIVEN** ein Raum im Look Trickfilm
- **WHEN** die Begrüßung läuft
- **THEN** zeigt sie den Gast und den Moderator auf der Bühne dieses Looks
