# Spec Delta

## ADDED Requirements

### Requirement: Abend mit nur einer Stufe planen
Das System SHALL in der Spielebibliothek des Playlist-Editors die Stufe jedes Spiels zeigen und denselben Stufen-Filter und dieselbe Suche wie die Spielebibliothek der Startseite anbieten. Beides SHALL die Playlist selbst nicht verändern.

#### Scenario: Abend für Anfänger
- **GIVEN** der Raum-Admin hat „Turmverteidigung“ in der Playlist
- **WHEN** er in der Spielebibliothek „Anfänger“ wählt
- **THEN** bietet sie nur Spiele der Stufe Anfänger zum Hinzufügen an
- **BUT** „Turmverteidigung“ bleibt in der Playlist
