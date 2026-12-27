# Design

## Context

Vorbilder dieser Art sind rundenbasiert: Einer handelt, alle anderen warten. An einem FriendsDuel-Abend spielen zwei bis zwölf Leute in zwei Teams, und ein Spiel soll meist unter zehn Minuten dauern.

## Goals / Non-Goals

**Goals:** kurze Wartezeiten, eine Partie von etwa acht Minuten, Bauplätze, die ein Daumen trifft, Regeln nur an einer Stelle.

**Non-Goals:** ein vollständiges Brettspiel, einstellbare Inselformen, geheime Vorräte.

## Decisions

1. **Ein Vorrat je Team, ein Bauender je Runde.** So streiten nicht sechs Leute gleichzeitig um dieselben Karten, und trotzdem kommt jeder dran. Die übrigen geben Tipps, die nur ihr Team sieht.
2. **Beide Teams bauen gleichzeitig.** Wollen beide denselben Platz, zählt, wer zuerst da ist. Das halbiert die Wartezeit.
3. **Zahlen von 1 bis 6, beide Würfel zählen einzeln.** Das bringt mehr Karten je Wurf als eine Summe und braucht deshalb weniger Runden. Die Zahl eines Felds steht als Würfelseite darauf.
4. **Wer leer ausgeht, bekommt eine Karte** der Sorte, von der er am wenigsten hat. Niemand sitzt lange fest.
5. **Der Server entscheidet, was erlaubt ist.** Er schickt dem Team, das am Zug ist, seine Bauplätze mit. Die Oberfläche kennt nur Orte im Bild, keine Regeln.
6. **Orte tragen ihren Platz im Namen.** Aus der Nummer einer Ecke folgt ihre Stelle im Bild, eine Tabelle auf beiden Seiten entfällt.
7. **Ohne Takt.** Jeder Schritt ist ein gewöhnlicher Schritt mit neuer Sicht, die Runde schreitet nur durch Aktionen und Zeitlimits voran. Nach einem Neustart geht sie am gleichen Stand weiter.
8. **Der Zufall steckt im Startwert der Runde.** Insel und Würfe folgen daraus.
9. **Die Insel ist ein stehendes Bild,** neu gezeichnet nach jedem Zug. Darüber liegen echte Knöpfe für die Bauplätze, damit Tastatur und Vorlesehilfen sie erreichen. Keine Spiel-Bibliothek nötig.
10. **Prüfung auf drei Ebenen:** Regeln und ganze Partien der Bots am Rundentyp, Bedienung in der Oberfläche, eine Partie mit Fernseher, Handys und Rechner im Browser.

## Risks / Trade-offs

- **Bauplätze liegen auf dem Handy eng beieinander** → man wählt erst, was man baut, und sieht dann nur die Plätze dafür.
- **Ein Spieler baut anders, als sein Team will** → Tipps zeigen den Wunsch der anderen, und in der nächsten Runde ist ein anderer dran.
- **Offene Vorräte verraten Pläne** → hingenommen, das macht das Zuschauen am Fernseher spannender.
