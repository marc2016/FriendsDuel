# Proposal

Issue: #215

## Why

Die Fragespiele stehen seit #214 auf der Studiowand, auch am PC und auf dem Handy. Die Spiele mit Spielfeld oder Bild haben dort noch die alte Seite: links das Spiel, rechts Punkte und Eingabe. Marc möchte alles im Studio sehen (22.12.2026).

## What Changes

- **Nahe Kamera auf dem eigenen Bildschirm:** Am PC hängt die hohe Wand in der Mitte, die Teams stehen links und rechts, die Punkte hängen über ihnen. Auf dem Handy steht das Spiel oben auf der Wand, darunter die Punkte und die Bedienung.
- **Bedienung unten:** Steuerkreuz, „Fallen lassen“, „TIPP!“, „STOPP“, Farben und Radierer sowie Kanone, Barriere und Monster stehen am PC in der Leiste. Auf der Wand bleibt nur, was zum Bild gehört: das Zeichenblatt, der Bauplatz, die Farbfelder, das Reaktionsfeld und das Ziel eines Kartoffelwurfs.
- **Größeres Bild am PC:** Tipp-Rennen, Heiße Kartoffel und Blind-Stoppuhr zeigen dort dasselbe Bild wie der Fernseher.
- **Kleine Animation:** Die Kamera fährt zu Beginn dieser Spiele näher heran und zur nächsten Ansage zurück.

Betroffen sind Pixel-Schlangen, Turmverteidigung, Stapelturm, Zeichnen & Raten, Bildzoom, Filmplakate, Tipp-Rennen, Farbfolge, Heiße Kartoffel, Blind-Stoppuhr und Reaktionsrunde.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen für die Spiele mit Spielfeld oder Bild auf dem eigenen Bildschirm und für die Kamerafahrt.

## Impact

Nur die Web-App: `rounds/`, `MatchPage.tsx`, `TaskPanelMain.tsx` und `components/`. Server und Protokoll bleiben gleich.
