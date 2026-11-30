# Proposal

## Why

FriendsDuel soll ein Teamspiel im Browser für einen Spieleabend werden: Zwei Teams treten in einer frei zusammengestellten Abfolge von Runden gegeneinander an, online oder gemeinsam vor einem Fernseher, bedient per Handy. Das Vorgängerspiel „Bis der Sack platzt“ kann nur einen einzigen Raum, nur einen Rundentyp (Umfragebrett) und kennt keinen gemeinsamen Bildschirm. Es wird deshalb nicht erweitert, sondern FriendsDuel wird neu geschrieben.

Diese Änderung legt das Fundament: die Plattform, in die später Rundentypen als abgeschlossene Pakete eingesteckt werden. Ohne sie kann kein Rundentyp gebaut werden.

## What Changes

- **Räume:** Jeder kann einen Raum eröffnen und bekommt einen Link und einen Raum-Code zum Einladen. Mehrere Räume laufen gleichzeitig und unabhängig.
- **Rollen:** Wer den Raum eröffnet, ist dort Raum-Admin und spielt selbst mit. Über allen Räumen steht ein Hauptadmin für die ganze Seite.
- **Teams:** Spieler geben einen Spitznamen ein und wählen eines von zwei Teams. Sie können die Verbindung verlieren und auf ihren Platz zurückkehren.
- **Abend als Playlist:** Der Raum-Admin stellt eine Abfolge von Runden zusammen. Jeder Eintrag hat einen Rundentyp, dessen Einstellungen und einen Multiplikator. Der Punktestand läuft über den ganzen Abend durch, am Ende gewinnt ein Team.
- **Selbstmoderierender Ablauf:** Zeitlimits laufen automatisch, zwischen den Runden wartet das Spiel, bis alle bereit sind. Der Raum-Admin kann pausieren, Runden überspringen, Punkte korrigieren und Spieler entfernen.
- **Zwei Ansichten:** Das Handy zeigt alles und ist zugleich Buzzer und Eingabe. Ein Fernseher kann denselben Raum als Zuschaueransicht ohne Eingabe und ohne Platz im Team öffnen.
- **Schnittstelle für Rundentypen:** Ein fester Vertrag, über den ein Rundentyp der Plattform mitteilt, wer dran ist, was jede Ansicht sieht und welches Team wie viele Punkte bekommt.
- **Erscheinungsbild:** Spielshow im Geist des Vorgängerspiels: kräftige Anzeigeschrift, tiefblaue Bühne mit Gold-Akzenten und Lauflichtern, eigenes Logo und federnde Show-Momente (Einzelheiten in design.md, Entscheidung 9).
- **Betrieb:** Zwei Docker-Container (Oberfläche und Server), gestartet per Compose.

Nicht Teil dieser Änderung, sondern eigene spätere Änderungen:

- `add-survey-board-round`: das Umfragebrett als erster Rundentyp
- `add-poster-round`: Filmplakate raten als zweiter Rundentyp, samt Anbindung einer Filmdatenbank

## Capabilities

### New Capabilities

- `rooms`: Räume eröffnen, per Link oder Code beitreten, Lebensdauer eines Raums, Wiederverbinden auf den eigenen Platz, Rechte des Raum-Admins über Teilnehmer.
- `teams`: Spitzname, Wahl und Wechsel zwischen zwei Teams, Reihenfolge der Spieler innerhalb eines Teams.
- `match-flow`: Playlist zusammenstellen, Ablauf eines Abends von der Lobby bis zum Sieger, Multiplikatoren, durchlaufender Punktestand, Bereitschaft zwischen Runden, Pausieren und Eingreifen durch den Raum-Admin, Vertrag für Rundentypen.
- `spectator-display`: Zuschaueransicht für einen gemeinsamen Bildschirm ohne Eingabe und ohne Platz im Team.
- `site-admin`: Anmeldung und Rechte des Hauptadmins über alle Räume.

### Modified Capabilities

Keine. Das Projekt hat noch keine Specs.

## Impact

- **Code:** Das Repository ist leer. Es entstehen ein Java-Server (`server/`) und eine React-Oberfläche (`web/`).
- **Abhängigkeiten:** Spring Boot auf dem Server; React, Tailwind und shadcn in der Oberfläche; eine eingebettete Datenbank als Datei.
- **Betrieb:** Zwei Container-Images und eine Compose-Datei; ein Volume für Daten. Der Web-Container ist der einzige Zugang von außen.
- **Vorgängerspiel:** Bleibt unverändert und unabhängig. Seine Regeln dienen als Vorlage, sein Code wird nicht übernommen.
- **Abgrenzung zur TV-Vorlage:** Spielmechanik wird frei umgesetzt. Name, Optik, Sounds und Originalfragen einer Fernsehsendung werden nicht übernommen.
