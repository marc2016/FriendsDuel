## ADDED Requirements

### Requirement: Spielfelder nutzen im Vollbild die Breite

Im Vollbild auf einem Schirm im Querformat ab Tablet-Größe SHALL ein Spielfeld ohne feste Form die Breite des Schirms nutzen: Ein Fenster in eine größere Welt SHALL seitlich mehr davon zeigen, ein ganzes Feld SHALL in die Breite gezogen werden. Figuren und Gegenstände SHALL dabei ihre Form behalten. Die Regeln des Spiels SHALL auf allen Geräten gleich bleiben.

#### Scenario: Mehr von der Welt

- **GIVEN** Anna versteckt sich im Versteckspiel am PC
- **WHEN** Anna „Vollbild“ drückt
- **THEN** reicht die Welt über die Breite des Schirms
- **AND** Anna sieht links und rechts mehr davon als vorher

#### Scenario: Breites Feld im Alien-Alarm

- **GIVEN** Anna verteidigt die Station am PC im Vollbild, Ben schaut auf sein Handy
- **WHEN** Anna mit der Maus auf ein Alien zielt und schießt
- **THEN** trifft der Laser auf beiden Geräten dasselbe Alien

#### Scenario: Handy im Hochformat

- **GIVEN** Ben spielt am Handy im Hochformat
- **WHEN** Ben „Vollbild“ drückt
- **THEN** behält das Spielfeld seine Form
