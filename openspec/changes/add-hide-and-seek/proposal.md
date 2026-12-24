# Proposal

Issue: #236

## Why

Den Spielen fehlt eines, in dem man selbst durch eine Welt läuft. Beim Versteckspiel versteckt sich ein Team in einer großen 2D-Welt, das andere sucht es im Dunkeln mit Taschenlampen, danach wird getauscht. Der Prototyp aus derselben Pull Request hat gezeigt, dass das Laufen über den Server flüssig ist; Marc hat ihn ausprobiert („funktioniert gut“, 24.12.2026).

## What Changes

- **Neuer Rundentyp „Versteckspiel“** mit zwei Hälften, in denen jedes Team einmal versteckt und einmal sucht.
- **Eine Welt, die größer ist als der Bildschirm:** Jeder läuft mit der eigenen Figur, das Bild scrollt mit. Mit wenigen Spielern ist nur ein Teil offen.
- **Zwei Arten, sich zu verstecken:** hinter etwas ducken oder sich als Fass, Kisten, Busch oder Heuballen verkleiden.
- **Suchen mit Taschenlampe:** „Erwischt!“ findet, wer nah und beleuchtet ist. Daneben heißt 3 Sekunden Licht aus. Versteckte kichern alle 20 Sekunden, wer ohne Kostüm rennt, raschelt.
- **Punkte je Hälfte** nach dem Anteil der Gefundenen.
- **Online und am Tisch:** Der Fernseher zeigt ein Fenster je Sucher und nie ein Versteck; das eigene Gerät trägt das Spiel online allein.
- **Neue Abhängigkeit Phaser** (MIT) für das Scrollen und mehrere Kameras, geladen nur für dieses Spiel.

Nicht Teil dieser Änderung: Bots (sie setzen die Runde aus), weitere Welten, weitere Kostüme, einstellbares Tempo und Vibration.

## Capabilities

### New Capabilities

- `hide-and-seek-round`: der Rundentyp „Versteckspiel“ mit Einstellungen, Welt, Bewegung, Verstecken, Suchen, Geheimhaltung, Wertung und Sichten.

### Modified Capabilities

Keine.

## Impact

- **Server:** neues Paket `de.friendsduel.round.hideandseek` mit 20 leichten Schritten je Sekunde.
- **Oberfläche:** Bausteine unter `web/src/rounds/hideAndSeek`; Bewegungen gehen an React vorbei direkt ans Bild (`web/src/connection/movements.ts`).
- **Vertrag der Rundentypen und Datenbank:** keine Änderung.
