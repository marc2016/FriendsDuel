# Proposal

Issue: #343

## Why

Stimmt eine Frage nicht oder klemmt ein Spiel, erfährt der Betreiber das heute nur zufällig: Jemand merkt es sich, schreibt es nach dem Abend irgendwo hin und weiß dann die Frage nicht mehr genau. Fehler in den Inhalten bleiben so lange stehen. Marc wünscht sich, dass Spieler am Handy Fehler melden und der Super-Admin sie gesammelt sieht.

## What Changes

- **Problem melden:** Jeder Spieler meldet aus dem Raum heraus, dass eine Frage oder Antwort nicht stimmt, etwas nicht funktioniert oder etwas anderes stört. Das Spiel läuft dabei weiter.
- **Die Frage hängt von selbst an:** Niemand muss sie abschreiben. Zur Meldung gehören auch Spiel, Raum, Spitzname, Gerät und Version.
- **Gesammelt beim Super-Admin:** ein Bereich „Meldungen“ mit der Zahl der offenen, in dem Meldungen als erledigt gelten und wieder geöffnet werden können.
- **Direkt zur Korrektur:** Von einer Meldung geht es mit einem Knopf zum gemeldeten Eintrag unter „Inhalte“.
- **Kein Schummeln über Meldungen:** Die gemeldete Frage bleibt verdeckt, solange ihre Runde läuft.

Nicht Teil dieser Änderung:

- Fragen und Begriffe bearbeiten. Das ist eine eigene Änderung (#345); eine Meldung führt nur dorthin.
- Benachrichtigungen, etwa per E-Mail, und Antworten an den Spieler.
- Meldungen von der Startseite, aus dem Profil oder von der Zuschaueransicht.
- Bilder und Bildschirmfotos an einer Meldung.

## Capabilities

### New Capabilities

- `problem-reports`: Probleme aus dem Raum heraus melden, mit dem, was gerade im Spiel ist.

### Modified Capabilities

- `site-admin`: Bereich „Meldungen“ im Admin-Bereich.

## Impact

- **Server und Protokoll:** neue Nachrichten, eine Tabelle für Meldungen; jeder Rundentyp mit Katalog nennt, welche Einträge gerade im Spiel sind.
- **Oberfläche:** Eintrag im Menü des Handys und in der Leiste großer Bildschirme, Formular, Bereich im Admin-Bereich.
- **Datenschutz:** Eine Meldung enthält Spitzname, Raum und Gerät; das Formular sagt das. Erledigte Meldungen werden nach 90 Tagen gelöscht.
- **Doku:** `docs/betrieb.md`, `docs/entwicklung.md` und `docs/rundentypen.md`.
