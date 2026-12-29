## ADDED Requirements

### Requirement: Punktestand und Finale in 3D

Das System SHALL im Look „3D-Show“ den Punktestand nach einem Spiel und das Ende des Abends in 3D zeigen, mit denselben Angaben und demselben Ablauf wie in den anderen Looks. Texte SHALL für Screenreader auf der Seite bleiben. Bei reduzierter Bewegung SHALL nichts fliegen, fahren oder fallen.

#### Scenario: Podeste

- **GIVEN** ein Spiel ist zu Ende
- **WHEN** der Punktestand erscheint
- **THEN** steht das führende Team auf dem höchsten Podest
- **AND** das andere Podest ist im Verhältnis der Punkte niedriger

#### Scenario: Siegerehrung

- **GIVEN** ein Team hat den Abend gewonnen
- **WHEN** das Finale beginnt
- **THEN** hat zuerst der Moderator den Pokal
- **AND** danach stemmt ihn jeder Sieger einmal
- **AND** Konfetti fällt, sobald der erste Sieger ihn bekommt

#### Scenario: Unentschieden

- **WHEN** der Abend unentschieden endet
- **THEN** steht der Pokal in beiden Teamfarben zwischen den Teams

### Requirement: Qualitätsstufen der 3D-Show

Das System SHALL in der 3D-Show messen, wie schnell das Gerät zeichnet, und bei weniger als 26 Bildern je Sekunde die Qualität um eine Stufe senken. Reicht auch die niedrigste Stufe nicht, SHALL das Gerät zu Trickfilm wechseln. Solange die 3D-Show lädt, SHALL das Gerät Trickfilm und den Fortschritt zeigen.

#### Scenario: Langsames Gerät

- **GIVEN** ein Gerät zeichnet die 3D-Show mit 20 Bildern je Sekunde
- **WHEN** einige Sekunden vergangen sind
- **THEN** senkt es die Qualität um eine Stufe
- **AND** beginnt beim nächsten Mal mit dieser Stufe

#### Scenario: Zu langsames Gerät

- **GIVEN** ein Gerät hat die niedrigste Stufe erreicht
- **WHEN** es weiter weniger als 18 Bilder je Sekunde schafft
- **THEN** zeigt es Trickfilm

#### Scenario: Verdeckte Seite

- **WHEN** die Seite eine Zeit lang verdeckt war
- **THEN** ändert das die Qualität nicht
