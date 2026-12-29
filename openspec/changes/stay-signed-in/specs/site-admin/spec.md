## ADDED Requirements

### Requirement: Gerät bleibt im Admin-Bereich angemeldet
Das System SHALL ein Gerät im Admin-Bereich angemeldet lassen, bis es sich abmeldet oder 90 Tage lang nicht zurückkehrt; jede Rückkehr beginnt die Frist neu. Ein neues Geheimnis MUST alle Anmeldungen beenden, ein neues Passwort oder eine entzogene Rolle die Anmeldungen dieses Super-Admins. Das System MUST NOT Geheimnis, Passwort oder Schlüssel lesbar speichern.

#### Scenario: Seite neu geladen
- **GIVEN** jemand ist auf seinem Handy im Admin-Bereich angemeldet
- **WHEN** er den Browser schließt und den Admin-Bereich am nächsten Tag wieder öffnet
- **THEN** sieht er die Übersicht, ohne sich neu anzumelden

#### Scenario: Abgemeldet
- **GIVEN** der Admin-Bereich ist auf einem Gerät in zwei Tabs offen
- **WHEN** jemand sich in einem davon abmeldet
- **THEN** zeigen beide die Anmeldung
- **AND** auch nach dem Neuladen ist das Gerät nicht angemeldet

#### Scenario: Neues Geheimnis
- **GIVEN** ein Gerät ist im Admin-Bereich angemeldet
- **WHEN** der Betreiber das Geheimnis ändert und den Server neu startet
- **THEN** muss es sich neu anmelden
