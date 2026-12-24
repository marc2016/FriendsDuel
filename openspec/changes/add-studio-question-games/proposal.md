# Proposal

Issue: #214

## Why

Marc möchte die ganze Oberfläche im Studio sehen (22.12.2026): Die Teams stehen im Studio, die Anzeigen sind auf einem riesigen Monitor, und nur eine Fläche unten bleibt gewöhnliche Bedienung. Bisher gilt das nur für die Lobby und das Schätzduell.

## What Changes

- **Fragespiele auf der Wand:** Mehrheit gewinnt, Bluff-Quiz, Umfragebrett, Musikquiz, Tabu, Undercover, Wer bin ich? und Stadt, Land, Fluss stehen am Fernseher auf der breiten Wand über den Teams. Bei vielen Spielern wechseln Bluff-Quiz, Undercover, Wer bin ich? und Stadt, Land, Fluss auf die hohe Wand.
- **Eigener Bildschirm:** PC und Handy zeigen dieselbe Bühne. Am PC stehen Eingabe, Buzzer und Auswahlknöpfe in der Leiste am unteren Rand. Nur die Felder von Stadt, Land, Fluss stehen auf der Wand.
- **Lampen am Pult** zeigen in allen Spielen mit gleichzeitigen Antworten, wer fertig ist. In Spielen reihum nennt das Lichtband, wer am Zug ist.
- **Ansage vor dem Spiel:** Die Karte des nächsten Spiels steht auf der Wand, die Teams an ihren Pulten. Eine Lampe zeigt, wer angenommen hat.
- **Kleine Animationen:** Bei Punkten fällt Konfetti auf das Pult, die Schritte der Ansage erscheinen nacheinander.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen für die Fragespiele und die Ansage auf der Wand. Die Talkshow-Ecke ist zwischen den Spielen nur noch zu sehen, wenn das nächste Spiel noch offen ist.

## Impact

Nur die Web-App: `rounds/`, `RoundBreakPage.tsx`, `TaskPanelMain.tsx` und `components/stage/`. Server und Protokoll bleiben gleich.
