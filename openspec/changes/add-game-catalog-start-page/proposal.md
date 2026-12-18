# Proposal

Issue: #5

## Why

Wer heute FriendsDuel öffnet, sieht eine schmale Spalte mit Formularen: Raum-Code, „Raum eröffnen“ mit Spitzname, Figur und Team, Konto. Welche Spiele es gibt, erfährt man erst, nachdem man einen Raum eröffnet hat und im Menü der Raum-Einstellungen die Playlist zusammenstellt. Für einen spontanen Abend („lass uns schnell eine Runde Filmplakate spielen“) sind das zu viele Schritte, und die Startseite verkauft das Spiel nicht: Sie zeigt nichts von dem, was FriendsDuel ausmacht.

Die Startseite soll deshalb zum Schaufenster werden. Sie zeigt alle Spiele als Katalog, und ein Klick auf ein Spiel bringt den Besucher ohne Zwischendialog in eine Lobby, in der genau dieses Spiel schon in der Playlist steht. Von dort lädt er seine Freunde mit einem Link ein. Code-Eingabe und „Raum eröffnen“ bleiben, wie sie sind, für alle, die einen Abend selbst zusammenstellen wollen.

## What Changes

- **Spielekatalog auf der Startseite:** Die Startseite zeigt jedes Spiel, das der Server gerade für die Playlist anbietet, als Karte mit Cover, Name und kurzer Beschreibung. Cover und Beschreibung kommen aus Issue #10. Spiele, die der Server nicht anbietet (Filmplakate ohne TMDB-Schlüssel, die abgeschaltete Testrunde), erscheinen nicht.
- **Schnellstart:** Ein Klick auf eine Karte eröffnet sofort einen neuen Raum. Der Besucher ist darin Spieler und Raum-Admin, die Playlist enthält genau dieses Spiel mit seinen Standardeinstellungen und Multiplikator 1, und er landet in der Lobby. Es öffnet sich kein Dialog und kein Einstellungsmenü; die Einstellungen kann der Raum-Admin in der Lobby wie bisher ändern.
- **Platz beim Schnellstart ohne Rückfrage:** Ein angemeldeter Spieler bekommt seinen gespeicherten Spitznamen, seine gespeicherte Figur und das Team, das er auf diesem Gerät zuletzt gewählt hat. Ein Gast bekommt einen zufälligen Spitznamen, ein zufälliges Team und die auf dem Gerät gemerkte Figur oder, wenn es keine gibt, eine Zufallsfigur.
- **Spitzname und Figur in der Lobby ändern:** Jeder Spieler kann in der Lobby seinen Spitznamen und seine Figur ändern, so wie er heute schon das Team wechseln kann. Das gilt in jeder Lobby, nicht nur nach einem Schnellstart, damit ein Gast seinen Zufallsnamen loswird, ohne den Raum zu verlassen.
- **Einladung in der Lobby:** Die Lobby zeigt Raum-Code und Einladungslink weiter groß und bietet zusätzlich „Link kopieren“ und, wo das Gerät es kann, „Teilen“ an. Wer den Link öffnet, landet wie heute direkt auf der Beitrittsseite dieses Raums.
- **Aufbau der Startseite:** Auf breiten Bildschirmen steht der Katalog links und daneben rechts Raum-Code, „Raum eröffnen“ und Konto. Auf dem Handy steht das Feld für den Raum-Code oben, darunter der Katalog, danach „Raum eröffnen“ und Konto. Die Seite wirkt wie eine Show-Bühne mit Logo, Slogan und Covern, nicht wie ein Formular.
- **Online und am Tisch:** Der Schnellstart und die Einladung funktionieren in beiden Spielmodi (`docs/spielmodi.md`). Online schickt der Raum-Admin den Link an alle; am Tisch öffnen die Mitspieler den Link auf ihren Handys, und der Hauptbildschirm öffnet ihn und wählt „Zuschauen“, wie heute.

Nicht Teil dieser Änderung:

- Fertige Playlists mit mehreren Runden als Katalogeintrag. Gespeicherte Abende gehören zum Playlist-Editor (#9).
- Ein Einstellungsdialog vor dem Schnellstart oder eine Auswahl zwischen Standard- und eigenen Einstellungen.
- Cover und Beschreibungen selbst und die Regel, dass jedes Spiel beides mitbringt; das ist Issue #10.
- Die große Figur mit Bearbeiten-Dialog im Formular „Raum eröffnen“ und auf der Beitrittsseite; das ist Issue #32.
- Musik auf der Startseite; das ist Issue #33.
- Ein QR-Code oder eine eigene Einladungsansicht für den Hauptbildschirm.
- Spitzname oder Figur während eines laufenden Abends ändern.
- Ein neuer Look für die Startseite. Sie zeigt weiter den Look nach „Look ohne Raum“.

## Capabilities

### New Capabilities

- `game-catalog`: Der Spielekatalog auf der Startseite und der Schnellstart. Er umfasst, welche Spiele der Katalog zeigt und was eine Karte zeigt, den Schnellstart in einen neuen Raum mit diesem Spiel in der Playlist, den Platz beim Schnellstart für angemeldete Spieler und Gäste, ein Spiel, das inzwischen nicht mehr angeboten wird, und den Aufbau der Startseite auf breitem Bildschirm und Handy neben Raum-Code, „Raum eröffnen“ und Konto.

### Modified Capabilities

- `rooms`: neue Anforderungen. Die Lobby bietet zu Raum-Code und Einladungslink „Link kopieren“ und „Teilen“ an („Raum-Code und Einladungslink“ selbst bleibt unverändert), und jeder Spieler kann in der Lobby seinen Spitznamen und seine Figur ändern, ohne seinen Platz zu verlieren.
- `teams`: „Team wählen“ erlaubt, dass beim Schnellstart das Team ohne Rückfrage gesetzt wird.

## Impact

- **Server:** eine neue Nachricht, mit der die Startseite die angebotenen Spiele abfragt, eine Erweiterung von „Raum eröffnen“ um ein erstes Spiel, und eine neue Nachricht zum Ändern von Spitzname und Figur in der Lobby, die auch den Platz des Spielers mitführt.
- **Oberfläche:** neue Startseite mit Katalog und zweispaltigem Aufbau, ein Kartenbaustein für ein Spiel (auch für die Spielebibliothek aus #9 gedacht), Kopieren und Teilen in der Lobby, Ändern von Spitzname und Figur in der Lobby, Zufallsspitznamen und gemerktes Team auf dem Gerät.
- **Abhängigkeiten:** Issue #10 (Cover und Beschreibung je Spiel) wird vorher umgesetzt. Issue #32 (Figur im Dialog) liefert den Dialog, den auch die Lobby zum Ändern der Figur nutzt; ohne #32 nutzt sie den heutigen Baukasten-Dialog. Issue #33 (Musik) und Issue #9 (Playlist-Editor) bauen auf derselben Startseite und Lobby auf und werden davon nicht blockiert. `docs/spielmodi.md` aus Issue #6 beschreibt die beiden Spielmodi.
