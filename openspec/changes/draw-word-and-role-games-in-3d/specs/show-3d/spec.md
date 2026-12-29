## ADDED Requirements

### Requirement: Wort- und Rollenspiele in 3D

Im 3D-Studio SHALL das System Tabu, Undercover, „Wer bin ich?“ und „Gleiche Welle“ vollständig in 3D auf der Wand zeigen, mit allem, was die Zuschaueransicht oder der eigene Bildschirm in den anderen Looks zeigt. Was ein Gerät nicht wissen darf, SHALL es auch in 3D nicht zeigen. Bei reduzierter Bewegung SHALL sich alles ohne Flug und Drehung ändern.

#### Scenario: Tabu-Karte bleibt für Ratende verdeckt

- **GIVEN** Tabu läuft im 3D-Studio
- **WHEN** ein Spieler erklärt
- **THEN** zeigen Fernseher und Ratende die Karte von hinten
- **AND** der Erklärer und die Wächter sehen am eigenen PC den Begriff und die verbotenen Wörter

#### Scenario: Stimmen bei Undercover

- **GIVEN** alle haben bei Undercover abgestimmt
- **WHEN** die Stimmen gezeigt werden
- **THEN** deckt die Wand eine Stimme nach der anderen auf

#### Scenario: Begriff erraten

- **GIVEN** „Wer bin ich?“ läuft im 3D-Studio
- **WHEN** ein Spieler seinen Begriff errät
- **THEN** nennt die Wand für kurze Zeit groß den Spieler und seinen Begriff
- **AND** der Begriff steht danach im Stand

#### Scenario: Zeiger auf der Skala ziehen

- **GIVEN** ein Spieler stellt bei „Gleiche Welle“ am PC den Zeiger ein
- **WHEN** er mit der Maus auf die Skala der Wand zeigt und zieht
- **THEN** folgt die Nadel der Maus
- **AND** die anderen Bildschirme zeigen die neue Stelle
