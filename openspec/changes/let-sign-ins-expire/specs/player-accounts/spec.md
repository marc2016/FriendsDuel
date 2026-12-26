## ADDED Requirements

### Requirement: Anmeldung läuft ab
Das System SHALL eine Anmeldung beenden, wenn das Gerät sie 90 Tage lang nicht benutzt hat. Jede Rückkehr mit dieser Anmeldung SHALL die Frist neu beginnen.

#### Scenario: Vergessenes Gerät
- **GIVEN** Marc hat sich vor 90 Tagen auf einem Laptop angemeldet und ihn seitdem nicht benutzt
- **WHEN** jemand FriendsDuel auf diesem Laptop öffnet
- **THEN** ist dort niemand angemeldet

#### Scenario: Regelmäßiger Besuch
- **GIVEN** Marc öffnet FriendsDuel jeden Monat auf seinem Handy
- **WHEN** ein halbes Jahr vergangen ist
- **THEN** ist er dort noch immer angemeldet
