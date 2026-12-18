# Design

## Context

Das Intro des roten Teppichs ist eine Pause mit Grund `INTRO` (`Room.startedBy`, `PauseCause`, `introEndsAt`); die Oberfläche berechnet jeden Moment aus Startzeit und Serverzeit. Die Begrüßung folgt direkt darauf und funktioniert gleich. Das Studio kommt aus #112.

## Goals / Non-Goals

**Goals:** Begrüßung nach dem Intro mit denselben Mitteln (Pause, geplanter Endzeitpunkt, Überspringen per „Fortsetzen“).

**Non-Goals:** Sprachausgabe, Moderator in anderen Momenten (das bringen #128 und #130).

## Decisions

### Die Begrüßung verlängert die Intro-Pause
Statt eines neuen Raumzustands bekommt die Pause einen zweiten Abschnitt: `PauseCause.INTRO` deckt roten Teppich und Begrüßung ab, `introEndsAt` wächst um 4 s je verbundener Person, und der Raumzustand trägt `greetingStartsAt` und die Reihenfolge mit Satznummer je Person. „Fortsetzen“ überspringt beides. Alternative eigener Grund `GREETING`: mehr Übergänge, gleicher Nutzen.

### Sätze in der Oberfläche, Auswahl im Server
Die Sammlung liegt als Liste in der Oberfläche (`web/src/looks/host/greetings.ts`, mit `{name}` und `{team}`); der Server wählt beim Start nur Nummern ohne Wiederholung (gemischte Reihenfolge, bei mehr Personen von vorn). So bleiben Texte deutsch an einer Stelle und alle Geräte zeigen denselben Satz.

### Winken als kurze Aktion ohne Wirkung auf Punkte
Neue Nachricht `wave`; der Server prüft, dass der Absender gerade begrüßt wird, und schickt ein Ereignis `waved` mit Zeitpunkt. Die Figur winkt 1,5 s. Keine Speicherung über das Ereignis hinaus.

### Moderator als Figur im Avatar-Raster
Eigene feste Figur auf dem 32×44-Raster der Pixel-Avatare (nur Rechtecke), in `web/src/looks/host/`. Vorlage: `docs/ui-vorschlaege/fernsehstudio/studio.js` (`figure('host')`).

## Risks / Trade-offs

- [Mit roter Teppich und Begrüßung dauert der Start bei 10 Personen über eine Minute] → „Fortsetzen“ überspringt beides; Schalter `friendsduel.intro.enabled` schaltet beides in Tests ab.
