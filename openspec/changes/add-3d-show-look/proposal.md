# Proposal

Issue: #423

## Why

Christian wünscht sich FriendsDuel als Show in 3D: Gäste kommen mit der Limousine, sitzen auf Sofas und spielen an Pulten in einem Fernsehstudio. Am 2026-12-29 hat er entschieden, dass auch die Spiele selbst in 3D gezeichnet werden, nicht nur die Bühne darum. Alle Spiele umzuziehen ist viel Arbeit, deshalb beweist dieser erste Schritt den Weg mit einem ganzen Spiel. Marc hat am selben Tag allen Schritten zugestimmt (Übersicht: #436).

## What Changes

- **Neuer Look „3D-Show“** neben Pixel und Trickfilm, zuerst für Fernseher, PC und Tablet. Handys zeigen dabei Trickfilm.
- **Das Studio in 3D** während einer Runde und bei der Ankündigung des nächsten Spiels: beide Teams an ihren Pulten mit Punkten und Lampen, Moderator, LED-Wand und Publikum.
- **Das Umfragebrett in 3D** auf dieser Wand, mit allem, was heute zu sehen ist. Alle anderen Spiele behalten ihre Zeichnung und stehen auf der Wand des 3D-Studios.
- **Rückfall auf Trickfilm**, wenn ein Gerät die 3D-Show nicht zeigen kann.
- **Anzeige der Bildrate** auf Wunsch, damit sie auf echten Geräten gemessen werden kann.

Nicht Teil dieses Schritts: Figuren aus dem Baukasten (#424), das fertige Studio mit Lobby (#425), Ankunft (#426), Sofaecke (#427), Zwischenstand und Finale (#428), weitere Spiele (#429 bis #434) und die 3D-Show auf Handys (#435). Regeln, Nachrichten und Ton ändern sich nicht.

## Capabilities

### New Capabilities

- `show-3d`: die 3D-Show auf großen Bildschirmen, das Umfragebrett darin, der Rückfall auf Trickfilm und die Anzeige der Bildrate.

### Modified Capabilities

- `room-looks`: drei Looks, Pixel, Trickfilm und 3D-Show.

## Impact

- Server: der Look eines Raums kann „3D-Show“ sein, sonst nichts.
- Oberfläche: Look-Wahl, Studioseiten von Zuschaueransicht und eigenem Bildschirm.
- Betrieb: das Image der Oberfläche enthält die 3D-Engine (32 MB, gepackt 9,6 MB); nur Geräte mit diesem Look laden sie. Die Seite muss WebAssembly erlauben.
- Neue Abhängigkeit: Godot 4.8 (MIT), beim Bau geladen.
