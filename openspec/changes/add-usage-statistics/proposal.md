# Proposal

Issue: #342

## Why

Der Hauptadmin sieht Räume und Konten, aber nicht, wie der Server genutzt wird. Welche Spiele beliebt sind, welche oft übersprungen oder nicht zu Ende gespielt werden und an welchen Tagen etwas los ist, lässt sich nur raten. Damit fehlt die Grundlage, um zu entscheiden, welches Spiel Arbeit verdient oder abgeschaltet werden kann.

## What Changes

- **Neuer Bereich „Statistik“** im Admin-Bereich, für die letzten 7, 30 oder 90 Tage.
- **Räume und Spieler:** Summe und Verlauf je Tag.
- **Spiele:** wie oft jedes Spiel zu Ende gespielt, übersprungen oder abgebrochen wurde, und welche angebotenen Spiele niemand gespielt hat.
- **Ohne Personenbezug:** Die Statistik enthält keine Spitznamen, Konten oder Raum-Codes.

Nicht Teil dieser Änderung:

- Statistik je Spieler; dafür gibt es das Profil.
- Dauer der Spiele, Vergleich von Zeiträumen und Export.
- Nachträgliches Zählen von Räumen und Spielen aus der Zeit vor dieser Änderung.

## Capabilities

### Modified Capabilities

- `site-admin`: Bereich Statistik mit Räumen, Spielern und Spielen.

## Impact

- **Server:** zählt eröffnete Räume, ihre Spieler und das Ende jeder Runde und behält die Zahlen dauerhaft.
- **Oberfläche:** ein weiterer Bereich im Admin-Bereich.
- **Betrieb:** `docs/betrieb.md` beschreibt, was gezählt wird.
