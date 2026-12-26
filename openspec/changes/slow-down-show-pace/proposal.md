# Proposal

Issue: #130

## Why

Marc hat am 18.12.2026 eine Proberunde gespielt: alles ging sehr schnell hintereinander. Nach einer Auflösung beginnt die nächste Frage sofort, eine Frage erscheint und die Zeit läuft im selben Moment, und Punkte werden kaum gefeiert. Die Show soll entschleunigt werden, damit alle mitbekommen, was passiert ist.

## What Changes

- **Lesezeit vor jeder Frage:** Eine Frage erscheint zuerst ohne laufende Zeit, damit alle sie lesen können; erst danach darf geantwortet werden.
- **Spannung vor der Auflösung:** Wo mehrere Antworten oder Schätzungen aufgedeckt werden, erscheinen sie einzeln nacheinander statt alle auf einmal.
- **Zwischenstand nach jeder Frage:** Nach der Auflösung bleibt kurz Zeit für Applaus und den Punktestand, bevor die nächste Frage kommt.
- **Gleich in allen Spielen:** Die Längen dieser Abschnitte gelten für alle Spiele mit Fragen und stehen an einer Stelle.
- **Pausieren bleibt:** Der Raum-Admin kann wie heute jederzeit anhalten.

Online und am Tisch (`docs/spielmodi.md`): Die Abschnitte laufen auf allen Geräten gleichzeitig; am Tisch zeigt der Hauptbildschirm Lesezeit, Spannung und Zwischenstand groß, das Handy zeigt, dass gerade nicht geantwortet werden kann.

Nicht Teil dieser Änderung:

- Eine Einstellung für das Tempo (gemütlich, normal, schnell).
- Ein Moderator, der Fragen vorliest (Moderator kommt mit #127).
- Die Pause vor jedem Spiel (#128) und das Publikum (#129).
- Spiele ohne Fragen, etwa Tower Defense.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Neue Anforderung „Ruhiges Tempo zwischen den Fragen“.

## Impact

- **Server:** Die Plattform hält für Lesezeit und Zwischenstand an, die Rundentypen mit Fragen nennen nur die Zeitpunkte; Spannung als Phase in Schätzduell, Mehrheit gewinnt und Undercover; gemeinsame Längen.
- **Protokoll:** Die Pause der Ansicht sagt, ob gelesen wird oder der Zwischenstand läuft und wann es weitergeht; Rundeninhalte tragen die einzeln aufzudeckenden Antworten.
- **Oberfläche:** Anzeige von Lesezeit, einzelnem Aufdecken und Zwischenstand in allen Spielansichten.
- **Tests:** Server-Tests je Rundentyp für die neuen Abschnitte; Browser-Tests werden länger oder verkürzen die Längen über eine Einstellung für Tests.
