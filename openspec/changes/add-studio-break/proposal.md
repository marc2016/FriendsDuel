# Proposal

Issue: #222

## Why

Hält der Raum-Admin den Abend an, bleibt das Bild einfach stehen: Die Show wirkt eingefroren, und wer die Aufgabe noch sieht, kann in der Pause weiter darüber nachdenken. Marc möchte (23.12.2026), dass dann alle Figuren wieder in die Talkshow-Ecke gehen und der Moderator die Zeit überbrückt.

## What Changes

- **Pause in der Talkshow-Ecke:** Ist der Abend angehalten, laufen alle Figuren mit dem Moderator zu den Sofas und setzen sich. Die Zeit steht ab dem ersten Moment still.
- **Der Moderator überbrückt:** Er sagt etwa alle 12 Sekunden etwas Neues und spricht dabei die Spieler mit Namen an.
- **Kein Vorteil durch die Pause:** Die Aufgabe ist während der Pause auf keinem Bildschirm zu sehen. Schon Eingetipptes bleibt erhalten.
- **Weg zurück:** Nach „Fortsetzen“ gehen alle zurück; erst danach laufen die Zeiten weiter.
- **Fehlt ein ganzes Team** oder wurde der Server neu gestartet, zeigt die Show dieselbe Szene; der Moderator nennt das fehlende Team.

Nicht Teil dieser Änderung:

- Einzug, Begrüßung, das Warten auf „Weiter“ nach einer Frage und das Glücksrad vor dem nächsten Spiel; sie behalten ihre eigenen Szenen.
- Nahaufnahmen (#198) und eine Stimme für den Moderator (#199).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Neue Anforderung „Weg zurück ins Spiel“.
- `spectator-display`: Neue Anforderung „Pause in der Talkshow-Ecke“.

## Impact

- **Alle Bildschirme:** Fernseher, PC, Tablet und Handy zeigen in der Pause dieselbe Szene, das Handy nur das Sofa des eigenen Teams.
- **Raum-Admin:** Nach „Fortsetzen“ dauert es drei Sekunden, bis das Spiel läuft.
- **Betreiber:** Die Dauer des Rückwegs ist einstellbar.
