# Spec Delta

## Purpose

Die Quiztorte ist ein Rundentyp, in dem zwei Teams Fragen aus gewählten Themen beantworten und für jedes Thema ein Tortenstück sammeln.

Begriffe: Ein **Thema** ist ein Gebiet mit eigenen Fragen. Die **Torte** eines Teams hat für jedes gespielte Thema ein **Stück**. Der **Wähler** ist der Spieler, der für sein Team das Thema aussucht. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk; Rot beginnt.

## ADDED Requirements

### Requirement: Katalog der Fragen
Das System SHALL mit mindestens 1.000 Fragen in mindestens 15 Themen starten, darunter Star Trek, Star Wars, Stargate und Technik & Computer. Jede Frage SHALL eine richtige und drei falsche Antworten haben. Abgeschaltete, unvollständige oder unlesbare Fragen SHALL das System nie stellen. Hat der Katalog weniger als drei Themen mit Fragen, SHALL das Spiel nicht angeboten werden.

#### Scenario: Frage mit doppelter Antwort
- **GIVEN** eine Frage im Katalog hat zweimal dieselbe Antwort
- **WHEN** eine Runde läuft
- **THEN** kommt diese Frage nicht vor

#### Scenario: Zu wenige Themen
- **GIVEN** nur zwei Themen haben eingeschaltete Fragen
- **WHEN** der Raum-Admin die Playlist bearbeitet
- **THEN** wird die Quiztorte nicht angeboten

### Requirement: Einstellungen der Quiztorte
Das System SHALL je Playlist-Eintrag die Zahl der Fragen (Standard 12, gerade, 4 bis 20), ob die Spieler über die Themen abstimmen (Standard ja), die Themen, die Schwierigkeit (Standard gemischt), die Sekunden zum Antworten (Standard 20, 10 bis 90) und die Punkte je Frage (Standard 10, 1 bis 100) führen und andere Werte ablehnen. Ohne Abstimmung SHALL der Raum-Admin drei bis sechs Themen festlegen. Mit Abstimmung SHALL er die Themen zur Wahl auf mindestens drei einschränken können; ohne Einschränkung stehen alle zur Wahl.

#### Scenario: Zu wenige feste Themen
- **GIVEN** die Abstimmung ist ausgeschaltet
- **WHEN** der Raum-Admin nur zwei Themen festlegen will
- **THEN** wird das mit einer Meldung abgelehnt

#### Scenario: Feste Themen
- **GIVEN** der Raum-Admin hat Star Trek, Stargate und Musik festgelegt
- **WHEN** die Runde beginnt
- **THEN** hat jede Torte genau diese drei Stücke
- **AND** es gibt keine Abstimmung

### Requirement: Abstimmung über die Themen
Stimmen die Spieler ab, SHALL jeder 40 Sekunden lang bis zu drei Themen wünschen, Wünsche zurücknehmen und sich fertig melden können. Alle SHALL die Zahl der Wünsche je Thema sehen. Sind alle fertig oder ist die Zeit um, SHALL die Torte aus den sechs Themen mit den meisten Wünschen bestehen; unter gleich beliebten SHALL das Los entscheiden. Stehen weniger als sechs zur Wahl, SHALL sie aus allen bestehen. Stehen nur drei Themen zur Wahl, SHALL die Abstimmung entfallen.

#### Scenario: Die beliebtesten Themen
- **GIVEN** Stargate hat zwei Wünsche und fünf andere Themen haben je einen
- **WHEN** alle fertig sind
- **THEN** besteht die Torte aus diesen sechs Themen

#### Scenario: Vierter Wunsch
- **GIVEN** Anna hat drei Themen gewünscht
- **WHEN** sie ein viertes wünschen will
- **THEN** wird das abgelehnt

#### Scenario: Niemand wünscht etwas
- **WHEN** die Zeit ohne einen Wunsch abläuft
- **THEN** besteht die Torte aus sechs ausgelosten Themen

### Requirement: Themenwahl des Teams am Zug
Die Teams SHALL abwechselnd am Zug sein, das erste wird ausgelost. In jedem Team SHALL reihum ein anderer Spieler der Wähler sein; gehen Spieler, darf sich die Reihenfolge verschieben. Er SHALL 20 Sekunden lang ein Thema wählen können, dessen Stück der eigenen Torte fehlt. Danach SHALL das Los eines davon bestimmen.

#### Scenario: Thema schon in der Torte
- **GIVEN** Rot hat das Stück Star Trek
- **WHEN** Anna für Rot Star Trek wählen will
- **THEN** wird das abgelehnt

#### Scenario: Ein anderer will wählen
- **GIVEN** Anna ist die Wählerin
- **WHEN** Ben oder Carla ein Thema wählen will
- **THEN** wird das abgelehnt

#### Scenario: Anna wählt nicht
- **WHEN** die 20 Sekunden ohne Wahl ablaufen
- **THEN** kommt eine Frage aus einem ausgelosten Thema, das Rot fehlt

### Requirement: Antworten im Team
Das System SHALL allen Spielern dieselbe Frage mit vier Antworten in derselben Reihenfolge zeigen. Die erste Antwort eines Spielers SHALL gelten, ändern kann er sie nicht. Die Antworten des eigenen Teams SHALL er sofort sehen. Haben alle geantwortet oder ist die Zeit um, SHALL je Team die Antwort mit den meisten Stimmen gelten, bei Gleichstand die mit der frühesten Stimme. In einer Runde SHALL keine Frage zweimal vorkommen, solange das Thema noch andere hat.

#### Scenario: Gleichstand im Team
- **GIVEN** Anna hat zuerst „Voyager“ gewählt, danach Ben „Defiant“
- **WHEN** alle geantwortet haben
- **THEN** gilt für Rot „Voyager“

#### Scenario: Zweite Antwort
- **GIVEN** Anna hat „Voyager“ gewählt
- **WHEN** sie danach „Defiant“ wählen will
- **THEN** wird das abgelehnt

#### Scenario: Niemand antwortet
- **WHEN** die Zeit abläuft und niemand aus Blau geantwortet hat
- **THEN** zählt das für Blau als falsch

### Requirement: Stücke und Punkte
Liegt das Team am Zug richtig, SHALL es das Stück und die eingestellten Punkte bekommen. Liegt das andere Team richtig, SHALL es die halben Punkte bekommen, aufgerundet, und zusätzlich das Stück, wenn das Team am Zug falsch lag und ihm das Stück fehlt. Eine volle Torte SHALL zusätzlich das Doppelte der Punkte je Frage bringen.

#### Scenario: Beide richtig
- **GIVEN** Rot ist am Zug und eine Frage bringt 10 Punkte
- **WHEN** beide Teams richtig liegen
- **THEN** bekommt Rot das Stück und 10 Punkte
- **AND** Blau bekommt 5 Punkte
- **BUT** Blau bekommt kein Stück

#### Scenario: Blau schnappt sich das Stück
- **GIVEN** Rot ist am Zug und Blau fehlt das Stück
- **WHEN** Rot falsch und Blau richtig liegt
- **THEN** bekommt Blau das Stück und 5 Punkte

#### Scenario: Beide falsch
- **WHEN** beide Teams falsch liegen
- **THEN** bekommt niemand Punkte oder ein Stück

### Requirement: Ende der Runde
Die Runde SHALL nach der eingestellten Zahl der Fragen enden oder früher, sobald eine Torte voll ist. Hatte das andere Team dann einen Zug weniger, SHALL es diesen noch bekommen. Hat das gewählte Thema keine eingeschaltete Frage mehr, SHALL die Runde mit dem Punktestand bis dahin enden.

#### Scenario: Rot ist zuerst fertig
- **GIVEN** Rot hat begonnen
- **WHEN** Rot in seinem Zug die Torte füllt
- **THEN** ist Blau noch einmal am Zug
- **AND** danach endet die Runde

#### Scenario: Thema während der Runde abgeschaltet
- **GIVEN** der Super-Admin hat alle Fragen zu Musik abgeschaltet
- **WHEN** Anna Musik wählt
- **THEN** endet die Runde mit dem Punktestand bis dahin

### Requirement: Geheimhaltung
Das System SHALL die richtige Antwort erst bei der Auflösung an ein Gerät senden, auch an Zuschauer und an Sprachmodelle denkender Bots. Was ein Spieler gewählt hat, SHALL vorher nur sein eigenes Team erfahren; alle anderen und Zuschauer SHALL nur sehen, wer schon geantwortet hat.

#### Scenario: Mitlesen
- **GIVEN** eine Frage läuft
- **WHEN** jemand die Nachrichten an ein Gerät von Blau oder an den Fernseher mitliest
- **THEN** findet er weder die richtige Antwort noch die Wahl eines Spielers von Rot

### Requirement: Spieler gehen
Das System SHALL die Runde weiterspielen, wenn Spieler gehen. Geht der Wähler, SHALL ein anderer Spieler seines Teams wählen. Hat ein Team niemanden mehr, SHALL das andere dessen Züge übernehmen. Ist niemand mehr da, SHALL die Runde enden.

#### Scenario: Die Wählerin geht
- **GIVEN** Anna ist die Wählerin
- **WHEN** sie den Raum verlässt
- **THEN** wählt Ben das Thema

#### Scenario: Der Letzte, auf den alle warten
- **GIVEN** nur Dirk hat noch nicht geantwortet
- **WHEN** er den Raum verlässt
- **THEN** folgt sofort die Auflösung

#### Scenario: Das ganze Team am Zug geht
- **GIVEN** Rot ist am Zug
- **WHEN** Anna und Ben den Raum verlassen
- **THEN** wählt Blau ein Thema, das Blau fehlt

### Requirement: Bots
Bots SHALL Themen wünschen, als Wähler ein Thema wählen und Fragen beantworten. Bots nach Regeln SHALL um so öfter richtig liegen, je höher ihre Stufe ist.

#### Scenario: Ein Bot ist der Wähler
- **GIVEN** ein Bot ist der Wähler für Blau
- **WHEN** die Themenwahl beginnt
- **THEN** wählt er ein Thema, das Blau fehlt

#### Scenario: Denkender Bot ohne brauchbare Antwort
- **GIVEN** das Sprachmodell eines denkenden Bots antwortet nicht oder unbrauchbar
- **WHEN** seine Wartezeit um ist
- **THEN** spielt er nach den Regeln

### Requirement: Sichten
Der Fernseher SHALL Frage, Antworten und beide Torten zeigen. Die Geräte der Spieler SHALL Frage und Antworten zeigen, die Torten bei der Themenwahl und am Ende. Auf Handys ab 360 × 640 Punkten SHALL während der Runde nichts zu scrollen sein. Jede Torte SHALL ihre Stücke auch als Text für Vorleseprogramme nennen.

#### Scenario: Am Tisch
- **GIVEN** ein Fernseher zeigt den Raum
- **WHEN** eine Frage läuft
- **THEN** zeigt er die Frage, die vier Antworten und beide Torten
- **AND** jeder Spieler antwortet auf seinem Gerät

#### Scenario: Online ohne Fernseher
- **GIVEN** jeder sitzt am eigenen Gerät
- **WHEN** eine Frage läuft
- **THEN** zeigt jedes Gerät die Frage und die vier Antworten zum Antippen
