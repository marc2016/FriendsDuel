# Proposal

Issue: #431

## Why

Das Umfragebrett (#423) hat gezeigt, dass ein ganzes Spiel in der 3D-Show gezeichnet werden kann. Marc hat am 2026-12-29 zugestimmt, alle Spiele umzuziehen (Übersicht: #436). Dieser Schritt nimmt die Spiele mit Bildern und Karten.

## What Changes

- **Filmplakate und Bildzoom**: das Bild hängt in einem goldenen Rahmen vor der Wand. Schärfer werden, Herauszoomen, Hilfe, falsche Antworten und Lösung zeichnet Godot.
- **Ländersache**: das Land ist ein erhabener Block auf einer geneigten Karte und dreht sich zur Lösung einmal um.
- **Wo liegt das?**: Deutschland als Relief, in dem die Nadeln der Spieler stecken.
- **Zeitstrahl**: die Karten stehen auf einer Schiene, die neue Karte fliegt in ihre Lücke.
- Nadel und Lücke wählt ein Spieler am PC weiter durch Klick oder Tastatur, genau dort, wo Godot sie zeichnet.

Regeln, Nachrichten, Ton und die Ansicht auf dem Handy ändern sich nicht. Pixel und Trickfilm behalten ihre Zeichnung.

## Capabilities

### Modified Capabilities

- `show-3d`: fünf weitere Spiele in 3D.

## Impact

- `stage3d/games/` und die Ansichten der fünf Spiele in `web/src/rounds/`. Server unverändert, keine neue Abhängigkeit.
