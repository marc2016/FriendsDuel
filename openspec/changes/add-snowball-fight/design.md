# Design

## Context

Beide Teams handeln gleichzeitig und auf Geräten mit verschieden schneller Verbindung. Würfe sollen echt aussehen, überall gleich verlaufen und gerecht gezählt werden.

## Goals / Non-Goals

**Goals:** eine physikalisch richtige Flugbahn, dieselbe Bahn auf allen Geräten, der Server entscheidet jeden Treffer, wenig Nachrichten.

**Non-Goals:** Luftwiderstand, Wind, eine Physik-Bibliothek.

## Decisions

1. **Gerechnet wird in Metern und Sekunden, in drei Richtungen.** Das Bild ist nur eine Ansicht davon, schräg von oben. Längs des Felds und nach oben ist ein Meter gleich lang, deshalb behält ein gerader Wurf im Bild seine wahre Form.
2. **Ein Wurf legt die ganze Bahn fest.** Der Server verschickt Ort, Geschwindigkeit und Zeitpunkt, jedes Gerät rechnet die Parabel selbst. So fliegt der Ball überall gleich und glatt.
3. **Der Server prüft Treffer nur, solange Bälle fliegen.** Weil ein Ziel weggehen oder sich ducken kann, steht das Ende eines Balls nicht schon beim Wurf fest. Geprüft wird in so kleinen Schritten, dass kein Ball durch eine Mauer springt.
4. **Die Bilder zeigen Bälle einen Augenblick später.** Dann ist die Nachricht vom Treffer schon da, und kein Ball fliegt durch einen Getroffenen hindurch.
5. **Das eigene Handeln läuft auf dem Gerät voraus.** Der Server nimmt den genannten Zeitpunkt nur kurz rückwirkend an und berichtigt mit seiner Antwort.
6. **Der Zufall steckt im Startwert der Runde.** Seiten, Ballons und das Zerfallen folgen daraus. Nach einem Neustart des Servers geht die Schlacht gleich weiter.
7. **Schleuder statt zweitem Steuerknüppel.** Ein Zug legt Richtung und Kraft in einer Bewegung fest und geht mit Maus und Daumen. Die Höhe ist eine von zwei Wurfarten, damit niemand drei Werte zugleich steuern muss.
8. **Durchschnitt je Spieler,** damit ungleich große Teams gerecht verglichen werden.
9. **Phaser zeichnet das Feld** wie bei den anderen Spielen mit Spielfeld. Keine neue Bibliothek.
10. **Prüfung auf drei Ebenen:** Regeln und Bots am Rundentyp, gemeinsame Rechnung und Vorauslaufen in der Oberfläche, eine ganze Runde mit Fernseher, Handy und Rechner im Browser.

## Risks / Trade-offs

- **Server und Oberfläche rechnen doppelt** → gleiche Werte stehen auf beiden Seiten an je einer Stelle und verweisen aufeinander.
- **Das Feld ist auf dem Handy klein** → Namen stehen neben den Figuren, geworfen wird mit einem Zug irgendwo im Feld, und Vollbild im Querformat zeigt es größer.
- **Wer die Daten mitliest, weiß, ob ein fliegender Ball zerfällt** → hingenommen, ausweichen muss man trotzdem.
