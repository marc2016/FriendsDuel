# Spec Delta

## Purpose

Die Sockenjagd ist ein Rundentyp, in dem alle Spieler gleichzeitig mit Wäscheklammern auf fliegende Socken werfen.

Begriffe: Eine Socke hat eine **Farbe**, ein **Muster** (Streifen oder Punkte) und eine **Entfernung** (nah, mittel, weit). Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla.

## ADDED Requirements

### Requirement: Einstellungen der Sockenjagd
Das System SHALL je Playlist-Eintrag die Zeit (Standard 90 Sekunden, 30 bis 180) und die Punkte für beide Teams zusammen (Standard 10, 1 bis 100) führen und andere Werte ablehnen.

#### Scenario: Zu kurze Jagd
- **WHEN** der Raum-Admin 29 Sekunden einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

### Requirement: Flüge
Das System SHALL alle Flüge aus dem Startwert der Runde ziehen, sodass jede Socke auf jedem Gerät zur selben Zeit am selben Ort ist. Jede Socke außer der goldenen SHALL eine zweite mit gleicher Farbe und gleichem Muster haben. Im letzten Drittel SHALL es mehr und schnellere Socken geben.

#### Scenario: Gleicher Startwert
- **WHEN** zwei Jagden mit gleichem Startwert, gleicher Zeit und gleich vielen Spielern beginnen
- **THEN** fliegen dieselben Socken

### Requirement: Treffer
Das System SHALL einen Wurf danach beurteilen, wo die Socken waren, als er auf dem Gerät gemacht wurde, höchstens eine Sekunde vor seinem Eintreffen. Liegen mehrere Socken übereinander, SHALL die nächste getroffen werden. Eine Socke SHALL nur einmal zählen, und zwar für den Wurf, der zuerst eintrifft. Nahe Socken bringen 1 Punkt, mittlere 2, weite 3 und goldene 5.

#### Scenario: Zwei treffen dieselbe Socke
- **GIVEN** Anna hat eine weite Socke getroffen
- **WHEN** Carlas Wurf auf dieselbe Socke danach eintrifft
- **THEN** behält Anna 3 Punkte, und Carla bekommt keine

### Requirement: Paare
Das System SHALL 3 Punkte extra geben, wenn ein Team die zweite Socke mit gleicher Farbe und gleichem Muster fängt, auch wenn die erste ein anderer Spieler des Teams gefangen hat. Solange einem Team der Partner fehlt, SHALL eine passende Socke einen Stern in der Farbe des Teams tragen.

#### Scenario: Paar zu zweit
- **GIVEN** Anna hat eine blaue gestreifte Socke gefangen
- **WHEN** Ben eine mittlere blaue gestreifte Socke trifft
- **THEN** bekommt Ben 5 Punkte

### Requirement: Klammern
Das System SHALL jedem Spieler fünf Klammern geben. Nach der letzten oder auf Wunsch SHALL das Nachladen eine Sekunde dauern, in der kein Wurf zählt.

#### Scenario: Wurf beim Nachladen
- **GIVEN** Anna hat gerade die fünfte Klammer geworfen
- **WHEN** sie eine halbe Sekunde später wirft
- **THEN** passiert nichts

### Requirement: Die Katze
Das System SHALL 3 Punkte abziehen, wenn ein Wurf die schlafende Katze trifft. Danach SHALL sie 3 Sekunden wach sein und in dieser Zeit nichts kosten.

#### Scenario: Geweckt
- **WHEN** Anna die schlafende Katze trifft
- **THEN** verliert Anna 3 Punkte, und ihre Figur erschrickt

### Requirement: Wertung
Das System SHALL die eingestellten Punkte im Verhältnis der Durchschnitte je Spieler auf die Teams verteilen. Die Summe eines Teams SHALL dabei nicht unter 0 zählen. Bei gleichem Durchschnitt SHALL jedes Team die Hälfte bekommen, abgerundet, und keines etwas, wenn niemand gepunktet hat.

#### Scenario: Ungleich große Teams
- **GIVEN** Anna und Ben haben je 10 Punkte, Carla hat 30
- **WHEN** die Jagd um 10 Punkte endet
- **THEN** bekommt Rot 3 und Blau 7 Punkte

### Requirement: Bedienung
Am PC SHALL die Maus zielen und ein Klick werfen. Am Handy SHALL ein Steuerknüppel zielen und ein Knopf werfen, und Antippen einer Stelle SHALL dorthin werfen. Der Fernseher SHALL den ganzen Hof mit den Fadenkreuzen aller Spieler zeigen, jedes mit Farbe und Namen.

#### Scenario: Antippen
- **WHEN** Anna auf dem Handy auf eine Socke tippt
- **THEN** fliegt eine Klammer dorthin

### Requirement: Bots
Das System SHALL Bots mitspielen lassen, die nur auf Socken werfen, die schon zu sehen sind. Eine höhere Stufe SHALL schneller werfen und öfter treffen.

#### Scenario: Schwerer Bot
- **WHEN** zwei schwere Bots gegen zwei mittlere jagen
- **THEN** fangen sie im Schnitt mehr als zwei leichte Bots es täten
