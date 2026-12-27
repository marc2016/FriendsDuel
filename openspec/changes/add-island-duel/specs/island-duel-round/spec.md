## ADDED Requirements

### Requirement: Rundentyp Insel-Duell
Das System SHALL den Rundentyp „Insel-Duell“ für zwei Teams anbieten. Einstellbar SHALL sein: höchstens 4 bis 25 Runden (Vorgabe 12), 5 bis 20 Siegpunkte zum Gewinnen (Vorgabe 8), 15 bis 120 Sekunden Bauzeit je Runde (Vorgabe 40) und 1 bis 100 Punkte für den Sieg (Vorgabe 20).

#### Scenario: Vorgaben
- **WHEN** der Raum-Admin ein Insel-Duell hinzufügt
- **THEN** dauert es höchstens 12 Runden, endet bei 8 Siegpunkten und bringt 20 Punkte

#### Scenario: Unzulässige Einstellung
- **WHEN** der Raum-Admin 3 Runden einstellt
- **THEN** lehnt das System das mit einer deutschen Meldung ab

### Requirement: Insel
Die Insel SHALL aus 17 sechseckigen Feldern bestehen. Jedes Feld SHALL Holz, Lehm, Korn oder Stein liefern und eine Zahl von 1 bis 6 tragen. Jeder Rohstoff SHALL auf vier oder fünf Feldern vorkommen. Benachbarte Felder SHALL nie dieselbe Zahl tragen.

#### Scenario: Austeilen
- **WHEN** ein Insel-Duell beginnt
- **THEN** ist die Insel neu gemischt
- **AND** keine zwei Nachbarfelder tragen dieselbe Zahl

### Requirement: Gründung
Jedes Team SHALL mit zwei Dörfern, 2 Holz und 2 Lehm beginnen. Das Team, das anfängt, SHALL das erste und das letzte Dorf setzen. Zwischen zwei Dörfern oder Burgen SHALL immer mindestens eine freie Ecke liegen. Wer 25 Sekunden lang nichts wählt, SHALL eine gute Ecke bekommen.

#### Scenario: Reihenfolge
- **GIVEN** Team Rot fängt an
- **WHEN** die Dörfer gegründet werden
- **THEN** setzt erst Rot eines, dann Blau zwei, dann Rot eines

#### Scenario: Zu nah
- **GIVEN** auf der Nachbarecke steht schon ein Dorf
- **WHEN** Anna dort eines setzen will
- **THEN** lehnt das System das ab

#### Scenario: Zeit abgelaufen
- **GIVEN** Anna soll ein Dorf setzen
- **WHEN** ihre Zeit abläuft
- **THEN** steht ein Dorf ihres Teams an drei Feldern

### Requirement: Ernte
Zu Beginn jeder Runde SHALL ein Bauender für alle würfeln, die Teams abwechselnd, nach 8 Sekunden von selbst. Jedes Feld, dessen Zahl ein Würfel zeigt, SHALL jedem Dorf an seinen Ecken eine Karte und jeder Burg zwei bringen, bei einem Pasch doppelt so viele. Ein Team ohne Ernte SHALL eine Karte des Rohstoffs bekommen, von dem es am wenigsten hat, bei Gleichstand den ersten in der Reihenfolge Holz, Lehm, Korn, Stein.

#### Scenario: Pasch
- **GIVEN** ein Dorf von Rot steht an einem Feld mit der Zahl 4
- **WHEN** zwei Vieren fallen
- **THEN** bekommt Rot zwei Karten von diesem Feld

#### Scenario: Trost
- **GIVEN** kein Haus von Blau steht an einem gewürfelten Feld, und Blau hat Holz und Lehm, aber weder Korn noch Stein
- **WHEN** die Ernte verteilt wird
- **THEN** bekommt Blau ein Korn

### Requirement: Bauen
Nach der Ernte SHALL je Team ein Spieler aus dem gemeinsamen Vorrat bauen, beide Teams gleichzeitig. Ein Weg SHALL 1 Holz und 1 Lehm kosten, ein Dorf dazu 1 Korn, eine Burg 2 Korn und 2 Stein. Wege SHALL an ein eigenes Haus oder einen eigenen Weg anschließen, aber nicht an einem Haus des anderen Teams vorbeiführen. Dörfer SHALL an einem eigenen Weg stehen, Burgen aus eigenen Dörfern entstehen. Die Spieler eines Teams SHALL sich beim Bauen reihum abwechseln; wer allein im Team ist, baut jede Runde.

#### Scenario: Weg bauen
- **GIVEN** Rot hat 2 Holz, 2 Lehm und ein Dorf
- **WHEN** Anna einen Weg an das Dorf baut
- **THEN** steht der Weg dort, und Rot hat noch 1 Holz und 1 Lehm

#### Scenario: Zu wenig Vorrat
- **GIVEN** Rot hat nur 1 Stein
- **WHEN** Anna eine Burg bauen will
- **THEN** sagt das System, dass der Vorrat nicht reicht

#### Scenario: Der Nächste baut
- **GIVEN** in Runde 1 hat Anna für Rot gebaut
- **WHEN** Runde 2 beginnt
- **THEN** baut Ben für Rot

### Requirement: Tauschen
Der Bauende SHALL drei gleiche Rohstoffe gegen einen anderen tauschen können.

#### Scenario: Tausch
- **GIVEN** Rot hat 4 Holz
- **WHEN** Anna Holz gegen Stein tauscht
- **THEN** hat Rot 1 Holz und 1 Stein

### Requirement: Ende der Bauzeit
Die Runde SHALL weitergehen, sobald beide Teams fertig sind oder die Bauzeit abläuft. Ein Team, das weder bauen noch tauschen kann, SHALL als fertig gelten.

#### Scenario: Nichts möglich
- **GIVEN** Rot hat 1 Holz, 1 Korn und 1 Stein
- **WHEN** die Bauzeit beginnt
- **THEN** wartet niemand auf Rot

### Requirement: Tipps
Wer in seinem Team gerade nicht baut, SHALL bei der Gründung und in der Bauzeit einen Bauplatz als Tipp zeigen können, bis das eigene Team fertig ist, auch einen, den der Vorrat noch nicht bezahlt. Tipps SHALL nur das eigene Team sehen, nie der Fernseher. Ein Tipp SHALL verschwinden, wenn der Platz nicht mehr frei ist.

#### Scenario: Tipp für den Bauenden
- **GIVEN** Anna baut für Rot
- **WHEN** Ben auf einen Bauplatz tippt
- **THEN** sieht Anna dort Bens Namen
- **BUT** Team Blau und der Fernseher sehen ihn nicht

### Requirement: Wertung
Ein Dorf SHALL 1 Siegpunkt zählen, eine Burg 2, die längste Straße ab 4 Wegen 2. Bei gleich langen Straßen SHALL sie behalten, wer sie schon hat. Ein Haus des anderen Teams SHALL eine Straße unterbrechen. Hat ein Team am Ende einer Bauzeit genug Siegpunkte oder ist die letzte Runde vorbei, SHALL das Team mit mehr Siegpunkten die Punkte bekommen, bei Gleichstand beide. Ein Team ohne Spieler SHALL keine Punkte bekommen, auch wenn es vorn liegt.

#### Scenario: Sieg
- **GIVEN** Rot hat 8 Siegpunkte und Blau 5
- **WHEN** die Bauzeit endet
- **THEN** ist das Duell vorbei, und Rot bekommt 20 Punkte

#### Scenario: Gleich lange Straße
- **GIVEN** Rot hat die längste Straße mit 4 Wegen
- **WHEN** Blau auch 4 Wege in einer Reihe hat
- **THEN** behält Rot die Siegpunkte dafür

#### Scenario: Straße durchtrennt
- **GIVEN** eine Straße von Rot führt über eine freie Ecke
- **WHEN** Blau dort ein Dorf baut
- **THEN** zählt nur noch das längere Stück

### Requirement: Entfernte Spieler
Wird ein Spieler entfernt, SHALL der nächste seines Teams für ihn bauen. Hat ein Team niemanden mehr, SHALL das andere ohne Warten weiterspielen.

#### Scenario: Der Bauende geht
- **GIVEN** Anna baut für Rot
- **WHEN** der Raum-Admin sie entfernt
- **THEN** baut Ben weiter

### Requirement: Bots
Bots SHALL gründen, würfeln, bauen und tauschen wie Spieler. Stärkere Bots SHALL öfter den besten Platz wählen.

#### Scenario: Allein gegen einen Bot
- **GIVEN** Team Blau besteht nur aus einem Bot
- **WHEN** ein Insel-Duell läuft
- **THEN** baut der Bot Schritt für Schritt nach denselben Regeln

### Requirement: Sichten
Der Fernseher SHALL die ganze Insel, die Würfel, wer baut, und je Team Siegpunkte und Vorrat zeigen, ohne Bedienung. Handy und Rechner SHALL die ganze Insel, den eigenen Vorrat und die eigenen Knöpfe zeigen, am Handy ohne Scrollen. Bauplätze SHALL erst erscheinen, wenn gewählt ist, was gebaut wird; bei der Gründung sofort.

#### Scenario: Bauplätze
- **GIVEN** Anna baut
- **WHEN** sie „Weg“ wählt
- **THEN** leuchten nur die Plätze für Wege
