# Design

## Context

Lobby und Einstellungen zeigen Code und Link. Für den QR-Code fehlt bisher ein Baustein.

## Goals / Non-Goals

**Goals:** Jede Handykamera liest den QR-Code in jedem Look und in jeder unterstützten Bildschirmgröße.

**Non-Goals:** Ein QR-Code im Stil des Looks, mit Logo oder Farben.

## Decisions

- **`qrcode.react` zeichnet den QR-Code als SVG im Browser.** Die Bibliothek ist klein, hat selbst keine Abhängigkeiten und steht unter der ISC-Lizenz. Ein Dienst im Internet, der Bilder liefert, würde die Links der Räume erfahren und fiele ohne Netz aus.
- **Schwarz auf Weiß mit dem weißen Rand der Norm, in jedem Look.** Umgekehrte oder bunte Codes lesen manche Kameras nicht.
- **Breiten als Vielfaches von 37 Pixeln am PC und Fernseher.** Eine übliche Adresse ergibt mit Rand 37 Module; so ist jedes Modul gleich viele ganze Pixel breit.
- **Zwischen 768 und 1600 Pixeln Breite steht der QR-Code am Fernseher neben Code und Adresse**, sonst darüber. Dort ist die Höhe knapp, und die Wand mit den Spielen braucht Platz.

## Risks / Trade-offs

- Die Leiste der Lobby am PC wird höher. Die Pulte und die Wand passen trotzdem ohne Scrollen auf 1280 × 720.
