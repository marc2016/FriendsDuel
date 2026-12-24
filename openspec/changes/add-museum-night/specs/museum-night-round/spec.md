# Spec Delta

## Purpose

„Nacht im Museum“ ist ein Rundentyp, in dem ein Team Bilder aus einem dunklen Museum holt und das andere es mit Kameras und Wächtern bewacht. Danach tauschen die Teams.

Begriffe: Eine Runde hat zwei **Hälften**. Das **Schleichteam** und das **Wachteam** wechseln nach der ersten. Im Wachteam gibt es **Wächter** mit Taschenlampe und die **Kamerazentrale**. **Im Licht** ist, wen eine Kamera oder Taschenlampe trifft, ohne dass eine Wand oder ein hohes Ausstellungsstück dazwischen steht. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dennis; Rot schleicht zuerst.

## ADDED Requirements

### Requirement: Einstellungen
Das System SHALL je Playlist-Eintrag diese Einstellungen führen, Standard in Klammern: Zeit je Hälfte (90 Sekunden, 30 bis 180) und Punkte je Hälfte (10, 1 bis 100). Ungültige Werte SHALL es mit einer Meldung ablehnen.

#### Scenario: Zu kurze Hälfte
- **GIVEN** ein Eintrag „Nacht im Museum“ mit Standardeinstellungen
- **WHEN** der Raum-Admin 29 Sekunden je Hälfte einstellen will
- **THEN** wird das abgelehnt mit „Die Zeit je Hälfte muss zwischen 30 und 180 Sekunden liegen.“

### Requirement: Zwei Hälften mit Tausch
Das System SHALL jede Hälfte mit 5 Sekunden Vorbereitung beginnen, in denen jeder seine Aufgabe liest und niemand läuft. Danach SHALL die eingestellte Zeit laufen und 7 Sekunden lang das Ergebnis stehen. In der zweiten Hälfte SHALL das andere Team schleichen. Eine Hälfte SHALL früher enden, wenn alle Bilder draußen sind oder ein Team keine Spieler mehr hat.

#### Scenario: Jedes Team schleicht einmal
- **GIVEN** Rot hat in der ersten Hälfte geschlichen
- **WHEN** das Ergebnis der ersten Hälfte vorbei ist
- **THEN** schleicht Blau und Rot bewacht
- **AND** nach der zweiten Hälfte ist die Runde zu Ende

#### Scenario: Alles draußen
- **GIVEN** ein Bild fehlt noch, und Anna trägt es
- **WHEN** Anna einen Ausgang erreicht
- **THEN** endet die Hälfte sofort

### Requirement: Bilder abhängen und hinausbringen
Das System SHALL drei Bilder je Schleicher und zwei dazu aufhängen. Wer nah vor einem Bild steht und 3 Sekunden „Abhängen“ hält, SHALL es tragen. Loslassen oder Weiterlaufen SHALL das Abhängen abbrechen. Jeder SHALL höchstens zwei Bilder tragen und mit jedem langsamer werden. An einem der beiden Ausgänge SHALL alles Getragene als hinausgebracht zählen.

#### Scenario: Abhängen
- **GIVEN** Anna steht vor einem Bild
- **WHEN** sie 3 Sekunden „Abhängen“ hält
- **THEN** trägt sie das Bild

#### Scenario: Zu früh losgelassen
- **GIVEN** Anna hält seit 2 Sekunden „Abhängen“
- **WHEN** sie loslässt oder losläuft
- **THEN** hängt das Bild noch, und sie muss von vorn beginnen

#### Scenario: Zwei sind genug
- **GIVEN** Anna trägt zwei Bilder
- **WHEN** sie vor einem dritten „Abhängen“ hält
- **THEN** bleibt es hängen

### Requirement: Kameras
Das System SHALL je nach Zahl der Schleicher 3 bis 5 Kameras aufhängen. Die Hälfte der Bewacher, abgerundet und höchstens drei, SHALL die Kamerazentrale besetzen, die anderen sind Wächter. Wer dort sitzt, SHALL eine freie Kamera wählen und langsam in einem festen Bereich drehen können. Hat das Wachteam niemanden in der Zentrale, SHALL jede Kamera von selbst hin und her schwenken.

#### Scenario: Ein einzelner Bewacher
- **GIVEN** Blau besteht nur aus Carla
- **WHEN** Blau bewacht
- **THEN** ist Carla Wächterin, und die Kameras schwenken von selbst

#### Scenario: Besetzte Kamera
- **GIVEN** vier bewachen, zwei sitzen in der Zentrale, einer an Kamera 1
- **WHEN** der andere Kamera 1 wählt
- **THEN** behält er seine Kamera

### Requirement: Alarm
Das System SHALL mit „Alarm!“ die Stelle eines Schleichers zeigen, der gerade im Bild der eigenen Kamera ist. Ohne jemanden im Bild SHALL der Alarm ohne Wirkung bleiben. Nach einem Alarm SHALL derselbe Spieler 3 Sekunden warten.

#### Scenario: Carla sieht Anna
- **GIVEN** Anna steht im Bild von Carlas Kamera
- **WHEN** Carla „Alarm!“ drückt
- **THEN** sehen alle, wo Anna gerade ist

### Requirement: Erwischt
Das System SHALL einen Schleicher erwischen, der zusammen 1 Sekunde im Licht einer Taschenlampe steht; außerhalb des Lichts SHALL diese Zeit wieder abnehmen. Wer erwischt ist, SHALL seine getragenen Bilder verlieren, die zurück an ihre Plätze kommen, und nach 5 Sekunden an dem Ausgang neu beginnen, der weiter vom Wächter weg ist. Kameras SHALL niemanden erwischen, und auf der Matte eines Ausgangs SHALL niemand erwischt werden.

#### Scenario: Eine Sekunde im Licht
- **GIVEN** Anna trägt ein Bild und steht im Licht von Dennis
- **WHEN** 1 Sekunde vergangen ist
- **THEN** hängt das Bild wieder an seinem Platz
- **AND** Anna darf 5 Sekunden lang nicht laufen

#### Scenario: Wand dazwischen
- **GIVEN** Dennis leuchtet in Annas Richtung, und zwischen beiden steht eine Wand
- **WHEN** Zeit vergeht
- **THEN** wird Anna nicht erwischt

### Requirement: Strom abschalten
Das System SHALL dem Schleichteam einmal je Hälfte erlauben, alle Kameras für 5 Sekunden abzuschalten.

#### Scenario: Zweiter Versuch
- **GIVEN** Anna hat in dieser Hälfte den Strom abgeschaltet
- **WHEN** Ben ihn noch einmal abschalten will
- **THEN** bleiben die Kameras an

### Requirement: Unentdeckte bleiben geheim
Das System SHALL dem Wachteam und der Zuschaueransicht nur Schleicher schicken, die im Licht stehen. Dass ein Bild fehlt, SHALL es ihnen erst sagen, wenn das Bild draußen ist oder ein Licht seinen leeren Platz getroffen hat. Nach der Hälfte SHALL alles offen sein.

#### Scenario: Anna im Dunkeln
- **GIVEN** kein Licht trifft Anna
- **WHEN** das System Sichten und Bewegungen verschickt
- **THEN** kommt Anna in keiner Nachricht an Blau oder den Fernseher vor

#### Scenario: Lücke an der Wand
- **GIVEN** Anna hat im Dunkeln ein Bild abgehängt
- **WHEN** eine Kamera auf den leeren Platz schwenkt
- **THEN** erfahren Blau und der Fernseher, dass dort ein Bild fehlt

### Requirement: Punkte
Das System SHALL die Punkte jeder Hälfte nach dem Anteil der hinausgebrachten Bilder teilen: Das Schleichteam bekommt seinen Anteil gerundet, das Wachteam den Rest.

#### Scenario: Ungleich große Teams
- **GIVEN** zwei Schleicher gegen drei Bewacher, deshalb acht Bilder, 10 Punkte je Hälfte
- **WHEN** sie vier Bilder hinausbringen
- **THEN** bekommt jedes Team 5 Punkte

### Requirement: Entfernte Spieler
Das System SHALL ohne einen entfernten Spieler weiterspielen. Seine getragenen Bilder SHALL es zurückhängen. Bleibt dem Wachteam nur die Kamerazentrale, SHALL ein Spieler daraus Wächter werden.

#### Scenario: Der Wächter geht
- **GIVEN** Carla bedient die Kameras, Dennis ist Wächter
- **WHEN** der Raum-Admin Dennis entfernt
- **THEN** ist Carla Wächterin, und die Kameras schwenken von selbst

### Requirement: Sichten am Tisch und online
Das System SHALL auf dem Fernseher das ganze Museum ohne Bedienung zeigen. Auf dem eigenen Gerät SHALL jeder seinen Ausschnitt und seine Bedienung sehen: Schleicher und Wächter die Umgebung ihrer Figur, die Zentrale das Bild ihrer Kamera. Eine kleine Karte SHALL zeigen, was der Spieler wissen darf. Gesteuert wird mit Steuerknüppel und Knöpfen oder am PC mit Pfeiltasten und Leertaste.

#### Scenario: Ohne Fernseher
- **GIVEN** niemand hat die Zuschaueransicht offen
- **WHEN** Anna am Handy und Carla am PC spielen
- **THEN** sehen beide alles, was sie für ihre Aufgabe brauchen

### Requirement: Bots
Das System SHALL Bots auf beiden Seiten mitspielen lassen. Ein Bot im Wachteam SHALL nur nutzen, was sein Team sehen darf.

#### Scenario: Allein gegen Bots
- **GIVEN** Anna startet das Spiel aus der Spielebibliothek mit Bots
- **WHEN** eine Runde läuft
- **THEN** schleichen und bewachen die Bots selbst
