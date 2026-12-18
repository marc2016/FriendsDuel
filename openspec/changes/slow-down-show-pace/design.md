# Design

## Context

Jeder Rundentyp plant seine Zeiten heute selbst mit festen Konstanten, zum Beispiel `SurveyBoard.INTRO` 3 s und `VERDICT` 3 s, `EstimationDuelRoundType.REVEAL` 12 s, `MajorityGameRoundType.REVEAL` und `WhoAmIRoundType.REVEAL` 15 s, `WordRoundType.SHOWING` 8 s. Zeiten laufen über die Rundenzeit, die bei Pausen verschoben wird (`Pauses.timeShift`).

## Goals / Non-Goals

**Goals:** gemeinsame Längen für Ansage, Spannung und Zwischenstand; jede Runde baut sie in ihre Phasen ein.

**Non-Goals:** Tempo-Einstellung im Raum, Sprachausgabe.

## Decisions

### Eine Klasse mit den Längen
`ShowPace` im Server (`round/ShowPace.java`) mit `ANNOUNCEMENT` 4 s, `SUSPENSE` 6 s, `STANDINGS` 5 s, über `friendsduel.pace.*` für Tests verkürzbar (Browser-Tests setzen kurze Werte). Rundentypen bekommen sie über den Kontext und ersetzen ihre eigenen Intro-Konstanten.

### Abschnitte als Phasen der Runden
Jeder Rundentyp mit Fragen bekommt die Phasen `announcing` und `standings` vor und nach der Frage; `suspense` dort, wo mehrere Antworten aufgedeckt werden (Schätzduell, Mehrheit gewinnt, Stadt, Land, Fluss, Undercover-Abstimmung). Rundeninhalte tragen `phase` und `phaseEndsAt`, damit alle Geräte gleich anzeigen. Antworten in `announcing` lehnt der Server mit derselben Meldung ab wie außerhalb der Antwortzeit.

### Spannung zeigt Einzelne, Auflösung bleibt
In `suspense` deckt die Oberfläche die Antworten in gleichmäßigen Abständen auf (6 s geteilt durch Zahl der Antworten, höchstens 1,5 s je Antwort); die bisherige Auflösung folgt unverändert.

### Reihenfolge der Umsetzung
Erst `ShowPace` mit Schätzduell (größte Wirkung), dann die übrigen Spiele, je ein Commit mit Tests.

## Risks / Trade-offs

- [Ein Abend wird spürbar länger, etwa 15 s je Frage] → gewünscht; eine Tempo-Einstellung wäre eine eigene Änderung.
- [Viele Rundentypen ändern sich auf einmal] → gemeinsame Hilfe für die Phasen, ein Rundentyp nach dem anderen.
