# Proposal

Issue: #83

## Why

Ein Abend mit FriendsDuel soll sich wie eine Spielshow anfühlen. Heute springt der Raum nach „Abend starten“ sofort in die erste Runde. Es fehlt der Moment, in dem die Gäste der Show ankommen: Alle haben gerade ihre Figur gebaut, aber niemand sieht sie groß in Szene gesetzt, bevor gespielt wird.

Marc hat am 18.12.2026 gewünscht: Vor dem ersten Spiel eines kompletten Abends läuft ein kleines Intro. Jede Figur fährt in einer Limousine vor, steigt aus und läuft über einen roten Teppich in das Gebäude der Spielshow, während Reporter fotografieren. Alles 2D und im Pixel-Stil.

## What Changes

- **Einzug über den roten Teppich:** Nach „Abend starten“ läuft vor der ersten Runde ein Intro. Nacheinander fährt für jede Spielerin und jeden Spieler eine Pixel-Limousine vor, die eigene Figur steigt aus, ein Namensschild erscheint, die Figur läuft über den roten Teppich in das Showgebäude, Fotografen hinter Absperrkordeln blitzen.
- **Für alle gleichzeitig:** Das Intro läuft auf dem Hauptbildschirm und auf jedem Gerät im Raum zur selben Zeit; wer während des Intros neu lädt, steigt an der richtigen Stelle wieder ein.
- **Die Runde wartet:** Während des Intros läuft keine Zeit der ersten Runde ab und niemand kann in der Runde handeln. Danach startet die erste Runde mit ihrem gewohnten Start-Band.
- **Überspringen:** Der Raum-Admin kann das Intro überspringen.
- **Nur Pixel-Look:** Das Intro gibt es nur im Look Pixel; in den anderen Looks startet die erste Runde wie heute.
- **Bewegung reduziert:** Wer reduzierte Bewegung eingestellt hat, sieht keine Blitzlicht-Effekte über den ganzen Bildschirm.

Online und am Tisch (`docs/spielmodi.md`): Am Tisch läuft das Intro groß auf dem Hauptbildschirm und klein auf den Handys; online sieht jede Person es auf ihrem eigenen Bildschirm.

Nicht Teil dieser Änderung:

- Ein Intro vor späteren Runden oder für Spieler, die nach dem Start dazukommen.
- Musik oder Geräusche zum Intro.
- Ein Intro in den Looks Primetime und Comic-Pop.
- Eine Raum-Einstellung zum dauerhaften Abschalten.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: Neue Anforderung „Ein Abend beginnt mit dem Einzug über den roten Teppich“: Intro vor der ersten Runde im Pixel-Look, gleichzeitig auf allen Geräten, Runde wartet, Admin kann überspringen.

## Impact

- **Server:** Start des Abends, Pausen und Zeitplanung im Raum; das Ende des Intros wird wie andere Fristen geplant.
- **Protokoll:** Die Pause im Raumzustand sagt, dass sie das Intro ist und wann es endet.
- **Oberfläche:** neue Intro-Szene über allen Bildschirmen des Raums; Pausenhinweis und Admin-Leiste unterscheiden das Intro von einer Pause.
- **Tests:** Server-Tests für Start, Ende und Überspringen; Oberflächentests für die Szene. Browser-Tests laufen weiter ohne Intro.
