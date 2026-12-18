## ADDED Requirements

### Requirement: Figur im Pixel-Stil
Das System SHALL jede Figur auf einem festen Raster aus quadratischen, gleich großen Pixeln zeichnen, überall, wo eine Figur erscheint. Das Raster SHALL für alle Figuren gleich groß sein, unabhängig von Stufe, Frisur und Extras. Jedes Pixel SHALL genau eine Farbe haben, ohne Verläufe und ohne geglättete Kanten. Eine Zeichnung der Figur mit Kurven SHALL es nicht mehr geben, auch nicht als Auswahl.

#### Scenario: Pixel sind sichtbar
- **GIVEN** ein Raum mit einem Spieler und einer Zuschaueransicht auf einem Fernseher mit 1920 × 1080 Bildpunkten
- **WHEN** die Lobby die Figur des Spielers auf dem Podest zeigt
- **THEN** besteht die Figur aus scharfen, quadratischen Pixeln derselben Größe
- **AND** keine Kante der Figur ist geglättet oder verschwommen

#### Scenario: Gleiches Raster für jede Figur
- **GIVEN** zwei Spieler, einer mit der Stufe „schmal“ und Glatze, einer mit der Stufe „rund“, Zylinder und Bart
- **WHEN** beide auf demselben Podest stehen
- **THEN** sind die Pixel beider Figuren gleich groß
- **AND** beide Figuren nehmen gleich viel Höhe ein

#### Scenario: Keine Wahl des Zeichenstils
- **GIVEN** ein Besucher hat den Dialog „Figur“ geöffnet
- **WHEN** er alle Einstellungen des Baukastens ansieht
- **THEN** findet er keine Wahl zwischen Pixel-Stil und einem anderen Zeichenstil

#### Scenario: Vorschau im Baukasten
- **GIVEN** ein Besucher hat den Dialog „Figur“ geöffnet
- **WHEN** er eine Frisur wählt
- **THEN** zeigt die Vorschau sofort die Figur mit dieser Frisur im Pixel-Stil

#### Scenario: Kleine Figur neben dem Spitznamen
- **GIVEN** ein Besucher ist auf der Beitrittsseite eines Raums
- **WHEN** die Seite seine Figur neben dem Spitznamen zeigt
- **THEN** erscheint die Figur im Pixel-Stil mit gleich großen Pixeln

#### Scenario: Gespeicherte Figur aus der Zeit vor dem Pixel-Stil
- **GIVEN** ein Spieler hat vor dieser Änderung in seinem Konto eine Figur mit Krone und Brille gespeichert
- **WHEN** er nach der Änderung einem Raum beitritt
- **THEN** zeigen alle Geräte seine Figur mit Krone und Brille im Pixel-Stil
- **AND** er musste an seiner Figur nichts ändern

### Requirement: Scharfe Pixel in jeder Größe
Das System SHALL eine vergrößerte Figur ohne Glättung zeigen, damit ihre Pixel auf Handy und Fernseher als scharfe Quadrate sichtbar sind. Wo die Fläche für die Figur mindestens die einfache Größe des Rasters zulässt, SHALL die Figur in einem ganzzahligen Vielfachen ihres Rasters erscheinen, damit alle Pixel einer Figur gleich groß sind.

#### Scenario: Große Figur auf dem Fernseher
- **GIVEN** ein Fernseher mit 1920 × 1080 Bildpunkten zeigt die Lobby mit vier Spielern
- **WHEN** man eine Figur auf dem Podest ansieht
- **THEN** ist jedes ihrer Pixel ein scharfes Quadrat
- **AND** alle Pixel dieser Figur sind gleich groß

#### Scenario: Volles Podest auf dem Handy
- **GIVEN** ein Handy mit 360 × 640 Bildpunkten zeigt das Podest eines Teams mit 11 Spielern
- **WHEN** die Figuren dafür kleiner als sonst erscheinen
- **THEN** stehen alle 11 Figuren mit Spitznamen auf dem Podest
- **AND** keine Kante einer Figur ist verschwommen

### Requirement: Nichts rund an der Figur
Das System SHALL jede Figur einschließlich ihres Schattens am Boden ausschließlich aus waagerechten und senkrechten Kanten zusammensetzen: keine Kurven, keine schrägen Linien, keine runden Ecken, keine Kreise, keine Ellipsen. Kopf, Körper, jedes Brillenglas und der Schal SHALL jeweils als Rechteck ohne abgestufte Ecken erscheinen. Die Stufe „rund“ SHALL sich von den anderen Stufen nur durch einen breiteren, ebenfalls rechteckigen Körper unterscheiden.

#### Scenario: Keine runde Form
- **GIVEN** eine Figur mit Afro, Brille und Sommersprossen in der Stufe „rund“
- **WHEN** ein Gerät die Figur zeigt
- **THEN** hat die Figur nur waagerechte und senkrechte Kanten
- **AND** Kopf, Körper und beide Brillengläser sind Rechtecke

#### Scenario: Stufe „rund“ ist eckig
- **GIVEN** die Vorschau zeigt eine Figur in der Stufe „kräftig“
- **WHEN** der Besucher die Stufe „rund“ wählt
- **THEN** zeigt die Vorschau einen breiteren rechteckigen Körper
- **AND** Oberteil und Arme sind mit dem Körper breiter geworden
- **BUT** der Körper hat keine runden oder abgestuften Ecken

#### Scenario: Schatten am Boden
- **GIVEN** eine Figur steht auf einem Podest
- **WHEN** ein Gerät die Figur zeigt
- **THEN** liegt unter der Figur ein rechteckiger Schatten

### Requirement: Jede erlaubte Figur ist vollständig
Das System SHALL jede Figur, die es nach „Nur Figuren aus dem Baukasten“ annimmt, in jeder Stimmung vollständig zeigen: Jedes gewählte Teil ist zu sehen, kein Teil ragt über das Raster hinaus, und kein Teil verdeckt ein anderes, das sichtbar bleiben soll. Mund und Schal SHALL immer zu sehen sein, die Augen ebenfalls, außer hinter der Sonnenbrille. Brille und Sonnenbrille SHALL vor den Augen sitzen. Der Bart SHALL Kinn und Wangen bedecken, nicht den Mund.

#### Scenario: Alle Kombinationen
- **GIVEN** jede Kombination aus Stufe, Frisur oder Kopfbedeckung, Oberteil, bis zu drei Extras ohne Brille und Sonnenbrille zugleich und jeder Stimmung
- **WHEN** die Figur gezeichnet wird
- **THEN** ist jedes gewählte Teil zu sehen
- **AND** kein Teil ragt über das Raster der Figur hinaus
- **AND** Mund und Schal sind zu sehen

#### Scenario: Brille unter einer Kopfbedeckung
- **GIVEN** eine Figur mit Mütze und Brille
- **WHEN** ein Gerät die Figur zeigt
- **THEN** sitzt die Brille vollständig sichtbar vor den Augen
- **AND** die Mütze verdeckt die Brille nicht

#### Scenario: Langes Haar und Brille
- **GIVEN** eine Figur mit langem Haar, Brille und Bart
- **WHEN** ein Gerät die Figur zeigt
- **THEN** sind Brille, Augen, Mund und Bart zu sehen
- **AND** das Haar liegt seitlich und hinter dem Kopf, nicht über dem Gesicht

#### Scenario: Sonnenbrille verdeckt die Augen
- **GIVEN** eine Figur mit Sonnenbrille
- **WHEN** ein Gerät die Figur in der Stimmung „Schreck“ zeigt
- **THEN** verdeckt die Sonnenbrille die Augen
- **BUT** der Mund und die Brauen des Schrecks sind zu sehen

#### Scenario: Bart und Mund
- **GIVEN** eine Figur mit Bart
- **WHEN** ein Gerät die Figur in der Stimmung „Freude“ zeigt
- **THEN** bedeckt der Bart Kinn und Wangen
- **BUT** der lachende Mund ist zu sehen

### Requirement: Unbekannte Teile verhindern keine Figur
Das System SHALL eine Figur auch dann zeigen, wenn ein Gerät eines ihrer Teile oder eine ihrer Farben nicht kennt, etwa weil der Server neuer ist als die geladene Seite. Das Gerät SHALL die übrigen Teile im Pixel-Stil zeigen, und die Seite SHALL bedienbar bleiben. Keine Angabe der Figur SHALL dabei als Markup wirken.

#### Scenario: Unbekanntes Teil von einem neueren Server
- **GIVEN** ein Gerät mit einer älteren Version der Seite
- **WHEN** es eine Figur mit einer Frisur oder Farbe zeigen soll, die es nicht kennt
- **THEN** zeigt es die übrigen Teile der Figur im Pixel-Stil
- **AND** die Seite bleibt bedienbar

### Requirement: Farben und Teamschal bleiben erkennbar
Das System SHALL die Fläche jedes Teils in der Farbe zeigen, die der Baukasten dafür nennt: Haut in der Hautfarbe, Haare und Bart in der Haarfarbe, das Oberteil in der Oberteilfarbe, feste Teile wie Krone oder Zylinder in ihrer festen Farbe. Dunklere Pixel derselben Farbe als Schattenkante sind erlaubt. Der Schal SHALL die Farbe des Teams tragen, eine Figur ohne Team einen goldenen Schal.

#### Scenario: Schal in Teamfarbe
- **GIVEN** ein Besucher baut eine Figur mit blauem Oberteil
- **WHEN** er Team Rot wählt
- **THEN** trägt die Pixel-Figur in der Vorschau einen roten Schal
- **AND** das Oberteil bleibt blau

#### Scenario: Gewählte Farben
- **GIVEN** eine Figur mit der Hautfarbe Minzgrün, pinkem Haar und orangem Hoodie
- **WHEN** ein Gerät die Figur zeigt
- **THEN** erscheinen Haut in Minzgrün, Haar in Pink und Hoodie in Orange

#### Scenario: Weißes Oberteil
- **GIVEN** eine Figur mit weißem T-Shirt
- **WHEN** ein Gerät die Figur auf der Bühne eines beliebigen Looks zeigt
- **THEN** hebt sich das Oberteil durch die Kontur der Figur vom Hintergrund ab

#### Scenario: Figur ohne Team
- **GIVEN** ein Besucher auf der Startseite hat noch kein Team gewählt
- **WHEN** die Seite seine Figur zeigt
- **THEN** trägt die Figur einen goldenen Schal

### Requirement: Stimmungen als Pixel-Bilder
Das System SHALL jede der vier Stimmungen (normal, Freude, Schreck, traurig) als eigenes Pixel-Bild des Gesichts zeigen, das sich von den anderen drei unterscheidet. Bei Freude SHALL die Figur die Arme heben, in den anderen Stimmungen hängen sie. Wechselt die Stimmung, SHALL das neue Bild sofort und ohne Überblendung erscheinen. Das Gesicht SHALL in jeder Stimmung aus ganzen Pixeln bestehen. Wann welche Stimmung gilt, regelt weiter „Gesicht folgt dem Spiel“.

#### Scenario: Vier verschiedene Gesichter
- **GIVEN** dieselbe Figur
- **WHEN** ein Gerät sie nacheinander normal, mit Freude, mit Schreck und traurig zeigt
- **THEN** zeigt jedes der vier Gesichter ein anderes Pixel-Bild

#### Scenario: Freude hebt die Arme
- **GIVEN** eine Figur in Team Rot schaut normal
- **WHEN** Team Rot Punkte bekommt
- **THEN** hebt die Figur auf allen Geräten die Arme und lacht
- **AND** nach wenigen Sekunden hängen die Arme wieder und das Gesicht ist normal

#### Scenario: Gehobene Arme bei jeder Stufe
- **GIVEN** eine Figur in der Stufe „rund“ mit Zylinder
- **WHEN** sie sich freut
- **THEN** sind beide gehobenen Arme vollständig zu sehen
- **AND** sie ragen nicht über das Raster der Figur hinaus

## MODIFIED Requirements

### Requirement: Figuren bewegen sich auf der Bühne
Das System SHALL Figuren im Stand leicht wippen lassen und eine Figur auf die Bühne springen lassen, wenn ihr Spieler gerade beitritt. Wippen und Sprung SHALL die Figur in ganzen Pixeln ihres Rasters bewegen, sodass sie nie zwischen zwei Pixelstufen steht, und die Figur dabei weder verzerren noch stufenlos vergrößern oder verkleinern. Hat das Gerät Animationen abgeschaltet, SHALL keine Figur wippen oder springen; Gesichtsausdrücke SHALL dann ohne Bewegung wechseln.

#### Scenario: Beitritt mit Sprung
- **GIVEN** ein Raum in der Lobby mit einer Zuschaueransicht
- **WHEN** ein Besucher beitritt
- **THEN** springt seine Figur auf das Podest seines Teams

#### Scenario: Bewegung in ganzen Pixeln
- **GIVEN** eine Figur steht auf dem Podest und wippt
- **WHEN** man ihre Lage während des Wippens und während eines Sprungs ansieht
- **THEN** ist sie zu jedem Zeitpunkt um eine ganze Zahl von Pixeln ihres Rasters verschoben
- **AND** ihre Pixel bleiben quadratisch und gleich groß

#### Scenario: Kein Sprung nach Neuladen
- **GIVEN** ein Raum mit mehreren Spielern
- **WHEN** ein Gerät die Lobby neu lädt
- **THEN** stehen alle Figuren schon auf ihren Podesten
- **BUT** keine springt

#### Scenario: Animationen abgeschaltet
- **GIVEN** ein Gerät, das Animationen abgeschaltet hat
- **WHEN** ein Spieler beitritt und danach sein Team Punkte bekommt
- **THEN** wippt und springt keine Figur
- **AND** die Figuren seines Teams zeigen trotzdem kurz Freude
