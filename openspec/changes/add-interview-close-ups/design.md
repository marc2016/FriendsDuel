# Design

## Kontext

Pause und Begrüßung zeichnen dieselbe Talkshow-Ecke, in Pixel auf ein Canvas, in Trickfilm aus SVG-Ebenen. Welcher Satz fällig ist, rechnet jeder Bildschirm aus Raum und Serverzeit selbst aus.

## Entscheidungen

- **Kamera als CSS-Vergrößerung** (`.break-camera`) statt einer zweiten Auflösung in jeder Zeichnung: Beide Looks bekommen dieselbe Fahrt. Mit dem Faktor 1,5 bleibt ein Bildpunkt von Pixel auf einem Fernseher mit 1920 Pixeln ganzzahlig (6 px).
- **Kein neuer Zustand:** Ziel des Moderators, Nahaufnahme und Bauchbinde folgen aus der Nummer des Satzes (`studioBreak/interview.ts`). So sind alle Bildschirme gleich, auch nach einem Neuladen.
- **Weg zu den Pulten im Browser:** Er ist der Rückweg einer Pause, die gerade endet, und nutzt dessen Zeichnung. Der Server wartet nicht darauf; beginnt die Runde früher, ist der Weg sofort vorbei.
- **Moderator neben der Karte mit CSS**, weil er dort ein Element der Seite ist. Die Sprechblase bleibt beim Umhergehen stehen, damit sie lesbar ist.

## Risiken

- Am Handy ist nur das eigene Sofa zu sehen. Fragt der Moderator das andere Team, bleibt die Kamera dort in der Totalen.
