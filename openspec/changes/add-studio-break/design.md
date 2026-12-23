# Design

## Context

Eine Pause gab es im Server schon; die Oberfläche zeigte dazu nur einen Hinweis neben dem Spiel. Die Talkshow-Ecke mit Sofas, Kamera und Moderator gibt es seit #197 und #216. Mockups: Issue #222, von Marc freigegeben. In beiden Spielarten gilt dasselbe: Am Tisch zeigt der Fernseher die ganze Ecke, online sieht jeder PC beide Sofas, ein Handy das eigene.

## Goals / Non-Goals

**Goals:** Alle Bildschirme zeigen dieselbe Szene zur selben Zeit; kein Spieler gewinnt oder verliert durch die Pause Zeit oder Eingaben.

**Non-Goals:** Neue Einstellungen im Raum-Menü, Stimme, Nahaufnahmen.

## Decisions

### 1. Der Server kennt das Ende der Pause
„Fortsetzen“ beendet die Pause nicht sofort, sondern legt ihr Ende drei Sekunden in die Zukunft (`friendsduel.break.way-back`). Bis dahin bleibt der Abend angehalten, Zeitlimits und Aktionen eingeschlossen. Dann beendet der Server sie selbst. So laufen die Uhren auf allen Geräten gleichzeitig wieder an.

### 2. Die Szene folgt allein aus dem Raumzustand
Figuren, Kamera und Sätze ergeben sich aus Beginn und Ende der Pause und der Serverzeit. Wer neu lädt oder später dazukommt, sieht denselben Satz und dieselben Plätze, ohne eigene Nachrichten dafür.

### 3. Die Szene liegt deckend über dem Spiel
Die Seite des Spiels bleibt darunter bestehen, unsichtbar und nicht bedienbar, und behält den Stand vor der Pause. So geht nichts Eingetipptes verloren, und die Aufgabe ist trotzdem nicht zu sehen.

### 4. Nur echte Pausen
Einzug, Begrüßung, das Warten auf „Weiter“ nach einer Frage und das Glücksrad vor dem nächsten Spiel sind im Server ebenfalls Pausen, aber selbst Szenen der Show. Sie werden nicht ersetzt und enden wie bisher sofort.

### 5. Tests
Server-Tests prüfen Uhren und Rückweg mit fester Zeit, Web-Tests den Ablauf der Szene. Ein Browser-Test hält einen Abend mit Fernseher, PC, Tablet und Handy an und prüft Eingabe und Restzeit danach. Die übrigen Server-Tests laufen ohne Rückweg.

## Risks / Trade-offs

- [Drei Sekunden Wartezeit nach „Fortsetzen“] → Der Moderator sagt „Weiter geht’s!“, und der Knopf ist so lange gesperrt.
- [Geräte mit reduzierter Bewegung] → Sie zeigen die Szene ohne Laufen.
