## ADDED Requirements

### Requirement: Einstellung Spielauswahl
Der Raum SHALL die Einstellung „Spielauswahl“ haben, die nur der Raum-Admin und nur in der Lobby ändern kann: Entweder stellt der Raum-Admin die Playlist zusammen, oder die Spieler stimmen ab. Bei einem neuen Raum SHALL der Raum-Admin auswählen. Für die Abstimmung SHALL der Raum-Admin das Verfahren (Wunschzettel, Mehrheit, Stimmen verteilen, Lostopf), die Zahl der Spiele (1 bis 10), die Stimmen pro Person (2 bis 5) und die Zeit (15 bis 300 Sekunden) einstellen können.

#### Scenario: Neuer Raum
- **WHEN** jemand einen Raum eröffnet
- **THEN** stellt der Raum-Admin die Playlist zusammen
- **AND** mit leerer Playlist lässt sich der Abend nicht starten

#### Scenario: Leere Playlist mit Abstimmung
- **GIVEN** die Spieler stimmen ab und die Playlist ist leer
- **WHEN** der Raum-Admin startet
- **THEN** beginnt die Abstimmung

#### Scenario: Nur der Raum-Admin ändert sie
- **GIVEN** ein Raum mit Anna als Raum-Admin und Ben
- **WHEN** Ben die Spielauswahl ändern will
- **THEN** lehnt das System ab

#### Scenario: Werte außerhalb der Grenzen
- **WHEN** der Raum-Admin 11 Spiele oder 6 Stimmen pro Person einstellen will
- **THEN** lehnt das System ab und nennt die Grenzen
