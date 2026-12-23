# Proposal

Issue: #216

## Why

Lobby, Ansage und Spiele stehen seit #212 bis #215 im Studio. Der Zwischenstand und das Ende des Abends haben noch die alte Seite. Marc möchte alles im Studio sehen, mit kleinen Animationen (22.12.2026).

## What Changes

- **Zwischenstand:** Direkt nach jedem Spiel stehen die Teams sechs Sekunden lang auf Podesten, die so hoch fahren wie ihre Punkte. Die Wand nennt schon das nächste Spiel, der Moderator sagt etwas zum Stand. Danach kommt die Ansage.
- **Siegerehrung:** Das Ergebnis steht auf der Wand. Die Sieger jubeln in der Mitte auf einer goldenen Bühne, das andere Team steht auf seiner Seite, der Moderator gratuliert. Das Publikum klatscht länger.
- **Überall:** Fernseher, PC und Handy zeigen dieselbe Szene. Knöpfe stehen in der Leiste unten.
- **Talkshow-Ecke:** Sie bleibt für die Begrüßung und für die Zeit, in der das nächste Spiel noch offen ist. Am Ende des Abends zeigt die Kamera die Bühne.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen für den Zwischenstand und die Siegerehrung im Studio.

## Impact

Nur die Web-App: `SpectatorStage.tsx`, `RoundBreakPage.tsx`, `ResultPage.tsx`, `StudioBackdrop.tsx` und neue Teile in `components/stage/`. Server und Protokoll bleiben gleich.
