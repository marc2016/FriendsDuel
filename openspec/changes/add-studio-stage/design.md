# Design

## Context

Die Zuschaueransicht zeigt seit #197 das Studio als Leinwand, davor Podeste und die Rundenansicht. Die Entwürfe liegen in `docs/screenshots/studio-ui/`.

## Goals / Non-Goals

**Goals:** eine gemeinsame Bühne aus Wand, Pulten, Schildern, Lichtband und Lampen, auf der #213 bis #216 aufbauen.

**Non-Goals:** Änderungen am Server, neue Ansichten für andere Spiele als das Schätzduell.

## Decisions

### 1. Die Wand ist HTML, nicht Teil der Leinwand
`StudioWall` liegt über dem gezeichneten Studio. So bleiben Texte für Screenreader lesbar und messbar im Kontrast. Die gezeichnete LED-Wand und die gezeichneten Pulte entfallen, an den Seiten stehen Lichttürme.

### 2. Ein Studio-Pixel als Maß
`--studio-pixel` ist ein 480stel der Bildschirmbreite, auf ganze Pixel gerundet. Rahmen, Lämpchen, Lichtband und Schriftgrößen der Wand sind Vielfache davon, damit sie zum Raster der Kulisse passen.

### 3. Der Rundentyp wählt die Kamera
`camera: 'wide' | 'close'` in den Bausteinen eines Rundentyps, Vorgabe `close`. Die bestehenden Ansichten sind für einen fast quadratischen Bereich gebaut und behalten deshalb die nahe Kamera. Unter 1600 Pixeln Breite gilt immer die nahe, weil sonst für Pulte und Wand zu wenig Platz bleibt.

### 4. Lampen aus `taskPanel.finished`
Wer fertig ist, weiß schon der Baustein aus #206. Es braucht keine neue Nachricht vom Server.

### 5. Eingabe am PC in der Fußleiste
Die Leiste ganz unten trägt Eingabe, Knöpfe des Raum-Admins und Raum-Code. Auf dem Handy steht die Eingabe unter dem eigenen Pult, und beim Tippen weichen die Teams der Frage.
