## ADDED Requirements

### Requirement: Figuren und Wappen folgen dem Look

Im Look Trickfilm SHALL das System Figuren, Bots, den Moderator und das Wappen weich, rund und beleuchtet zeichnen. Eine Figur SHALL dabei dieselben Teile, dieselbe Reihenfolge der Teile und dieselben Farben behalten wie in Pixel. Das Wappen SHALL keinen Text enthalten, sein Name ist die Beschriftung des ganzen Bildes.

#### Scenario: Figur behält ihre Teile

- **GIVEN** ein Spieler hat für seine Figur Teile und Farben gewählt
- **WHEN** der Raum-Admin Trickfilm wählt
- **THEN** zeigt die Figur dieselben Teile in denselben Farben, aber als runde, beleuchtete Körper ohne dunkle Kontur
- **AND** Augen und Mund bleiben als runde Punkte zu sehen

#### Scenario: Wappen im Trickfilm

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** Lobby oder Fernseher das Wappen zeigen
- **THEN** ist es eine glatte Zeichnung mit Schild, Medaille, Band und drei Sternen
- **AND** auf dem Fernseher überdeckt es keinen Text
