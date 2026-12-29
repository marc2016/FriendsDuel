## ADDED Requirements

### Requirement: Figuren in 3D

Das System SHALL jede Figur, die ein Spieler speichern kann, in der 3D-Show mit denselben Teilen und Farben zeigen wie im Baukasten. Der Schal SHALL die Farbe des Teams haben. Bots SHALL als Roboter erscheinen, der Moderator als eigene Figur. Eine Figur SHALL stehen, gehen, sitzen, winken, jubeln, erschrecken und traurig sein können, und ihr Gesicht SHALL zur Bewegung passen.

#### Scenario: Gespeicherte Figur

- **GIVEN** ein Spieler hat Statur, Haut, Frisur, Haarfarbe, Oberteil, Farbe und Extras gewählt
- **WHEN** die 3D-Show ihn zeigt
- **THEN** hat die 3D-Figur genau diese Teile und Farben

#### Scenario: Reaktion im Sitzen

- **GIVEN** eine Figur sitzt
- **WHEN** sie jubelt, winkt, erschrickt oder traurig ist
- **THEN** bleibt sie dabei sitzen
- **AND** ihr Gesicht zeigt die passende Stimmung

#### Scenario: Unbekanntes Teil

- **GIVEN** eine Figur nennt ein Teil, das die 3D-Show nicht kennt
- **WHEN** die 3D-Show sie zeigt
- **THEN** erscheint die Figur ohne dieses Teil

#### Scenario: Neues Teil im Baukasten

- **GIVEN** der Baukasten bekommt eine neue Frisur oder Farbe
- **WHEN** ihr Modell oder ihre Farbe in 3D fehlt
- **THEN** schlagen die Tests fehl
