## ADDED Requirements

### Requirement: Reaktions- und Geschicklichkeitsspiele in 3D

Im 3D-Studio SHALL das System Reaktionsrunde, Blind-Stoppuhr, Farbfolge, Tipp-Rennen, Heiße Kartoffel, Stapelturm, Turmverteidigung und Konfetti-Bombe vollständig in 3D auf der Wand zeigen, von Beginn bis Ergebnis, auf der Zuschaueransicht und auf dem eigenen Bildschirm am PC. Was auf der Wand angeklickt wird, SHALL dort gezeichnet sein, wo es Klick und Tastatur annimmt.

#### Scenario: Signal der Reaktionsrunde

- **GIVEN** ein Durchgang der Reaktionsrunde läuft im 3D-Studio
- **WHEN** der Zeitpunkt des Signals erreicht ist
- **THEN** schlägt das Feld auf der Wand auf „JETZT!“ um
- **AND** vorher ist der Zeitpunkt nicht zu erkennen

#### Scenario: Stein im Stapelturm

- **GIVEN** ein Stein pendelt über dem Turm
- **WHEN** der Spieler am Zug ihn fallen lässt
- **THEN** liegt er dort, wo er auf der Wand zu sehen war

#### Scenario: Bauen in der Turmverteidigung am PC

- **GIVEN** ein Spieler hat am PC eine Kanone gewählt
- **WHEN** er auf einen Platz seines Felds klickt
- **THEN** steht dort die geplante Kanone, und der neue Weg der Monster ist zu sehen

#### Scenario: Reduzierte Bewegung

- **GIVEN** ein Gerät verlangt reduzierte Bewegung
- **WHEN** die Konfetti-Bombe hochgeht oder ein Team gewinnt
- **THEN** fliegt auf der Wand kein Konfetti

### Requirement: Geheimes bleibt in 3D geheim

Das 3D-Studio SHALL die Vorderseite der Konfetti-Bombe vor dem Ende der Runde nur dem Spieler an der Bombe zeigen und die Länge der Zündschnur der Heißen Kartoffel niemandem andeuten.

#### Scenario: Fernseher während der Entschärfung

- **GIVEN** ein Spieler steht an der Konfetti-Bombe
- **WHEN** der Fernseher das 3D-Studio zeigt
- **THEN** ist nur die Rückseite mit Uhr und Lampen zu sehen
