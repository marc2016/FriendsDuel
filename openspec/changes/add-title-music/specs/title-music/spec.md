# Spec Delta

## Purpose

Die Titelmusik macht auf der Startseite Show-Stimmung: eine eigene, leise Spielshow-Melodie in Schleife, die mit der ersten Nutzeraktion startet, sich gemerkt stumm schalten lässt und beim Eröffner bis zum Spielstart in der Lobby weiterläuft.

Begriffe in dieser Spec: Eine **Nutzeraktion** ist ein Tipp, ein Klick oder ein Tastendruck auf der Seite, den der Browser als Erlaubnis für Ton gelten lässt. Der **Eröffner** ist das Gerät, das auf der Startseite mit „Raum eröffnen“ einen Raum eröffnet hat. Der **Lautsprecher-Knopf** ist der Knopf, mit dem man die Titelmusik stumm schaltet und wieder einschaltet. Die **Show-Klänge** sind die Klänge der Show-Momente in der Zuschaueransicht (Buzzer, Rundenstart, Punkte, Fanfare).

## ADDED Requirements

### Requirement: Eigene Titelmelodie
Das System SHALL als Titelmusik eine eigene, im Projekt komponierte Melodie im Spielshow-Stil spielen, die im Browser erzeugt wird. Es SHALL dafür keine Audiodatei laden und keine Melodie Dritter nachspielen. `docs/betrieb.md` SHALL Herkunft und Lizenz der Melodie nennen.

#### Scenario: Keine Audiodatei
- **GIVEN** ein Besucher öffnet die Startseite
- **WHEN** die Titelmusik nach seiner ersten Nutzeraktion spielt
- **THEN** hat die Seite keine Audiodatei angefragt

#### Scenario: Herkunft ist dokumentiert
- **GIVEN** ein Betreiber liest `docs/betrieb.md`
- **WHEN** er den Abschnitt zur Titelmusik aufschlägt
- **THEN** steht dort, dass die Melodie eine eigene Komposition für FriendsDuel ist, im Browser erzeugt wird und unter der Lizenz des Projekts steht

### Requirement: Nahtlose Schleife
Das System SHALL die Titelmelodie als Schleife von 30 Sekunden spielen und sie ohne Pause, Knacken oder Versatz am Ende der Schleife wiederholen, solange die Musik läuft.

#### Scenario: Schleife ohne Sprung
- **GIVEN** die Titelmusik läuft seit 25 Sekunden
- **WHEN** die Schleife nach 30 Sekunden endet
- **THEN** beginnt die erste Note der nächsten Schleife genau dort, wo die letzte Schleife endet
- **AND** keine Note der vorigen Schleife klingt in die nächste hinein

#### Scenario: Lange Wartezeit
- **GIVEN** die Titelmusik läuft
- **WHEN** 5 Minuten vergehen
- **THEN** ist die Schleife 10-mal ohne Lücke wiederholt worden

### Requirement: Start mit der ersten Nutzeraktion
Das System SHALL die Titelmusik auf der Startseite standardmäßig eingeschaltet führen. Es SHALL sie mit der ersten Nutzeraktion auf der Startseite starten, außer auf dem Lautsprecher-Knopf. Vor der ersten Nutzeraktion SHALL die Seite keinen Ton anfordern und keine Fehler oder Warnungen zur Autoplay-Sperre in der Konsole erzeugen. Wer die Musik stumm geschaltet hat, SHALL keine Musik hören, auch nicht nach einer Nutzeraktion.

#### Scenario: Erster Tipp startet die Musik
- **GIVEN** ein Besucher öffnet die Startseite zum ersten Mal auf einem Gerät
- **WHEN** er irgendwo auf die Seite tippt
- **THEN** beginnt die Titelmusik am Anfang der Melodie

#### Scenario: Tastendruck startet die Musik
- **GIVEN** ein Besucher bedient die Startseite nur mit der Tastatur
- **WHEN** er die erste Taste drückt, etwa Tab
- **THEN** beginnt die Titelmusik

#### Scenario: Stille vor der ersten Nutzeraktion
- **GIVEN** ein Besucher öffnet die Startseite
- **WHEN** er nichts tut
- **THEN** spielt keine Musik
- **AND** die Konsole zeigt keine Fehler oder Warnungen zur Autoplay-Sperre

#### Scenario: Gemerkt stumm
- **GIVEN** ein Besucher hat die Titelmusik auf diesem Gerät stumm geschaltet
- **WHEN** er die Startseite später neu öffnet und auf die Seite tippt
- **THEN** spielt keine Musik
- **AND** der Lautsprecher-Knopf bietet „Musik einschalten“ an

#### Scenario: Browser lässt den Ton noch nicht zu
- **GIVEN** ein Besucher hat auf die Startseite getippt, und der Browser hat den Ton dabei noch nicht freigegeben
- **WHEN** er ein weiteres Mal tippt
- **THEN** beginnt die Titelmusik

### Requirement: Lautsprecher-Knopf
Das System SHALL, solange die Titelmusik auf einer Seite spielen kann, einen gut sichtbaren Lautsprecher-Knopf zeigen. Ist die Musik an, SHALL er „Musik stumm schalten“ heißen und sie sofort verstummen lassen; ist sie stumm, SHALL er „Musik einschalten“ heißen und sie sofort starten. Der Knopf SHALL mit der Tastatur bedienbar und für Screenreader mit diesem Namen benannt sein.

#### Scenario: Stumm schalten
- **GIVEN** die Titelmusik läuft auf der Startseite
- **WHEN** der Besucher den Knopf „Musik stumm schalten“ drückt
- **THEN** verstummt die Musik sofort
- **AND** der Knopf heißt „Musik einschalten“

#### Scenario: Wieder einschalten
- **GIVEN** die Titelmusik ist stumm geschaltet
- **WHEN** der Besucher den Knopf „Musik einschalten“ drückt
- **THEN** beginnt die Musik sofort
- **AND** der Knopf heißt „Musik stumm schalten“

#### Scenario: Stumm schalten vor dem Start
- **GIVEN** ein Besucher hat die Startseite geöffnet und noch nichts getan
- **WHEN** sein erster Tipp auf den Knopf „Musik stumm schalten“ geht
- **THEN** ist die Musik stumm geschaltet
- **BUT** es erklingt dabei keine Musik, auch nicht kurz

#### Scenario: Bedienung mit der Tastatur
- **GIVEN** ein Besucher bedient die Startseite mit der Tastatur und einem Screenreader
- **WHEN** er mit Tab den Lautsprecher-Knopf erreicht
- **THEN** wird er als Knopf „Musik stumm schalten“ oder „Musik einschalten“ angesagt
- **AND** Enter und Leertaste schalten die Musik um

### Requirement: Wahl der Musik wird gemerkt
Das System SHALL die Wahl „stumm“ oder „an“ der Titelmusik auf dem Gerät merken und nach dem Neuladen anwenden, unabhängig von der Stummschaltung der Show-Klänge in der Zuschaueransicht.

#### Scenario: Wahl übersteht Neuladen
- **GIVEN** ein Besucher hat die Titelmusik stumm geschaltet
- **WHEN** er die Startseite neu lädt
- **THEN** ist die Musik weiter stumm geschaltet

#### Scenario: Gerät merkt sich nichts
- **GIVEN** der Browser erlaubt keinen Speicher für die Seite
- **WHEN** der Besucher die Musik stumm schaltet und die Seite neu lädt
- **THEN** ist die Musik wieder eingeschaltet
- **AND** die Seite bleibt ohne Fehler bedienbar

#### Scenario: Unabhängig vom Ton am Fernseher
- **GIVEN** auf einem Gerät ist der Ton der Zuschaueransicht stumm geschaltet
- **WHEN** dasselbe Gerät die Startseite öffnet und der Besucher tippt
- **THEN** spielt die Titelmusik

### Requirement: Leise im Hintergrund
Das System SHALL die Titelmusik mit einer Lautstärke spielen, die höchstens ein Drittel der Lautstärke der Show-Klänge beträgt.

#### Scenario: Leiser als die Show-Klänge
- **GIVEN** die Titelmusik läuft
- **WHEN** man ihre Lautstärke mit der eines Show-Klangs vergleicht
- **THEN** ist die Musik höchstens ein Drittel so laut

### Requirement: Weiter in die Lobby des Eröffners
Das System SHALL die Titelmusik beim Eröffner ohne Unterbrechung von der Startseite in die Lobby weiterspielen, in der Lobby den Lautsprecher-Knopf zeigen und die Musik beim Start des Spiels innerhalb von 2 Sekunden ausblenden. Danach SHALL keine Audio-Ressource der Titelmusik offen bleiben, und die Musik SHALL in diesem Raum nicht wieder beginnen, auch nicht nach der Rückkehr in die Lobby.

#### Scenario: Raum eröffnen
- **GIVEN** die Titelmusik läuft auf der Startseite
- **WHEN** der Besucher einen Raum eröffnet und in die Lobby kommt
- **THEN** läuft die Musik ohne Pause und ohne Neubeginn weiter
- **AND** die Lobby zeigt den Lautsprecher-Knopf

#### Scenario: Erster Klick ist „Raum eröffnen“
- **GIVEN** ein Besucher hat auf der Startseite Spitzname und Team gewählt, ohne dass die Musik schon läuft, und sie ist nicht stumm geschaltet
- **WHEN** er „Raum eröffnen“ drückt
- **THEN** beginnt die Titelmusik
- **AND** sie läuft in der Lobby weiter

#### Scenario: Stumm in der Lobby
- **GIVEN** der Eröffner hat die Musik auf der Startseite stumm geschaltet und einen Raum eröffnet
- **WHEN** er in der Lobby „Musik einschalten“ drückt
- **THEN** beginnt die Titelmusik in der Lobby

#### Scenario: Spielstart blendet aus
- **GIVEN** die Titelmusik läuft beim Eröffner in der Lobby
- **WHEN** das Spiel startet
- **THEN** wird die Musik innerhalb von 2 Sekunden leiser bis zur Stille
- **AND** danach ist keine Audio-Ressource der Titelmusik mehr offen
- **AND** der Lautsprecher-Knopf ist verschwunden

#### Scenario: Keine Musik nach dem Ergebnis
- **GIVEN** die Titelmusik wurde beim Spielstart ausgeblendet
- **WHEN** der Abend zu Ende ist und der Raum in die Lobby zurückkehrt
- **THEN** spielt keine Titelmusik

### Requirement: Wo die Titelmusik nicht spielt
Das System SHALL die Titelmusik nur auf der Startseite, in der Spielebibliothek, die zur Startseite gehört, und in der Lobby des Eröffners spielen; überall sonst SHALL weder Musik noch Lautsprecher-Knopf erscheinen. Beim Wechsel zur Beitrittsseite SHALL eine laufende Musik innerhalb von 1 Sekunde ausblenden. Nach jeder Rückkehr auf die Startseite SHALL die Musik dort wieder wie beim Öffnen der Startseite gelten.

#### Scenario: Raum suchen blendet aus
- **GIVEN** die Titelmusik läuft auf der Startseite
- **WHEN** der Besucher einen Raum-Code eingibt und „Raum suchen“ drückt
- **THEN** blendet die Musik innerhalb von 1 Sekunde aus
- **AND** auf der Beitrittsseite und nach dem Beitritt in der Lobby spielt keine Titelmusik

#### Scenario: Einladungslink
- **GIVEN** ein Mitspieler öffnet einen Einladungslink zu einem Raum
- **WHEN** er auf der Beitrittsseite tippt und danach beitritt
- **THEN** spielt weder auf der Beitrittsseite noch in der Lobby Titelmusik
- **AND** es erscheint kein Lautsprecher-Knopf

#### Scenario: Neuladen in der Lobby
- **GIVEN** beim Eröffner läuft die Titelmusik in der Lobby
- **WHEN** er die Seite neu lädt und wieder auf seinem Platz in der Lobby steht
- **THEN** spielt keine Titelmusik

#### Scenario: Zuschaueransicht bleibt ohne Titelmusik
- **GIVEN** ein Raum in der Lobby mit einer Zuschaueransicht
- **WHEN** jemand an der Zuschaueransicht tippt
- **THEN** spielt die Zuschaueransicht keine Titelmusik

#### Scenario: Am Tisch spielt nur ein Handy
- **GIVEN** am Tisch hat ein Spieler mit seinem Handy einen Raum eröffnet, und bei ihm läuft die Titelmusik
- **WHEN** drei Mitspieler mit ihren Handys beitreten und der Hauptbildschirm die Zuschaueransicht öffnet
- **THEN** spielt in der Lobby nur das Handy des Eröffners die Titelmusik

#### Scenario: Zurück zur Startseite
- **GIVEN** der Eröffner hat einen Raum eröffnet, die Musik nicht stumm geschaltet und verlässt den Raum
- **WHEN** er wieder auf der Startseite ist
- **THEN** spielt die Titelmusik dort wieder vom Anfang der Melodie, sobald der Browser es zulässt

### Requirement: Verdeckte Seite und Geräte ohne Ton
Das System SHALL die Titelmusik anhalten, solange die Seite verdeckt ist, etwa in einem anderen Tab oder bei gesperrtem Handy, und sie beim Zurückkehren an derselben Stelle fortsetzen. Kann der Browser keinen Ton erzeugen, SHALL die Seite ohne Musik und ohne Lautsprecher-Knopf voll bedienbar bleiben.

#### Scenario: Tab wechseln
- **GIVEN** die Titelmusik läuft auf der Startseite
- **WHEN** der Besucher in einen anderen Tab wechselt
- **THEN** ist die Musik nicht mehr zu hören
- **AND** bei der Rückkehr läuft sie an derselben Stelle weiter

#### Scenario: Browser ohne Ton
- **GIVEN** ein Browser, der keinen Ton im Web erzeugen kann
- **WHEN** ein Besucher die Startseite öffnet und einen Raum eröffnet
- **THEN** erscheint kein Lautsprecher-Knopf
- **AND** Startseite und Lobby funktionieren wie ohne Titelmusik
