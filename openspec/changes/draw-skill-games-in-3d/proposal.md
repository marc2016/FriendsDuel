# Proposal

Issue: #433

## Why

Das Umfragebrett (#423) hat gezeigt, dass ein ganzes Spiel in der 3D-Show gezeichnet werden kann. Marc hat am 2026-12-29 zugestimmt, alle Spiele umzuziehen (Übersicht: #436). Dieser Schritt nimmt die acht Reaktions- und Geschicklichkeitsspiele.

## What Changes

- **Reaktionsrunde**: ein großes Signalfeld auf der Wand, das zum selben Zeitpunkt umschlägt wie auf allen Geräten, danach ein Siegertreppchen.
- **Blind-Stoppuhr**: eine Stoppuhr, die sich nach drei Sekunden verdeckt; zur Auflösung stehen die Spieler links und rechts der Zielzeit.
- **Farbfolge**: vier Tasten, die leuchten und eingedrückt werden.
- **Tipp-Rennen**: die Figuren der Spieler laufen auf ihren Bahnen.
- **Heiße Kartoffel**: die Kartoffel springt von Figur zu Figur.
- **Stapelturm**: zwei Kräne, die Steine pendeln nach derselben Formel wie auf dem Server.
- **Turmverteidigung**: alle Felder von oben, mit Kanonen, Barrieren und Monstern.
- **Konfetti-Bombe**: die Rückseite für alle, die Vorderseite nur für den Spieler an der Bombe, die Anleitung nur für ihre Leser.
- Wer am PC spielt, bedient Tasten, Drähte und Bauplätze weiter durch Klick oder Tastatur, genau dort, wo Godot sie zeichnet.

Regeln, Nachrichten, Ton und die Ansicht auf dem Handy ändern sich nicht. Pixel und Trickfilm behalten ihre Zeichnung.

## Capabilities

### Modified Capabilities

- `show-3d`: acht weitere Spiele in 3D.

## Impact

- `stage3d/games/` und die Ansichten der acht Spiele in `web/src/rounds/`. Server unverändert, keine neue Abhängigkeit.
