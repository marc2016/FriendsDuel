# Spec Delta

## ADDED Requirements

### Requirement: Einladungslink kopieren und teilen
Das System SHALL in der Lobby beim Einladungslink „Link kopieren“ anbieten. Auf dem Handy SHALL stattdessen „Link teilen“ stehen, wenn das Gerät Inhalte an andere Apps geben kann.

#### Scenario: Kopieren am PC
- **GIVEN** Anna ist am PC in der Lobby
- **WHEN** sie „Link kopieren“ wählt
- **THEN** liegt der Einladungslink in der Zwischenablage, und sie sieht „✓ Kopiert“

#### Scenario: Teilen am Handy
- **GIVEN** Anna ist auf dem Handy in der Lobby
- **WHEN** sie „Link teilen“ wählt
- **THEN** bietet das Handy seine Apps an, um den Einladungslink zu verschicken
