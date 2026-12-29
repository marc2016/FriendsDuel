## ADDED Requirements

### Requirement: Bilder- und Kartenspiele in 3D

Im 3D-Studio SHALL das System Filmplakate, Bildzoom, Ländersache, Wo liegt das? und Zeitstrahl vollständig in 3D auf der Wand zeigen, mit allem, was ihre Zeichnung in Trickfilm zeigt. Lösungen SHALL es erst zeigen, wenn die Runde sie auflöst. Bei reduzierter Bewegung SHALL sich alles ohne Flug, Drehung und Blitz ändern.

#### Scenario: Plakat auf einem langsamen Fernseher

- **GIVEN** Filmplakate läuft im 3D-Studio
- **WHEN** ein Bild erst geladen ist, nachdem die nächste Stufe begonnen hat
- **THEN** zeigt der Rahmen dieses Bild, bis das nächste da ist

#### Scenario: Zeitstrahl hält das Jahr verdeckt

- **GIVEN** Zeitstrahl läuft im 3D-Studio
- **WHEN** ein Team noch überlegt, wo die Karte hingehört
- **THEN** zeigt die Wand die Karte ohne ihr Jahr

### Requirement: Auf der 3D-Wand wählen

Wer am eigenen PC mitspielt, SHALL Orte und Lücken direkt auf der 3D-Wand mit Maus oder Tastatur wählen können. Die Wahl SHALL dort erscheinen, wo geklickt wurde.

#### Scenario: Nadel stecken

- **GIVEN** ein Spieler sieht Wo liegt das? am PC im Look 3D-Show
- **WHEN** er auf eine Stelle der Karte klickt
- **THEN** steckt seine Nadel an dieser Stelle

#### Scenario: Lücke wählen

- **GIVEN** das Team eines Spielers ist im Zeitstrahl dran
- **WHEN** er am PC auf eine Lücke klickt
- **THEN** ist die Lücke auf der Wand als seine Wahl zu sehen
