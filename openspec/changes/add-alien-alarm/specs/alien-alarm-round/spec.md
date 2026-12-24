# Spec Delta

## Purpose

Der Alien-Alarm ist ein Rundentyp, in dem ein Team eine Raumstation mit Lasern verteidigt und das andere von allen Seiten Aliens schickt. Danach tauschen die Teams.

Begriffe: Eine Runde hat zwei **Hälften**. **Verteidiger** stehen auf der Station, **Angreifer** besitzen je ein Stück vom **Rand**. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dennis; Rot verteidigt zuerst.

## ADDED Requirements

### Requirement: Einstellungen des Alien-Alarms
Das System SHALL je Playlist-Eintrag die Zeit je Hälfte (Standard 90 Sekunden, 30 bis 180) und die Punkte je Hälfte (Standard 10, 1 bis 100) führen und andere Werte ablehnen.

#### Scenario: Zu kurze Hälfte
- **WHEN** der Raum-Admin 29 Sekunden je Hälfte einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Der Rand
Das System SHALL den Rand des Felds gleichmäßig unter den Angreifern aufteilen und jedem eine eigene Farbe geben. Ein Angreifer SHALL nur von seinem eigenen Stück Aliens schicken können.

#### Scenario: Zwei Angreifer
- **GIVEN** Carla und Dennis greifen an
- **WHEN** Carla ein Alien an einer Stelle von Dennis schicken will
- **THEN** lehnt das System das ab

### Requirement: Verteidigen
Das System SHALL jeden Verteidiger selbst zielen lassen, solange er den Laser hält. Der Laser SHALL das erste Alien in seiner Richtung treffen. Wer zu lange schießt, SHALL warten, bis der Laser abgekühlt ist.

#### Scenario: Überhitzt
- **WHEN** Anna den Laser ohne Pause hält
- **THEN** geht er aus und trifft erst wieder, wenn er abgekühlt ist

### Requirement: Aliens schicken
Das System SHALL jedem Angreifer laufend Kristalle geben und sechs Aliens anbieten: Krabbler, Glibber, Flitzer, Brocken, Geist und Königin. Ein Alien SHALL nur kommen, wenn die Kristalle reichen. Ein Glibber SHALL sich beim Platzen in zwei Tropfen teilen, eine Königin unterwegs Krabbler legen. Ein Geist SHALL für die Verteidiger und den Fernseher fast unsichtbar sein, bis er nah an der Station ist oder getroffen wird.

#### Scenario: Zu wenig Kristalle
- **GIVEN** Carla hat 15 Kristalle
- **WHEN** Carla einen Brocken für 25 schicken will
- **THEN** kommt kein Alien, die Kristalle bleiben, und Carla liest „Es fehlen 10 Kristalle.“

### Requirement: Turbo und Störung
Das System SHALL Angreifern zwei Aktionen anbieten, die sofort wirken. Turbo SHALL die eigenen Aliens 3 Sekunden doppelt so schnell machen. Eine Störung SHALL den nächsten Laser an der eigenen Seite 3 Sekunden ausschalten, der danach 5 Sekunden vor der nächsten sicher ist. Was nichts bewirken würde, SHALL nichts kosten.

#### Scenario: Alle Laser schon gestört
- **GIVEN** die Laser von Anna und Ben sind gestört
- **WHEN** Carla noch eine Störung auslöst
- **THEN** passiert nichts, und Carlas Kristalle bleiben

### Requirement: Kristalle im Blick
Das Gerät eines Angreifers SHALL die eigenen Kristalle groß über den Knöpfen zeigen, und jeder Knopf SHALL sich füllen, bis sein Preis erreicht ist. Auf dem Feld SHALL neben jedem Angreifer stehen, wie viele Kristalle er hat, auch auf dem Fernseher.

#### Scenario: Kristalle am Fernseher
- **GIVEN** Carla hat 12 Kristalle
- **WHEN** jemand auf den Fernseher schaut
- **THEN** steht dort bei Carlas Seite die 12 mit einem Kristall

### Requirement: Druckwelle
Das System SHALL alle Aliens vom Feld fegen, jedes Mal wenn die Station ein Viertel ihrer Energie verloren hat.

#### Scenario: Ein Viertel verloren
- **WHEN** die Station auf 75 % fällt
- **THEN** verschwinden alle Aliens

### Requirement: Wertung
Eine Hälfte SHALL enden, wenn die Zeit um ist oder die Station keine Energie mehr hat. Die Punkte SHALL das System nach dem Anteil der übrigen Energie teilen.

#### Scenario: 60 Prozent übrig
- **GIVEN** eine Hälfte bringt 10 Punkte
- **WHEN** die Station am Ende 60 % hat
- **THEN** bekommt Rot 6 und Blau 4 Punkte

### Requirement: Online und am Tisch
Die Zuschaueransicht SHALL das ganze Feld groß zeigen. Das eigene Gerät SHALL das ganze Feld und die eigene Bedienung zeigen: zum Verteidigen Steuerknüppel und Laserknopf oder die Maus, zum Angreifen die Aliens und einen Tipp auf den Rand.

#### Scenario: Am Rechner verteidigen
- **WHEN** Anna die Maus über dem Feld gedrückt hält
- **THEN** schießt Annas Laser zur Maus

### Requirement: Bots
Bots SHALL auf beiden Seiten mitspielen.

#### Scenario: Allein gegen Bots
- **WHEN** ein Spieler das Spiel in der Spielebibliothek mit Bots startet
- **THEN** verteidigen und schicken die Bots selbst
