# Spec Delta

## Purpose

Der Spielekatalog macht die Startseite zum Schaufenster von FriendsDuel: Er zeigt alle Spiele, die gerade gespielt werden können, und bringt einen Besucher mit einem Klick in eine Lobby, in der das gewählte Spiel schon in der Playlist steht. Er legt fest, welche Spiele der Katalog zeigt, wie der Schnellstart abläuft, mit welchem Platz der Besucher dabei in den Raum kommt und wie die Startseite auf breitem Bildschirm und Handy aufgebaut ist.

Begriffe in dieser Spec: Ein **Spiel** ist ein Rundentyp, wie ihn die Playlist-Auswahl der Lobby anbietet (Umfragebrett, Filmplakate, Testrunde und künftige). **Angeboten** ist ein Spiel, wenn die Plattform es gerade neu in eine Playlist aufnimmt („Nur angebotene Rundentypen kommen neu in die Playlist“). Der **Schnellstart** ist das Eröffnen eines Raums durch einen Klick auf ein Spiel im Katalog. Das **gemerkte Team** ist das Team, das zuletzt auf diesem Gerät beim Eröffnen, Beitreten oder Teamwechsel gewählt wurde. Als Beispiel dienen die angebotenen Spiele Umfragebrett und Filmplakate.

## ADDED Requirements

### Requirement: Katalog zeigt die angebotenen Spiele
Das System SHALL auf der Startseite einen Spielekatalog zeigen, der jedes gerade angebotene Spiel genau einmal als Karte enthält, in derselben Reihenfolge wie die Auswahl der Rundentypen in der Lobby. Spiele, die gerade nicht angeboten werden, SHALL der Katalog nicht zeigen. Der Katalog SHALL bei jedem Anzeigen der Startseite den aktuellen Stand zeigen.

#### Scenario: Alle angebotenen Spiele
- **GIVEN** der Server bietet Umfragebrett und Filmplakate an, und die Testrunde ist abgeschaltet
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** zeigt der Katalog je eine Karte für Umfragebrett und Filmplakate
- **AND** keine Karte für die Testrunde

#### Scenario: Filmplakate ohne TMDB-Schlüssel
- **GIVEN** im Admin-Bereich ist kein TMDB-Schlüssel eingetragen
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** zeigt der Katalog keine Karte für Filmplakate

#### Scenario: Spiel wird eingeschaltet
- **GIVEN** die Testrunde ist abgeschaltet, und ein Besucher hat die Startseite ohne Testrunde gesehen
- **WHEN** der Hauptadmin die Testrunde einschaltet und der Besucher danach wieder auf die Startseite kommt, etwa nach dem Verlassen eines Raums oder durch Neuladen
- **THEN** zeigt der Katalog eine Karte für die Testrunde

#### Scenario: Kein Spiel angeboten
- **GIVEN** der Server bietet gerade kein Spiel an
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** zeigt der Katalog statt der Karten den Hinweis „Gerade ist kein Spiel verfügbar. Du kannst trotzdem einen Raum eröffnen.“
- **AND** Raum-Code und „Raum eröffnen“ sind bedienbar

#### Scenario: Katalog lädt noch
- **GIVEN** die Verbindung zum Server steht noch nicht
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** zeigt der Katalog Platzhalter in Kartengröße ohne Spiel
- **AND** sobald die Spiele bekannt sind, stehen die Karten an der Stelle der Platzhalter

### Requirement: Karte eines Spiels
Das System SHALL auf jeder Karte des Katalogs das Cover, den Namen und die kurze Beschreibung des Spiels zeigen, wie Issue #10 sie für jedes Spiel festlegt. Die ganze Karte SHALL ein Knopf sein, der mit Maus, Touch und Tastatur bedienbar ist und dessen zugänglicher Name „<Name> sofort spielen“ lautet; die Beschreibung SHALL der Screenreader als Beschreibung des Knopfs vorlesen.

#### Scenario: Inhalt einer Karte
- **GIVEN** das Umfragebrett hat ein Cover und die Beschreibung aus Issue #10
- **WHEN** ein Besucher den Katalog ansieht
- **THEN** zeigt die Karte des Umfragebretts dieses Cover, den Namen „Umfragebrett“ und diese Beschreibung

#### Scenario: Bedienung mit der Tastatur
- **GIVEN** ein Besucher ist mit der Tastatur auf der Startseite unterwegs
- **WHEN** er mit Tab auf die Karte „Filmplakate“ geht und Enter drückt
- **THEN** startet der Schnellstart mit Filmplakate
- **AND** der Fokus war auf der Karte sichtbar markiert

#### Scenario: Zugänglicher Name
- **WHEN** ein Screenreader die Karte des Umfragebretts ansagt
- **THEN** nennt er „Umfragebrett sofort spielen“ und die Beschreibung des Spiels

### Requirement: Schnellstart öffnet eine Lobby mit dem Spiel
Das System SHALL bei einem Klick auf eine Karte ohne weiteren Dialog einen neuen Raum eröffnen. Der Besucher SHALL darin Spieler und Raum-Admin sein, und die Playlist SHALL genau einen Eintrag mit diesem Spiel, seinen Standardeinstellungen und Multiplikator 1 enthalten, schon wenn die Lobby zum ersten Mal erscheint. Danach SHALL der Raum ein gewöhnlicher Raum in der Lobby sein: Der Raum-Admin kann Playlist und Einstellungen wie nach „Raum eröffnen“ ändern und den Abend starten.

#### Scenario: Schnellstart mit Filmplakate
- **GIVEN** ein Besucher ist auf der Startseite und in keinem Raum, und Filmplakate wird angeboten
- **WHEN** er auf die Karte „Filmplakate“ klickt
- **THEN** ist er in der Lobby eines neuen Raums, als Spieler und Raum-Admin
- **AND** die Playlist enthält genau einen Eintrag „Filmplakate“ mit den Standardeinstellungen von Filmplakate und Multiplikator 1

#### Scenario: Kein Zwischenzustand ohne Spiel
- **GIVEN** ein Besucher startet einen Schnellstart mit Umfragebrett
- **WHEN** die Lobby des neuen Raums zum ersten Mal erscheint, bei ihm und bei einer gleich danach verbundenen Zuschaueransicht
- **THEN** steht das Umfragebrett schon in der Playlist

#### Scenario: Einstellungen danach ändern
- **GIVEN** ein Raum aus einem Schnellstart mit Umfragebrett ist in der Lobby
- **WHEN** der Raum-Admin im Menü der Raum-Einstellungen die Einstellungen des Eintrags ändert oder Filmplakate hinzufügt
- **THEN** gilt das wie in jedem anderen Raum

#### Scenario: Abend sofort starten
- **GIVEN** ein Raum aus einem Schnellstart mit Umfragebrett, in dem inzwischen in jedem Team ein Spieler ist
- **WHEN** der Raum-Admin „Abend starten“ wählt
- **THEN** beginnt der Abend mit der Runde Umfragebrett in den Standardeinstellungen

#### Scenario: Doppelklick
- **GIVEN** ein Besucher ist auf der Startseite
- **WHEN** er eine Karte zweimal schnell hintereinander anklickt
- **THEN** entsteht genau ein Raum
- **AND** bis die Lobby erscheint, zeigt die Karte „Raum wird eröffnet …“, und keine Karte lässt sich anklicken

#### Scenario: Schon in einem Raum
- **GIVEN** ein Browser sitzt bereits auf einem Platz in einem Raum
- **WHEN** er einen Schnellstart schickt
- **THEN** wird er abgelehnt wie „Raum eröffnen“ in diesem Fall
- **AND** es entsteht kein Raum

### Requirement: Spiel inzwischen nicht mehr angeboten
Das System SHALL einen Schnellstart mit einem Spiel, das nicht oder nicht mehr angeboten wird oder das es nicht gibt, mit der Meldung „Dieses Spiel ist gerade nicht verfügbar.“ ablehnen. Dabei SHALL kein Raum entstehen, und die Startseite SHALL danach den aktuellen Katalog zeigen.

#### Scenario: TMDB-Schlüssel wurde gerade entfernt
- **GIVEN** ein Besucher sieht die Karte „Filmplakate“ im Katalog
- **AND** der Hauptadmin entfernt danach den TMDB-Schlüssel
- **WHEN** der Besucher auf die Karte „Filmplakate“ klickt
- **THEN** bleibt er auf der Startseite und sieht die Meldung „Dieses Spiel ist gerade nicht verfügbar.“
- **AND** es entsteht kein Raum
- **AND** der Katalog zeigt keine Karte „Filmplakate“ mehr

#### Scenario: Unbekanntes Spiel
- **WHEN** ein Browser einen Schnellstart mit einer Spielkennung schickt, die es nicht gibt
- **THEN** wird er mit „Dieses Spiel ist gerade nicht verfügbar.“ abgelehnt
- **AND** es entsteht kein Raum

### Requirement: Platz beim Schnellstart für angemeldete Spieler
Das System SHALL einen angemeldeten Spieler beim Schnellstart ohne Dialog mit seinem gespeicherten Spitznamen, seiner gespeicherten Figur und dem gemerkten Team in den Raum setzen. Hat das Konto noch keine Figur, SHALL wie beim Gast die gemerkte Figur oder eine Zufallsfigur gelten; ohne gemerktes Team SHALL das Team zufällig sein. Der Platz SHALL wie nach jedem Eröffnen mit Konto dem Konto zugeordnet sein.

#### Scenario: Angemeldeter Spieler
- **GIVEN** ein angemeldeter Spieler hat den Spitznamen „Marc“ und eine Figur mit Krone gespeichert
- **AND** er hat auf diesem Gerät zuletzt Team Blau gewählt
- **WHEN** er im Katalog auf „Umfragebrett“ klickt
- **THEN** sitzt er als „Marc“ mit der Figur mit Krone in Team Blau in der Lobby
- **AND** sein Platz ist seinem Konto zugeordnet

#### Scenario: Angemeldet, aber noch kein Team auf dem Gerät
- **GIVEN** ein angemeldeter Spieler hat auf diesem Gerät noch nie ein Team gewählt
- **WHEN** er einen Schnellstart macht
- **THEN** sitzt er mit seinem gespeicherten Spitznamen und seiner gespeicherten Figur in Team Rot oder Team Blau

#### Scenario: Gerät merkt sich nichts
- **GIVEN** der Browser erlaubt keinen Speicher für die Seite
- **WHEN** ein angemeldeter Spieler einen Schnellstart macht
- **THEN** sitzt er mit gespeichertem Spitznamen, gespeicherter Figur und einem zufälligen Team in der Lobby

#### Scenario: Team wird gemerkt
- **GIVEN** ein angemeldeter Spieler wechselt in der Lobby eines Raums zu Team Rot und verlässt den Raum später
- **WHEN** er auf demselben Gerät einen Schnellstart macht
- **THEN** sitzt er in Team Rot

### Requirement: Platz beim Schnellstart für Gäste
Das System SHALL einen Gast beim Schnellstart ohne Dialog mit einem zufälligen Spitznamen und einem zufälligen Team in den Raum setzen. Seine Figur SHALL die auf dem Gerät gemerkte Figur sein („Figur wird auf dem Gerät gemerkt“), ohne gemerkte Figur eine Zufallsfigur. Spitzname, Figur und Team SHALL er danach in der Lobby ändern können.

#### Scenario: Gast ohne gemerkte Figur
- **GIVEN** ein Besucher ist nicht angemeldet, und auf dem Gerät ist keine Figur gemerkt
- **WHEN** er einen Schnellstart macht
- **THEN** sitzt er mit einem Spitznamen aus Adjektiv und Tier, einer Zufallsfigur und in Team Rot oder Team Blau in der Lobby

#### Scenario: Gast mit gemerkter Figur
- **GIVEN** ein Besucher ist nicht angemeldet und hat auf diesem Gerät früher mit einer Figur mit Mütze einen Raum betreten
- **WHEN** er einen Schnellstart macht
- **THEN** sitzt er mit der Figur mit Mütze und einem zufälligen Spitznamen in der Lobby

### Requirement: Zufälliger Spitzname
Das System SHALL einen zufälligen Spitznamen aus einem deutschen Adjektiv mit passender Endung und einem Tier zusammensetzen, etwa „Flinker Fuchs“. Jeder mögliche zufällige Spitzname SHALL die Regeln für Spitznamen erfüllen.

#### Scenario: Zufälliger Spitzname ist gültig
- **WHEN** ein zufälliger Spitzname zusammengestellt wird
- **THEN** ist er ohne Leerzeichen am Anfang und Ende 2 bis 20 Zeichen lang
- **AND** er besteht aus einem Adjektiv mit passender Endung und einem Tier, etwa „Flinker Fuchs“ oder „Kluge Eule“

### Requirement: Aufbau der Startseite
Das System SHALL die Startseite als Bühne mit Logo, Slogan und Spielekatalog zeigen. Ab 1024 Pixel Breite SHALL der Katalog links und Raum-Code, „Raum eröffnen“ und Konto rechts daneben stehen. Auf schmaleren Bildschirmen SHALL alles untereinander stehen: Raum-Code, Katalog, „Raum eröffnen“, Konto. Die Seite SHALL ab 320 Pixel Breite nicht waagerecht scrollen.

#### Scenario: Breiter Bildschirm
- **GIVEN** ein Browserfenster mit 1440 × 900 Pixeln
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** steht der Katalog links und Raum-Code, „Raum eröffnen“ und Konto rechts daneben
- **AND** die ersten Karten des Katalogs sind ohne Scrollen zu sehen

#### Scenario: Handy
- **GIVEN** ein Handy mit 390 Pixeln Breite
- **WHEN** ein Besucher die Startseite öffnet
- **THEN** stehen untereinander Raum-Code, Katalog, „Raum eröffnen“ und Konto
- **AND** die Seite scrollt nicht waagerecht

### Requirement: Raum-Code und „Raum eröffnen“ bleiben
Das System SHALL auf der Startseite neben dem Katalog das Formular „Mit Code beitreten“, das Formular „Raum eröffnen“ und den Bereich Konto mit unverändertem Verhalten anbieten. Meldungen SHALL bei dem Teil der Seite stehen, der sie ausgelöst hat.

#### Scenario: Raum-Code geht weiter
- **GIVEN** ein Raum mit dem Code „K7MQX“ besteht
- **WHEN** ein Besucher auf der Startseite „k7mqx“ eingibt und „Raum suchen“ wählt
- **THEN** gelangt er wie bisher zur Beitrittsseite dieses Raums

#### Scenario: Raum eröffnen geht weiter
- **GIVEN** ein Besucher ist auf der Startseite und in keinem Raum
- **WHEN** er im Formular „Raum eröffnen“ einen Spitznamen eingibt, ein Team wählt und den Raum eröffnet
- **THEN** ist er wie bisher in der Lobby eines neuen Raums mit leerer Playlist

#### Scenario: Meldungen an der richtigen Stelle
- **GIVEN** ein Besucher hat einen unbekannten Raum-Code eingegeben und die Meldung dazu gesehen
- **WHEN** er danach einen Schnellstart mit einem nicht mehr angebotenen Spiel macht
- **THEN** steht die Meldung „Dieses Spiel ist gerade nicht verfügbar.“ beim Katalog
- **BUT** nicht beim Formular „Mit Code beitreten“

### Requirement: Schnellstart in beiden Spielmodi
Das System SHALL einen Raum aus einem Schnellstart online und am Tisch gleich spielbar machen (`docs/spielmodi.md`): Online treten die Mitspieler über den Einladungslink auf ihren eigenen Geräten bei; am Tisch treten die Mitspieler mit ihren Handys bei, und ein Hauptbildschirm öffnet denselben Raum als Zuschaueransicht.

#### Scenario: Online
- **GIVEN** Anna hat zu Hause einen Schnellstart mit Umfragebrett gemacht und den Einladungslink an Ben geschickt
- **WHEN** Ben den Link auf seinem Laptop öffnet und beitritt
- **THEN** sitzen beide im selben Raum
- **AND** beide sehen in der Lobby das Umfragebrett in der Playlist

#### Scenario: Am Tisch
- **GIVEN** Anna hat auf ihrem Handy einen Schnellstart mit Filmplakate gemacht
- **WHEN** der Fernseher den Einladungslink öffnet und „Zuschauen“ wählt, und Ben und Carla den Code der Lobby auf ihren Handys eingeben und beitreten
- **THEN** zeigt der Fernseher die Lobby mit Code, Adresse und den Figuren auf den Podesten
- **AND** Ben und Carla sitzen als Spieler im Raum
