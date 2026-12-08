# poster-round Specification

## Purpose

Der Rundentyp „Filmplakate“ zeigt Plakate bekannter Filme aus TMDB erst unkenntlich und deckt sie nach und nach auf; wer den Film zuerst erkennt und den Titel tippt, holt Punkte für sein Team. Die Capability legt Ablauf, Punkte, Einstellungen, das Verbergen von Titel und unaufgedecktem Bild, die Verfügbarkeit nur mit TMDB-Schlüssel und die Quellenangabe fest.

## Requirements

### Requirement: Verfügbar nur mit TMDB-Schlüssel
Das System SHALL den Rundentyp „Filmplakate“ in der Auswahl der Rundentypen nur anbieten, solange ein TMDB-API-Schlüssel eingerichtet ist, ob vom Hauptadmin im Admin-Bereich oder als Startwert in der Server-Konfiguration. Ein leerer oder fehlender Schlüssel SHALL wie kein Schlüssel gelten. Eine Änderung des Schlüssels SHALL ohne Neustart des Servers gelten. Ohne Schlüssel MUST der Server keine Verbindung zur TMDB-API aufbauen.

#### Scenario: Schlüssel eingerichtet
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** kann er „Filmplakate“ in die Playlist aufnehmen

#### Scenario: Kein Schlüssel
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Filmplakate“ dort nicht
- **AND** der Server fragt die TMDB-API nicht an

#### Scenario: Leerer Schlüssel
- **GIVEN** die Umgebungsvariable für den TMDB-API-Schlüssel ist gesetzt, aber leer
- **AND** der Hauptadmin hat keinen Schlüssel gespeichert
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint „Filmplakate“ dort nicht

#### Scenario: Schlüssel im laufenden Betrieb eingetragen
- **GIVEN** es ist kein TMDB-API-Schlüssel eingerichtet
- **WHEN** der Hauptadmin einen gültigen Schlüssel speichert
- **THEN** kann der Raum-Admin „Filmplakate“ ohne Neustart des Servers in die Playlist aufnehmen
- **AND** eine danach beginnende Runde „Filmplakate“ zeigt Plakate, sobald der Server die Filme bei TMDB geladen hat

#### Scenario: Schlüssel im laufenden Betrieb entfernt
- **GIVEN** ein TMDB-API-Schlüssel ist eingerichtet
- **WHEN** der Hauptadmin den Schlüssel entfernt
- **THEN** bietet die Auswahl der Rundentypen „Filmplakate“ ohne Neustart nicht mehr an
- **AND** der Server stellt keine neuen Anfragen an die TMDB-API mehr

### Requirement: Einstellungen je Playlist-Eintrag
Das System SHALL für jeden Playlist-Eintrag „Filmplakate“ diese Einstellungen führen, mit Standardwerten in Klammern: Plakate pro Runde (5, erlaubt 1 bis 10), Art des Aufdeckens (verpixelt; wahlweise Kacheln oder beides), Sekunden bis scharf (30, erlaubt 10 bis 90), Hilfe an oder aus (an), Hilfe ab Sekunde (20, höchstens Sekunden bis scharf), Titel in der Hilfe (4, erlaubt 2 bis 6) und Filmauswahl (populäre Filme; wahlweise ein Jahrzehnt oder ein Genre).

#### Scenario: Neuer Eintrag mit Standardwerten
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin „Filmplakate“ zur Playlist hinzufügt, ohne Einstellungen zu ändern
- **THEN** spielt der Eintrag 5 Plakate populärer Filme, verpixelt, in 30 Sekunden bis scharf
- **AND** nach 20 Sekunden erscheint eine Hilfe mit 4 Titeln

#### Scenario: Einstellungen ändern
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin für einen Eintrag „Filmplakate“ 3 Plakate, Kacheln, 45 Sekunden bis scharf, keine Hilfe und das Genre „Komödie“ einstellt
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

### Requirement: Filme aus TMDB
Das System SHALL die Filme einer Runde aus TMDB passend zur Filmauswahl des Eintrags wählen: bekannte Filme mit Plakat, ohne Filme für Erwachsene. In einer Runde SHALL kein Film doppelt vorkommen. Kürzlich gezeigte Filme SHALL nachrangig gewählt werden, solange genug andere passende Filme verfügbar sind.

#### Scenario: Keine Wiederholung in einer Runde
- **GIVEN** ein Eintrag „Filmplakate“ mit 5 Plakaten
- **WHEN** die Runde gespielt wird
- **THEN** zeigt sie 5 verschiedene Filme

#### Scenario: Zwei Runden hintereinander
- **GIVEN** TMDB liefert für die Filmauswahl mindestens 20 passende Filme
- **AND** die Playlist hat zwei Einträge „Filmplakate“ mit je 5 Plakaten und derselben Filmauswahl
- **WHEN** beide Runden gespielt werden
- **THEN** kommt kein Film in beiden Runden vor

#### Scenario: Zu wenige passende Filme
- **GIVEN** TMDB liefert für die Filmauswahl eines Eintrags mit 5 Plakaten nur 3 passende Filme
- **WHEN** die Runde beginnt
- **THEN** spielt sie diese 3 Plakate

### Requirement: TMDB nicht erreichbar
Das System SHALL eine Runde „Filmplakate“, für die keine Filme verfügbar sind, etwa weil TMDB nicht erreichbar ist, den Schlüssel ablehnt oder kein Schlüssel mehr eingerichtet ist, nach einem für alle sichtbaren Hinweis ohne Punkte beenden. Der Abend SHALL danach wie nach jeder anderen Runde weitergehen.

#### Scenario: TMDB fällt aus
- **GIVEN** ein Abend mit einer Runde „Filmplakate“ in der Playlist
- **AND** TMDB ist nicht erreichbar
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer den Hinweis, dass gerade keine Filmplakate geladen werden können
- **AND** die Runde endet nach wenigen Sekunden ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

#### Scenario: Abgelehnter Schlüssel
- **GIVEN** der Server läuft mit einem TMDB-API-Schlüssel, den TMDB ablehnt
- **WHEN** eine Runde „Filmplakate“ beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team

#### Scenario: Schlüssel entfernt, Eintrag noch in der Playlist
- **GIVEN** eine Playlist enthält eine Runde „Filmplakate“
- **AND** der Hauptadmin hat den TMDB-Schlüssel danach entfernt
- **WHEN** diese Runde beginnt
- **THEN** sehen alle Teilnehmer denselben Hinweis
- **AND** die Runde endet ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause oder dem Ergebnis weiter

### Requirement: Plakat deckt sich schrittweise auf
Das System SHALL jedes Plakat auf Stufe 0 unkenntlich beginnen und nach je einem Zehntel von „Sekunden bis scharf“ eine Stufe weiter aufdecken: verpixelt mit immer feineren Bildpunkten, als Kacheln mit immer mehr sichtbaren Ausschnitten oder kombiniert. Auf Stufe 10 SHALL das Plakat scharf und vollständig sein. Alle Teilnehmer SHALL dieselbe Stufe zur selben Zeit sehen.

#### Scenario: Verpixelt
- **GIVEN** ein Eintrag mit der Art „verpixelt“ und 30 Sekunden bis scharf
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs nur wenige grobe Bildpunkte über das ganze Plakat
- **AND** alle 3 Sekunden werden die Bildpunkte feiner
- **AND** nach 30 Sekunden ist das Plakat scharf

#### Scenario: Kacheln
- **GIVEN** ein Eintrag mit der Art „Kacheln“
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs nur wenige scharfe Ausschnitte und sonst nichts vom Plakat
- **AND** mit jeder Stufe kommen weitere Ausschnitte dazu, ohne dass sichtbare verschwinden
- **AND** auf Stufe 10 ist das ganze Plakat sichtbar

#### Scenario: Kombiniert
- **GIVEN** ein Eintrag mit der Art „beides“
- **WHEN** ein Plakat erscheint und niemand buzzert
- **THEN** zeigt es anfangs wenige grob verpixelte Ausschnitte
- **AND** mit jeder Stufe kommen Ausschnitte dazu und alle sichtbaren werden feiner

#### Scenario: Gleicher Stand auf allen Geräten
- **GIVEN** ein Plakat wird aufgedeckt und eine Zuschaueransicht und mehrere Handys sind verbunden
- **WHEN** die nächste Stufe erreicht ist
- **THEN** zeigen die Zuschaueransicht und alle Handys diese Stufe zur selben Zeit

#### Scenario: Angehalten
- **GIVEN** ein Plakat steht auf Stufe 4
- **WHEN** der Raum-Admin das Spiel anhält und nach einer Minute fortsetzt
- **THEN** stand das Plakat während der ganzen Pause auf Stufe 4
- **AND** nach dem Fortsetzen deckt es sich mit der verbliebenen Zeit weiter auf

### Requirement: Buzzern und Titel tippen
Das System SHALL jedem Spieler der Runde beider Teams erlauben zu buzzern, solange ein Plakat aufgedeckt wird, niemand antwortet und er für dieses Plakat nicht gesperrt ist. Wer zuerst buzzert, SHALL allein binnen 20 Sekunden einen Titel tippen dürfen. Während er antwortet, SHALL das Aufdecken stillstehen, und alle SHALL sehen, wer antwortet.

#### Scenario: Erster Buzzer antwortet
- **GIVEN** ein Plakat wird aufgedeckt und niemand antwortet
- **WHEN** Anna aus Team Rot buzzert und kurz danach Ben aus Team Blau
- **THEN** darf nur Anna einen Titel tippen
- **AND** alle Teilnehmer sehen, dass Anna antwortet, und die verbleibende Zeit dafür
- **AND** das Plakat bleibt auf seiner Stufe stehen, bis Anna geantwortet hat

#### Scenario: Antwort nur vom Buzzerer
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** Ben einen Titel abschickt
- **THEN** wird Bens Titel nicht gewertet

#### Scenario: Leere oder zu lange Eingabe
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** sie eine leere Eingabe oder mehr als 100 Zeichen abschickt
- **THEN** wird die Eingabe mit einer Meldung abgelehnt
- **AND** Anna darf weiter antworten, solange ihre Zeit läuft

#### Scenario: Buzzern im angehaltenen Spiel
- **GIVEN** der Raum-Admin hat den Abend während eines Plakats angehalten
- **WHEN** ein Spieler buzzert
- **THEN** wird das Buzzern nicht gewertet

#### Scenario: Neu beigetretener Spieler
- **GIVEN** ein Spieler ist während der laufenden Runde „Filmplakate“ beigetreten
- **WHEN** er buzzern will
- **THEN** sieht er keinen Buzzer und kann erst ab der nächsten Runde mitspielen

### Requirement: Richtiger Titel
Das System SHALL einen richtigen Titel sofort werten: Das Team des Antwortenden SHALL die Punkte des Plakats erhalten, und alle Teilnehmer SHALL gleichzeitig das scharfe, vollständige Plakat mit dem deutschen Titel sehen. Nach einer kurzen Auflösung SHALL das nächste Plakat beginnen, nach dem letzten SHALL die Runde enden.

#### Scenario: Richtig erkannt
- **GIVEN** Anna aus Team Rot antwortet auf ein Plakat
- **WHEN** sie den richtigen Titel abschickt
- **THEN** sehen alle Teilnehmer das scharfe Plakat, den deutschen Titel und dass Anna richtig lag
- **AND** Team Rot erhält die Punkte dieses Plakats
- **AND** nach wenigen Sekunden beginnt das nächste Plakat

#### Scenario: Letztes Plakat
- **GIVEN** das letzte Plakat der Runde läuft
- **WHEN** es richtig erkannt oder ohne Lösung aufgelöst wurde und die Auflösung vorbei ist
- **THEN** endet die Runde
- **AND** jedes Team erhält die Summe seiner Punkte aus allen Plakaten der Runde, mal dem Multiplikator des Eintrags

### Requirement: Falscher Titel sperrt den Spieler
Das System SHALL einen falschen Titel und eine abgelaufene Antwortzeit gleich behandeln: Alle SHALL sehen, wer was getippt hat, dieser Spieler SHALL für den Rest dieses Plakats nicht mehr buzzern dürfen, und das Plakat SHALL sich mit der verbliebenen Zeit weiter aufdecken. Sind alle Spieler der Runde gesperrt, SHALL das Plakat ohne Lösung aufgelöst werden.

#### Scenario: Falsch geraten
- **GIVEN** Anna antwortet auf ein Plakat
- **WHEN** sie „Titanic“ abschickt und das nicht der Titel ist
- **THEN** sehen alle Teilnehmer, dass Anna „Titanic“ getippt hat und das falsch ist
- **AND** Anna sieht keinen Buzzer mehr für dieses Plakat
- **AND** das Plakat deckt sich weiter auf und die anderen Spieler dürfen buzzern

#### Scenario: Zeit zum Antworten läuft ab
- **GIVEN** Anna hat gebuzzert
- **WHEN** 20 Sekunden vergehen, ohne dass sie einen Titel abschickt
- **THEN** ist Anna für dieses Plakat gesperrt
- **AND** das Plakat deckt sich weiter auf

#### Scenario: Sperre gilt nur für dieses Plakat
- **GIVEN** Anna wurde bei einem Plakat gesperrt
- **WHEN** das nächste Plakat beginnt
- **THEN** darf Anna wieder buzzern

#### Scenario: Alle gesperrt
- **GIVEN** in einer Runde spielen Anna aus Team Rot und Ben aus Team Blau
- **WHEN** beide beim selben Plakat einen falschen Titel abschicken
- **THEN** sehen alle das scharfe Plakat mit dem deutschen Titel
- **AND** kein Team erhält Punkte für dieses Plakat
- **AND** nach der Auflösung beginnt das nächste Plakat

#### Scenario: Antwortender wird entfernt
- **GIVEN** Anna hat gebuzzert und antwortet
- **WHEN** der Raum-Admin Anna aus dem Raum entfernt
- **THEN** zählt das wie eine abgelaufene Antwortzeit
- **AND** das Plakat deckt sich weiter auf

### Requirement: Niemand erkennt das Plakat
Das System SHALL nach dem Scharfwerden eines Plakats noch 10 Sekunden Nachspielzeit zum Buzzern geben. Erkennt bis dahin niemand den Film, SHALL das Plakat ohne Punkte aufgelöst werden: Alle sehen das scharfe Plakat mit dem deutschen Titel, danach beginnt das nächste Plakat oder die Runde endet.

#### Scenario: Ungelöst
- **GIVEN** ein Plakat ist scharf und niemand antwortet
- **WHEN** 10 Sekunden vergehen, ohne dass jemand buzzert
- **THEN** sehen alle Teilnehmer den deutschen Titel des Films
- **AND** kein Team erhält Punkte für dieses Plakat

#### Scenario: Buzzern in der Nachspielzeit
- **GIVEN** ein Plakat ist seit 5 Sekunden scharf und niemand antwortet
- **WHEN** Ben buzzert und den richtigen Titel abschickt
- **THEN** erhält Bens Team 10 Punkte

### Requirement: Punkte je Plakat
Das System SHALL für einen richtigen Titel ohne sichtbare Hilfe Punkte nach der Stufe vergeben, auf der gebuzzert wurde: 50 Punkte auf Stufe 0 und mit jeder Stufe 4 Punkte weniger, also 10 Punkte auf Stufe 10 und in der Nachspielzeit. Ist die Hilfe schon sichtbar, SHALL ein richtiger Titel 5 Punkte bringen. Alle SHALL sehen, wie viele Punkte das Plakat gerade wert ist.

#### Scenario: Sehr früh erkannt
- **GIVEN** ein Plakat steht auf Stufe 0
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 50 Punkte

#### Scenario: Mittendrin erkannt
- **GIVEN** ein Plakat steht auf Stufe 4
- **WHEN** Anna buzzert und den richtigen Titel abschickt
- **THEN** erhält ihr Team 34 Punkte

#### Scenario: Spät erkannt
- **GIVEN** ein Plakat steht auf Stufe 10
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

### Requirement: Auswahl als Hilfe
Das System SHALL bei eingeschalteter Hilfe ab der eingestellten Sekunde eines Plakats allen Teilnehmern die eingestellte Zahl von Titeln zeigen, darunter genau einen richtigen, in zufälliger Reihenfolge. Die übrigen Titel SHALL andere Filme derselben Filmauswahl sein. Wer antwortet, SHALL einen Titel der Auswahl antippen oder weiter frei tippen können.

#### Scenario: Hilfe erscheint
- **GIVEN** ein Eintrag mit Hilfe ab Sekunde 20 und 4 Titeln
- **WHEN** ein Plakat 20 Sekunden lang aufgedeckt wurde
- **THEN** sehen alle Teilnehmer 4 verschiedene Filmtitel, von denen genau einer richtig ist

#### Scenario: Titel antippen
- **GIVEN** die Hilfe ist sichtbar und Anna hat gebuzzert
- **WHEN** Anna den richtigen Titel in der Auswahl antippt
- **THEN** wird das wie der getippte richtige Titel gewertet

#### Scenario: Hilfe ausgeschaltet
- **GIVEN** ein Eintrag mit ausgeschalteter Hilfe
- **WHEN** ein Plakat bis zum Ende aufgedeckt wird
- **THEN** erscheint keine Auswahl

#### Scenario: Antwortzeit zählt nicht zur Hilfe
- **GIVEN** ein Eintrag mit Hilfe ab Sekunde 20
- **AND** nach 18 Sekunden Aufdecken buzzert Anna und antwortet falsch
- **WHEN** das Plakat danach weitere 2 Sekunden aufgedeckt wird
- **THEN** erscheint die Hilfe

### Requirement: Toleranter Titelabgleich
Das System SHALL einen getippten Titel als richtig werten, wenn er dem deutschen Titel oder dem Originaltitel entspricht, ohne Rücksicht auf Groß- und Kleinschreibung, Umlaute in beiden Schreibweisen, Akzente, Satzzeichen, Leerzeichen, einen führenden Artikel und kleine Tippfehler in längeren Titeln. Der Haupttitel vor einem Untertitel SHALL allein auch genügen.

#### Scenario: Schreibweise
- **GIVEN** der deutsche Titel ist „Die fabelhafte Welt der Amélie“
- **WHEN** Anna „fabelhafte welt der amelie“ abschickt
- **THEN** ist der Titel richtig

#### Scenario: Umlaute und Satzzeichen
- **GIVEN** der deutsche Titel ist „Der Herr der Ringe: Die Gefährten“
- **WHEN** Anna „Herr der Ringe - die Gefaehrten“ abschickt
- **THEN** ist der Titel richtig

#### Scenario: Originaltitel
- **GIVEN** der deutsche Titel ist „Zurück in die Zukunft“ und der Originaltitel „Back to the Future“
- **WHEN** Anna „Back to the Future“ abschickt
- **THEN** ist der Titel richtig

#### Scenario: Kleiner Tippfehler
- **GIVEN** der deutsche Titel ist „Titanic“
- **WHEN** Anna „Titanik“ abschickt
- **THEN** ist der Titel richtig

#### Scenario: Haupttitel genügt
- **GIVEN** der deutsche Titel ist „Fluch der Karibik: Am Ende der Welt“
- **WHEN** Anna „Fluch der Karibik“ abschickt
- **THEN** ist der Titel richtig

#### Scenario: Kurzer Titel verlangt genaue Schreibweise
- **GIVEN** der deutsche Titel ist „Alien“
- **WHEN** Anna „Alias“ abschickt
- **THEN** ist der Titel falsch

#### Scenario: Anderer Film
- **GIVEN** der deutsche Titel ist „Der Pate“
- **WHEN** Anna „Der Pate 2“ abschickt
- **THEN** ist der Titel falsch

### Requirement: Titel und Bild bleiben bis zum Aufdecken verdeckt
Das System MUST vor der Auflösung eines Plakats keinem Gerät dessen Titel, Originaltitel, eine Kennung oder Adresse des Films bei TMDB oder die Titel der Hilfe übermitteln, bevor die Hilfe erscheint. Geräte MUST das Plakat nur in der gerade erreichten Stufe erhalten, ohne Bildinhalt nicht sichtbarer Ausschnitte und ohne feinere Bildpunkte als angezeigt.

#### Scenario: Kein Titel in den Daten
- **GIVEN** ein Plakat wird aufgedeckt und ist noch nicht aufgelöst
- **WHEN** ein Spieler oder der Raum-Admin die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin weder den deutschen Titel noch den Originaltitel noch Kennung oder Bildadresse des Films bei TMDB

#### Scenario: Keine Hilfe vorab
- **GIVEN** ein Eintrag mit Hilfe ab Sekunde 20
- **WHEN** ein Gerät vor Sekunde 20 die empfangenen Daten untersucht
- **THEN** findet es darin keinen der Titel der Hilfe

#### Scenario: Verpixelte Stufe lässt sich nicht zurückrechnen
- **GIVEN** ein Plakat steht verpixelt auf Stufe 2
- **WHEN** ein Gerät das empfangene Bild untersucht
- **THEN** enthält das Bild nicht mehr Bildpunkte als die Stufe zeigt

#### Scenario: Verdeckte Kacheln fehlen im Bild
- **GIVEN** ein Plakat zeigt als Kacheln erst einen Teil der Ausschnitte
- **WHEN** ein Gerät das empfangene Bild untersucht
- **THEN** enthält das Bild an den verdeckten Stellen keinen Bildinhalt des Plakats

#### Scenario: Spätere Stufe vorab abrufen
- **GIVEN** ein Plakat steht auf Stufe 3
- **WHEN** ein Gerät versucht, das Bild einer späteren Stufe oder das scharfe Plakat abzurufen, etwa durch Ändern einer empfangenen Bildadresse
- **THEN** erhält es kein Bild

#### Scenario: Auflösung für alle
- **GIVEN** ein Plakat wird aufgelöst
- **WHEN** die Geräte den neuen Stand empfangen
- **THEN** erhalten alle Teilnehmer gleichzeitig das scharfe Plakat und den deutschen Titel

### Requirement: Anzeige am Fernseher und auf dem Handy
Das System SHALL das Plakat in der Zuschaueransicht groß und auf jedem Handy der Teilnehmer zeigen, dazu Nummer des Plakats und Zahl der Plakate, den aktuellen Punktwert, wer antwortet, die falschen Titel dieses Plakats mit Namen, die Hilfe und die Auflösung. Nur der Antwortende SHALL ein Eingabefeld für den Titel und antippbare Titel der Hilfe sehen.

#### Scenario: Fernseher während eines Plakats
- **GIVEN** eine Zuschaueransicht zeigt einen Abend auf einem Bildschirm mit 1920 × 1080 Bildpunkten
- **WHEN** das dritte von 5 Plakaten aufgedeckt wird
- **THEN** zeigt sie ohne Scrollen das Plakat groß, „Plakat 3 von 5“ und den aktuellen Punktwert

#### Scenario: Handy des Antwortenden
- **GIVEN** Anna hat gebuzzert
- **WHEN** sie auf ihr Handy schaut
- **THEN** sieht sie das Plakat, ein Eingabefeld für den Titel und, wenn die Hilfe sichtbar ist, die Titel der Hilfe zum Antippen

#### Scenario: Handy der anderen
- **GIVEN** Anna hat gebuzzert
- **WHEN** Ben auf sein Handy schaut
- **THEN** sieht er das Plakat und dass Anna antwortet
- **BUT** kein Eingabefeld für den Titel

#### Scenario: Neu geladen
- **GIVEN** ein Plakat steht auf Stufe 5 und Anna wurde bei diesem Plakat mit „Titanic“ gesperrt
- **WHEN** eine Zuschaueransicht oder ein Handy neu lädt
- **THEN** zeigt es das Plakat auf Stufe 5 und dass Anna „Titanic“ getippt hat

### Requirement: TMDB-Quellenangabe
Das System SHALL während jeder Runde „Filmplakate“ im Fuß der Zuschaueransicht und auf den Handys das TMDB-Logo und den Hinweis zeigen, dass FriendsDuel die TMDB-API nutzt, aber von TMDB weder unterstützt noch zertifiziert ist. Derselbe Hinweis SHALL bei den Einstellungen des Rundentyps stehen.

#### Scenario: Fernseher
- **GIVEN** eine Zuschaueransicht ist verbunden
- **WHEN** eine Runde „Filmplakate“ läuft
- **THEN** zeigt der Fuß der Zuschaueransicht das TMDB-Logo und den Hinweis

#### Scenario: Handy
- **GIVEN** ein Spieler spielt eine Runde „Filmplakate“
- **WHEN** er auf sein Handy schaut
- **THEN** sieht er das TMDB-Logo und den Hinweis

#### Scenario: Andere Runde
- **GIVEN** eine Zuschaueransicht ist verbunden
- **WHEN** eine Runde eines anderen Rundentyps läuft
- **THEN** zeigt sie keine TMDB-Quellenangabe

#### Scenario: Einstellungen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin die Einstellungen eines Eintrags „Filmplakate“ öffnet
- **THEN** sieht er den Hinweis auf TMDB

### Requirement: Laufende Runde übersteht einen Neustart
Das System SHALL eine laufende Runde „Filmplakate“ nach einem Neustart des Servers mit demselben Plakat, derselben Stufe, denselben gesperrten Spielern und denselben bisherigen Punkten fortsetzen, sobald der Raum-Admin den angehaltenen Abend fortsetzt.

#### Scenario: Neustart mitten im Plakat
- **GIVEN** das zweite Plakat einer Runde steht auf Stufe 6 und Ben ist für dieses Plakat gesperrt
- **WHEN** der Server neu startet und der Raum-Admin den Abend fortsetzt
- **THEN** zeigen alle Geräte das zweite Plakat auf Stufe 6
- **AND** Ben ist für dieses Plakat weiterhin gesperrt
- **AND** das Plakat deckt sich mit der verbliebenen Zeit weiter auf

### Requirement: Laufende Runde beim Entfernen des Schlüssels
Das System SHALL eine Runde „Filmplakate“, die beim Entfernen des TMDB-Schlüssels schon begonnen hat, mit den für sie schon gewählten Filmen zu Ende spielen. Die Bilder ihrer Plakate SHALL weiter erscheinen.

#### Scenario: Schlüssel mitten in der Runde entfernt
- **GIVEN** eine Runde „Filmplakate“ mit 5 Plakaten läuft, und das zweite Plakat wird gerade aufgedeckt
- **WHEN** der Hauptadmin den TMDB-Schlüssel entfernt
- **THEN** wird das zweite Plakat weiter aufgedeckt
- **AND** die Runde spielt alle 5 Plakate und vergibt die Punkte wie sonst
