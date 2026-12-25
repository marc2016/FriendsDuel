## ADDED Requirements

### Requirement: Die Möbel des Studios folgen dem Look

Im Look Trickfilm SHALL das System Wand, Pulte, Punkteschilder, Lampen, Sprechblasen und Zeitanzeige rund und ohne Pixel-Muster zeigen. Jeder Text darauf SHALL einen Kontrast von mindestens 4,5:1 haben.

#### Scenario: Runde Möbel

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** eine Runde läuft
- **THEN** haben Wand, Pulte und Punkteschilder runde Ecken

#### Scenario: Unentschieden auf dem Fernseher

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Abend unentschieden endet
- **THEN** steht „Unentschieden“ in einer Zeile, und alle Zeilen des Ergebnisses liegen innerhalb der Wand

#### Scenario: Langer Spielname auf dem Handy

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** ein Handy eine Runde mit langem Spielnamen zeigt
- **THEN** überdecken sich Spielname und Zähler nicht, und der Buzzer überdeckt das Pult nicht
