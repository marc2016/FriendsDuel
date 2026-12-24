# Spec Delta

## Purpose

Das Versteckspiel ist ein Rundentyp, in dem sich ein Team in einer großen 2D-Welt versteckt und das andere es im Dunkeln sucht. Danach tauschen die Teams.

Begriffe: Eine Runde hat zwei **Hälften**. Das **Versteckteam** und das **Suchteam** wechseln nach der ersten. Ein **Kostüm** ist Fass, Kisten, Busch oder Heuballen. **Im Licht** ist, was die Taschenlampe eines Suchers erreicht. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dennis; Rot versteckt sich zuerst.

## ADDED Requirements

### Requirement: Einstellungen des Versteckspiels
Das System SHALL je Playlist-Eintrag diese Einstellungen führen, Standard in Klammern: Zeit zum Verstecken (30 Sekunden, 15 bis 60), Zeit zum Suchen (90 Sekunden, 30 bis 180) und Punkte je Hälfte (10, 1 bis 100). Ungültige Werte SHALL es mit einer Meldung ablehnen.

#### Scenario: Zu kurze Zeit zum Verstecken
- **GIVEN** ein Eintrag „Versteckspiel“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 14 Sekunden zum Verstecken einstellen will
- **THEN** wird das abgelehnt mit „Die Zeit zum Verstecken muss zwischen 15 und 60 Sekunden liegen.“

### Requirement: Die Welt
Das System SHALL alle in derselben Welt laufen lassen, die größer ist als das Bild eines Geräts. Fässer, Kisten, Büsche und Heuballen SHALL es in jeder Hälfte neu verteilen. Bis 3 Spieler SHALL nur die Mitte offen sein, bis 6 Spieler die oberen zwei Drittel, darüber alles.

#### Scenario: Zweite Hälfte
- **WHEN** die zweite Hälfte beginnt
- **THEN** stehen die beweglichen Gegenstände an anderen Stellen als in der ersten

### Requirement: Verstecken
Das System SHALL dem Versteckteam die eingestellte Zeit geben, um loszulaufen und sich zu ducken oder zu verkleiden. Das Suchteam SHALL währenddessen warten und die Karte mit allen echten Gegenständen sehen. Mit Kostüm SHALL eine Figur ein Viertel so schnell sein.

#### Scenario: Als Fass weiterrutschen
- **GIVEN** Anna trägt das Kostüm Fass
- **WHEN** Anna läuft
- **THEN** bewegt sich das Fass ein Viertel so schnell wie eine Figur ohne Kostüm

#### Scenario: Sucher warten
- **GIVEN** Rot versteckt sich
- **WHEN** Carla läuft
- **THEN** bleibt ihre Figur stehen

### Requirement: Verstecke bleiben geheim
Das System SHALL dem Suchteam und der Zuschaueransicht nur Figuren schicken, die im Licht oder gefunden sind, und während des Suchens bewegliche Gegenstände nur im Licht. Ein Kostüm SHALL dort in den Daten genauso aussehen wie der echte Gegenstand.

#### Scenario: Anna im Dunkeln
- **GIVEN** Blau sucht und kein Licht erreicht Anna
- **WHEN** das System Sichten und Bewegungen verschickt
- **THEN** kommt Anna in keiner Nachricht an Blau oder den Fernseher vor

#### Scenario: Kostüm im Licht
- **GIVEN** Anna steht als Fass im Licht
- **WHEN** das System Carla und dem Fernseher schickt, was im Licht ist
- **THEN** ist die Nachricht dieselbe, als stünde dort ein echtes Fass

### Requirement: Erwischt
Das System SHALL mit „Erwischt!“ den nächsten Versteckten finden, der nah beim Sucher und in dessen eigenem Licht ist. Ist dort niemand, SHALL das Licht des Suchers 3 Sekunden ausgehen. Die Hälfte SHALL enden, sobald alle gefunden sind oder die Zeit um ist.

#### Scenario: Das Fass war Anna
- **GIVEN** Anna steht als Fass direkt vor Carla im Licht
- **WHEN** Carla „Erwischt!“ drückt
- **THEN** erfahren alle, dass Carla Anna gefunden hat und Anna ein Fass war

#### Scenario: Daneben
- **GIVEN** vor Carla steht nur ein echtes Fass
- **WHEN** Carla „Erwischt!“ drückt
- **THEN** ist Carlas Licht 3 Sekunden aus, und so lange kann Carla niemanden finden

### Requirement: Kichern und Rascheln
Das System SHALL alle 20 Sekunden Suchzeit jeden noch Versteckten kichern lassen. Wer den Ort nicht im Bild hat, SHALL am Bildrand einen Pfeil in die Richtung sehen. Wer beim Suchen ohne Kostüm läuft, SHALL auch im Dunkeln hörbar rascheln.

#### Scenario: Kichern außerhalb des Bilds
- **GIVEN** Ben ist weit rechts von Carla versteckt
- **WHEN** 20 Sekunden gesucht wurde
- **THEN** sieht Carla am rechten Bildrand einen Pfeil

### Requirement: Licht an und Wertung
Das System SHALL nach jeder Hälfte jedes Versteck nacheinander zeigen. Die Punkte der Hälfte SHALL es nach dem Anteil der Gefundenen teilen, gerundet auf ganze Punkte.

#### Scenario: Zwei von drei gefunden
- **GIVEN** eine Hälfte bringt 10 Punkte
- **WHEN** das Suchteam zwei von drei Versteckten gefunden hat
- **THEN** bekommt das Suchteam 7 und das Versteckteam 3 Punkte

### Requirement: Online und am Tisch
Die Zuschaueransicht SHALL beim Suchen ein Fenster je Sucher und eine Karte mit den Suchern zeigen, beim Verstecken nur die Karte ohne Figuren. Das eigene Gerät SHALL den eigenen Ausschnitt und alle Bedienelemente zeigen: am Handy Steuerknüppel und Knöpfe, am Rechner zusätzlich Pfeiltasten, die Leertaste für „Erwischt!“ oder „Kostüm aus“ und die Tasten 1 bis 4 für die Kostüme.

#### Scenario: Drei Sucher
- **WHEN** drei Spieler suchen
- **THEN** zeigt der Fernseher drei Fenster mit ihren Namen und daneben die Karte

### Requirement: Entfernen, Pause und Neustart
Wer entfernt wird, SHALL nicht mehr zählen. Im angehaltenen Spiel SHALL niemand laufen. Eine laufende Hälfte SHALL einen Neustart des Servers überstehen.

#### Scenario: Der letzte Versteckte geht
- **GIVEN** Anna ist gefunden und nur Ben ist noch versteckt
- **WHEN** der Raum-Admin Ben entfernt
- **THEN** endet die Hälfte, und nur Anna zählt
