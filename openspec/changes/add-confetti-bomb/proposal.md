# Proposal

Issue: #273

## Why

In allen Spielen von FriendsDuel spielen die Teams gegeneinander. Ein Spiel, bei dem alle an einem Strang ziehen, fehlt. Bei der Konfetti-Bombe sieht nur einer die Vorderseite der Bombe, alle anderen haben die Anleitung. Entschärfen klappt nur, wenn alle miteinander reden.

## What Changes

- **Neuer Rundentyp „Konfetti-Bombe“:** Alle Spieler beider Teams entschärfen zusammen Module gegen eine gemeinsame Uhr, normalerweise vier Module in vier Minuten.
- **Geteilte Rollen:** Einer steht an der Bombe und sieht als Einziger das Modul. Die Einträge der Anleitung sind auf alle anderen verteilt, bei jedem Modul bekommt jeder mindestens einen. Nach jedem gelösten Modul geht ein anderer an die Bombe.
- **Vier Modularten:** Drähte, Zeichen, Knopf und Lichtfolge. Aufgaben und Anleitung entstehen bei jeder Runde neu, jede Aufgabe hat genau eine Lösung.
- **Fehler:** Jeder Fehler kostet 20 Sekunden, beim dritten geht die Bombe hoch, ebenso bei abgelaufener Zeit. Dann regnet es Konfetti.
- **Auflösung:** Am Ende sehen alle ein Modul mit Vorderseite, den entscheidenden Einträgen und der Lösung.
- **Gemeinsame Punkte:** Beide Teams bekommen je gelöstem Modul gleich viele Punkte.
- **Einstellungen:** Zeit, Zahl der Module und Punkte je Modul.
- **Am Tisch (Sofa-Modus):** Der Hauptbildschirm zeigt nur die Rückseite mit Uhr, gelösten Modulen und Fehlern. Die Handys zeigen Vorderseite oder Anleitung.
- **Online:** dieselben Ansichten auf jedem Gerät. Alle müssen sich hören, zum Beispiel in einem Anruf; das steht auf der Ankündigungskarte.
- **Harmlos:** Konfetti und Papierschlangen, kein Sprengstoff.

Nicht Teil dieser Änderung:

- „Team gegen Team“ mit derselben Bombe für beide Teams.
- Mitspielende Bots, auch KI-Bots: Das Spiel lebt vom Reden, sie setzen aus.
- Ein Chat für Runden ohne Anruf.
- Eine Vorderseite, die mehrere Spieler zugleich bedienen.
- Ein Inhaltspaket.

## Capabilities

### New Capabilities

- `confetti-bomb-round`: Der Rundentyp „Konfetti-Bombe“ mit Einstellungen, Rollen, verteilter Anleitung, den vier Modularten, Fehlern, Ende, Auflösung, Wertung und den Sichten in beiden Spielmodi.

### Modified Capabilities

Keine.

## Impact

- **Server:** ein neuer Rundentyp nach dem Vertrag aus `docs/rundentypen.md`.
- **Oberfläche:** Bausteine für Handy, Hauptbildschirm und Einstellungen, Pixel-Grafiken für Bombe und Zeichen, Cover und Icon.
- **Vertrag, Datenbank, Inhalte:** keine Änderung.
