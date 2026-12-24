# Spec Delta

## Purpose

Der Zeitstrahl ist ein Rundentyp, in dem zwei Teams abwechselnd Ereignisse in der richtigen Reihenfolge auf einen gemeinsamen Zeitstrahl legen.

Begriffe: Eine **Karte** trägt ein Ereignis und ein Jahr. Eine **Lücke** ist ein Platz vor, zwischen oder nach den Karten auf dem Strahl. Ein **Tipp** ist die Lücke, die ein Spieler gewählt hat. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk; Rot beginnt.

## ADDED Requirements

### Requirement: Katalog der Karten
Das System SHALL mit mindestens 500 geprüften Karten in mehreren Paketen starten. Jede Karte SHALL Titel, Ereignis, Jahr, einen Satz zur Auflösung, eine Quelle und ein Bild haben. Abgeschaltete, unvollständige oder unlesbare Karten SHALL das System nie ausspielen.

#### Scenario: Karte ohne Quelle
- **GIVEN** eine Karte im Katalog hat keine Quelle
- **WHEN** eine Runde beginnt
- **THEN** kommt diese Karte nicht vor

#### Scenario: Keine Karten
- **WHEN** alle Karten abgeschaltet sind
- **THEN** wird der Zeitstrahl nicht angeboten

### Requirement: Einstellungen des Zeitstrahls
Das System SHALL je Playlist-Eintrag die Zahl der Karten (Standard 12, gerade, 4 bis 12), das Paket (Standard alle), die Sekunden zum Einordnen (Standard 30, 10 bis 120), die Sekunden zum Klauen (Standard 15, 5 bis 60), die Punkte je richtiger Karte (Standard 10, 1 bis 100) und die Punkte fürs Klauen (Standard 5, 1 bis 100) führen und andere Werte ablehnen.

#### Scenario: Ungerade Zahl der Karten
- **WHEN** der Raum-Admin 5 Karten einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Austeilen
Das System SHALL eine zusätzliche Karte offen auf den Strahl legen und die Teams danach abwechselnd je eine Karte einordnen lassen. Lange nicht gespielte Karten SHALL es bevorzugen und Karten mit fast gleichen Jahren meiden, solange genug andere da sind.

#### Scenario: Zu kleines Paket
- **GIVEN** das gewählte Paket hat weniger Karten als nötig
- **WHEN** die Runde beginnt
- **THEN** kommen die fehlenden Karten aus den anderen Paketen

### Requirement: Einordnen im Team
Das System SHALL jeden Spieler des Teams am Zug eine Lücke wählen, ändern und einloggen lassen. Alle SHALL die Tipps sehen. Sobald alle eingeloggt haben oder die Zeit um ist, SHALL die Lücke mit den meisten Tipps gelten, bei Gleichstand die mit dem frühesten Tipp. Auch nicht eingeloggte Tipps SHALL dann zählen.

#### Scenario: Gleichstand
- **GIVEN** Anna hat zuerst „vor 1969“ gewählt, danach Ben „nach 1969“
- **WHEN** beide eingeloggt haben
- **THEN** gilt „vor 1969“

#### Scenario: Das andere Team tippt nicht mit
- **GIVEN** Rot ist am Zug
- **WHEN** Carla eine Lücke wählen will
- **THEN** wird das abgelehnt

#### Scenario: Gleiches Jahr
- **GIVEN** auf dem Strahl liegt eine Karte von 1980
- **WHEN** Rot eine andere Karte von 1980 davor oder danach einordnet
- **THEN** ist beides richtig

### Requirement: Klauen
Liegt das Team am Zug falsch oder wählt niemand eine Lücke, SHALL das andere Team eine der übrigen Lücken wählen dürfen. Bleibt nur eine Lücke übrig oder hat das andere Team keine Spieler, SHALL das Klauen entfallen. Danach SHALL die Karte in jedem Fall an ihrem richtigen Platz liegen.

#### Scenario: Blau klaut
- **GIVEN** Rot hat eine falsche Lücke gewählt
- **WHEN** Blau die richtige findet
- **THEN** bekommt Blau die Punkte fürs Klauen
- **AND** Rot bekommt nichts

#### Scenario: Erste Karte falsch
- **GIVEN** auf dem Strahl liegt nur die offene Karte
- **WHEN** Rot falsch liegt
- **THEN** wird die Karte ohne Punkte aufgelöst

### Requirement: Wertung
Das System SHALL dem Team, das die richtige Lücke findet, die eingestellten Punkte geben und in der zweiten Hälfte der Karten doppelt zählen. Es SHALL vorher anzeigen, was die Karte bringt.

#### Scenario: Zweite Hälfte
- **GIVEN** eine Runde mit 12 Karten und 10 Punkten je Karte
- **WHEN** Rot die siebte Karte richtig einordnet
- **THEN** bekommt Rot 20 Punkte

### Requirement: Geheimhaltung
Das System SHALL Jahr, Satz und Quelle einer Karte erst bei der Auflösung an ein Gerät senden, auch an Zuschauer und an Sprachmodelle denkender Bots.

#### Scenario: Mitlesen
- **GIVEN** Rot überlegt noch
- **WHEN** jemand die Nachrichten an ein beliebiges Gerät mitliest
- **THEN** findet er weder Jahr noch Satz noch Quelle der offenen Karte

### Requirement: Spieler gehen
Das System SHALL die Runde weiterspielen, wenn Spieler gehen. Hat das Team am Zug niemanden mehr, SHALL das andere Team dessen Karten einordnen.

#### Scenario: Das ganze Team am Zug geht
- **GIVEN** Rot ist am Zug
- **WHEN** Anna und Ben den Raum verlassen
- **THEN** ordnet Blau die Karte mit voller Zeit ein

### Requirement: Sichten
Das System SHALL auf Fernseher und Rechner den ganzen Strahl quer zeigen und am Rechner die Lücken anklickbar machen. Auf dem Handy SHALL es den Strahl als Liste mit einer Taste je Lücke zeigen, damit man auch ohne Fernseher spielen kann.

#### Scenario: Online ohne Fernseher
- **WHEN** Anna nur ihr Handy hat
- **THEN** sieht sie die offene Karte, alle Karten auf dem Strahl mit Jahr und die Tipps ihres Teams

### Requirement: Bots
Das System SHALL Bots mitspielen lassen. Sie SHALL ihren Tipp erst zeigen und kurz danach einloggen, stärkere Bots SHALL öfter richtig liegen.

#### Scenario: Denkender Bot ohne brauchbare Antwort
- **GIVEN** das Sprachmodell nennt keine der Lücken
- **WHEN** der Bot am Zug ist
- **THEN** spielt er nach einer Wartezeit nach den Regeln
