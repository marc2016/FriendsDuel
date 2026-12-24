# Spec Delta

## Purpose

Das Pixel-Rennen ist ein Rundentyp, in dem alle Spieler beider Teams gleichzeitig ein Autorennen fahren und sich mit Extras in die Quere kommen.

Begriffe: Eine **Strecke** ist ein geschlossener Rundkurs. Eine **Kiste** gibt ein **Extra**. Öl und Bananenschale sind **Fallen**. Als Beispiel dienen Team Rot mit Anna und Ben und Team Blau mit Carla und Dennis.

## ADDED Requirements

### Requirement: Einstellungen des Pixel-Rennens
Das System SHALL je Playlist-Eintrag die Zahl der Runden (Standard 3, 1 bis 10) und die Strecke führen (Standard Zufall, sonst Waldsee, Wüste oder Schneepass) und andere Rundenzahlen ablehnen.

#### Scenario: Keine Runde
- **WHEN** der Raum-Admin 0 Runden einstellen will
- **THEN** wird das mit einer Meldung abgelehnt

#### Scenario: Zufällige Strecke
- **GIVEN** die Strecke steht auf Zufall
- **WHEN** das Rennen beginnt
- **THEN** fahren alle auf derselben der drei Strecken

### Requirement: Start
Das System SHALL das Rennen nach einem Countdown mit Ampel für alle zugleich starten. Vorher SHALL kein Auto fahren.

#### Scenario: Grün
- **GIVEN** die Ampel zählt herunter
- **WHEN** sie grün wird
- **THEN** fahren alle Autos von selbst los

### Requirement: Lenken
Das Auto SHALL von selbst Gas geben. Der Spieler SHALL es nur nach links und rechts lenken. Neben der Straße SHALL es deutlich langsamer fahren.

#### Scenario: Neben der Straße
- **WHEN** Annas Auto auf die Wiese kommt
- **THEN** wird es langsamer, bis es wieder auf der Straße ist

#### Scenario: Weit weg von der Straße
- **WHEN** Annas Auto sich weit von der Straße entfernt
- **THEN** steht es wieder auf der Straße, wo es sie verlassen hat, und fährt neu an

### Requirement: Schubsen
Autos, die sich berühren, SHALL das System auseinanderschieben. Niemand SHALL dadurch ausscheiden.

#### Scenario: Zwei Autos an derselben Stelle
- **WHEN** Annas und Carlas Autos sich berühren
- **THEN** schieben sie sich auseinander und fahren weiter

### Requirement: Kisten
Ein Auto ohne Extra SHALL beim Durchfahren einer Kiste ein zufälliges Extra bekommen. Die Kiste SHALL danach für einige Sekunden fehlen. Autos weiter hinten SHALL öfter Turbo bekommen als Autos vorne.

#### Scenario: Kiste einsammeln
- **GIVEN** Anna hat kein Extra
- **WHEN** Anna durch eine Kiste fährt
- **THEN** hat Anna ein Extra, und die Kiste ist kurz weg

#### Scenario: Schon ein Extra
- **GIVEN** Anna hat Öl
- **WHEN** Anna durch eine Kiste fährt
- **THEN** behält Anna das Öl, und die Kiste bleibt

### Requirement: Extras
Ein Spieler SHALL sein Extra einmal einsetzen können. Öl und Bananenschale SHALL hinter das eigene Auto fallen. Turbo SHALL das Auto 2 Sekunden schneller machen. Eine Seifenblase SHALL das Auto vor der nächsten Falle schützen.

#### Scenario: Öl
- **GIVEN** Carla hat Öl gelegt
- **WHEN** Annas Auto hineinfährt
- **THEN** lässt es sich kurz nicht lenken, und das Öl bleibt liegen

#### Scenario: Bananenschale
- **GIVEN** Carla hat eine Bananenschale gelegt
- **WHEN** Annas Auto darüberfährt
- **THEN** dreht es sich einmal und bleibt kurz stehen, und die Schale ist weg

#### Scenario: Eigenes Team
- **GIVEN** Ben hat eine Bananenschale gelegt
- **WHEN** Annas Auto darüberfährt
- **THEN** dreht es sich wie bei jeder anderen

#### Scenario: Seifenblase
- **GIVEN** Annas Auto fährt in einer Seifenblase
- **WHEN** es in eine Falle fährt
- **THEN** platzt die Seifenblase, und das Auto fährt ungestört weiter

### Requirement: Ziel
Wer alle Runden gefahren ist, SHALL seinen Platz behalten und nicht mehr im Weg sein. Ab dem ersten Auto im Ziel SHALL das Rennen höchstens noch 20 Sekunden dauern. Wer dann noch fährt, SHALL nach der gefahrenen Strecke gereiht werden.

#### Scenario: Nachfrist
- **GIVEN** Anna ist im Ziel, Carla liegt vor Ben und Dennis
- **WHEN** 20 Sekunden um sind
- **THEN** ist Anna Erste und Carla Zweite

#### Scenario: Alle im Ziel
- **WHEN** das letzte Auto im Ziel ist
- **THEN** endet das Rennen sofort

### Requirement: Wertung
Bei N Autos SHALL der erste Platz N Punkte wert sein und jeder weitere einen weniger. Ein Team SHALL den gerundeten Durchschnitt seiner Fahrer bekommen.

#### Scenario: Ungleich große Teams
- **GIVEN** Rot hat Anna und Ben auf Platz 1 und 3, Blau nur Carla auf Platz 2
- **WHEN** das Rennen endet
- **THEN** bekommen beide Teams 2 Punkte

### Requirement: Online und am Tisch
Die Zuschaueransicht und ein großer Bildschirm eines Spielers SHALL die ganze Strecke mit Namen an den Autos zeigen. Ein Handy SHALL das eigene Auto von nahem, den Platz, die Runde, zwei Lenkknöpfe und das Extra zeigen. Am Rechner SHALL man mit den Pfeiltasten lenken und das Extra mit der Leertaste einsetzen.

#### Scenario: Am Rechner
- **GIVEN** Anna hat ein Extra
- **WHEN** Anna die Leertaste drückt
- **THEN** setzt Annas Auto das Extra ein

#### Scenario: Am Handy
- **WHEN** Ben den linken Knopf hält
- **THEN** lenkt Bens Auto nach links, bis Ben loslässt

### Requirement: Bots
Bots SHALL mitfahren, lenken und ihre Extras einsetzen. Stärkere Bots SHALL im Schnitt schneller im Ziel sein.

#### Scenario: Allein gegen Bots
- **WHEN** ein Spieler das Spiel in der Spielebibliothek mit Bots startet
- **THEN** fahren die Bots bis ins Ziel
