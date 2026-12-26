## ADDED Requirements

### Requirement: Rundentyp Schneeballschlacht
Das System SHALL den Rundentyp „Schneeballschlacht“ für zwei Teams anbieten. Einstellbar SHALL sein: Zeit von 30 bis 180 Sekunden (Vorgabe 90), Punkte für den Sieg von 1 bis 100 (Vorgabe 10) und ob es Riesenschneebälle gibt (Vorgabe ja).

#### Scenario: Vorgaben
- **WHEN** der Raum-Admin eine Schneeballschlacht hinzufügt
- **THEN** dauert sie 90 Sekunden, bringt 10 Punkte und hat Riesenschneebälle

### Requirement: Aufstellung
Das Feld SHALL rechteckig und 24 × 11 Meter groß sein. Ein Team SHALL links stehen, das andere rechts, die Spieler eines Teams nebeneinander. Der Zufall SHALL die Seiten bestimmen. Vor dem Start SHALL jeder Spieler 5 Sekunden lang lesen können, auf welcher Seite er steht. Alle SHALL gleichzeitig spielen.

#### Scenario: Seiten nach Zufall
- **WHEN** viele Schneeballschlachten beginnen
- **THEN** steht Rot mal links und mal rechts

### Requirement: Bewegung
Spieler SHALL sich mit 0,5 Metern je Sekunde und nur auf ihrer Seite hinter der eigenen Mauer bewegen. Beim Wurf und bis der eigene Ball gelandet, zerfallen oder aufgeschlagen ist, SHALL ein Spieler still stehen und nicht noch einmal werfen können.

#### Scenario: Gehen
- **WHEN** Anna 2 Sekunden lang geht
- **THEN** ist sie 1 Meter weiter

#### Scenario: Stillstehen
- **GIVEN** Annas Schneeball fliegt noch
- **WHEN** sie gehen, sich ducken oder werfen will
- **THEN** passiert nichts

### Requirement: Schneebälle
Jeder Spieler SHALL mit drei Schneebällen der Größe 2 beginnen und, Riesenschneebälle nicht mitgezählt, höchstens drei haben können. Er SHALL wählen können, welchen er als Nächstes wirft. Wer sich duckt, SHALL nur noch halb so hoch sein und einen neuen Ball formen, der alle 0,6 Sekunden um eine Größe bis höchstens 5 wächst. Wer aufsteht, SHALL ihn bekommen. Wer beim Formen getroffen wird, SHALL ihn verlieren.

#### Scenario: Formen
- **GIVEN** Anna hat zwei Schneebälle
- **WHEN** sie sich 1,9 Sekunden lang duckt und aufsteht
- **THEN** hat sie dazu einen Ball der Größe 3

#### Scenario: Geduckt
- **GIVEN** Carla duckt sich
- **WHEN** ein Ball in Kopfhöhe eines stehenden Spielers über sie fliegt
- **THEN** trifft er sie nicht

#### Scenario: Ball wählen
- **GIVEN** Anna hat Bälle der Größe 1 und 4
- **WHEN** sie den der Größe 4 wählt und wirft
- **THEN** bleibt ihr der Ball der Größe 1

#### Scenario: Volle Hände
- **GIVEN** Anna hat drei Schneebälle
- **WHEN** sie sich duckt und wieder aufsteht
- **THEN** hat sie weiter drei

### Requirement: Flug
Ein Schneeball SHALL einer Wurfparabel mit der Erdbeschleunigung von 9,81 m/s² ohne Luftwiderstand folgen. Der Spieler SHALL Richtung, Kraft und eine von zwei Wurfarten bestimmen, flach mit 12 oder hoch mit 50 Grad. Bots SHALL auch dazwischen werfen dürfen. Eigene Mitspieler und eigene Mauern SHALL ein Ball nicht treffen.

#### Scenario: Parabel
- **WHEN** Anna einen Schneeball wirft, der nichts trifft
- **THEN** ist er nach jeder Zeit dort, wo ihn der freie Wurf ohne Luft hinbringt

### Requirement: Zerfallen
Ein Schneeball der Größe 1, 2, 3, 4 oder 5 SHALL mit einer Wahrscheinlichkeit von 5, 10, 20, 35 oder 50 Prozent im Flug zerfallen, sofern er nicht vorher etwas trifft. Seine Reste SHALL senkrecht zu Boden fallen und nichts bewirken.

#### Scenario: Zerfallen
- **WHEN** Annas Ball vor Carla zerfällt
- **THEN** fallen die Reste senkrecht herunter
- **AND** Carla wird nicht eingefroren
- **AND** Anna bekommt keine Punkte

### Requirement: Treffer
Ein Treffer SHALL so viele Punkte bringen, wie der Ball groß ist, und den Getroffenen 0,6 Sekunden und dazu 0,5 Sekunden je Größe einfrieren. Eingefroren SHALL ein Spieler nichts tun können. Während des Einfrierens und 1,2 Sekunden danach SHALL ein weiterer Treffer nichts bewirken.

#### Scenario: Großer Treffer
- **WHEN** Anna Carla mit einem Ball der Größe 5 trifft
- **THEN** bekommt Anna 5 Punkte
- **AND** Carla ist 3,1 Sekunden lang eingefroren

#### Scenario: Schutz
- **GIVEN** Carla ist seit einer Sekunde aufgetaut
- **WHEN** ein Ball sie trifft
- **THEN** passiert ihr nichts, und niemand bekommt Punkte

### Requirement: Schneemauern
Vor jedem Team SHALL drei Mauern der Stärke 10 stehen, die 1 Meter hoch sind und gegnerische Bälle bis zu dieser Höhe aufhalten. Ein Treffer SHALL die Stärke um die Größe des Balls senken, und bei 0 SHALL die Mauer verschwinden.

#### Scenario: Hoch geworfen
- **WHEN** Annas Ball in 2 Metern Höhe über eine Mauer der Gegner fliegt
- **THEN** hält sie ihn nicht auf

#### Scenario: Mauer fällt
- **GIVEN** zwei Bälle der Größe 5 haben dieselbe Mauer getroffen
- **WHEN** ein dritter flacher Ball dorthin fliegt
- **THEN** hält ihn dort nichts mehr auf

### Requirement: Riesenschneebälle
Sind sie eingeschaltet, SHALL von Zeit zu Zeit zwischen den Teams ein Ballon mit einem Riesenschneeball aufsteigen. Wer ihn trifft, SHALL den Riesenschneeball bekommen, auch über drei Bälle hinaus. Er SHALL wie Größe 5 wirken und nie zerfallen.

#### Scenario: Ballon getroffen
- **WHEN** Anna den Ballon trifft
- **THEN** hat sie einen Riesenschneeball, und der Ballon ist weg

#### Scenario: Ausgeschaltet
- **GIVEN** Riesenschneebälle sind ausgeschaltet
- **WHEN** eine Runde gespielt wird
- **THEN** steigt kein Ballon auf

### Requirement: Wertung
Das Team mit dem höheren Durchschnitt an Punkten je Spieler SHALL die eingestellten Punkte bekommen. Bei Gleichstand SHALL beide Teams sie bekommen, ohne einen einzigen Treffer keines. Bälle, die am Ende der Zeit noch fliegen, SHALL nicht mehr zählen.

#### Scenario: Ungleich große Teams
- **GIVEN** Anna und Ben aus Team Rot haben zusammen 6 Punkte, Carla allein in Team Blau hat 4
- **WHEN** eine Runde um 10 Punkte endet
- **THEN** bekommt Blau 10 Punkte und Rot 0

#### Scenario: Niemand trifft
- **WHEN** die Runde ohne Treffer endet
- **THEN** bekommt kein Team Punkte

### Requirement: Bedienung online und am Tisch
Handy und Rechner SHALL das ganze Feld zeigen. Zurückziehen und Loslassen im Feld SHALL werfen, und beim Ziehen SHALL der Anfang der Flugbahn zu sehen sein. Am Handy SHALL ein Steuerknüppel gehen und ein gehaltener Knopf formen, am Rechner die Tasten WASD und die Leertaste. Der Fernseher SHALL das ganze Feld mit allen Spielern, Bällen und den Punkten beider Teams zeigen.

#### Scenario: Werfen am Handy
- **WHEN** Anna im Feld den Finger von den Gegnern wegzieht und loslässt
- **THEN** fliegt ihr gewählter Schneeball auf die Gegner zu

#### Scenario: Ohne Fernseher
- **GIVEN** alle spielen online am eigenen Gerät
- **WHEN** die Schneeballschlacht läuft
- **THEN** sieht jeder das ganze Feld und kann alles tun

### Requirement: Bots
Das System SHALL Bots mitspielen lassen, die gehen, formen und werfen. Eine höhere Stufe SHALL schneller werfen und öfter treffen.

#### Scenario: Schwerer Bot
- **WHEN** schwere Bots gegen leichte spielen
- **THEN** gewinnen die schweren meistens
