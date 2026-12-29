## ADDED Requirements

### Requirement: Studio in 3D auf großen Bildschirmen

Im Look 3D-Show SHALL das System während einer Runde im Studio und bei der Ankündigung des nächsten Spiels das Fernsehstudio in 3D zeigen, auf der Zuschaueransicht ebenso wie auf dem eigenen Bildschirm eines Spielers an PC oder Tablet: die LED-Wand, beide Teams an ihren Pulten mit Namen und Punkten, die Lampen fertiger Spieler, das Licht auf dem Spieler am Zug, Moderator und Publikum. Als groß SHALL ein Bildschirm ab 768 Bildpunkten Breite und 480 Bildpunkten Höhe gelten; alle kleineren, also Handys und schmale Tablets im Hochformat, SHALL Trickfilm zeigen. Zeichen eines Namens, die der Schrift der 3D-Show fehlen, etwa Emojis, dürfen am Pult fehlen. Knöpfe, Textfelder und Zeitanzeige SHALL bedienbar bleiben. Alles Gezeigte SHALL Screenreadern weiter als Text vorliegen.

#### Scenario: Fernseher zeigt eine Runde

- **GIVEN** ein Raum hat den Look 3D-Show
- **AND** ein Fernseher zeigt die Zuschaueransicht
- **WHEN** eine Runde beginnt
- **THEN** zeigt der Fernseher das Studio in 3D mit beiden Teams und ihren Punkten

#### Scenario: Ankündigung des nächsten Spiels

- **GIVEN** ein Raum hat den Look 3D-Show
- **AND** das nächste Spiel ist angekündigt
- **WHEN** ein Spieler sich bereit meldet
- **THEN** leuchtet im 3D-Studio die Lampe an seinem Platz
- **AND** die Ankündigung steht auf der Wand

#### Scenario: Handy bleibt bei Trickfilm

- **GIVEN** ein Raum hat den Look 3D-Show
- **WHEN** ein Mitspieler ihn auf dem Handy sieht
- **THEN** zeigt das Handy den Look Trickfilm

#### Scenario: Reduzierte Bewegung

- **GIVEN** ein Gerät verlangt reduzierte Bewegung
- **WHEN** es das 3D-Studio zeigt
- **THEN** ändert sich alles ohne Flug, Drehung und Blitz

### Requirement: Umfragebrett in 3D

Im 3D-Studio SHALL das Umfragebrett vollständig in 3D auf der Wand stehen: Frage, Duell, Phase, Plätze mit aufgedeckten Antworten und Punkten, letzte Antwort, Strikes, Topf und Punkte der Runde. Verdeckte Antworten SHALL es nicht zeigen.

#### Scenario: Antwort wird aufgedeckt

- **GIVEN** das Umfragebrett läuft im 3D-Studio
- **WHEN** eine Antwort auf dem Brett getroffen wird
- **THEN** dreht sich ihr Platz um und zeigt Antwort und Punkte
- **AND** der Topf zählt hoch

#### Scenario: Verdeckte Antwort

- **GIVEN** eine Antwort ist noch nicht aufgedeckt
- **WHEN** das Umfragebrett im 3D-Studio zu sehen ist
- **THEN** zeigt ihr Platz nur seine Nummer, weder Antwort noch Punkte

#### Scenario: Strike

- **GIVEN** ein Team spielt am Brett
- **WHEN** es eine falsche Antwort gibt
- **THEN** erscheinen für kurze Zeit so viele große Kreuze, wie das Team Strikes hat

#### Scenario: Seite wird neu geladen

- **GIVEN** auf dem Brett sind Antworten aufgedeckt
- **WHEN** der Bildschirm neu geladen wird
- **THEN** stehen sie sofort offen da, ohne Drehung und ohne Kreuze

### Requirement: Andere Spiele auf der Wand

Ein Spiel, das es in 3D noch nicht gibt, SHALL mit seiner Trickfilm-Zeichnung auf der Wand des 3D-Studios stehen und spielbar sein.

#### Scenario: Spiel ohne 3D-Zeichnung

- **GIVEN** ein Raum hat den Look 3D-Show
- **WHEN** ein Spiel ohne 3D-Zeichnung läuft
- **THEN** steht seine Zeichnung aus Trickfilm auf der Wand des 3D-Studios

### Requirement: Rückfall auf Trickfilm

Kann ein Gerät die 3D-Show nicht starten oder bricht sie ab, SHALL es Trickfilm zeigen, ohne dass das Spiel stockt. Bis die 3D-Show bereit ist, SHALL ebenfalls Trickfilm zu sehen sein.

#### Scenario: Gerät ohne WebGL 2

- **GIVEN** ein Browser ohne WebGL 2
- **WHEN** er einen Raum im Look 3D-Show zeigt
- **THEN** zeigt er das Studio in Trickfilm

#### Scenario: 3D-Show lädt noch oder startet nicht

- **GIVEN** ein Fernseher zeigt einen Raum im Look 3D-Show
- **WHEN** die 3D-Show noch lädt oder nicht startet
- **THEN** zeigt er das Studio in Trickfilm

#### Scenario: Abbruch in einer Runde

- **GIVEN** eine Runde läuft im 3D-Studio
- **WHEN** die 3D-Show auf diesem Gerät abbricht
- **THEN** zeigt es dieselbe Runde in Trickfilm weiter

### Requirement: Bildrate messen

Das System SHALL auf Wunsch über die Adresse der Seite anzeigen, wie viele Bilder je Sekunde die 3D-Show auf diesem Gerät schafft.

#### Scenario: Bildrate anzeigen

- **GIVEN** die Adresse der Seite enthält `?bildrate`
- **WHEN** das 3D-Studio zu sehen ist
- **THEN** steht am oberen Rand die Bildrate
