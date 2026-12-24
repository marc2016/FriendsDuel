# Proposal

Issue: #248

## Why

Welche Spiele es gibt, sieht man heute erst, wenn man einen Raum eröffnet und den Playlist-Editor öffnet. Für eine schnelle Runde und erst recht zum Ausprobieren sind das zu viele Schritte: Raum eröffnen, Spiel hinzufügen, Bots dazuholen, Abend starten. Wer wissen will, wie sich ein Spiel anfühlt, soll es mit wenigen Klicks allein spielen können.

## What Changes

- **Spielebibliothek:** Die Startseite führt zu einer Übersicht aller Spiele, die der Server gerade anbietet. Jede Karte zeigt auch, ob das Spiel mit Bots, allein oder nur mit Freunden geht.
- **Spieldetails:** Ein Klick auf ein Spiel zeigt Beschreibung, Ablauf und Beispiel. Jedes Spiel hat eine eigene Adresse.
- **Schnelles Spiel:** Ein Knopf eröffnet einen Raum mit diesem Spiel in der Playlist. Die Lobby zeigt den Link zum Verschicken.
- **Mit Bots starten:** Der Spieler wählt die Anzahl der Bots und ist sofort im Spiel, ohne Lobby, roten Teppich und Ankündigung.
- **Spiele ohne Bots:** Können Bots ein Spiel noch nicht, lässt es sich allein ausprobieren, wenn das einen Sinn hat. Sonst steht dort, dass es Mitspieler braucht.
- **Link kopieren und teilen:** Die Lobby bietet beim Einladungslink einen Knopf zum Kopieren an, auf dem Handy zum Teilen.

Nicht Teil der Änderung: Bots für weitere Spiele, die Wahl ihrer Stärke in der Bibliothek, Einstellungen des Spiels vor dem Start und Spitzname oder Figur in der Lobby ändern.

## Capabilities

### New Capabilities

- `game-library`: Übersicht und Details der Spiele für Besucher ohne Raum, schnelles Spiel mit Einladungslink und Start allein mit Bots.

### Modified Capabilities

- `rooms`: Neue Anforderung „Einladungslink kopieren und teilen“.

## Impact

Startseite, zwei neue Seiten, Lobby, Protokoll und das Eröffnen von Räumen auf dem Server. Jedes neue Spiel muss sagen, ob man es allein ausprobieren kann. Die Datenbank bleibt gleich.

Diese Änderung ersetzt den nie umgesetzten Plan `add-game-catalog-start-page` aus Issue #5.
