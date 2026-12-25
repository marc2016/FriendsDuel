## ADDED Requirements

### Requirement: Obergrenze der Playlist
Eine Playlist SHALL höchstens 50 Spiele enthalten.

#### Scenario: Volle Playlist
- **GIVEN** die Playlist enthält 50 Spiele
- **WHEN** der Raum-Admin ein weiteres hinzufügt
- **THEN** wird das abgelehnt und die Playlist bleibt unverändert
