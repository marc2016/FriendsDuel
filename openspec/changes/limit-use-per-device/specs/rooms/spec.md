## ADDED Requirements

### Requirement: Obergrenzen für neue Räume und Verbindungen
Das System SHALL von derselben Herkunft höchstens 60 neue Räume je Stunde und höchstens 200 gleichzeitige Verbindungen annehmen und insgesamt höchstens 5000 Räume führen. Der Betreiber SHALL diese Zahlen ändern können. Bestehende Räume SHALL davon unberührt bleiben. Eine Verbindung, die dauerhaft mehr als 150 Nachrichten pro Sekunde schickt, SHALL getrennt werden.

#### Scenario: Zu viele Räume von einem Gerät
- **GIVEN** ein Gerät hat in der letzten Stunde 60 Räume eröffnet
- **WHEN** es einen weiteren eröffnet
- **THEN** wird das mit einer verständlichen Meldung abgelehnt
- **BUT** ein Gerät mit anderer Netzadresse kann einen Raum eröffnen
