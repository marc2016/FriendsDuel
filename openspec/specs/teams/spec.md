# teams Specification

## Purpose

Teams ordnen die Spieler eines Raums in zwei gegnerische Mannschaften und legen fest, in welcher Reihenfolge die Spieler eines Teams an die Reihe kommen.

## Requirements

### Requirement: Zwei Teams je Raum
Das System SHALL in jedem Raum genau zwei Teams führen, die durch Name und Farbe überall eindeutig unterscheidbar sind. Jeder Spieler gehört zu genau einem Team.

#### Scenario: Teams in der Lobby
- **GIVEN** ein Raum in der Lobby mit Spielern in beiden Teams
- **WHEN** ein Teilnehmer die Lobby ansieht
- **THEN** sieht er beide Teams als Podeste mit Name und Farbe
- **AND** auf jedem Podest stehen die Figuren der zugehörigen Spieler mit ihren Spitznamen

### Requirement: Team wählen
Das System SHALL jeden Spieler beim Beitritt oder beim Eröffnen eines Raums ein Team wählen lassen und ihm in der Lobby erlauben, das Team zu wechseln.

#### Scenario: Teamwahl beim Beitritt
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher beitritt und dabei ein Team wählt
- **THEN** erscheint er für alle in diesem Team

#### Scenario: Teamwechsel in der Lobby
- **GIVEN** ein Spieler ist in einem Raum, der in der Lobby ist
- **WHEN** er das andere Team wählt
- **THEN** wechselt er das Team
- **AND** alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Teamwechsel während des Abends
- **GIVEN** in einem Raum läuft ein Abend
- **WHEN** ein Spieler versucht, selbst das Team zu wechseln
- **THEN** wird der Wechsel abgelehnt

### Requirement: Raum-Admin verschiebt Spieler
Das System SHALL dem Raum-Admin erlauben, einen Spieler in das andere Team zu verschieben, in der Lobby und in der Rundenpause. Ein während des Abends verschobener Spieler wird ans Ende der Reihenfolge seines neuen Teams gestellt.

#### Scenario: Teams in der Lobby ausgleichen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Spieler verschiebt
- **THEN** gehört dieser Spieler ab sofort zum anderen Team
- **AND** alle Teilnehmer sehen die neue Aufteilung

#### Scenario: Teams zwischen zwei Runden ausgleichen
- **GIVEN** ein Abend ist in der Rundenpause
- **WHEN** der Raum-Admin einen Spieler verschiebt
- **THEN** gehört dieser Spieler ab der nächsten Runde zum anderen Team
- **AND** er steht am Ende der Reihenfolge dieses Teams

#### Scenario: Verschieben mitten in einer Runde
- **GIVEN** eine Runde läuft
- **WHEN** der Raum-Admin versucht, einen Spieler zu verschieben
- **THEN** wird die Aktion abgelehnt
- **AND** er erhält den Hinweis, dass das erst nach der Runde möglich ist

### Requirement: Mindestbesetzung
Das System SHALL einen Abend nur starten lassen, wenn jedes Team mindestens einen verbundenen Spieler hat.

#### Scenario: Ein Team ist leer
- **GIVEN** ein Raum in der Lobby, in dem ein Team keinen verbundenen Spieler hat
- **WHEN** der Raum-Admin den Abend starten will
- **THEN** startet der Abend nicht
- **AND** der Raum-Admin sieht, welches Team noch Spieler braucht

### Requirement: Feste Reihenfolge im Team
Das System SHALL beim Start des Abends je Team eine Reihenfolge der Spieler festlegen und sie über den ganzen Abend beibehalten, damit Rundentypen reihum Spieler an die Reihe nehmen können. Die Reihenfolge ändert sich nur dadurch, dass Spieler hinzukommen, verschoben oder entfernt werden.

#### Scenario: Reihum durch die Runden
- **GIVEN** ein Team mit drei verbundenen Spielern und ein Rundentyp, der je Runde einen Spieler dieses Teams nach vorne holt
- **WHEN** drei Runden nacheinander gespielt werden
- **THEN** war jeder der drei Spieler genau einmal vorne

#### Scenario: Abwesender Spieler
- **GIVEN** der Spieler, der laut Reihenfolge an der Reihe wäre, ist nicht verbunden
- **WHEN** der Rundentyp den nächsten Spieler dieses Teams anfordert
- **THEN** wird der nächste verbundene Spieler desselben Teams genommen

### Requirement: Später Beitritt
Das System SHALL einem Besucher erlauben, auch während eines laufenden Abends beizutreten. Er wird ans Ende der Reihenfolge seines Teams gestellt und nimmt ab der nächsten Runde teil.

#### Scenario: Beitritt mitten in einer Runde
- **GIVEN** in einem Raum läuft eine Runde
- **WHEN** ein Besucher beitritt und ein Team wählt
- **THEN** sieht er das Spiel sofort mit
- **BUT** er kann in dieser Runde nicht handeln

#### Scenario: Teilnahme ab der nächsten Runde
- **GIVEN** ein Spieler ist während einer laufenden Runde beigetreten
- **WHEN** die nächste Runde beginnt
- **THEN** ist er regulärer Spieler seines Teams am Ende der Reihenfolge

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
