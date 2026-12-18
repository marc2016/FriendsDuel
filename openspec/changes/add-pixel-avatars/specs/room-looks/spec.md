## MODIFIED Requirements

### Requirement: Der Look gilt für alle Bildschirme des Raums
Das System SHALL den Look eines Raums auf allen Bildschirmen zeigen, die zu diesem Raum gehören: Beitrittsseite, Lobby, Raum-Menü, die Spielansichten von Umfragebrett und Filmplakaten, Ergebnis und Pause zwischen den Runden sowie die Fernseher-Bühne mit Podesten, Show-Momenten und Figuren. Figuren SHALL in jedem Look im Pixel-Stil mit ihren Teilen erscheinen; nur Konturfarbe, Licht und Schatten folgen dem Look.

#### Scenario: Alle Phasen im gewählten Look
- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** der Raum nacheinander Lobby, eine Runde Umfragebrett, eine Runde Filmplakate, die Pause zwischen den Runden und das Ergebnis zeigt
- **THEN** erscheint jeder dieser Bildschirme auf Fernseher und Handys in Comic-Pop

#### Scenario: Figur behält ihre Teile
- **GIVEN** ein Spieler hat für seine Figur Teile und Farben gewählt
- **WHEN** der Raum-Admin den Look wechselt
- **THEN** zeigt die Figur dieselbe Form, dieselben Teile und dieselben Farben
- **BUT** Konturfarbe, Licht und Schatten der Figur entsprechen dem neuen Look

#### Scenario: Pixel-Figur in jedem Look
- **GIVEN** ein Raum hat den Look Primetime
- **WHEN** die Lobby die Figuren der Spieler zeigt
- **THEN** erscheinen die Figuren im Pixel-Stil mit gleich großen, scharfen Pixeln
- **AND** an keiner Figur gibt es eine runde Form
