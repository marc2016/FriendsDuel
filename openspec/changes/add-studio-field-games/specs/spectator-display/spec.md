## ADDED Requirements

### Requirement: Spiele mit Spielfeld auf dem eigenen Bildschirm
Das System SHALL Spiele mit Spielfeld oder Bild auch den Spielern im Studio zeigen. Am PC SHALL die hohe Wand in der Mitte stehen, die Teams links und rechts davon auf einer Linie, ihre Punkte darüber. Auf dem Handy SHALL die Wand oben stehen, darunter die Punkte und die Bedienung. Mit vier Spielern SHALL auf 1366 × 768 nichts gescrollt werden müssen.

#### Scenario: Pixel-Schlangen am PC
- **GIVEN** Anna spielt an einem PC mit 1366 × 768 Bildpunkten
- **WHEN** Pixel-Schlangen läuft
- **THEN** steht das Feld auf der Wand zwischen Team Rot und Team Blau
- **AND** die Seite muss nicht gescrollt werden

#### Scenario: Pixel-Schlangen auf dem Handy
- **GIVEN** Ben spielt auf einem Handy
- **WHEN** Pixel-Schlangen läuft
- **THEN** steht das Steuerkreuz unter dem Feld und den Punkten

### Requirement: Bedienung der Spiele mit Spielfeld
Das System SHALL die Bedienung dieser Spiele am PC in der Leiste am unteren Rand zeigen. Auf der Wand SHALL nur bedient werden, was Teil des Bildes ist: das Zeichenblatt, der Bauplatz der Turmverteidigung, die Farbfelder der Farbfolge, das Reaktionsfeld, die Titelhilfe der Filmplakate und das Ziel eines Kartoffelwurfs.

#### Scenario: Zeichnen am PC
- **GIVEN** Anna ist die Zeichnerin und spielt an einem PC
- **WHEN** sie zeichnet
- **THEN** steht das Blatt auf der Wand
- **AND** Farben, Radierer und „Alles löschen“ stehen in der Leiste

### Requirement: Kamerafahrt zum Spielfeld
Das System SHALL die Kamera zu Beginn eines Spiels mit Spielfeld näher heranfahren und zur nächsten Ansage zurück. Bei reduzierter Bewegung SHALL das Bild ohne Fahrt wechseln.

#### Scenario: Reduzierte Bewegung
- **GIVEN** ein Gerät mit reduzierter Bewegung
- **WHEN** Turmverteidigung beginnt
- **THEN** steht die hohe Wand sofort da
