# Proposal

Issue: #112

## Why

FriendsDuel soll sich wie eine Fernsehshow anfühlen. Heute steht hinter allem eine Bühne mit Nachthimmel, Sonne und Stadt. Sie sieht nach Retro-Arcade aus, aber nicht nach einem Studio, in dem eine Show aufgezeichnet wird. Marc hat am 18.12.2026 gewünscht, dass der Hintergrund zu einem Filmstudio passt: Kameras, die aufzeichnen, Scheinwerfer und so weiter. Einen eigenen Hintergrund je Spiel hat er ausdrücklich verworfen.

## What Changes

- **Ein Fernsehstudio als einziger Hintergrund:** Hinter allen Bildschirmen eines Raums steht dasselbe Studio statt Himmel, Sonne und Stadt.
- **Erkennbar als Studio:** Scheinwerfer an einer Traverse mit Lichtkegeln, eine LED-Wand mit dem Sendelogo, Kameras, an denen ein rotes Licht zeigt, dass aufgezeichnet wird, und ein leuchtendes „On Air“-Schild.
- **Teamseiten bleiben:** Der Boden zeigt weiter die Seite von Team Rot links, Gold in der Mitte und Team Blau rechts.
- **Für Fernseher und Handy:** eine breite Fassung für den Fernseher und eine hohe für das Handy.
- **Lesbar:** Texte auf dem Studio halten dieselben Grenzen für Kontrast ein wie heute.

Online und am Tisch (`docs/spielmodi.md`): Das Studio steht hinter jeder Ansicht, groß auf dem Hauptbildschirm und hoch auf jedem Handy oder Rechner.

Nicht Teil dieser Änderung:

- Ein eigener Hintergrund je Spiel.
- Moderator (#127), Ankündigungskarte (#128), Publikum (#129) und Tempo (#130).
- Bewegte Kamerafahrten oder Schnitte zwischen Kameras.
- Der rote Teppich (#83) bleibt, wie er ist.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `room-looks`: Neue Anforderung „Die Bühne ist ein Fernsehstudio“.

## Impact

- **Oberfläche:** das gezeichnete Bühnenbild hinter allen Raum-Bildschirmen, in breiter und hoher Fassung.
- **Tests:** Oberflächentests für das Bühnenbild, Kontrastprüfungen der Browser-Tests, neue Screenshots für die README.
- **Server und Protokoll:** keine Änderung.
