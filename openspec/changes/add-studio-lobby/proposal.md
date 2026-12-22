# Proposal

Issue: #213, #205

## Why

Marc möchte die ganze Oberfläche im Studio sehen (22.12.2026). Die Lobby wirkt am PC unaufgeräumt: Raum-Code, Teams, Playlist und Knöpfe stehen in einem losen Raster, das eigene Team in der Mitte, das andere rechts daneben. Er wünscht sich ein Team links, eines rechts, die Playlist in der Mitte, die Knöpfe unten links und den Raum-Code unten rechts.

## What Changes

- **Programm auf der Wand:** Wappen und Spiele des Abends stehen auf der LED-Wand, bei mehr als fünf Spielen in zwei Spalten. Lange Playlists scrollen am PC in der Wand, am Fernseher nennt die letzte Zeile, wie viele noch folgen.
- **Teams an ihren Pulten:** Rot steht immer links und Blau rechts. Hat ein Team weniger Spieler, zeigen Schattenfiguren die freien Plätze. Der Moderator sagt, worauf die Runde wartet.
- **Leiste am PC:** Knöpfe unten links, Einladungslink und Raum-Code unten rechts, wie während der Spiele.
- **Fernseher:** Ein Schild neben der Wand zeigt die drei Schritte, den Raum-Code und die Adresse.
- **Handy:** Wand, Schild mit dem Raum-Code, beide Pulte und darunter die Knöpfe. Große Teams stehen in zwei Reihen untereinander.
- **Kleine Animationen:** Neue Spieler laufen von der Seite an ihren Platz, die Spiele erscheinen Zeile für Zeile, freie Plätze pulsieren sanft.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderungen „Lobby im Studio am Fernseher“ und „Lobby im Studio auf dem eigenen Bildschirm“. Die Kamera zeigt in der Lobby jetzt den Spielbereich statt der Talkshow-Ecke.

## Impact

Nur die Web-App: `LobbyPage.tsx`, `SpectatorPage.tsx`, `Playlist.tsx` und `components/stage/`. Server und Protokoll bleiben gleich.
