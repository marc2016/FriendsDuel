# Proposal

Issue: #338

## Why

Während eines Spiels teilt sich der Spielbereich den Schirm mit Studio, Teams und Leisten. Marc möchte ihn jederzeit per Knopf auf den gesamten Bildschirm bringen können.

## What Changes

- **Knopf „Vollbild“ an der Studiowand:** in jedem Spiel, auf Fernseher, PC, Tablet und Handy, in beiden Looks. Die Wand füllt dann den Schirm, ohne Teams, Studio und Raum-Code. Wo der Browser es anbietet, wechselt auch er in den Vollbildmodus.
- **Alles zum Spielen bleibt:** Zeit, wer dran ist, Antwortfeld, Buzzer und Steuerung, das Admin-Menü und am Fernseher der Tonschalter.
- **Zurück** führen derselbe Knopf, Esc und das Ende des Abends. Von Spiel zu Spiel bleibt das Vollbild.

Nicht Teil dieser Änderung:

- Lobby, Ansage, Zwischenstand und Siegerehrung ohne Studio.
- Eine Einstellung für den ganzen Raum: Jedes Gerät schaltet für sich.

## Capabilities

### Modified Capabilities

- `match-flow`: Der Spielbereich lässt sich auf jedem Gerät auf den ganzen Schirm bringen.

## Impact

- **Oberfläche:** `web/src/lib/fullGameArea.ts`, `web/src/components/FullScreenButton.tsx`, Studiowand, Spielseite, Zuschaueransicht, `web/src/index.css`.
- **Server und Protokoll:** keine Änderung.
