# Proposal

Issue: #10

## Why

Ein Rundentyp hat heute nur eine Kennung und einen Namen („Testrunde“, „Umfragebrett“, „Filmplakate“). Wer die Playlist zusammenstellt, wählt aus einer Liste von Namen, und wer in der Lobby sitzt, sieht nur Namen und eine Kurzbeschreibung der Einstellungen. Was ein Spiel ist und wie man es gewinnt, erfährt man erst beim Spielen. Mit den geplanten Spielen (#4, #20 bis #30) wächst die Bibliothek auf über ein Dutzend Spiele, und ein Name allein reicht dann nicht mehr, um ein Spiel zu wählen oder sich darauf zu freuen.

Drei geplante Ansichten bauen darauf, dass jedes Spiel ein Bild und einen kurzen Text mitbringt: der Spielekatalog auf der Startseite (#5), der Playlist-Editor mit Spielbibliothek, Glücksrad und Überraschungs-Enthüllung (#9). Damit diese Ansichten nicht jedes für sich Bilder und Texte erfinden, gehören Cover und Kurzbeschreibung zum Rundentyp selbst, und ein neues Spiel ist erst mit beidem vollständig.

## What Changes

- **Kurzbeschreibung für jedes Spiel:** Ein bis zwei Sätze auf Deutsch, was das Spiel ist und wie man gewinnt, höchstens 200 Zeichen. Sie gehört zum Rundentyp wie sein Name und erreicht alle Teilnehmer eines Raums.
- **Steckbrief für jedes Spiel:** Eine Zeile mit der Besetzung (eins gegen eins, Team gegen Team, alle gleichzeitig oder reihum) und der ungefähren Dauer eines Eintrags mit Standardeinstellungen in Minuten, etwa „Alle gleichzeitig · ca. 5 Min.“.
- **Cover für jedes Spiel:** Ein Bild im Hochformat 3 : 4 wie eine Spieleschachtel, mit dem Namen des Spiels darin. Alle Cover haben denselben Stil: gleicher Rahmen, gleiche Schrift für den Namen, gleiches Serienzeichen „FriendsDuel“, sodass die Bibliothek wie ein Regal einer Serie aussieht. Jedes Cover gibt es als großes Hochformat, als kleine Karte, die in einer Liste noch lesbar ist, und als Breitbild 16 : 9 für den Hauptbildschirm. Die Cover kommen mit der Web-App, ohne Abruf beim Server und ohne fremden Host, und sehen in jedem Look gleich aus.
- **Cover nach Vorlage:** Ein Cover entsteht aus einer gemeinsamen Vorlage (Rahmen, Hintergrund, Schriftzug, Serienzeichen) und einem eigenen Motiv je Spiel. So bleibt der Stil einheitlich, und ein neues Cover kostet nur ein Motiv.
- **Die drei bestehenden Spiele bekommen Cover, Kurzbeschreibung und Steckbrief:** Testrunde, Umfragebrett und Filmplakate, mit den Texten aus der Spec. Auch die Testrunde bekommt ein richtiges Cover, weil der Raum-Admin sie sieht, sobald sie eingeschaltet ist.
- **Texte für die geplanten Spiele:** Die Spec legt Kurzbeschreibung und Steckbrief für die geplanten Spiele #4 und #20 bis #30 als Vorgabe fest. Jedes dieser Spiele übernimmt sie, sofern seine eigene Spec nichts anderes festlegt.
- **Regel für neue Spiele:** Der Vertrag für Rundentypen verlangt Kurzbeschreibung, Steckbrief und Cover, und `docs/rundentypen.md` beschreibt sie. Eine automatische Prüfung im Build schlägt fehl, wenn ein registrierter Rundentyp eins davon nicht mitbringt oder die Regeln verletzt, sodass etwa das Tower-Defense-Spiel (#4) ohne Cover nicht ausgeliefert werden kann.
- **Abschnitt Playlist und Lobby zeigen die Spiele mit Cover:** Im Abschnitt Playlist des Einstellungsmenüs wählt der Raum-Admin ein Spiel aus Karten mit Cover, Name, Kurzbeschreibung und Steckbrief statt aus einer Liste von Namen. Die Einträge der Playlist zeigen ein kleines Cover, in der Lobby für alle Teilnehmer.
- **Online und am Tisch:** Einstellungsmenü und Lobby laufen auf jedem Handy und Rechner, in beiden Spielmodi gleich (`docs/spielmodi.md`). Das Breitbild für den Hauptbildschirm stellt diese Änderung bereit; gezeigt wird es erst von der Enthüllung aus #9.

Nicht Teil dieser Änderung:

- Der Spielekatalog auf der Startseite (#5) und der Playlist-Editor mit Spielbibliothek, Glücksrad und Enthüllung eines neuen Spiels (#9). Sie haben eigene Specs und nutzen Cover, Kurzbeschreibung und Steckbrief aus dieser Änderung.
- Cover und Texte als Inhalt in der Datenbank oder eine Pflege-Seite dafür. Cover und Texte gehören zum Code des Rundentyps und ändern sich mit einer neuen Version.
- Cover, die sich nach dem Look des Raums richten. Ein Cover sieht in jedem Look gleich aus.
- Hochgeladene Bilder, Bilder von fremden Hosts und Rasterbilder als Cover.
- Kennungen, Regeln oder Einstellungen der geplanten Spiele. Diese Änderung legt für sie nur Kurzbeschreibung und Steckbrief vor; ihre Namen sind Arbeitstitel.
- Übersetzungen in andere Sprachen.
- Inhaltspakete. Diese Änderung bringt keine.

## Capabilities

### New Capabilities

- `game-presentation`: Wie sich ein Spiel vorstellt: Kurzbeschreibung, Steckbrief und Cover mit ihren Regeln, die drei Größen des Covers, der einheitliche Stil, Cover und Texte der bestehenden Spiele, die Vorgabe-Texte der geplanten Spiele und die Prüfung, dass kein registrierter Rundentyp ohne sie ausgeliefert wird.

### Modified Capabilities

- `match-flow`: Die Anforderung „Vertrag für Rundentypen“ verlangt zusätzlich, dass ein Rundentyp Kurzbeschreibung, Steckbrief und Cover mitbringt.
- `room-settings`: Die Anforderung „Abschnitt Playlist“ zeigt die Auswahl der Spiele als Karten mit Cover, Name, Kurzbeschreibung und Steckbrief und die Einträge der Playlist, auch in der Lobby, mit kleinem Cover.

## Impact

- **Vertrag:** Der Rundentyp-Vertrag auf dem Server bekommt Kurzbeschreibung und Steckbrief, der in der Oberfläche das Cover. Das ist eine Änderung an den Dateien des Vertrags, die sonst kein Spiel ändert; sie gilt für alle Rundentypen.
- **Server:** Testrunde, Umfragebrett und Filmplakate bekommen ihre Texte; die Sicht eines Raums nennt zu jedem Rundentyp Kurzbeschreibung und Steckbrief.
- **Oberfläche:** eine gemeinsame Cover-Vorlage, je ein Motiv für die drei bestehenden Spiele, Karten im Abschnitt Playlist, kleine Cover in Playlist und Lobby.
- **Prüfung:** neue Tests in Server und Web, die im bestehenden Build laufen.
- **Dokumentation:** `docs/rundentypen.md` beschreibt Kurzbeschreibung, Steckbrief und Cover als Pflicht.
- **Abhängigkeiten:** #5 und #9 bauen auf dieser Änderung auf. Die offene Änderung #40 (PR #41) ändert dieselbe Sicht der Rundentypen und denselben Abschnitt Playlist; wer später landet, gleicht sich an. Die Specs der geplanten Spiele (#4, #20 bis #30), darunter die schon geschriebenen für das Schätzduell (#24, PR #36) und „Mehrheit gewinnt“ (#29, PR #37), übernehmen die Vorgabe-Texte und liefern je ein Cover-Motiv.
