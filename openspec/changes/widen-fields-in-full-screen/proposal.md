# Proposal

Issue: #344

## Why

Im Vollbild (#338) bleiben mehrere Spielfelder fast quadratisch, links und rechts ist der Schirm leer. Marc möchte, dass sie dort in die Breite gehen, wo es Sinn ergibt.

## What Changes

- **Versteckspiel und Nacht im Museum:** Das eigene Fenster füllt die Breite und zeigt seitlich mehr von der Welt.
- **Alien-Alarm und Sockenjagd:** Das ganze Feld wird bis 1,8-mal so breit, am eigenen Gerät und am Fernseher. Figuren behalten ihre Form.
- **Turmverteidigung:** Die Plätze am eigenen Gerät werden breiter, das Feld des Gegners größer.

Nicht Teil dieser Änderung:

- Pixel-Schlangen füllt die Breite schon.
- Bilder mit fester Form: Poster, Zeichnungen, Karten, Umrisse, die Rennstrecke und der Plan des ganzen Museums.
- Handys im Hochformat und die Ansicht ohne Vollbild am eigenen Gerät.

## Capabilities

### Modified Capabilities

- `match-flow`: Spielfelder nutzen im Vollbild die Breite des Schirms.

## Impact

- **Oberfläche:** `web/src/rounds/moving/`, die fünf Spiele, `web/src/index.css`.
- **Server und Protokoll:** keine Änderung, die Regeln rechnen mit demselben Feld.
