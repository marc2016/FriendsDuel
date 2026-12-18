# Proposal

Issue: #128

## Why

Bei einer Proberunde ging alles sehr schnell hintereinander, und vor einem neuen Spiel weiß nicht jeder, was zu tun ist. Die Rundenpause zeigt heute nur Name und Einstellungen der nächsten Runde, und vor der ersten Runde gibt es gar keine Pause. Marc hat am 18.12.2026 gewünscht: Vor jedem Spiel zeigt eine Karte, was als Nächstes kommt und wie es geht, mit einem kleinen Beispielclip und einem kurzen Beschreibungstext, und alle drücken „Annehmen“, bevor es weitergeht.

## What Changes

- **Ankündigungskarte vor jedem Spiel:** Vor jeder Runde, auch vor der ersten, erscheint eine Karte mit Rundennummer, Name des Spiels, Beispielclip, Kurzbeschreibung, drei Schritten „So geht's“ und den Einstellungen der Runde.
- **Beispielclip:** ein kurzer, sich wiederholender Ausschnitt des Spiels mit Beispieldaten, sichtbar als Beispiel gekennzeichnet.
- **Moderator sagt an:** Der Moderator (Figur aus #127) steht neben der Karte und sagt das Spiel mit einem Satz an.
- **Reihenfolge beim Start:** roter Teppich, Begrüßung, Ankündigungskarte, erste Runde. „Fortsetzen“ des Admins überspringt Intro und Begrüßung, nie die Karte.
- **Alle nehmen an:** Jede verbundene Person drückt „Annehmen“; die Karte zeigt, wer schon angenommen hat. Sobald alle angenommen haben, beginnt die Runde. Der Raum-Admin kann wie heute ohne Warten starten.
- **Jedes Spiel bringt seine Ankündigung mit:** Neben Name, Kurzbeschreibung und Cover (#10) braucht jedes Spiel „So geht's“ und einen Beispielclip.

Online und am Tisch (`docs/spielmodi.md`): Am Tisch zeigt der Hauptbildschirm die große Karte mit Clip und Stand der Zusagen, jedes Handy dieselbe Karte kompakt mit dem Knopf „Annehmen“. Online sieht jede Person die Karte mit Knopf auf dem eigenen Bildschirm.

Nicht Teil dieser Änderung:

- Gesprochene Sprache des Moderators.
- Echte Videos oder Ton im Beispielclip.
- Ein Zeitlimit, nach dem die Karte von selbst weitergeht.
- Cover und Kurzbeschreibung selbst (#10).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `match-flow`: „Abend starten“ und „Rundenpause“ ändern sich, damit auch vor der ersten Runde angekündigt wird; neue Anforderungen „Ankündigungskarte vor jedem Spiel“ und „Jedes Spiel bringt seine Ankündigung mit“.

## Impact

- **Server:** Ablauf nach dem Start des Abends (Pause vor Runde 1), Bereitschaft heißt „Annehmen“.
- **Protokoll:** Raumzustand trägt die Ankündigung auch vor der ersten Runde.
- **Oberfläche:** neue Ankündigungskarte für Fernseher und Handy ersetzt die heutige Rundenpause; Beispielclip und „So geht's“ je Rundentyp.
- **Rundentypen:** jeder Rundentyp liefert „So geht's“ und einen Beispielclip; Prüfung wie bei Cover und Beschreibung (#10).
- **Tests:** Server-Tests für die Pause vor Runde 1, Oberflächentests für Karte und Clip, Browser-Tests, die heute direkt in Runde 1 starten, nehmen die Karte an.
