## ADDED Requirements

### Requirement: Stadt bei Nacht außerhalb des Studios

Im Look Pixel SHALL das System auf Startseite, Spielebibliothek, Beitrittsseite, Profil, Bestenliste und in Spielen ohne Studiowand die Stadt bei Nacht zeigen, mit hohen Häusern an den Rändern und Wasser am unteren Rand. Dies ersetzt dort das Fernsehstudio aus #112. Fenster, Lichter, Luftschiff und Wasser SHALL sich bewegen. Hinter einem laufenden Spiel und bei reduzierter Bewegung SHALL das Bild stillstehen. Text SHALL davor mindestens 4,5 zu 1 Kontrast haben.

#### Scenario: Startseite

- **WHEN** jemand die Startseite öffnet
- **THEN** steht hinter den Karten die Stadt bei Nacht
- **AND** sie bewegt sich

#### Scenario: Reduzierte Bewegung

- **GIVEN** das Gerät wünscht reduzierte Bewegung
- **WHEN** jemand die Startseite öffnet
- **THEN** steht die Stadt still

#### Scenario: Laufendes Spiel

- **GIVEN** eine Runde ohne Studiowand läuft auf einem Handy
- **THEN** steht die Stadt hinter dem Spiel still
