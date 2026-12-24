# Design

## Context

Der Abend startet heute direkt in Runde 1 (`Room.startedBy`). Pausen (`Pauses`) halten die Zeit der Runde an und sperren Handlungen; der Admin kann eine Pause aufheben.

## Decisions

### Das Intro ist eine Pause mit eigenem Grund
`PauseCause.INTRO`. Beim Start im Look Pixel beginnt der Abend pausiert. Dadurch stehen Rundenzeit und Handlungen ohne neue Logik still, und „Fortsetzen“ des Admins ist das Überspringen. Das Ende liegt bei `pausedSince + Dauer`; der Server plant es wie Fristen der Runde und hebt die Pause dann auf. Der Wechsel aus der Intro-Pause zählt als Start der Runde (`TransitionEffects`), damit das Start-Band erst danach kommt.

### Dauer fest aus Spielerzahl
Eröffnung 3 s, je Einzug 4 s, Abschluss 2,5 s. Die Pause im Raumzustand trägt `introEndsAt`; die Oberfläche berechnet jeden Moment aus `since` und der Serverzeit, so laufen alle Geräte gleich und ein Neuladen steigt an der richtigen Stelle ein. Reihenfolge der Einzüge: Teams und Spieler wie im Raumzustand.

### Abschaltbar für Tests
`friendsduel.intro.enabled` (Standard an). Server- und Browser-Tests schalten es ab, damit bestehende Abläufe sofort in Runde 1 beginnen; eigene Tests schalten es an.

### Nach einem Neustart
Ein laufendes Intro wird beim Wiederherstellen zu einer normalen Neustart-Pause; der Admin setzt fort.

### Szene als SVG im Pixelraster
Eine SVG-Szene 320×180 mit `crispEdges`; Gebäude, Limousine, Fotografen und Teppich aus Rechtecken, die Figuren aus `pixelFigure`. Positionen werden aus der verstrichenen Zeit berechnet (keine CSS-Animationen), damit Geräte synchron sind und Tests einen Zeitpunkt prüfen können.

## Risks / Trade-offs

- Bei vielen Spielern dauert das Intro lang (10 Spieler ≈ 45 s); Überspringen ist der Ausweg.
