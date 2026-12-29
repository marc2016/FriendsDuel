# Spec Delta

## ADDED Requirements

### Requirement: Schnelles Spiel ohne Mitspielen
Das System SHALL auch ein schnelles Spiel eröffnen lassen, in dem der Raum-Admin nicht mitspielt.

#### Scenario: Schnelles Spiel am Fernseher
- **GIVEN** ein Fernseher zeigt die Details des Schätzduells, „Ich spiele selbst mit“ ist aus
- **WHEN** jemand dort „Schnelles Spiel eröffnen“ wählt
- **THEN** zeigt der Fernseher die Lobby eines Raums mit dem Schätzduell in der Playlist
- **AND** noch kein Platz ist besetzt
