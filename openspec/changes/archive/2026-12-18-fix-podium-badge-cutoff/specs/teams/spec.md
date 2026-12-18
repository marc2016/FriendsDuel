## MODIFIED Requirements

### Requirement: Team-Podeste auf dem Handy
Das System SHALL auf dem Handy eines Spielers in Lobby, Spiel, Rundenpause und Ergebnis das Podest seines eigenen Teams mit den Figuren seiner Mitspieler zeigen. In der Lobby SHALL es größer und vor dem anderen Podest stehen. Ein Podest SHALL bei abwesenden Spielern erkennen lassen, dass sie abwesend sind, und bis zu 12 Figuren ohne waagerechtes Scrollen fassen. Kennzeichen unter einer Figur SHALL nie gekürzt erscheinen, sondern ganz oder als Symbol mit demselben zugänglichen Namen.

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

#### Scenario: Raum-Admin auf kleinem Handy
- **GIVEN** Team Rot besteht aus Anna, die Raum-Admin ist, und Ben, und Anna nutzt ein Handy mit 360 × 640 Bildpunkten
- **WHEN** während einer Runde das Podest von Team Rot zu sehen ist
- **THEN** steht unter Annas Figur „Raum-Admin“ ganz oder eine Krone mit dem zugänglichen Namen „Raum-Admin“
- **BUT** nicht „Rau…“ oder „Ra…“

#### Scenario: Spitzname ganz
- **GIVEN** Team Rot hat 2 Spieler, einer davon „Annabell“, und ein Handy mit 360 × 640 Bildpunkten
- **WHEN** während einer Runde das Podest von Team Rot zu sehen ist
- **THEN** steht „Annabell“ ganz unter der Figur
- **BUT** nicht „Ann…“

#### Scenario: Langer Spitzname im kleinen Team
- **GIVEN** Team Rot hat 4 Spieler, einer mit einem Spitznamen aus 20 Zeichen, und ein Handy mit 360 × 640 Bildpunkten
- **WHEN** das Podest von Team Rot zu sehen ist
- **THEN** steht der Spitzname ganz unter der Figur, wenn nötig auf zwei Zeilen

#### Scenario: Abwesend im vollen Team
- **GIVEN** ein Team mit 11 Spielern, von denen einer die Verbindung verloren hat, und ein Handy mit 360 × 640 Bildpunkten
- **WHEN** das Podest dieses Teams zu sehen ist
- **THEN** steht unter der Figur des getrennten Spielers „Abwesend“ ganz oder ein Symbol mit dem zugänglichen Namen „Abwesend“

#### Scenario: Jeder Look
- **GIVEN** ein Raum hat den Look Pixel, Primetime oder Comic-Pop, und der Raum-Admin nutzt ein Handy mit 360 × 640 Bildpunkten
- **WHEN** Lobby, Runde und Rundenpause sein Podest zeigen
- **THEN** ist kein Kennzeichen unter einer Figur mit „…“ gekürzt
