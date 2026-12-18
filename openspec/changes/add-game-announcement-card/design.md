# Design

## Context

Die Rundenpause gibt es (`RoomPhase.ROUND_BREAK`, `withReadyDeclaredBy`, `RoundBreakPage` mit „Bereit“), aber nur zwischen Runden. Der Start (`Room.startedBy`) springt in Runde 1. PR #58 (#10) bringt `RoundType.presentation()` mit Kurzbeschreibung, Besetzung und Dauer sowie Cover je Rundentyp.

## Goals / Non-Goals

**Goals:** eine Pause vor jeder Runde mit derselben Logik; Karte statt der heutigen schlichten Rundenpause.

**Non-Goals:** Zeitlimit, Videos, Moderatorsätze.

## Decisions

### Rundenpause auch vor Runde 1
`upcomingIndex()` zeigt beim Start auf 0 und die Phase ist `ROUND_BREAK`, bis alle angenommen haben. Intro und Begrüßung laufen als Pause davor; erst danach zählt „Annehmen“. Die bestehende Bereitschaft wird nur umbenannt („Annehmen“), Logik und Admin-Start bleiben.

### „So geht's“ im Server, Clip in der Oberfläche
`presentation()` bekommt `steps` (genau drei kurze Sätze), damit Texte mit Name und Beschreibung an einer Stelle stehen. Der Beispielclip ist eine React-Komponente je Rundentyp (`web/src/rounds/<typ>/ExampleClip.tsx`), die die echte Spielansicht mit festen Beispieldaten in einer Schleife von 6 bis 10 s durchspielt; keine Videodatei, damit Clip und Spiel nie auseinanderlaufen. Bei reduzierter Bewegung zeigt der Clip ein Standbild.

### Prüfung wie bei #10
Der Abnahmetest für Präsentation prüft zusätzlich drei Schritte; ein Oberflächentest prüft, dass `ROUND_TYPE_BLOCKS` für jeden Rundentyp einen `ExampleClip` hat.

### Abhängigkeit von #10
Umsetzung nach dem Merge von PR #58, weil Kurzbeschreibung und Cover von dort kommen.

## Risks / Trade-offs

- [Browser-Tests starten heute direkt in Runde 1] → Hilfsfunktion, die nach dem Start für alle annimmt.
- [Ein Clip pro Spiel ist Aufwand] → kurze Schleifen, die die vorhandenen Ansichten wiederverwenden.
