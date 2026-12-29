# Proposal

Issue: #430

## Why

In der 3D-Show ist bisher nur das Umfragebrett in 3D gezeichnet. Die Spiele ziehen nacheinander um (Übersicht: #436); dieser Schritt nimmt die Wort- und Rollenspiele. Marc hat am 2026-12-29 allen Schritten zugestimmt.

## What Changes

- **Tabu, Undercover, Wer bin ich? und Gleiche Welle** stehen im Look 3D-Show ganz in 3D auf der Wand des Studios, auf dem Fernseher und auf dem eigenen Bildschirm an PC oder Tablet.
- **Der eigene Bildschirm** zeigt dort auch, was nur dieser Spieler wissen darf: die Tabu-Karte, das eigene Wort, die Begriffe der anderen, das Ziel der Skala.
- **Der Zeiger von Gleiche Welle** lässt sich weiter direkt auf der Skala ziehen.

Regeln, Server und Nachrichten ändern sich nicht. Pixel, Trickfilm und Handys behalten ihre Zeichnung.

## Capabilities

### Modified Capabilities

- `show-3d`: vier weitere Spiele in 3D.

## Impact

- `stage3d/games/`: vier neue Spiele und ihre gemeinsame Grundlage.
- Oberfläche: Gleiche Welle meldet der 3D-Show, wo ihre Skala ist und wo der eigene Zeiger steht.
