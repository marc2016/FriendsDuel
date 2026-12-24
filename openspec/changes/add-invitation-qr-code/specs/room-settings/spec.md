## ADDED Requirements

### Requirement: QR-Code im Abschnitt Raum
Das System SHALL dem Raum-Admin im Abschnitt Raum in jeder Phase einen QR-Code mit dem Einladungslink zeigen.

#### Scenario: Nachzügler während des Abends
- **GIVEN** der Abend läuft und der Raum hat noch einen freien Platz
- **WHEN** der Raum-Admin den Abschnitt Raum öffnet und ein Nachzügler den QR-Code scannt
- **THEN** sieht der Nachzügler die Beitrittsseite dieses Raums
