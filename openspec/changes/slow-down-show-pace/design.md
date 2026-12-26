# Design

## Context

Jeder Rundentyp plant seine Zeiten heute selbst mit festen Konstanten, zum Beispiel `SurveyBoard.INTRO` 3 s und `VERDICT` 3 s, `EstimationDuelRoundType.REVEAL` 12 s, `MajorityGameRoundType.REVEAL` und `WhoAmIRoundType.REVEAL` 15 s, `WordRoundType.SHOWING` 8 s. Zeiten laufen über die Rundenzeit, die bei Pausen verschoben wird (`Pauses.timeShift`).

## Goals / Non-Goals

**Goals:** gemeinsame Längen für Lesezeit, Spannung und Zwischenstand; jede Runde baut sie in ihre Phasen ein.

**Non-Goals:** Tempo-Einstellung im Raum, Sprachausgabe.

## Decisions

### Eine Klasse mit den Längen
`ShowPace` im Server (`round/ShowPace.java`) mit Lesezeit 4 s, Spannung 6 s und Zwischenstand 5 s, über `friendsduel.pace.*` einstellbar. Die Tests setzen `0s`, was den Abschnitt abschaltet.

### Lesezeit und Zwischenstand macht die Plattform, nicht jeder Rundentyp
Ein Rundentyp sagt nur, wann seine Frage begonnen hat (`questionStartsAt`) und wann seine Auflösung endet (`resultEndsAt`). Der Raum hält dort die Rundenzeit an, wie schon beim Warten auf „Weiter“ (`PauseCause.READING` und `STANDINGS`), diesmal mit einem Ende. Dadurch bekommt jede Frage danach ihre volle Zeit, Eingaben sind von selbst gesperrt, Bots warten mit, und ein neues Spiel braucht eine Methode statt eigener Phasen.

Alternative: Phasen `reading` und `standings` in jedem Rundentyp. Verworfen, weil jeder Rundentyp dasselbe noch einmal bauen und testen müsste.

### Anhalten in einem dieser Abschnitte
Aus dem Abschnitt wird eine gewöhnliche Pause. Danach beginnt er von vorn: In der Pause sitzen alle auf den Sofas, und die Frage war nicht zu sehen.

### Spannung ist eine Phase des Rundentyps
Nur der Rundentyp kennt seine Antworten. Er schickt sie in der Phase `suspense` als `SuspenseView` mit; `UncoveredAnswers` deckt sie auf allen Geräten gleich auf. Punkte und Effekte entstehen erst mit der Auflösung danach. Stadt, Land, Fluss hat keine Spannung, weil dort alle die Tabelle gemeinsam prüfen, Bluffen deckt schon einzeln auf.

## Risks / Trade-offs

- [Ein Abend wird spürbar länger, etwa 15 s je Frage] → gewünscht; eine Tempo-Einstellung wäre eine eigene Änderung.
- [Viele Rundentypen ändern sich auf einmal] → gemeinsame Hilfe für die Phasen, ein Rundentyp nach dem anderen.
