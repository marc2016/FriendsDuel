# Proposal

Issue: #425

Baut auf dem Grundgerüst der 3D-Show (#423) auf und zeigt die 3D-Figuren aus #424.

## Why

Das Grundgerüst bringt nur ein grobes Studio mit. Lobby, Ankündigung und alle Spiele der 3D-Show sollen in einem fertigen Studio spielen, das auch auf schwachen Fernsehern flüssig läuft.

## What Changes

- **Studio:** Pulte beider Teams mit Buzzer, Punkten, Namen und Lampen, Moderator, LED-Wand mit Glühlampen, Scheinwerfer und Publikum, das klatscht oder erschrickt.
- **Zwei Kameras:** weit für Fragespiele, nah für Spielfelder und Bilder; im Vollbild nur die Wand. Die Kamera fährt von der einen zur anderen.
- **LED-Wand:** Spiele, die Godot zeichnet, erscheinen auf der Wand; die übrigen behalten ihre jetzige Zeichnung genau an ihrer Stelle.
- **Lobby im Studio:** Die Teams stehen an ihren Pulten, freie Plätze sind Umrisse, wer dazukommt, läuft herein.
- **Abstimmung im Studio:** Auch die Abstimmung über die Spiele des Abends läuft an der LED-Wand.
- **Wenige Zeichenaufrufe:** 35 bis 60 je Bild, Figuren mitgezählt, statt etwa 1.280 im groben Modell.

## Capabilities

### Modified Capabilities

- `spectator-display`: Lobby, Abstimmung, Ankündigung und Spiele im 3D-Studio.

## Impact

- Godot: `stage3d/studio/`, Prüfungen in `stage3d/tests/studio_test.gd`.
- Web: Lobby, Abstimmung und Ankündigung übergeben ihre Aufteilung an Godot wie die Spiele.
- Alle Modelle sind im Code gebaut; die Schriften Fredoka und Nunito (OFL) nutzt die Seite schon. Server und Nachrichten bleiben gleich.
