## ADDED Requirements

### Requirement: Einstellung Spiele bewerten
Der Raum SHALL die Einstellung „Spiele bewerten“ mit einer Anzeigedauer von 5 bis 30 Sekunden haben, die nur der Raum-Admin ändern kann, in der Lobby und während des Abends. Bei einem neuen Raum SHALL sie aus sein und die Anzeigedauer 8 Sekunden betragen. Eine Änderung SHALL ab dem Ende des nächsten Spiels gelten.

#### Scenario: Neuer Raum
- **WHEN** jemand einen Raum eröffnet
- **THEN** ist „Spiele bewerten“ aus

#### Scenario: Nur der Raum-Admin ändert sie
- **GIVEN** ein Raum mit Anna als Raum-Admin und Ben
- **WHEN** Ben „Spiele bewerten“ einschalten will
- **THEN** lehnt das System ab

#### Scenario: Ungültige Anzeigedauer
- **WHEN** der Raum-Admin eine Anzeigedauer von 4 oder 31 Sekunden setzen will
- **THEN** lehnt das System ab
