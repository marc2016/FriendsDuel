# Design

## Context

Neuer Rundentyp `confettiBomb` nach `docs/rundentypen.md`, ohne Änderung am Vertrag. Anders als bei den anderen Spielen bekommt jeder Spieler eine eigene Sicht.

## Goals / Non-Goals

**Goals:** Vorderseite und Anleitung verlassen den Server nur zum richtigen Spieler; jede Aufgabe ist eindeutig; das Spiel trägt 2 bis 12 Spieler.

**Non-Goals:** Bots, Team gegen Team, neue Aktionen im Vertrag.

## Decisions

1. **Aufgaben stehen fertig im Zustand.** `BombMaker` zieht beim Start alle Aufgaben samt Anleitung aus dem Startwert. Der Zustand ist damit nach einem Neustart derselbe, auch mit einer neueren Version des Servers.
2. **Eine Aufgabe ist eine versiegelte Schnittstelle `Puzzle`** mit `Wires`, `Symbols`, `HoldButton` und `Lights`. Jede kennt ihre Einträge, die Lösung und welche Einträge entscheiden. Die Regeln der Drähte sind Daten (`WireRule` aus Bedingung und Schnitt); Lösung und deutscher Text kommen aus derselben Regel und können nicht auseinanderlaufen.
3. **Die Zahl der Einträge passt zur Runde.** Zeichen, Knopf und Lichtfolge haben immer 12 Einträge, Drähte so viele Regeln wie Leser, mindestens 5 und höchstens 11. So bekommt jeder der höchstens 11 Leser etwas, und zu zweit bleibt es überschaubar. Die entscheidenden Einträge werden zuerst verteilt, damit sie bei möglichst vielen liegen.
4. **Besitzer stehen im Zustand,** je Modul ein Name je Eintrag. Geht jemand, wechseln nur seine Einträge.
5. **Alles läuft über `SUGGEST`** mit `cut`, `press`, `hold`, `release` und `light`; nur der Spieler an der Bombe darf. Damit ist er für die Plattform am Zug.
6. **Die Uhr ist das Zeitlimit der Runde.** Ein Fehler verschiebt Beginn und Ende um 20 Sekunden zurück, damit der Zeitbalken springt und seine Länge behält. `signalAt` nennt dasselbe Ende, damit Handy und Hauptbildschirm die Uhr auf der Bombe selbst zeichnen.
7. **Loslassen misst das Gerät.** Es schickt die Restzeit, die es zeigt, als `durationMillis`. Weicht sie mehr als zwei Sekunden ab, gilt die Uhr des Servers. So kostet eine langsame Verbindung keinen Fehler.
8. **Die Auflösung ist die einzige Sicht mit Vorderseite für alle.** Sie endet über `wakeUpAt` und nennt `resultEndsAt`, damit das Weiterschalten durch den Raum-Admin gilt.
9. **Oberfläche:** Dieselben Bausteine zeichnen Vorderseite und Einträge auf dem Handy, am Rechner und in der Auflösung. Der Fernseher steht auf der hohen Wand (`camera: 'close'`).
10. **Tests:** Server-Tests für jede Anforderung, dazu viele Startwerte für die Eindeutigkeit und serialisierte Sichten für die Geheimhaltung; Komponententests für jede Modulart; ein Browser-Test mit zwei Handys und Fernseher.

## Risks / Trade-offs

- [Wer eine Seite hat und die Verbindung verliert, fehlt den anderen] → Der Raum-Admin kann ihn entfernen, dann wandern seine Einträge.
- [Zeit und Zahl der Module sind ungetestet] → Beides ist einstellbar; ein Testspiel steht in den Aufgaben.
- [Jemand zeigt sein Handy herum] → Nicht zu verhindern, die Ankündigungskarte bittet darum.
