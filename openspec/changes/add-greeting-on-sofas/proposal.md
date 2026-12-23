# Proposal

Issue: #240

## Why

Die Begrüßung nach dem roten Teppich lief auf einer eigenen Bühne, die den ganzen Bildschirm verdeckt, und seit dem Umbau der Fragespiele (#214) fährt die Kamera danach direkt zur Spielwand. Die Sofas der Talkshow-Ecke waren am Anfang des Abends deshalb nie zu sehen, obwohl die Spieler dort Platz nehmen sollten (#197). Marc hat das am 23.12.2026 bemerkt.

## What Changes

- **Begrüßung auf den Sofas:** Alle sitzen in der Talkshow-Ecke, der Moderator geht von Gast zu Gast.
- **Auf jedem Bildschirm:** Fernseher, PC und Tablet zeigen beide Sofas, das Handy das Sofa des begrüßten Gastes.
- **Danach** fährt die Kamera auf dem Fernseher von den Sofas zur Spielwand.

Nicht Teil dieser Änderung:

- Dauer, Sätze, Winken, Überspringen und „Weiter“; sie bleiben, wie sie sind.
- Die Sofas zwischen den Spielen.
- Der Look Trickfilm; er behält seine Begrüßung, bis er ein eigenes Studio hat (#234).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `spectator-display`: Neue Anforderung „Begrüßung auf den Sofas“.

## Impact

- **Alle Bildschirme** im Look Pixel zeigen beim Start des Abends die Talkshow-Ecke.
- **Server und Betrieb:** keine Änderung.
