# Spec Delta

## MODIFIED Requirements

### Requirement: Abschnitt Playlist
Das System SHALL im Abschnitt Playlist die Runden der Playlist mit kleinem Cover, Rundentyp, Kurzbeschreibung ihrer Einstellungen und Multiplikator zeigen und in der Lobby das Hinzufügen, Entfernen, Umsortieren und den Multiplikator anbieten. Zum Hinzufügen SHALL jeder angebotene Rundentyp als Karte mit Cover, Name, Kurzbeschreibung, Steckbrief und Knopf erscheinen. Die Lobby SHALL die Playlist allen Teilnehmern mit kleinem Cover, Rundentyp und Multiplikator zeigen, aber ohne Bedienelemente.

#### Scenario: Runde über das Menü hinzufügen
- **GIVEN** ein Raum ist in der Lobby und der Raum-Admin sieht den Abschnitt Playlist
- **WHEN** er einen Rundentyp auswählt und hinzufügt
- **THEN** erscheint die Runde am Ende der Playlist mit den Standardeinstellungen ihres Rundentyps
- **AND** alle Teilnehmer sehen sie in der Playlist der Lobby

#### Scenario: Spiele als Karten
- **GIVEN** ein Raum ist in der Lobby, Umfragebrett und Filmplakate werden angeboten, und der Raum-Admin sieht den Abschnitt Playlist
- **WHEN** er die Auswahl ansieht
- **THEN** sieht er eine Karte „Umfragebrett“ und eine Karte „Filmplakate“, jede mit Cover, Name, Kurzbeschreibung und Steckbrief
- **AND** jede Karte hat einen Knopf, der genau diesen Rundentyp hinzufügt

#### Scenario: Karte hinzufügen
- **GIVEN** ein Raum ist in der Lobby, die Playlist hat einen Eintrag „Umfragebrett“, und der Raum-Admin sieht die Karten im Abschnitt Playlist
- **WHEN** er auf der Karte „Filmplakate“ den Knopf zum Hinzufügen wählt
- **THEN** steht als zweite Runde „Filmplakate“ mit den Standardeinstellungen in der Playlist
- **AND** die Karten stehen weiter zur Auswahl, sodass er dasselbe Spiel noch einmal hinzufügen kann

#### Scenario: Während des Abends keine Karten
- **GIVEN** der Abend ist gestartet, und der Raum-Admin öffnet den Abschnitt Playlist
- **WHEN** er ihn ansieht
- **THEN** sieht er die Runden der Playlist mit kleinem Cover und Multiplikator
- **BUT** keine Karten zum Hinzufügen

#### Scenario: Lobby zeigt die Playlist ohne Bedienelemente
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat Einträge
- **WHEN** ein Teilnehmer, auch der Raum-Admin, die Lobby ansieht
- **THEN** sieht er die Playlist mit kleinem Cover, Rundentyp und Multiplikator je Runde
- **BUT** die Lobby bietet dort keine Bedienelemente zum Ändern der Playlist an
