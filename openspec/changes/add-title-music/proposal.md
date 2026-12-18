# Proposal

Issue: #33

## Why

Die Startseite ist heute stumm. FriendsDuel will sich wie eine Spielshow anfühlen, und dazu gehört eine Titelmelodie, die schon vor dem Eröffnen eines Raums Show-Stimmung macht und in der Lobby weiterläuft, bis das Spiel beginnt. Töne gibt es bisher nur auf dem Hauptbildschirm zu den Show-Momenten.

Zwei Dinge setzen den Rahmen: Bekannte Show-Melodien dürfen wir nicht nachspielen (Rechte), und Browser spielen Ton erst nach einer Nutzeraktion (Autoplay-Sperre). Marc hat am 17.12.2026 entschieden, dass die Musik standardmäßig an ist, mit der ersten erlaubten Nutzeraktion startet, gemerkt stumm geschaltet werden kann und in der Lobby weiterläuft, bis das Spiel startet.

## What Changes

- **Eigene Titelmelodie im Spielshow-Stil:** eine kurze, eingängige Melodie von 30 Sekunden im Chiptune-Klang, die sich ohne hörbaren Sprung wiederholt. Sie ist im Projekt selbst komponiert und wird im Browser erzeugt, ohne Audiodateien und ohne Stücke Dritter. Damit gibt es keine Lizenzfragen, und der Klang passt zum Pixel-Look (#31). Herkunft und Rechte stehen im README.
- **Start mit der ersten Nutzeraktion:** Die Musik ist standardmäßig an. Auf der Startseite beginnt sie mit dem ersten Tipp, Klick oder Tastendruck, den der Browser als Nutzeraktion gelten lässt. Vorher versucht die Seite nichts abzuspielen, damit keine Autoplay-Fehler entstehen.
- **Lautsprecher-Knopf:** Ein gut sichtbarer Knopf schaltet die Musik jederzeit stumm und wieder ein, mit Tastatur bedienbar und für Screenreader benannt. Die Wahl wird auf dem Gerät gemerkt und gilt nach dem Neuladen. Wer stumm geschaltet hat, bleibt stumm.
- **Leise im Hintergrund:** Die Musik ist deutlich leiser als die Klänge der Show-Momente.
- **Weiter in die Lobby, aus beim Spielstart:** Wer auf der Startseite einen Raum eröffnet, hört die Musik ohne Unterbrechung in der Lobby weiter. Beginnt das Spiel, blendet sie aus, und es bleiben keine Audio-Ressourcen offen. Wer über „Raum suchen“ zur Beitrittsseite wechselt, hört sie dort ausblenden.
- **Online und am Tisch:** In der Lobby spielt die Musik nur auf dem Gerät, das den Raum eröffnet hat. Im Online-Modus hört sie also der Gastgeber, bis das Spiel beginnt. Am Tisch spielt sie damit auf einem Handy und nicht auf allen Handys durcheinander. Mitspieler, die beitreten (per Code oder Einladungslink), und der Hauptbildschirm bleiben in der Lobby still.

Nicht Teil dieser Änderung:

- Musik auf der Beitrittsseite, in der Lobby der Mitspieler, auf dem Hauptbildschirm (Zuschaueransicht), auf Profil, Bestenliste und Admin-Bereich. Musik am Fernseher in der Lobby wäre ein eigenes Issue.
- Musik während des Spiels, in Rundenpausen oder beim Ergebnis.
- Eine Lautstärkeregelung über An und Aus hinaus.
- Mehrere Melodien oder eine Auswahl der Musik.
- Audiodateien, fremde oder nachgespielte Melodien.
- Änderungen an den Klängen der Show-Momente.

## Capabilities

### New Capabilities

- `title-music`: Die Titelmusik der Startseite: Herkunft der Melodie, nahtlose Schleife, Start mit der ersten Nutzeraktion, Lautsprecher-Knopf mit gemerkter Wahl, Lautstärke unter den Show-Klängen, Weiterlaufen in die Lobby des Eröffners, Ausblenden beim Wechsel zur Beitrittsseite, Ausblenden beim Spielstart, Verhalten bei verdecktem Tab, auf Geräten ohne Ton und wo sie nicht spielt.

### Modified Capabilities

- `spectator-display`: Die Anforderung „Ton am Fernseher“ sagt heute, dass die Ansichten der Spieler stumm bleiben. Sie nimmt die Titelmusik aus `title-music` davon aus; für die Klänge der Show-Momente bleibt alles, wie es ist.

## Impact

- **Oberfläche:** ein Musikbaustein neben dem bestehenden Klangbaustein in `web/src/sound/`, ein Lautsprecher-Knopf für Startseite und Lobby, Einbindung oberhalb der Seiten, damit der Wechsel von der Startseite in die Lobby die Musik nicht unterbricht.
- **Tests:** der vorhandene `FakeAudioContext` für Komponenten- und Browser-Tests, erweitert um das, was die Musik zusätzlich braucht.
- **Dokumentation:** README mit Herkunft und Rechten der Melodie.
- **Server und Protokoll:** keine Änderung.
- **Zusammenhang mit anderen Issues:** #5 (Startseite mit Spielkatalog): ein Schnellstart aus dem Katalog führt von der Startseite in die Lobby und behält die Musik wie „Raum eröffnen“. #31 (Figuren im Pixel-Stil) und der Pixel-Look: Der Chiptune-Klang passt dazu.
