## ADDED Requirements

### Requirement: Zeichen-, Karten- und Inselspiele in 3D

Im Look 3D-Show SHALL das System Zeichnen & Raten, Stille Post, Kartengolf und Insel-Duell auf der Zuschaueransicht vollständig in 3D auf der Wand des Studios zeigen, von der ersten Aufgabe bis zum Ergebnis. Gezeigt SHALL nur werden, was die Zuschaueransicht auch sonst zeigt. Alles Gezeigte SHALL Screenreadern weiter als Text vorliegen.

#### Scenario: Zeichnung entsteht live

- **GIVEN** Zeichnen & Raten läuft im 3D-Studio
- **WHEN** der Zeichner einen Strich zieht
- **THEN** erscheint der Strich auf dem Blatt und der Stift folgt ihm

#### Scenario: Ball fällt ins Loch

- **GIVEN** Kartengolf läuft im 3D-Studio
- **WHEN** ein Ball das Loch erreicht
- **THEN** rollt er dorthin und verschwindet im Loch

#### Scenario: Dorf wird gebaut

- **GIVEN** Insel-Duell läuft im 3D-Studio
- **WHEN** ein Team ein Dorf setzt
- **THEN** steht das Dorf in der Farbe des Teams an dieser Ecke der Insel

#### Scenario: Kette wird aufgedeckt

- **GIVEN** Stille Post zeigt eine Kette im 3D-Studio
- **WHEN** der nächste Schritt aufgedeckt wird
- **THEN** kommt seine Karte mit Zeichnung oder Text dazu

#### Scenario: Reduzierte Bewegung

- **GIVEN** ein Gerät verlangt reduzierte Bewegung
- **WHEN** eines dieser Spiele läuft
- **THEN** ändert sich das Bild ohne Rollen, Flug und Konfetti

### Requirement: Spielfeld am eigenen Bildschirm

Auf dem eigenen Bildschirm eines Spielers an PC oder Tablet SHALL das Spielfeld dieser Spiele in 3D genau dort stehen, wo die Seite es bedienbar macht. Texte, Karten, Eingaben und Knöpfe daneben SHALL sichtbar und bedienbar bleiben. Die eigene Zeichenfläche SHALL die Seite selbst zeichnen.

#### Scenario: Feld antippen

- **GIVEN** ein Spieler ist am PC im Kartengolf am Zug
- **WHEN** er ein mögliches Ziel auf dem Platz antippt
- **THEN** rollt sein Ball auf genau dieses Feld

#### Scenario: Selbst zeichnen

- **GIVEN** ein Spieler zeichnet am PC
- **WHEN** er einen Strich zieht
- **THEN** folgt der Strich der Maus ohne Umweg über die 3D-Show
