## ADDED Requirements

### Requirement: Stadt in der Abenddämmerung im Trickfilm

Im Look Trickfilm SHALL das System auf Startseite, Spielebibliothek, Beitrittsseite, Profil, Bestenliste und in Spielen ohne Studiowand die Stadt in der Abenddämmerung zeigen, mit hohen Häusern an den Rändern und Wasser am unteren Rand. Dies ersetzt dort das Tal. Fenster, Lichter, Wolken, Luftschiff und Wasser SHALL sich bewegen. Hinter einem laufenden Spiel und bei reduzierter Bewegung SHALL das Bild stillstehen. Text SHALL davor mindestens 4,5 zu 1 Kontrast haben.

#### Scenario: Startseite

- **GIVEN** das Gerät hat den Look Trickfilm gewählt
- **WHEN** jemand die Startseite öffnet
- **THEN** steht hinter den Karten die Stadt in der Abenddämmerung
- **AND** sie bewegt sich

#### Scenario: Reduzierte Bewegung

- **GIVEN** das Gerät wünscht reduzierte Bewegung
- **WHEN** jemand die Startseite im Trickfilm öffnet
- **THEN** steht die Stadt still

#### Scenario: Laufendes Spiel

- **GIVEN** eine Runde ohne Studiowand läuft im Trickfilm auf einem Handy
- **THEN** steht die Stadt hinter dem Spiel still
