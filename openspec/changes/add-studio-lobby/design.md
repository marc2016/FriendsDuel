# Design

## Context

Die Bühne aus Wand, Pulten und Fußleiste kommt aus #212. Entwürfe: `docs/screenshots/studio-ui/`.

## Goals / Non-Goals

**Goals:** eine Lobby auf derselben Bühne wie die Spiele, am Fernseher, PC und Handy.

**Non-Goals:** neue Einstellungen in der Lobby, Änderungen am Server.

## Decisions

### 1. Eine Playlist für alle Bildschirme
`Playlist` zeigt auf der Wand Symbol, Name und Multiplikator, auf dem eigenen Bildschirm dazu die Einstellungen. Am Fernseher fehlen diese, weil dort niemand scrollen kann.

### 2. Freie Plätze nur zum Ausgleich
Freie Plätze zeigt das kleinere Team so viele, wie ihm zum größeren fehlen, höchstens drei. Der Raum fasst zwölf Spieler, zwölf Schatten wären nur unruhig.

### 3. Die Kamera bleibt im Spielbereich
Die Lobby zeigt Pulte, also steht die Kamera dort. Erst zur Rundenpause fährt sie in die Talkshow-Ecke.
