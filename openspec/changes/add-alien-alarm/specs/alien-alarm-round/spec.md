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
Das System SHALL jedem Angreifer laufend Energie geben und vier Aliens anbieten: Krabbler, Glibber, Flitzer und Brocken. Ein Alien SHALL nur kommen, wenn die Energie reicht. Ein Glibber SHALL sich beim Platzen in zwei Tropfen teilen.

#### Scenario: Zu wenig Energie
- **GIVEN** Carla hat 15 Energie
- **WHEN** Carla einen Brocken für 25 schickt
- **THEN** kommt kein Alien, und die Energie bleibt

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
