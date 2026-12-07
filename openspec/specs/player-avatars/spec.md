# player-avatars Specification

## Purpose

Jeder Spieler hat eine eigene Figur, die er sich vor dem Beitritt baut. Sie steht für ihn auf allen Geräten auf der Bühne und reagiert mit ihrem Gesicht auf das Spiel.

## Requirements

### Requirement: Figur bauen
Das System SHALL beim Eröffnen eines Raums und beim Beitritt neben dem Spitznamen die Figur mit einem Knopf „Figur bearbeiten“ zeigen, der einen Dialog „Figur“ mit dem Baukasten öffnet. „Fertig“ SHALL den Dialog schließen und die Wahl übernehmen, „Abbrechen“ und Escape SHALL ihn schließen und die Figur wiederherstellen, mit der er geöffnet wurde. Eine Vorschau im Dialog SHALL jede Wahl sofort zeigen. Der Baukasten SHALL diese Teile anbieten: vier Stufen der Figur (schmal, mittel, kräftig, rund), Hautfarben realistisch und als Fantasiefarben, etwa 12 Frisuren und Kopfbedeckungen mit Haarfarbe, etwa 6 Oberteile mit Farbe sowie die Extras Brille, Sonnenbrille, Bart und Sommersprossen.

#### Scenario: Figur beim Beitritt bauen
- **GIVEN** ein Besucher hat auf der Beitrittsseite eines Raums den Dialog „Figur“ geöffnet
- **WHEN** er eine Frisur, eine Haarfarbe und ein Oberteil wählt
- **THEN** zeigt die Vorschau sofort die Figur mit dieser Frisur, dieser Haarfarbe und diesem Oberteil

#### Scenario: Figur beim Eröffnen bauen
- **GIVEN** ein Besucher ist auf der Startseite
- **WHEN** er einen Raum eröffnen will
- **THEN** bietet ihm die Seite neben Spitzname und Team den Baukasten mit Vorschau in einem Dialog an

#### Scenario: Stufe der Figur
- **GIVEN** die Vorschau zeigt eine Figur in der Stufe „schmal“
- **WHEN** der Besucher die Stufe „rund“ wählt
- **THEN** zeigt die Vorschau einen breiteren Körper
- **AND** Oberteil und Arme sind mit dem Körper breiter geworden

#### Scenario: Extras kombinieren
- **GIVEN** der Besucher hat die Extras Brille und Bart gewählt
- **WHEN** er zusätzlich die Sonnenbrille wählt
- **THEN** trägt die Figur Sonnenbrille und Bart
- **BUT** keine Brille mehr

#### Scenario: Baukasten auf kleinem Handy
- **GIVEN** ein Handy mit 360 × 640 Bildpunkten
- **WHEN** der Besucher auf der Beitrittsseite den Dialog mit dem Baukasten öffnet
- **THEN** sind alle Teile des Baukastens erreichbar, ohne dass die Seite waagerecht scrollt

### Requirement: Neutrale Figur mit Teamschal
Das System SHALL jede Figur auf einem geschlechtsneutralen Grundkörper aufbauen und ihr einen Schal in der Farbe ihres Teams geben. Die übrige Kleidung SHALL vom Team unabhängig bleiben. Wechselt der Spieler das Team, SHALL der Schal die Farbe des neuen Teams tragen.

#### Scenario: Schal zeigt das Team
- **GIVEN** ein Besucher baut eine Figur mit einem blauen Oberteil
- **WHEN** er Team Rot wählt
- **THEN** trägt die Figur in der Vorschau einen roten Schal
- **AND** das Oberteil bleibt blau

#### Scenario: Teamwechsel färbt den Schal um
- **GIVEN** ein Spieler sitzt mit seiner Figur in Team Rot
- **WHEN** er in der Lobby zu Team Blau wechselt oder der Raum-Admin ihn verschiebt
- **THEN** sehen alle Teilnehmer seine Figur mit blauem Schal
- **AND** alle anderen Teile der Figur bleiben gleich

### Requirement: Zufallsfigur
Das System SHALL im Baukasten einen Knopf „Zufall“ anbieten, der eine vollständige Figur aus den angebotenen Teilen zufällig zusammenstellt. Danach SHALL der Besucher jedes Teil weiter ändern können.

#### Scenario: Zufall würfeln
- **GIVEN** der Besucher ist im Baukasten
- **WHEN** er „Zufall“ drückt
- **THEN** zeigt die Vorschau eine Figur, deren Teile alle aus dem Baukasten stammen
- **AND** er kann jedes Teil danach einzeln ändern

### Requirement: Figur wird auf dem Gerät gemerkt
Das System SHALL die zuletzt gebaute Figur auf dem Gerät merken und sie beim nächsten Eröffnen oder Beitreten auf diesem Gerät vorauswählen, auch an einem späteren Abend. Ein Gerät ohne gemerkte Figur SHALL eine Zufallsfigur vorausgewählt bekommen.

#### Scenario: Nächster Abend
- **GIVEN** ein Besucher hat auf seinem Handy mit einer Figur einen Raum betreten
- **WHEN** er an einem späteren Tag auf demselben Handy einem anderen Raum beitreten will
- **THEN** zeigt der Baukasten wieder diese Figur

#### Scenario: Erstes Mal auf einem Gerät
- **GIVEN** auf einem Gerät wurde noch nie eine Figur gebaut
- **WHEN** der Besucher die Beitrittsseite öffnet
- **THEN** zeigt die Vorschau eine Zufallsfigur

#### Scenario: Gerät merkt sich nichts
- **GIVEN** der Browser erlaubt keinen Speicher für die Seite
- **WHEN** der Besucher eine Figur baut und beitritt
- **THEN** tritt er mit dieser Figur bei
- **BUT** beim nächsten Mal zeigt der Baukasten eine Zufallsfigur

### Requirement: Figur geht mit dem Platz an alle
Das System SHALL die Figur beim Eröffnen oder Beitreten mit dem Platz des Spielers festhalten. Alle Teilnehmer, auch Zuschaueransichten, SHALL die Figur jedes Spielers sehen. Bei der Rückkehr auf den eigenen Platz und nach einem Neustart des Servers SHALL der Spieler dieselbe Figur haben.

#### Scenario: Alle sehen die Figur
- **GIVEN** ein Raum mit einem Spieler und einer Zuschaueransicht
- **WHEN** ein Besucher mit einer Figur mit Afro und Sonnenbrille beitritt
- **THEN** zeigen das Handy des anderen Spielers und die Zuschaueransicht seine Figur mit Afro und Sonnenbrille

#### Scenario: Rückkehr mit derselben Figur
- **GIVEN** ein Spieler mit seiner Figur hat die Verbindung verloren
- **WHEN** derselbe Browser die Verbindung wieder aufbaut
- **THEN** steht er mit derselben Figur wieder auf seinem Platz

#### Scenario: Figur übersteht einen Neustart
- **GIVEN** in einem Raum sitzen Spieler mit ihren Figuren
- **WHEN** der Server neu startet und die Spieler sich wieder verbinden
- **THEN** hat jeder Spieler dieselbe Figur wie vorher

#### Scenario: Raum aus der Zeit vor den Figuren
- **GIVEN** ein gespeicherter Raum stammt aus einer Version ohne Figuren
- **WHEN** der Server ihn lädt und die Spieler sich verbinden
- **THEN** hat jeder Spieler eine Figur
- **AND** dieselbe Figur bei jedem weiteren Laden

### Requirement: Nur Figuren aus dem Baukasten
Das System MUST eine Figur nur annehmen, wenn jedes Teil aus den angebotenen Teilen stammt, keine Angabe fehlt oder doppelt ist und die Angaben eine feste Größe nicht überschreiten. Sonst SHALL es Eröffnen oder Beitritt mit einer verständlichen Meldung ablehnen. Kommt keine Figur mit, SHALL der Spieler eine Figur aus den angebotenen Teilen bekommen. Keine Angabe einer Figur SHALL auf einem Gerät als Markup wirken.

#### Scenario: Unbekanntes Teil
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher am Baukasten vorbei mit einer Frisur beitreten will, die es im Baukasten nicht gibt
- **THEN** wird der Beitritt abgelehnt
- **AND** er erhält eine Meldung, dass die Figur ungültig ist

#### Scenario: Eingeschleustes Markup
- **GIVEN** ein Raum mit einem Spieler
- **WHEN** ein Besucher eine Figur schickt, deren Farbangabe ein Stück Markup oder Skript enthält
- **THEN** wird der Beitritt abgelehnt
- **AND** auf keinem Gerät erscheint oder wirkt dieses Markup

#### Scenario: Übergroße Figur
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher eine Figur mit mehr Extras schickt, als der Baukasten anbietet, oder mit überlangen Angaben
- **THEN** wird der Beitritt abgelehnt

#### Scenario: Brille und Sonnenbrille zugleich
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher am Baukasten vorbei eine Figur mit Brille und Sonnenbrille zugleich schickt
- **THEN** wird der Beitritt abgelehnt

#### Scenario: Ohne Figur beitreten
- **GIVEN** ein Raum mit freien Plätzen
- **WHEN** ein Besucher ohne Figur beitritt, etwa aus einem älteren, noch offenen Browser-Tab
- **THEN** ist er Spieler im Raum
- **AND** alle sehen ihn mit einer Figur aus den angebotenen Teilen

### Requirement: Gesicht folgt dem Spiel
Das System SHALL den Gesichtsausdruck jeder Figur aus dem Spiel ableiten; niemand wählt ihn. Ohne Anlass SHALL das Gesicht normal sein. Bekommt ein Team Punkte, SHALL es sich kurz freuen und das andere Team kurz traurig sein. Verliert ein Team Punkte, SHALL es kurz traurig sein. Meldet die Runde einen Strike oder Fehler, SHALL das betroffene Team kurz erschrecken; meldet sie, dass etwas danebengeht, SHALL es kurz traurig sein. Danach SHALL das Gesicht wieder normal werden. Solange das Ergebnis des Abends zu sehen ist, SHALL das Ergebnis die Gesichter bestimmen statt der kurzen Reaktionen: Die Figuren des Siegerteams SHALL sich freuen und die des anderen Teams traurig schauen, bei einem Unentschieden SHALL sich beide Teams freuen.

> Nachtrag: Am echten Abend schauten beim Ergebnis die Sieger traurig und die Verlierer froh, weil die letzten Punkte der letzten Runde an die Verlierer gingen. Das Ergebnis des Abends geht deshalb jeder kurzen Reaktion vor und gilt, solange es zu sehen ist, auch nach Neuladen.

#### Scenario: Freude bei Punkten
- **GIVEN** eine laufende Runde, alle Figuren schauen normal
- **WHEN** Team Rot Punkte bekommt
- **THEN** freuen sich die Figuren von Team Rot auf allen Geräten
- **AND** die Figuren von Team Blau schauen traurig
- **AND** nach wenigen Sekunden schauen alle wieder normal

#### Scenario: Schreck beim Strike
- **GIVEN** eine Runde, in der der Rundentyp Strikes kennt und Team Blau am Zug ist
- **WHEN** die Runde einen Strike für Team Blau meldet
- **THEN** erschrecken die Figuren von Team Blau auf allen Geräten
- **AND** nach wenigen Sekunden schauen sie wieder normal

#### Scenario: Daneben
- **GIVEN** eine Runde, in der der Rundentyp Fehlversuche meldet
- **WHEN** die Runde meldet, dass Team Rot danebenlag und leer ausgeht
- **THEN** schauen die Figuren von Team Rot kurz traurig

#### Scenario: Punkte werden abgezogen
- **GIVEN** ein laufender Abend
- **WHEN** der Raum-Admin Team Blau Punkte abzieht
- **THEN** schauen die Figuren von Team Blau kurz traurig

#### Scenario: Rundentyp meldet nichts
- **GIVEN** eine Runde eines Rundentyps, der keine Strikes oder Fehler meldet
- **WHEN** in der Runde etwas ohne Punkte passiert
- **THEN** bleiben die Gesichter normal

#### Scenario: Sieger freuen sich beim Ergebnis
- **GIVEN** die letzte Runde ist vorbei, Team Rot hat den Abend gewonnen
- **AND** die letzten Punkte der letzten Runde gingen an Team Blau
- **WHEN** alle Geräte das Ergebnis zeigen
- **THEN** freuen sich die Figuren von Team Rot und die von Team Blau schauen traurig
- **AND** das bleibt so, solange das Ergebnis zu sehen ist, auch nach Neuladen

#### Scenario: Unentschieden
- **GIVEN** die letzte Runde ist vorbei, beide Teams haben gleich viele Punkte
- **WHEN** alle Geräte das Ergebnis zeigen
- **THEN** freuen sich die Figuren beider Teams

#### Scenario: Kein Gesicht nach Neuladen
- **GIVEN** während einer Runde hat Team Rot gerade Punkte bekommen, während ein Handy getrennt war
- **WHEN** sich das Handy wieder verbindet oder neu geladen wird
- **THEN** schauen alle Figuren normal

### Requirement: Figuren bewegen sich auf der Bühne
Das System SHALL Figuren im Stand leicht wippen lassen und eine Figur auf die Bühne springen lassen, wenn ihr Spieler gerade beitritt. Hat das Gerät Animationen abgeschaltet, SHALL keine Figur wippen oder springen; Gesichtsausdrücke SHALL dann ohne Bewegung wechseln.

#### Scenario: Beitritt mit Sprung
- **GIVEN** ein Raum in der Lobby mit einer Zuschaueransicht
- **WHEN** ein Besucher beitritt
- **THEN** springt seine Figur auf das Podest seines Teams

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

### Requirement: Figur ist zugänglich benannt
Das System SHALL jede angezeigte Figur mit dem Spitznamen ihres Spielers zugänglich benennen, damit Screenreader und Tests sie einem Spieler zuordnen können.

#### Scenario: Figur mit Namen
- **GIVEN** ein Spieler „Marc“ sitzt in einem Raum
- **WHEN** ein Teilnehmer die Lobby ansieht
- **THEN** trägt die Figur von Marc den zugänglichen Namen „Marc“
