## ADDED Requirements

### Requirement: Anmeldung läuft ab
Das System SHALL eine Anmeldung beenden, wenn das Gerät sie ein Jahr lang nicht benutzt hat. Jede Rückkehr mit dieser Anmeldung SHALL die Frist neu beginnen.

#### Scenario: Vergessenes Gerät
- **GIVEN** Marc hat sich vor 365 Tagen auf einem Laptop angemeldet und ihn seitdem nicht benutzt
- **WHEN** jemand FriendsDuel auf diesem Laptop öffnet
- **THEN** ist dort niemand angemeldet

#### Scenario: Seltener Besuch
- **GIVEN** Marc öffnet FriendsDuel alle sechs Monate auf seinem Handy
- **WHEN** zwei Jahre vergangen sind
- **THEN** ist er dort noch immer angemeldet

### Requirement: Anmeldung übersteht geleerten Browser-Speicher
Das System SHALL ein Gerät angemeldet lassen, wenn der Browser den von der Seite beschriebenen Speicher von selbst geleert hat, wie Safari nach sieben Tagen ohne Besuch.

#### Scenario: Zwei Wochen zwischen zwei Abenden
- **GIVEN** Anna ist auf ihrem iPhone angemeldet, und Safari hat den Speicher der Seite geleert
- **WHEN** sie FriendsDuel wieder öffnet
- **THEN** ist sie weiterhin angemeldet
