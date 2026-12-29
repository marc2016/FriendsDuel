## ADDED Requirements

### Requirement: 3D-Studio für Lobby und Spiele

Im Look 3D-Show SHALL das System Lobby, Abstimmung, Ankündigung und Spiele in einem 3D-Studio mit LED-Wand, Pulten beider Teams, Licht und Publikum zeigen. Jedes Spiel SHALL auf der LED-Wand erscheinen: von Godot gezeichnet oder, solange es noch nicht umgestellt ist, mit seiner jetzigen Zeichnung.

#### Scenario: Fragespiel

- **GIVEN** ein Fernseher zeigt den Look 3D-Show
- **WHEN** ein Fragespiel läuft
- **THEN** zeigt die weite Kamera die Wand oben und beide Teams an ihren Pulten darunter
- **AND** auf jedem Pult stehen Teamname, Punkte und die Namen der Spieler

#### Scenario: Spiel mit Spielfeld oder Bild

- **GIVEN** ein Fernseher zeigt den Look 3D-Show
- **WHEN** ein Spiel mit Spielfeld oder Bild läuft
- **THEN** zeigt die nahe Kamera eine hohe Wand zwischen den Teams, und kein Spieler steht vor der Wand

#### Scenario: Spiel, das Godot noch nicht zeichnet

- **GIVEN** ein Spiel ist noch nicht für die 3D-Show umgestellt
- **WHEN** es läuft
- **THEN** steht seine jetzige Zeichnung genau auf der LED-Wand

#### Scenario: Lobby

- **GIVEN** ein Raum im Look 3D-Show ist in der Lobby
- **WHEN** ein Spieler beitritt
- **THEN** läuft seine Figur von der Seite seines Teams an das Pult und ersetzt einen freien Platz

#### Scenario: Abstimmung

- **GIVEN** ein Raum im Look 3D-Show lässt über die Spiele abstimmen
- **WHEN** die Abstimmung läuft
- **THEN** stehen die Spiele auf der LED-Wand und die Teams an ihren Pulten

#### Scenario: Kleines Fenster

- **GIVEN** ein PC zeigt ein Spiel mit der nahen Kamera in einem kleinen Fenster
- **WHEN** die Wand tiefer reicht als der Boden des Studios
- **THEN** bleibt die ganze Wand sichtbar

#### Scenario: Wer fertig ist

- **GIVEN** ein Spiel sagt, wer schon fertig ist
- **WHEN** ein Spieler fertig wird
- **THEN** leuchtet die Lampe neben seinem Namen am Pult

#### Scenario: Weniger Bewegung

- **GIVEN** ein Gerät bittet um weniger Bewegung
- **WHEN** die Kamera wechselt oder jemand beitritt
- **THEN** springt das Bild ohne Fahrt und ohne Lauf um, und Lampen und Publikum stehen still
