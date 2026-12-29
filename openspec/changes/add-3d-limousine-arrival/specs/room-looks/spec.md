## ADDED Requirements

### Requirement: Einzug der Gäste in der 3D-Show

Im Look 3D-Show SHALL das System den Einzug der Gäste in 3D zeigen: Eine Limousine fährt vor, der Gast steigt aus, geht über den roten Teppich, winkt und geht in das Showgebäude. Der Ablauf SHALL dieselben Zeiten haben wie in den anderen Looks und allein aus der Serverzeit und dem Beginn des Intros folgen.

#### Scenario: Ein Gast kommt an

- **GIVEN** ein Gerät zeigt den Look 3D-Show
- **WHEN** das Intro läuft und ein Gast an der Reihe ist
- **THEN** fährt die Limousine vor, der Gast steigt mit seiner Figur aus, geht über den Teppich, winkt und geht hinein
- **AND** nach 4 Sekunden ist der nächste Gast an der Reihe

#### Scenario: Neu laden während des Einzugs

- **GIVEN** das Intro läuft seit einigen Sekunden
- **WHEN** ein Gerät die Seite neu lädt
- **THEN** zeigt es denselben Moment wie alle anderen Geräte

#### Scenario: Weniger Bewegung

- **GIVEN** ein Gerät bittet um weniger Bewegung
- **WHEN** der Einzug läuft
- **THEN** stehen Kamera und Gast in jeder Einstellung still und kein Blitz geht los

#### Scenario: Intro überspringen

- **GIVEN** der Einzug läuft in 3D
- **WHEN** der Raum-Admin „Intro überspringen“ drückt
- **THEN** endet das Intro auf allen Geräten wie in den anderen Looks

#### Scenario: Godot zeichnet nicht

- **GIVEN** ein Gerät kann die 3D-Show nicht zeigen
- **WHEN** das Intro läuft
- **THEN** zeigt es den Einzug im Look Trickfilm
