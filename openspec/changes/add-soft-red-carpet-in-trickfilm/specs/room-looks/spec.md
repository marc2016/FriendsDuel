## ADDED Requirements

### Requirement: Das Intro mit rotem Teppich folgt dem Look

Im Look Trickfilm SHALL das System den Einzug der Gäste mit Limousine, rotem Teppich, Kulisse, Fotografen und ankommendem Gast weich, rund und beleuchtet zeichnen. Der zeitliche Ablauf SHALL in jedem Look derselbe sein, damit alle Geräte eines Raums denselben Moment zeigen.

#### Scenario: Einzug im Trickfilm

- **GIVEN** ein Raum hat den Look Trickfilm
- **WHEN** der Abend beginnt und das Intro läuft
- **THEN** fährt eine runde, glänzende Limousine vor, der Gast steigt als weiche Figur aus und geht über einen weichen roten Teppich zum Showpalast mit dem Trickfilm-Wappen
- **AND** Namensschild, Bauchbinde und Titel stehen in der runden Schrift von Trickfilm

#### Scenario: Gleicher Ablauf in beiden Looks

- **GIVEN** zwei Räume, einer in Pixel und einer in Trickfilm
- **WHEN** in beiden gleich lange seit dem Start des Intros vergangen ist
- **THEN** zeigen beide denselben Teil des Intros, mit Limousine, Gast und Blitzen an denselben Stellen
