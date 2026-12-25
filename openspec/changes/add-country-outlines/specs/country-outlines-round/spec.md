# Spec Delta

## Purpose

„Ländersache“ ist ein Rundentyp, in dem alle gleichzeitig ein Land, einen Bundesstaat oder eine Insel am Umriss erkennen.

Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla; gesucht ist Kroatien.

## ADDED Requirements

### Requirement: Einstellungen
Das System SHALL je Playlist-Eintrag die Zahl der Umrisse (Standard 8, 1 bis 15), die Sekunden je Hinweis (Standard 10, 5 bis 30) und ein Paket (Standard „Länder: leicht“) führen und andere Werte ablehnen.

#### Scenario: Zu viele Umrisse
- **WHEN** der Raum-Admin 16 Umrisse einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Hinweise
Das System SHALL zuerst nur den Umriss zeigen und nach der eingestellten Zeit je einen Hinweis ergänzen: Nachbarn und Meer, den Ort, den ersten Buchstaben. Eine richtige Antwort SHALL 4, 3, 2 oder 1 Punkte bringen.

#### Scenario: Nach zehn Sekunden
- **WHEN** zehn Sekunden vergangen sind
- **THEN** zeigt die Karte Nachbarn und Meer, und eine richtige Antwort bringt 3 Punkte

#### Scenario: Der Ort verrät das Land
- **GIVEN** gesucht ist Algerien
- **WHEN** der Ort dran ist
- **THEN** zeigt die Karte einen Punkt ohne den Namen Algier

### Requirement: Nichts vorzeitig verraten
Das System SHALL den Namen und spätere Hinweise an kein Gerät schicken, bevor sie dran sind. Hat ein Team die Lösung, SHALL nur dieses Team sie sehen.

#### Scenario: Ben hat es
- **WHEN** Ben „Kroatien“ tippt
- **THEN** sehen Anna und Ben Name und Flagge, Carla und der Fernseher nur, dass Ben es hat

### Requirement: Ein Versuch je Hinweis
Das System SHALL jedem je Hinweis einen Versuch geben und den nächsten Hinweis sofort zeigen, wenn alle geraten haben, die noch suchen.

#### Scenario: Alle daneben
- **WHEN** Anna, Ben und Carla falsch geraten haben
- **THEN** erscheint der nächste Hinweis ohne Wartezeit

### Requirement: Wertung je Team
Das System SHALL je Team die erste richtige Antwort werten und das andere Team weiter raten lassen.

#### Scenario: Beide finden es
- **GIVEN** Ben hat es mit 4 Punkten
- **WHEN** Carla es beim ersten Hinweis errät
- **THEN** bekommt Team Blau 3 Punkte, und der Umriss wird aufgelöst

### Requirement: Schreibweise
Das System SHALL Groß- und Kleinschreibung und kleine Tippfehler verzeihen, aber keine Antwort, die ein anderes Land nennt.

#### Scenario: Irland und Island
- **GIVEN** gesucht ist Irland
- **WHEN** Carla „Island“ tippt
- **THEN** zählt das nicht
