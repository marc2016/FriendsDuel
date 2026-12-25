## RENAMED Requirements

- FROM: `### Requirement: Verfügbar nur mit TMDB-Schlüssel`
- TO: `### Requirement: Immer verfügbar, TMDB nur mit Schlüssel`

## ADDED Requirements

### Requirement: Eigene Plakate
Das System SHALL 100 eigene Plakate zu bekannten Filmen mitbringen, gezeichnete Motive ohne Titel, und die Filme einer Runde mit eigenen Plakaten passend zur Filmauswahl daraus wählen. Dafür MUST der Server keine Verbindung zu TMDB aufbauen. In einer Runde SHALL kein Film doppelt vorkommen, und kürzlich gezeigte Filme SHALL nachrangig gewählt werden.

#### Scenario: Runde ohne Schlüssel
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** eine Runde „Filmplakate“ mit Standardwerten beginnt
- **THEN** zeigt sie 5 verschiedene eigene Plakate
- **AND** der Server fragt TMDB nicht an

#### Scenario: Zwei Runden mit eigenen Plakaten
- **GIVEN** die Playlist hat zwei Einträge mit je 10 eigenen Plakaten aus allen Filmen
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Film in beiden Runden vor

#### Scenario: Jahrzehnt
- **GIVEN** ein Eintrag mit eigenen Plakaten und dem Jahrzehnt „1980er“
- **WHEN** die Runde gespielt wird
- **THEN** stammen alle Filme aus den 1980er-Jahren

#### Scenario: Genre mit wenigen Plakaten
- **GIVEN** zu einem Genre gibt es weniger eigene Plakate, als die Runde haben soll
- **WHEN** die Runde beginnt
- **THEN** spielt sie die vorhandenen Plakate
- **AND** die Hilfe zeigt trotzdem die eingestellte Zahl von Titeln

#### Scenario: Genre ohne eigenes Plakat
- **GIVEN** ein Eintrag mit eigenen Plakaten
- **WHEN** der Raum-Admin das Genre wählt
- **THEN** wird „Kriegsfilm“ nicht angeboten

#### Scenario: Name der Filmreihe
- **GIVEN** das eigene Plakat gehört zu „Harry Potter und der Stein der Weisen“
- **WHEN** Anna „Harry Potter“ abschickt
- **THEN** ist der Titel richtig

## MODIFIED Requirements

### Requirement: Immer verfügbar, TMDB nur mit Schlüssel
Das System SHALL den Rundentyp „Filmplakate“ in der Auswahl der Rundentypen immer anbieten. Plakate von TMDB SHALL der Raum-Admin nur wählen können, solange ein TMDB-API-Schlüssel eingerichtet ist, ob vom Hauptadmin im Admin-Bereich oder als Startwert in der Server-Konfiguration. Ein leerer oder fehlender Schlüssel SHALL wie kein Schlüssel gelten. Eine Änderung des Schlüssels SHALL ohne Neustart des Servers gelten. Ohne Schlüssel MUST der Server keine Verbindung zur TMDB-API aufbauen.

#### Scenario: Schlüssel eingerichtet
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Filmplakate“ öffnet
- **THEN** kann er zwischen eigenen Plakaten und Plakaten von TMDB wählen

#### Scenario: Kein Schlüssel
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** kann er „Filmplakate“ in die Playlist aufnehmen
- **AND** die Einstellungen eines neuen Eintrags bieten TMDB nicht an
- **AND** der Server fragt die TMDB-API nicht an

#### Scenario: Leerer Schlüssel
- **GIVEN** die Umgebungsvariable für den TMDB-API-Schlüssel ist gesetzt, aber leer
- **AND** der Hauptadmin hat keinen Schlüssel gespeichert
- **WHEN** der Raum-Admin die Einstellungen eines neuen Eintrags „Filmplakate“ öffnet
- **THEN** wird TMDB dort nicht angeboten

#### Scenario: Schlüssel im laufenden Betrieb eingetragen
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Hauptadmin einen gültigen Schlüssel speichert
- **THEN** kann der Raum-Admin ohne Neustart des Servers Plakate von TMDB wählen
- **AND** eine danach beginnende Runde mit Plakaten von TMDB zeigt sie, sobald der Server die Filme geladen hat

#### Scenario: Schlüssel im laufenden Betrieb entfernt
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin den Schlüssel entfernt
- **THEN** bieten neue Einträge TMDB ohne Neustart nicht mehr an
- **AND** ein Eintrag mit Plakaten von TMDB bleibt in der Playlist und lässt sich auf eigene Plakate umstellen
- **AND** der Server stellt keine neuen Anfragen an die TMDB-API mehr

### Requirement: Einstellungen je Playlist-Eintrag
Das System SHALL für jeden Playlist-Eintrag „Filmplakate“ diese Einstellungen führen, mit Standardwerten in Klammern: Plakate pro Runde (5, erlaubt 1 bis 10), Quelle der Plakate (eigene; mit Schlüssel wahlweise TMDB), Art des Aufdeckens (Quadrat für Quadrat; wahlweise verpixelt oder beides), Sekunden bis scharf (30, erlaubt 10 bis 90), Hilfe an oder aus (an), Hilfe ab Sekunde (20, höchstens Sekunden bis scharf), Titel in der Hilfe (4, erlaubt 2 bis 6) und Filmauswahl (alle Filme, bei TMDB die populären; wahlweise ein Jahrzehnt oder ein Genre).

#### Scenario: Neuer Eintrag mit Standardwerten
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Filmplakate“ zur Playlist hinzufügt, ohne Einstellungen zu ändern
- **THEN** spielt der Eintrag 5 eigene Plakate, Quadrat für Quadrat, in 30 Sekunden bis scharf
- **AND** nach 20 Sekunden erscheint eine Hilfe mit 4 Titeln

#### Scenario: Einstellungen ändern
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin für einen Eintrag „Filmplakate“ 3 Plakate, verpixelt, 45 Sekunden bis scharf, keine Hilfe und das Genre „Komödie“ einstellt
- **THEN** zeigen alle Teilnehmer diese Einstellungen am Eintrag
- **AND** die Runde dieses Eintrags spielt genau so

#### Scenario: Zwei Einträge mit verschiedenen Einstellungen
- **GIVEN** die Playlist hat zwei Einträge „Filmplakate“, einen mit Jahrzehnt „1980er“ und einen mit Genre „Horror“
- **WHEN** der Abend beide Runden spielt
- **THEN** stammen die Filme der ersten Runde aus den 1980er-Jahren und die der zweiten aus dem Genre „Horror“

#### Scenario: Ungültige Werte
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin 0 Plakate, 5 Sekunden bis scharf, die Hilfe ab Sekunde 40 bei 30 Sekunden bis scharf oder 7 Titel in der Hilfe einstellen will
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, die den Grund nennt
- **AND** der Eintrag behält seine bisherigen Einstellungen

#### Scenario: Eintrag von früher
- **GIVEN** ein Eintrag wurde gespeichert, als es noch keine eigenen Plakate gab
- **WHEN** der Raum ihn wieder lädt
- **THEN** spielt er weiter Plakate von TMDB

### Requirement: Filme aus TMDB
Das System SHALL die Filme einer Runde mit Plakaten von TMDB von dort passend zur Filmauswahl des Eintrags wählen: bekannte Filme mit Plakat, ohne Filme für Erwachsene. In einer Runde SHALL kein Film doppelt vorkommen. Kürzlich gezeigte Filme SHALL nachrangig gewählt werden, solange genug andere passende Filme verfügbar sind.

#### Scenario: Keine Wiederholung in einer Runde
- **GIVEN** ein Eintrag „Filmplakate“ mit 5 Plakaten von TMDB
- **WHEN** die Runde gespielt wird
- **THEN** zeigt sie 5 verschiedene Filme

#### Scenario: Zwei Runden hintereinander
- **GIVEN** TMDB liefert für die Filmauswahl mindestens 20 passende Filme
- **AND** die Playlist hat zwei Einträge „Filmplakate“ mit je 5 Plakaten von TMDB und derselben Filmauswahl
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Film in beiden Runden vor

#### Scenario: Zu wenige passende Filme
- **GIVEN** TMDB liefert für die Filmauswahl eines Eintrags mit 5 Plakaten von TMDB nur 3 passende Filme
- **WHEN** die Runde beginnt
- **THEN** spielt sie diese 3 Plakate

### Requirement: TMDB nicht erreichbar
Das System SHALL eine Runde mit Plakaten von TMDB, für die keine Filme verfügbar sind, etwa weil TMDB nicht erreichbar ist, den Schlüssel ablehnt oder kein Schlüssel mehr eingerichtet ist, nach einem für alle sichtbaren Hinweis ohne Punkte beenden. Der Abend SHALL danach wie nach jeder anderen Runde weitergehen.

#### Scenario: TMDB fällt aus
- **GIVEN** ein Abend mit einer Runde mit Plakaten von TMDB in der Playlist
- **AND** TMDB ist nicht erreichbar
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer den Hinweis, dass gerade keine Filmplakate geladen werden können
- **AND** die Runde endet nach wenigen Sekunden ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Abgelehnter Schlüssel
- **GIVEN** der Server läuft mit einem TMDB-API-Schlüssel, den TMDB ablehnt
- **WHEN** eine Runde mit Plakaten von TMDB beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team

#### Scenario: Schlüssel entfernt, Eintrag noch in der Playlist
- **GIVEN** eine Playlist enthält eine Runde mit Plakaten von TMDB
- **AND** der Hauptadmin hat den TMDB-Schlüssel danach entfernt
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Plakat deckt sich schrittweise auf
Das System SHALL jedes Plakat auf Stufe 0 unkenntlich beginnen und in gleichen Abständen weiter aufdecken: verpixelt in 10 Stufen mit immer feineren Bildpunkten; Quadrat für Quadrat in 23 Stufen, bei denen zu einem ersten Quadrat mit jeder Stufe genau eines der übrigen 23 dazukommt; oder kombiniert. Nach „Sekunden bis scharf“ SHALL das Plakat auf der letzten Stufe scharf und vollständig sein. Alle Teilnehmer SHALL dieselbe Stufe zur selben Zeit sehen.

#### Scenario: Verpixelt
- **GIVEN** ein Eintrag mit der Art „verpixelt“ und 30 Sekunden bis scharf
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs nur wenige grobe Bildpunkte über das ganze Plakat
- **AND** alle 3 Sekunden werden die Bildpunkte feiner
- **AND** nach 30 Sekunden ist das Plakat scharf

#### Scenario: Kacheln
- **GIVEN** ein Eintrag mit der Art „Quadrat für Quadrat“ und 30 Sekunden bis scharf
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs ein scharfes Quadrat und sonst nichts vom Plakat
- **AND** mit jeder Stufe kommt genau ein Quadrat dazu, ohne dass sichtbare verschwinden
- **AND** nach 30 Sekunden ist das ganze Plakat sichtbar

#### Scenario: Kombiniert
- **GIVEN** ein Eintrag mit der Art „beides“
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs ein grob verpixeltes Quadrat
- **AND** mit jeder Stufe kommt ein Quadrat dazu und alle sichtbaren werden feiner

#### Scenario: Gleicher Stand auf allen Geräten
- **GIVEN** ein Plakat wird aufgedeckt und eine Zuschaueransicht und mehrere Handys sind verbunden
- **WHEN** die nächste Stufe erreicht ist
- **THEN** zeigen die Zuschaueransicht und alle Handys diese Stufe zur selben Zeit

#### Scenario: Angehalten
- **GIVEN** ein Plakat steht auf Stufe 4
- **WHEN** der Raum-Admin das Spiel anhält und nach einer Minute fortsetzt
- **THEN** stand das Plakat während der ganzen Pause auf Stufe 4
- **AND** nach dem Fortsetzen deckt es sich mit der verbliebenen Zeit weiter auf

### Requirement: Punkte je Plakat
Das System SHALL für einen richtigen Titel ohne sichtbare Hilfe Punkte nach der Stufe vergeben, auf der gebuzzert wurde: 50 Punkte auf Stufe 0, dann gleichmäßig fallend bis 10 Punkte auf der letzten Stufe und in der Nachspielzeit. Verpixelt sind das 4 Punkte weniger je Stufe. Ist die Hilfe schon sichtbar, SHALL ein richtiger Titel 5 Punkte bringen. Alle SHALL sehen, wie viele Punkte das Plakat gerade wert ist.

#### Scenario: Sehr früh erkannt
- **GIVEN** ein Plakat steht auf Stufe 0
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 50 Punkte

#### Scenario: Mittendrin erkannt
- **GIVEN** ein verpixeltes Plakat steht auf Stufe 4
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 34 Punkte

#### Scenario: Spät erkannt
- **GIVEN** ein Plakat steht auf der letzten Stufe
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 10 Punkte

#### Scenario: Mit Hilfe
- **GIVEN** die Hilfe ist für das aktuelle Plakat sichtbar
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 5 Punkte

#### Scenario: Wert des Plakats
- **GIVEN** ein Plakat wird aufgedeckt
- **WHEN** die nächste Stufe erreicht ist
- **THEN** zeigen alle Geräte den gesunkenen Punktwert des Plakats

### Requirement: TMDB-Quellenangabe
Das System SHALL während jeder Runde mit Plakaten von TMDB, bis alle gespielt sind, im Fuß der Zuschaueransicht und auf den Handys das TMDB-Logo und den Hinweis zeigen, dass FriendsDuel die TMDB-API nutzt, aber von TMDB weder unterstützt noch zertifiziert ist. Derselbe Hinweis SHALL bei den Einstellungen eines Eintrags mit Plakaten von TMDB stehen. Bei eigenen Plakaten SHALL der Hinweis fehlen.

#### Scenario: Fernseher
- **GIVEN** eine Zuschaueransicht ist verbunden
- **WHEN** eine Runde mit Plakaten von TMDB läuft
- **THEN** zeigt der Fuß der Zuschaueransicht das TMDB-Logo und den Hinweis

#### Scenario: Handy
- **GIVEN** ein Spieler spielt eine Runde mit Plakaten von TMDB
- **WHEN** er auf sein Handy schaut
- **THEN** sieht er das TMDB-Logo und den Hinweis

#### Scenario: Andere Runde
- **GIVEN** eine Zuschaueransicht ist verbunden
- **WHEN** eine Runde eines anderen Rundentyps läuft
- **THEN** zeigt sie keine TMDB-Quellenangabe

#### Scenario: Einstellungen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags mit Plakaten von TMDB öffnet
- **THEN** sieht er den Hinweis auf TMDB

#### Scenario: Eigene Plakate
- **GIVEN** eine Runde mit eigenen Plakaten läuft
- **WHEN** jemand auf den Fernseher oder sein Handy schaut
- **THEN** sieht er keine TMDB-Quellenangabe
