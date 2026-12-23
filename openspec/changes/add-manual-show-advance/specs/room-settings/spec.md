## ADDED Requirements

### Requirement: Einstellung Automatisch weiter
Der Raum SHALL die Einstellung „Automatisch weiter“ haben, die nur der Raum-Admin ändern kann, in der Lobby und während des Abends. Bei einem neuen Raum SHALL sie aus sein, solange der Betreiber keinen anderen Standard eingestellt hat. Schaltet der Raum-Admin sie ein, während die Show auf ihn wartet, SHALL die Show sofort weitergehen.

#### Scenario: Neuer Raum
- **GIVEN** der Betreiber hat keinen Standard eingestellt
- **WHEN** jemand einen Raum eröffnet
- **THEN** ist „Automatisch weiter“ aus

#### Scenario: Nur der Raum-Admin ändert sie
- **GIVEN** ein Raum mit Anna als Raum-Admin und Ben
- **WHEN** Ben „Automatisch weiter“ einschalten will
- **THEN** lehnt das System ab

#### Scenario: Einschalten während des Halts
- **GIVEN** die Show hält nach der Auflösung einer Frage
- **WHEN** der Raum-Admin „Automatisch weiter“ einschaltet
- **THEN** beginnt die nächste Frage sofort
