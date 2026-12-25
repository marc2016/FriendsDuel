# Spec Delta

## Purpose

„Wo liegt das?“ ist ein Rundentyp, in dem alle Spieler gleichzeitig und geheim eine Nadel dorthin stecken, wo sie einen genannten Ort in Deutschland vermuten.

Begriffe: Eine **lose** Nadel lässt sich noch verschieben, eine **feste** nicht mehr. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dirk.

## ADDED Requirements

### Requirement: Einstellungen

Das System SHALL je Playlist-Eintrag die Zahl der Orte (Standard 5, 1 bis 10), ein Paket (Standard alle), die Zeit je Ort (Standard 30 Sekunden, 10 bis 120), die Punkte je Ort (Standard 10, 1 bis 100), den Bonus für einen Volltreffer (Standard 5, 0 bis 100) und ob die Bundesländer zu sehen sind (Standard ja) führen und andere Werte ablehnen.

#### Scenario: Zu viele Orte

- **WHEN** der Raum-Admin 11 Orte einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Nadel stecken

Das System SHALL jeden Spieler genau eine Nadel auf die Karte setzen, verschieben und feststecken lassen. Eine feste Nadel SHALL bleiben, wo sie ist. Endet die Zeit, SHALL auch eine lose Nadel zählen.

#### Scenario: Die Zeit läuft ab

- **GIVEN** Anna hat eine Nadel gesetzt, aber nicht festgesteckt
- **WHEN** die Zeit endet
- **THEN** wird Annas Nadel gewertet

### Requirement: Geheim bis zur Auflösung

Das System SHALL vor der Auflösung weder die Koordinaten oder das Bundesland des Ortes noch fremde Nadeln an ein Gerät schicken, sondern nur, wer fertig ist.

#### Scenario: Anna ist fertig

- **WHEN** Anna ihre Nadel feststeckt
- **THEN** sehen Ben, Carla, Dirk und der Fernseher, dass Anna fertig ist, aber nicht wo

### Requirement: Auflösung und Punkte

Das System SHALL auflösen, sobald alle festgesteckt haben oder die Zeit endet, und 12 Sekunden lang alle Nadeln, den Ort und jede Entfernung in ganzen Kilometern zeigen. Das Team der nächsten Nadel SHALL die Punkte bekommen, bei gleicher Entfernung beide Teams. Liegt eine Nadel höchstens 10 km daneben, SHALL ihr Team einmal den Bonus bekommen.

#### Scenario: Carla ist am nächsten

- **GIVEN** Annas Nadel liegt 110 km daneben und Carlas 38 km
- **THEN** bekommt Team Blau 10 Punkte

#### Scenario: Niemand steckt eine Nadel

- **WHEN** die Zeit ohne eine Nadel endet
- **THEN** bekommt kein Team Punkte

### Requirement: Spieler gehen

Das System SHALL auf einen entfernten Spieler nicht warten und die Nadel nicht werten.

#### Scenario: Der Letzte geht

- **GIVEN** nur Ben hat noch nicht festgesteckt
- **WHEN** Ben entfernt wird
- **THEN** beginnt die Auflösung

### Requirement: Bots

Das System SHALL Bots je nach Stärke näher oder weiter neben den Ort stecken lassen. Ein KI-Bot SHALL das Sprachmodell nach den Koordinaten fragen, ohne sie ihm zu verraten, und ohne brauchbare Antwort den Regeln folgen.

#### Scenario: Allein mit Bots

- **GIVEN** Anna spielt mit drei Bots
- **WHEN** ein Ort erscheint
- **THEN** stecken alle Bots ihre Nadel in der Zeit fest
