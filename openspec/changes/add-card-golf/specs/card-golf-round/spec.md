## ADDED Requirements

### Requirement: Rundentyp Kartengolf
Das System SHALL den Rundentyp „Kartengolf“ anbieten, in dem alle Spieler gleichzeitig dieselbe Bahn mit je einem eigenen Ball spielen. Einstellbar SHALL sein: 1 bis 9 Löcher (Vorgabe 5), 30 bis 180 Sekunden je Loch (Vorgabe 75) und 1 bis 100 Punkte je Loch (Vorgabe 10).

#### Scenario: Vorgaben
- **WHEN** der Raum-Admin ein Kartengolf hinzufügt
- **THEN** hat es 5 Löcher zu je 75 Sekunden und 10 Punkten

#### Scenario: Zu viele Löcher
- **WHEN** der Raum-Admin 10 Löcher einstellt
- **THEN** lehnt das System das ab und nennt die Grenzen

### Requirement: Bahn
Eine Bahn SHALL aus 9 × 11 Feldern bestehen, jedes Fairway, Rough, Bunker oder Grün, mit einem Abschlag und einem Loch. In einer Runde SHALL keine Bahn zweimal vorkommen. Keine Karte SHALL vom Abschlag direkt ins Loch reichen.

#### Scenario: Verschiedene Bahnen
- **WHEN** eine Runde mit 9 Löchern beginnt
- **THEN** sind es 9 verschiedene Bahnen

### Requirement: Karten
Jeder Spieler SHALL fünf Karten mit den Zahlen 1 bis 6 bekommen, zusammen immer 15 und keine Zahl öfter als zweimal. Eine gespielte Karte SHALL weg sein. Neue Karten SHALL es erst geben, wenn alle fünf gespielt sind. Übrige Karten SHALL der Spieler zum nächsten Loch mitnehmen.

#### Scenario: Haushalten
- **GIVEN** Anna hat nach dem ersten Loch noch zwei Karten
- **WHEN** das zweite Loch beginnt
- **THEN** hat sie dieselben zwei Karten

#### Scenario: Neue Karten
- **GIVEN** Anna hat noch eine Karte
- **WHEN** sie sie spielt
- **THEN** bekommt sie fünf neue

### Requirement: Schlag
Ein Schlag SHALL eine Karte kosten und den Ball gerade oder schräg bewegen: vom Fairway genau so viele Felder wie die Zahl, aus dem Rough eines weniger, aber mindestens eines, aus dem Bunker die Hälfte, aufgerundet, und auf dem Grün jede Weite bis zur Zahl. Jede Karte SHALL den Ball stattdessen auch um ein Feld bewegen können. Die Bahn SHALL der Ball nie verlassen.

#### Scenario: Aus dem Bunker
- **GIVEN** Annas Ball liegt im Bunker
- **WHEN** sie eine 5 wählt
- **THEN** kann sie 3 Felder weit spielen
- **AND** 1 Feld weit
- **BUT** nicht 5

#### Scenario: Außer Reichweite
- **WHEN** ein Gerät ein Feld nennt, das die Karte nicht erreicht
- **THEN** lehnt das System den Schlag ab, und die Karte bleibt

### Requirement: Ende eines Lochs
Wer das Loch genau trifft, SHALL fertig sein. Wer nach vier Schlägen über Par nicht im Loch ist, SHALL den Ball aufheben. Nach Ablauf der Zeit SHALL jeder, der noch spielt, mit dieser höchsten Schlagzahl gewertet werden. Sind alle fertig, SHALL das Loch sofort gewertet werden.

#### Scenario: Zeit abgelaufen
- **GIVEN** die Bahn hat Par 3, und Ben ist noch unterwegs
- **WHEN** die Zeit abläuft
- **THEN** zählt das Loch für ihn mit 7 Schlägen

#### Scenario: Spieler entfernt
- **GIVEN** nur Ben spielt noch
- **WHEN** der Raum-Admin ihn entfernt
- **THEN** wird das Loch ohne ihn gewertet

### Requirement: Wertung
Die Punkte eines Lochs SHALL das Team mit weniger Schlägen je Spieler bekommen, bei Gleichstand beide Teams.

#### Scenario: Ungleich große Teams
- **GIVEN** Rot brauchte 2 und 5 Schläge, Blau mit einem Spieler 3
- **WHEN** das Loch gewertet wird
- **THEN** bekommt Blau die Punkte

### Requirement: Sichten
Fernseher und Geräte der Spieler SHALL die Bahn, alle Bälle, die Schläge und die Zahl der übrigen Karten jedes Spielers zeigen. Welche Karten jemand hat, SHALL nur er selbst sehen. Am Handy SHALL im Spiel nichts gescrollt werden müssen.

#### Scenario: Geheime Karten
- **WHEN** ein Fernseher zuschaut
- **THEN** zeigt er, dass Anna 3 Karten hat
- **BUT** nicht, welche

### Requirement: Bots
Bots SHALL mitspielen und je nach Stufe öfter oder seltener den besten Schlag finden.

#### Scenario: Stärke
- **WHEN** ein leichter und ein schwerer Bot viele Bahnen spielen
- **THEN** braucht der schwere im Schnitt weniger Schläge
