## MODIFIED Requirements

### Requirement: Verfügbare Looks

Das System SHALL genau drei Looks anbieten: „Pixel“, „Primetime“ und „Comic-Pop“, in dieser Reihenfolge. Pixel SHALL der Standard-Look sein. Ein neu erstellter Raum SHALL den Look Pixel haben. Ein gespeicherter Raum, für den kein Look hinterlegt ist, SHALL als Pixel gelten.

- Pixel: Retro-Arcade. Eine Bühne aus groben Pixeln mit Sternenhimmel, gestreifter Retro-Sonne, Skyline und Gitterboden (links rot, rechts blau, Mitte gold) unter Scanlines. Nichts ist rund: Flächen sind Blöcke mit heller Kante oben links, dunkler unten rechts, schwarzer Kontur und hartem Schatten. Pixel-Schrift für Text, Arcade-Schrift für Zahlen, Raum-Code und Buzzer. Der Fernseher hat wie Primetime eine Kopfleiste, Team-Tafeln und den Raum-Code in Einzelzeichen.
- Primetime im Broadcast-Look: ein Fernsehstudio mit gewölbter LED-Wand, Lichtkegeln, Glas-Karten mit Goldkante, Chrom-Kacheln, Team-Tafeln und schmaler Show-Schrift.
- Comic-Pop: gelber Grund mit Rasterpunkten und Strahlenkranz, dicke schwarze Konturen mit versetztem Schatten, leicht schräge Sticker, runde, kräftige Comic-Schrift.
- Vorlage für Pixel sind die Entwürfe in Issue #34 (`docs/ui-vorschlaege/pixel/`), für Primetime Vorschlag C in Issue #18 (`docs/ui-vorschlaege/profi/`), für Comic-Pop Entwurf E im Design-Canvas „FriendsDuel Premium-Look“.

#### Scenario: Neuer Raum startet mit Pixel

- **GIVEN** es gibt bereits andere Räume, auch solche mit dem Look Comic-Pop
- **WHEN** ein neuer Raum erstellt wird
- **THEN** hat der Raum den Look Pixel
- **AND** Fernseher und Handys im Raum zeigen Pixel

#### Scenario: Gespeicherter Raum ohne Look

- **GIVEN** ein Raum wurde gespeichert, bevor es Looks gab
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum den Look Pixel

#### Scenario: Gespeicherter Raum in Primetime

- **GIVEN** ein Raum wurde mit dem Look Primetime gespeichert
- **WHEN** der Server den Raum nach einem Neustart wieder lädt
- **THEN** hat der Raum weiter den Look Primetime

#### Scenario: Auswahl zeigt alle drei Looks

- **GIVEN** der Raum-Admin öffnet das Raum-Menü
- **WHEN** er den Abschnitt „Raum“ ansieht
- **THEN** kann er zwischen Pixel, Primetime und Comic-Pop wählen
- **AND** der aktuelle Look des Raums ist als gewählt markiert

### Requirement: Look ohne Raum

Bildschirme, die zu keinem Raum gehören, SHALL immer den Standard-Look Pixel zeigen. Das sind die Startseite und der Bereich des Hauptadmins. Die Beitrittsseite eines Raums SHALL bereits beim Öffnen den Look dieses Raums zeigen; dass eine schon geöffnete Beitrittsseite einen späteren Wechsel live mitmacht, ist nicht gefordert. Nach dem Beitritt folgt das Gerät dem Look wie jedes Gerät im Raum. Gibt es den Raum zum Beitrittslink nicht, SHALL die Beitrittsseite Pixel zeigen.

#### Scenario: Startseite

- **GIVEN** es gibt einen Raum mit dem Look Comic-Pop
- **WHEN** jemand die Startseite öffnet
- **THEN** zeigt die Startseite Pixel

#### Scenario: Hauptadmin-Bereich

- **GIVEN** es gibt einen Raum mit dem Look Comic-Pop
- **WHEN** der Hauptadmin seinen Bereich öffnet
- **THEN** zeigt der Bereich Pixel

#### Scenario: Beitrittsseite im Look des Raums

- **GIVEN** ein Raum hat den Look Comic-Pop
- **WHEN** jemand den Beitrittslink dieses Raums öffnet
- **THEN** zeigt die Beitrittsseite Comic-Pop

#### Scenario: Beitrittslink zu einem unbekannten Raum

- **GIVEN** es gibt keinen Raum mit dem Code im Beitrittslink
- **WHEN** jemand diesen Beitrittslink öffnet
- **THEN** zeigt die Beitrittsseite Pixel

#### Scenario: Raum verlassen

- **GIVEN** ein Spieler ist in einem Raum mit dem Look Comic-Pop
- **WHEN** er den Raum verlässt und zur Startseite zurückkehrt
- **THEN** zeigt die Startseite Pixel
