## ADDED Requirements

### Requirement: Obergrenze für Registrierungen
Das System SHALL von derselben Herkunft höchstens 40 Registrierungsversuche je Stunde annehmen. Der Betreiber SHALL diese Zahl ändern können.

#### Scenario: Zu viele Registrierungen
- **GIVEN** von einer Herkunft kamen in der letzten Stunde 40 Registrierungsversuche
- **WHEN** von dort ein weiterer kommt
- **THEN** wird er mit einer verständlichen Meldung abgelehnt
