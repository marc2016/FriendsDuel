# Spec Delta

## MODIFIED Requirements

### Requirement: Zwei Teams je Raum
Das System SHALL in jedem Raum genau zwei Teams führen, die durch Name und Farbe überall eindeutig unterscheidbar sind. Jeder Spieler gehört zu genau einem Team.

#### Scenario: Teams in der Lobby
- **GIVEN** ein Raum in der Lobby mit Spielern in beiden Teams
- **WHEN** ein Teilnehmer die Lobby ansieht
- **THEN** sieht er beide Teams als Podeste mit Name und Farbe
- **AND** auf jedem Podest stehen die Figuren der zugehörigen Spieler mit ihren Spitznamen

## ADDED Requirements

### Requirement: Team-Podeste auf dem Handy
Das System SHALL auf dem Handy eines Spielers in Lobby, Spiel, Rundenpause und Ergebnis das Podest seines eigenen Teams mit den Figuren seiner Mitspieler zeigen. In der Lobby SHALL es größer und vor dem anderen Podest stehen. Ein Podest SHALL bei abwesenden Spielern erkennen lassen, dass sie abwesend sind, und bis zu 12 Figuren ohne waagerechtes Scrollen fassen.

#### Scenario: Eigenes Podest im Blick
- **GIVEN** ein Spieler in Team Blau ist in der Lobby
- **WHEN** er auf sein Handy schaut
- **THEN** steht das Podest von Team Blau mit seiner Figur groß vor dem Podest von Team Rot

#### Scenario: Podest während der Runde
- **GIVEN** eine laufende Runde
- **WHEN** ein Spieler auf sein Handy schaut
- **THEN** sieht er das Podest seines Teams mit den Figuren seiner Mitspieler
- **AND** Inhalt der Runde und Eingaben bleiben vollständig bedienbar

#### Scenario: Abwesender Mitspieler
- **GIVEN** ein Spieler in Team Rot hat die Verbindung verloren
- **WHEN** ein Mitspieler auf das Podest von Team Rot schaut
- **THEN** ist die Figur des getrennten Spielers als abwesend erkennbar

#### Scenario: Volles Team auf kleinem Handy
- **GIVEN** ein Team mit 11 Spielern und ein Handy mit 360 × 640 Bildpunkten
- **WHEN** ein Spieler dieses Teams die Lobby ansieht
- **THEN** stehen alle 11 Figuren mit Spitznamen auf dem Podest
- **AND** die Seite scrollt nicht waagerecht

### Requirement: Lobby als Showbühne
Das System SHALL die Lobby als Bühne mit beiden Team-Podesten, Scheinwerfern und einer LED-Wand mit Raum-Code zeigen. Die Bedienung der Lobby (Teamwechsel, Abend starten, Raum verlassen, Zugang zum Einstellungsmenü des Raum-Admins) SHALL erhalten bleiben; die Podeste SHALL keine Bedienelemente für andere Spieler tragen.

#### Scenario: Lobby mit Podesten
- **GIVEN** ein Raum in der Lobby mit Spielern in beiden Teams
- **WHEN** ein Spieler die Lobby ansieht
- **THEN** sieht er Raum-Code, beide Podeste mit Figuren und die Playlist
- **AND** er kann zum anderen Team wechseln und den Raum verlassen

#### Scenario: Raum-Admin auf der Bühne
- **GIVEN** der Raum-Admin ist in der Lobby
- **WHEN** er auf die Podeste schaut
- **THEN** trägt keine Figur Knöpfe zum Verschieben oder Entfernen
- **BUT** er kann den Abend starten und das Einstellungsmenü öffnen
