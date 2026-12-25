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

### Requirement: Trickfilm hat ein eigenes Studio

Im Look Trickfilm SHALL das System hinter Lobby, Spielen, Zwischenstand und Ergebnis ein eigenes Fernsehstudio zeigen und Pause und Begrüßung dort auf den Sofas spielen lassen. Kamera, Sitzplätze und Wege SHALL denselben Maßen folgen wie im Look Pixel. Bei reduzierter Bewegung SHALL sich im Studio nichts bewegen.

#### Scenario: Runde im Studio

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** eine Runde läuft
- **THEN** steht hinter der Seite der Spielbereich des Studios von Trickfilm

#### Scenario: Pause auf den Sofas

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Raum-Admin die Runde anhält
- **THEN** sitzen alle auf den Sofas im Studio von Trickfilm, und kein Punkteschild verdeckt eine Figur

#### Scenario: Begrüßung auf den Sofas

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Moderator einen Gast begrüßt und der Gast winkt
- **THEN** jubelt der Gast auf dem Sofa, und das Publikum klatscht

### Requirement: Bilder der Spiele folgen dem Look

Im Look Trickfilm SHALL das System Spielsymbole, Cover, Menüsymbole, verdeckte Karten und das Glücksrad mit weichen Formen ohne Pixel zeigen. Ein Spiel ohne eigene Zeichnung SHALL sein Pixel-Symbol mit weichen Kanten zeigen.

#### Scenario: Symbol und Cover eines Spiels

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** ein Spiel in Playlist, Spielebibliothek oder Ankündigung erscheint
- **THEN** zeigen Symbol und Cover die weiche Zeichnung des Spiels

#### Scenario: Spiel ohne Zeichnung

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** ein Spiel keine weiche Zeichnung hat
- **THEN** zeigt es sein Pixel-Symbol mit weichen Kanten
