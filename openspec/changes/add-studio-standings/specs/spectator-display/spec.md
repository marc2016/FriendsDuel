# spectator-display

## ADDED Requirements

### Requirement: Zwischenstand auf Podesten
Nach jedem Spiel SHALL jeder Bildschirm, der das Ende gesehen hat, sechs Sekunden lang den Zwischenstand zeigen: beide Teams auf Podesten, deren Höhe ihren Punkten entspricht, und das nächste Spiel auf der Wand. Danach SHALL die Ansage folgen. Die Knöpfe der Pause MUST sofort da sein.

#### Scenario: Ein Spiel endet
- **WHEN** ein Spiel mit 50 zu 30 Punkten endet und ein weiteres folgt
- **THEN** steht das Podest von Rot ganz oben und das von Blau auf drei Fünfteln der Höhe
- **AND** nach sechs Sekunden erscheint die Ansage des nächsten Spiels

#### Scenario: Der Bildschirm kommt später dazu
- **WHEN** ein Bildschirm die Seite in der Pause neu lädt
- **THEN** zeigt er gleich die Ansage

### Requirement: Siegerehrung im Studio
Am Ende des Abends SHALL die Wand das Ergebnis zeigen. Die Sieger SHALL in der Mitte auf einer goldenen Bühne jubeln, das andere Team auf seiner Seite stehen. Bei Gleichstand SHALL jedes Team auf seiner Seite stehen. Knöpfe SHALL auf dem eigenen Bildschirm in der Leiste unten stehen.

#### Scenario: Rot gewinnt
- **WHEN** der Abend mit einem Sieg von Rot endet
- **THEN** steht „Rot gewinnt“ mit dem Endstand auf der Wand
- **AND** Rot steht auf der goldenen Bühne und Blau rechts daneben

#### Scenario: Gleichstand
- **WHEN** der Abend unentschieden endet
- **THEN** steht „Unentschieden“ auf der Wand
- **AND** kein Team steht auf der goldenen Bühne
