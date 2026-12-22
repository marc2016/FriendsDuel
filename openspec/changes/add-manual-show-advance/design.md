# Design

## Context

Pausen laufen über `Pauses` mit einer Ursache (`PauseCause`); während einer Pause steht die Rundenzeit still, nach dem Fortsetzen ist sie um die Pause verschoben. Fragen enden heute, wenn die Zeit der Auflösung um ist (Zeitlimit) oder beim Survey-Board mit dem letzten Aufdecken (Weckzeit).

## Decisions

- `ShowAdvance` (`MANUAL`, `AUTOMATIC`) am Raum. Räume aus alten Speicherständen und `Room.openedBy` haben `AUTOMATIC`, damit sich nichts Bestehendes ändert; der Server setzt beim Eröffnen den Standard aus `friendsduel.show.advance` (Standard `MANUAL`). Tests und Browser-Tests stellen `AUTOMATIC` ein.
- `RoundType.resultEndsAt(state)`: wann die Auflösung der laufenden Frage endet, sonst leer. Umgesetzt für Schätzduell, Mehrheit gewinnt, Wer bin ich?, Undercover, Stadt-Land-Fluss, Bluff, Musikquiz, Zeichnen, Tabu, Bildzoom, Filmplakate und Umfragebrett.
- Halt: Bevor der Raum eine fällige Rundenzeit oder Weckzeit an die Runde gibt, prüft er bei `MANUAL`, ob das Ende der Auflösung erreicht ist, und hält dann mit der neuen Ursache `STANDINGS` genau am Ende der Auflösung an. „Weiter“ ist das bestehende Fortsetzen; danach gibt der Raum die fälligen Ereignisse sofort an die Runde, ohne erneut zu halten.
- Begrüßung: Bei `MANUAL` beendet die Zeit das Intro nicht; das Fortsetzen des Admins beendet es wie heute das Überspringen.
- Protokoll: `RoomView.advance`, `PauseView.standings`, Nachricht `setShowAdvance`.

## Risks / Trade-offs

- Ein vergessener Admin hält die Show an → jeder sieht, worauf gewartet wird; die Einstellung ist jederzeit änderbar.
