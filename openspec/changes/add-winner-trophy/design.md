# Design

## Context

Die Siegerehrung aus #216 steht als eine Szene (`Ceremony`) auf Fernseher, PC und Handy. Der Server meldet das Ende des Abends einmal als `eveningFinished`; danach kommt nur noch die Ansicht des Raums. Auf dem Handy ist kein Platz für den Moderator.

## Goals / Non-Goals

**Goals:** Pokalübergabe auf allen Geräten in beiden Looks, ohne jemanden warten zu lassen.

**Non-Goals:** Änderungen am Server, genaue Gleichzeitigkeit der Geräte, Pokale im Profil.

## Decisions

### 1. Der Ablauf läuft im Browser
`useTrophyRound` zählt ab `eveningFinished`: drei Sekunden beim Moderator, dann zwei Sekunden je Spieler. Wer die Seite später öffnet, bekommt kein `eveningFinished` und sieht gleich das Ende: Der letzte Spieler hält den Pokal.

### 2. Die Mitte zuerst, dann nach rechts, dann nach links
`trophyRound` legt die Reihenfolge fest. Bei einer geraden Zahl beginnt der linke der beiden mittleren Spieler.

### 3. Der Pokal gehört zur Zeichnung der Figur
Er liegt auf ihrem Pixelraster zwischen Kopf und Händen und hüpft beim Jubeln mit. `Trophy` zeichnet ihn in Pixel aus Rechtecken, in Trickfilm als runde Vektorform. Alle Farben stehen unter `looks/`.

### 4. Beim Weitergeben fliegt er
Die Siegerehrung misst, wo der Pokal vorher war, und lässt ihn von dort in einem Bogen zum nächsten Spieler fliegen.

### 5. Auf dem Handy zeigt die Wand den Pokal zuerst
Er steht mit dem Satz des Moderators drei Sekunden lang in der Zeile des Endstands. So verschiebt sich nichts; die Punkte stehen weiter auf den Pulten.

### 6. Konfetti und Applaus warten auf den Pokal
`celebrationDelay` nennt beiden denselben Zeitpunkt. Nach einem Gleichstand und ohne Animationen ist er sofort.

### 7. Ohne Animationen steht das Bild
Bei „Bewegung reduzieren“ hält der Spieler in der Mitte den Pokal von Anfang an, auch nach späterem Laden.

### 8. Tests
Komponententests mit angehaltener Uhr prüfen Ablauf, Reihenfolge und Gleichstand, ein Browser-Test die Szene auf Fernseher und Handy.

## Risks / Trade-offs

- [Geräte beginnen um Bruchteile einer Sekunde versetzt] → Es fällt kaum auf, und ein gemeinsamer Takt bräuchte den Server.
- [Der Pokal ragt über die Wand] → Die Schrift der Wand hält unten Platz frei. Auf kleinen Fernsehern entfällt dort der Endstand, er steht schon auf den Pulten.
