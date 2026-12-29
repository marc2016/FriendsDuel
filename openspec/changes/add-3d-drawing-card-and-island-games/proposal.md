# Proposal

Issue: #432

## Why

Im Look 3D-Show (#423) steht bisher nur das Umfragebrett in 3D auf der Wand. Marc hat am 2026-12-29 zugestimmt, alle Spiele umzuziehen (Übersicht: #436). Dieser Schritt übernimmt die Spiele, bei denen gezeichnet, gelegt und gebaut wird.

## What Changes

- **Zeichnen & Raten:** Das Blatt steht als Papier im Studio, ein Stift folgt jedem Strich. Gesuchter Begriff, Tipps und Ergebnis stehen daneben.
- **Stille Post:** Die Kette hängt als Karten auf der Wand, Pfeile zeigen den Weg vom ersten bis zum letzten Schritt.
- **Kartengolf:** Der Platz ist eine Bahn mit Gras, Bunkern und Fahne, die Bälle rollen und fallen ins Loch.
- **Insel-Duell:** Die Insel liegt im Meer, Dörfer, Städte und Wege wachsen darauf, die Würfel rollen.
- **Am eigenen PC** zeichnet Godot nur das Spielfeld; Texte, Karten und Knöpfe bleiben auf der Seite daneben.

Regeln, Nachrichten, Ton, Handys und die Looks Pixel und Trickfilm ändern sich nicht.

## Capabilities

### New Capabilities

- `show-3d-drawing-games`: Zeichnen & Raten, Stille Post, Kartengolf und Insel-Duell in der 3D-Show.

## Impact

- `stage3d/games/`: vier neue Spiele und ihre gemeinsame Grundlage.
- Oberfläche: Die vier Spiele markieren ihr Spielfeld für Godot. Der Server ändert sich nicht.
- Braucht #423 und das Studio aus #425.
