# Konfetti-Bombe

## ADDED Requirements

### Requirement: Konfetti-Bombe in der Auswahl

Das System SHALL den Rundentyp „Konfetti-Bombe“ immer zur Auswahl anbieten, mit den Einstellungen Zeit in Minuten (2 bis 10, Standard 4), Module (1 bis 8, Standard 4) und Punkte je Modul (1 bis 100, Standard 10). Bots setzen in dieser Runde aus.

#### Scenario: Neuer Eintrag

- **GIVEN** ein Raum in der Lobby
- **WHEN** der Raum-Admin die Konfetti-Bombe zur Playlist hinzufügt
- **THEN** steht der Eintrag mit 4 Modulen, 4 Minuten und 10 Punkten je Modul in der Playlist

#### Scenario: Ungültige Einstellung

- **GIVEN** ein Eintrag Konfetti-Bombe
- **WHEN** der Raum-Admin 11 Minuten einstellt
- **THEN** lehnt das System mit „Die Zeit muss zwischen 2 und 10 Minuten liegen.“ ab

### Requirement: Mindestens zwei Spieler

Das System SHALL die Runde ohne Punkte sofort beenden, wenn weniger als zwei Menschen teilnehmen. Beide können im selben Team sein.

#### Scenario: Allein

- **GIVEN** nur ein Spieler nimmt teil
- **WHEN** die Runde beginnt
- **THEN** ist sie zu Ende, und kein Team bekommt Punkte

#### Scenario: Während der Runde bleibt nur einer übrig

- **GIVEN** Anna und Carla haben ein Modul gelöst
- **WHEN** der Raum-Admin Carla entfernt
- **THEN** endet die Runde mit den Punkten für das eine Modul

### Requirement: Rollen und verteilte Anleitung

Bei jedem Modul SHALL genau ein Spieler an der Bombe stehen. Nach jedem gelösten Modul geht ein anderer an die Bombe, abwechselnd aus den Teams, soweit beide Teams Spieler haben. Die Einträge der Anleitung zu einem Modul SHALL das System vollständig auf alle anderen verteilen, jeder bekommt mindestens einen.

#### Scenario: Zwölf Spieler

- **GIVEN** zwölf Spieler nehmen teil
- **WHEN** ein Modul beginnt
- **THEN** hat jeder der elf Spieler ohne Bombe mindestens einen Eintrag der Anleitung zu diesem Modul
- **AND** jeder Eintrag gehört genau einem Spieler

#### Scenario: Wechsel an der Bombe

- **GIVEN** Anna aus Team Rot steht an der Bombe
- **WHEN** sie das Modul löst
- **THEN** steht beim nächsten Modul ein Spieler aus Team Blau an der Bombe

#### Scenario: Spieler mit Seiten wird entfernt

- **GIVEN** Dirk hat Einträge der Anleitung
- **WHEN** der Raum-Admin ihn entfernt
- **THEN** bekommen andere Spieler ohne Bombe seine Einträge
- **AND** alle anderen behalten ihre

#### Scenario: Spieler an der Bombe wird entfernt

- **GIVEN** Anna steht an der Bombe
- **WHEN** der Raum-Admin sie entfernt
- **THEN** geht der nächste Spieler an dasselbe Modul
- **AND** seine Einträge zu diesem Modul gehen an andere

### Requirement: Geheime Vorderseite

Das System SHALL die Vorderseite nur an den Spieler an der Bombe schicken und jeden Eintrag der Anleitung nur an seinen Besitzer. Hauptbildschirm und alle anderen SHALL bis zur Auflösung nichts davon erhalten, auch nicht in Show-Momenten.

#### Scenario: Hauptbildschirm

- **GIVEN** ein Modul läuft
- **WHEN** der Hauptbildschirm seine Sicht bekommt
- **THEN** enthält sie Modulart, Spieler an der Bombe, gelöste Module und Fehler
- **BUT** weder Vorderseite noch Einträge der Anleitung

#### Scenario: Leser

- **GIVEN** Carla hat zwei Einträge
- **WHEN** ihr Handy seine Sicht bekommt
- **THEN** enthält sie genau diese zwei Einträge für das Modul
- **BUT** keine Vorderseite

### Requirement: Eindeutige Aufgaben

Aufgaben und Anleitung SHALL aus dem Startwert der Runde entstehen, und jede Aufgabe SHALL genau eine Lösung haben.

#### Scenario: Gleicher Startwert

- **GIVEN** zwei Runden mit gleichem Startwert, gleichen Spielern und gleichen Einstellungen
- **WHEN** beide beginnen
- **THEN** sind Aufgaben und Anleitung gleich

#### Scenario: Genau eine Lösung

- **GIVEN** beliebige Startwerte
- **WHEN** die Aufgaben mit der Anleitung gelöst werden
- **THEN** führt bei jeder Modulart genau eine Eingabe zum Ziel

### Requirement: Drähte

Das Modul SHALL fünf Drähte und eine Nummer zeigen. Die Anleitung besteht aus nummerierten Regeln; es gilt die kleinste Regel, die stimmt, die letzte gilt sonst immer. Wer den richtigen Draht durchschneidet, löst das Modul.

#### Scenario: Zwei Regeln stimmen

- **GIVEN** Regel 2 und Regel 4 stimmen beide
- **WHEN** der Spieler den Draht aus Regel 2 durchschneidet
- **THEN** ist das Modul gelöst

#### Scenario: Falscher Draht

- **GIVEN** ein Modul Drähte
- **WHEN** der Spieler einen anderen Draht durchschneidet
- **THEN** zählt das als Fehler, und das Modul bleibt offen

### Requirement: Zeichen

Das Modul SHALL vier Zeichen zeigen, die Anleitung nennt zu jedem Zeichen eine Zahl. Gedrückt wird von der kleinsten zur größten Zahl. Richtig gedrückte Zeichen bleiben an.

#### Scenario: Richtige Reihenfolge

- **GIVEN** vier Zeichen mit den Zahlen 12, 31, 48 und 77
- **WHEN** der Spieler sie in dieser Reihenfolge drückt
- **THEN** ist das Modul gelöst

#### Scenario: Falsches Zeichen

- **GIVEN** das erste Zeichen ist richtig gedrückt
- **WHEN** der Spieler ein falsches drückt
- **THEN** zählt das als Fehler, und das erste bleibt an

### Requirement: Knopf

Das Modul SHALL einen Knopf mit einem Wort zeigen. Solange er gehalten wird, leuchtet eine Lampe in einer Farbe. Losgelassen wird, wenn die letzte Ziffer der Uhr die Zahl der Lampe plus die Zahl des Worts ist. Kürzeres Halten als eine Sekunde zählt nicht. Es gilt die Uhr, die das Gerät beim Loslassen zeigt, höchstens zwei Sekunden neben der Uhr des Servers.

#### Scenario: Im richtigen Moment

- **GIVEN** die Lampe steht für 4 und das Wort für 2
- **WHEN** der Spieler bei 2:16 loslässt
- **THEN** ist das Modul gelöst

#### Scenario: Zu früh

- **GIVEN** dieselbe Aufgabe
- **WHEN** der Spieler bei 2:18 loslässt
- **THEN** zählt das als Fehler

#### Scenario: Nur angetippt

- **GIVEN** der Spieler hält den Knopf seit einer halben Sekunde
- **WHEN** er loslässt
- **THEN** ändert sich nichts, und die Lampe geht aus

### Requirement: Lichtfolge

Das Modul SHALL fünf Lichter nacheinander in einer Schleife zeigen. Die Anleitung übersetzt jede Farbe, getrennt nach ungerader und gerader Stelle, in eine andere Farbe, die zu drücken ist. Richtig gedrückte Stellen bleiben stehen.

#### Scenario: Ganze Folge

- **GIVEN** eine Lichtfolge
- **WHEN** der Spieler alle fünf übersetzten Farben in der Reihenfolge drückt
- **THEN** ist das Modul gelöst

#### Scenario: Falsche Farbe

- **GIVEN** zwei Stellen sind richtig
- **WHEN** der Spieler eine falsche Farbe drückt
- **THEN** zählt das als Fehler, und es geht bei der dritten Stelle weiter

### Requirement: Fehler und Ende

Jeder Fehler SHALL 20 Sekunden kosten. Die Bombe SHALL beim dritten Fehler oder bei abgelaufener Zeit hochgehen. Sind alle Module gelöst, ist sie entschärft.

#### Scenario: Erster Fehler

- **GIVEN** noch 2:30 auf der Uhr und kein Fehler
- **WHEN** ein Fehler passiert
- **THEN** stehen 2:10 auf der Uhr und „Fehler: 1 von 3“

#### Scenario: Dritter Fehler

- **GIVEN** zwei Fehler
- **WHEN** der dritte passiert
- **THEN** geht die Konfetti-Bombe hoch

#### Scenario: Fehler kurz vor Schluss

- **GIVEN** noch 15 Sekunden auf der Uhr
- **WHEN** ein Fehler passiert
- **THEN** geht die Konfetti-Bombe hoch, weil die Zeit abgelaufen ist

### Requirement: Auflösung

Nach dem Ende SHALL jedes Gerät ein Modul mit Vorderseite, den entscheidenden Einträgen und der Lösung zeigen: das ungelöste, oder nach dem Entschärfen das mit den meisten Fehlern. Nach 20 Sekunden endet die Runde. Schaltet der Raum-Admin den Abend selbst weiter, bleibt die Auflösung bis dahin stehen.

#### Scenario: Bombe hochgegangen

- **GIVEN** beim Modul Drähte passiert der dritte Fehler
- **WHEN** die Auflösung erscheint
- **THEN** zeigen Hauptbildschirm und alle Handys die Drähte, die geltende Regel und den richtigen Draht

### Requirement: Gemeinsame Wertung

Beide Teams SHALL je gelöstem Modul dieselben Punkte bekommen, auch wenn die Bombe hochgeht.

#### Scenario: Zwei von vier Modulen

- **GIVEN** 10 Punkte je Modul und zwei gelöste Module
- **WHEN** die Bombe hochgeht und die Runde endet
- **THEN** bekommen Rot und Blau je 20 Punkte

### Requirement: Sichten in beiden Spielmodi

Der Hauptbildschirm SHALL die Rückseite der Bombe mit Uhr, einer Lampe je Modul und Fehlern zeigen. Das Handy an der Bombe SHALL die Vorderseite mit Bedienung zeigen, alle anderen ihre Seiten der Anleitung zu allen Modulen, bei denen sie nicht selbst an der Bombe stehen. Farben SHALL zusätzlich am Wort oder Muster zu erkennen sein. Ohne Hauptbildschirm SHALL das Spiel auf jedem Gerät allein spielbar sein.

#### Scenario: Zurückblättern

- **GIVEN** das zweite Modul läuft
- **WHEN** ein Leser die Seite zum ersten Modul wählt
- **THEN** sieht er seine Einträge dazu

#### Scenario: Neues Modul

- **GIVEN** ein Leser hat eine andere Seite aufgeschlagen
- **WHEN** das nächste Modul beginnt
- **THEN** springt die Anleitung zu diesem Modul

### Requirement: Anhalten und Neustart

Im angehaltenen Spiel SHALL die Uhr stehen. Eine laufende Runde SHALL einen Neustart des Servers mit Aufgaben, Rollen, Fortschritt und Fehlern überstehen.

#### Scenario: Neustart

- **GIVEN** ein halb gelöstes Modul Zeichen
- **WHEN** der Server neu startet und der Raum-Admin fortsetzt
- **THEN** geht es mit denselben Zeichen, Zahlen und Rollen weiter
