# match-flow Specification

## Purpose

Der Ablauf eines Abends führt zwei Teams von der Lobby durch eine frei zusammengestellte Playlist aus Runden bis zum Sieger und legt fest, was Rundentypen der Plattform liefern müssen, damit sie darin mitspielen können.

## Requirements

### Requirement: Playlist zusammenstellen
Das System SHALL dem Raum-Admin in der Lobby erlauben, eine Playlist aus Runden zusammenzustellen: Einträge hinzufügen, entfernen und umsortieren. Jeder Eintrag besteht aus einem Rundentyp, dessen Einstellungen und einem Multiplikator. Ein neuer Eintrag erhält die Standardeinstellungen seines Rundentyps.

#### Scenario: Eintrag hinzufügen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp auswählt und zur Playlist hinzufügt
- **THEN** erscheint der Eintrag am Ende der Playlist
- **AND** alle Teilnehmer sehen die neue Abfolge

#### Scenario: Neuer Eintrag mit Standardeinstellungen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp zur Playlist hinzufügt
- **THEN** hat der neue Eintrag die Standardeinstellungen dieses Rundentyps und den Multiplikator 1

#### Scenario: Eintrag entfernen
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat zwei Einträge
- **WHEN** der Raum-Admin einen Eintrag entfernt
- **THEN** sehen alle Teilnehmer die Playlist mit dem verbleibenden Eintrag

#### Scenario: Reihenfolge ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat mehrere Einträge
- **WHEN** der Raum-Admin einen Eintrag an eine andere Stelle verschiebt
- **THEN** sehen alle Teilnehmer die Playlist in der neuen Reihenfolge
- **AND** jeder Eintrag behält seine Einstellungen und seinen Multiplikator

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung während des Abends
- **GIVEN** der Abend ist gestartet
- **WHEN** der Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

### Requirement: Multiplikator je Eintrag
Das System SHALL für jeden Playlist-Eintrag einen ganzzahligen Multiplikator von 1 bis 5 führen, der beim Hinzufügen 1 beträgt. Die Punkte, die eine Runde ergibt, werden mit dem Multiplikator ihres Eintrags vervielfacht, bevor sie dem Punktestand gutgeschrieben werden.

#### Scenario: Runde zählt dreifach
- **GIVEN** eine Runde mit Multiplikator 3 läuft und ein Team steht bei 50 Punkten
- **WHEN** die Runde endet und diesem Team 40 Punkte zuspricht
- **THEN** steht dieses Team bei 170 Punkten

#### Scenario: Multiplikator ist angekündigt
- **GIVEN** die Playlist enthält eine Runde mit einem Multiplikator größer als 1
- **WHEN** diese Runde bevorsteht oder läuft
- **THEN** sehen alle Teilnehmer, wie oft diese Runde zählt

#### Scenario: Ungültiger Multiplikator
- **GIVEN** ein Playlist-Eintrag mit Multiplikator 2
- **WHEN** der Raum-Admin einen Multiplikator außerhalb von 1 bis 5 eingibt
- **THEN** wird die Eingabe abgelehnt
- **AND** der Multiplikator bleibt 2

### Requirement: Abend starten
Das System SHALL dem Raum-Admin erlauben, den Abend aus der Lobby zu starten, sobald die Playlist mindestens einen Eintrag enthält und die Mindestbesetzung der Teams erfüllt ist. Mit dem Start stehen beide Teams bei 0 Punkten.

#### Scenario: Erfolgreicher Start
- **GIVEN** ein Raum in der Lobby mit mindestens einem Playlist-Eintrag und mindestens einem verbundenen Spieler je Team
- **WHEN** der Raum-Admin den Abend startet
- **THEN** beginnt für alle Teilnehmer die erste Runde der Playlist
- **AND** beide Teams stehen bei 0 Punkten

#### Scenario: Leere Playlist
- **GIVEN** ein Raum in der Lobby mit leerer Playlist
- **WHEN** der Raum-Admin den Abend starten will
- **THEN** startet der Abend nicht
- **AND** er sieht den Hinweis, dass mindestens eine Runde nötig ist

#### Scenario: Start durch Nicht-Admin
- **GIVEN** ein Raum in der Lobby, der alle Startbedingungen erfüllt
- **WHEN** ein Spieler ohne die Rolle Raum-Admin den Abend starten will
- **THEN** wird der Start abgelehnt

### Requirement: Runden laufen in der Reihenfolge der Playlist
Das System SHALL die Einträge der Playlist nacheinander als Runden spielen. Allen Teilnehmern SHALL jederzeit sichtbar sein, welche Runde von wie vielen läuft und wie der Punktestand beider Teams ist.

#### Scenario: Fortschritt ist sichtbar
- **GIVEN** ein Abend mit einer Playlist aus fünf Einträgen
- **WHEN** die dritte Runde läuft
- **THEN** sehen alle Teilnehmer „Runde 3 von 5“ und den aktuellen Punktestand beider Teams

### Requirement: Rundenpause
Das System SHALL nach jeder Runde außer der letzten eine Rundenpause ohne Zeitlimit einlegen, die zeigt, was als Nächstes kommt. Die nächste Runde beginnt, sobald alle verbundenen Spieler ihre Bereitschaft erklärt haben oder der Raum-Admin sie startet.

#### Scenario: Alle sind bereit
- **GIVEN** ein Abend ist in der Rundenpause und alle verbundenen Spieler bis auf einen sind bereit
- **WHEN** dieser letzte Spieler seine Bereitschaft erklärt
- **THEN** beginnt die nächste Runde

#### Scenario: Raum-Admin wartet nicht
- **GIVEN** ein Abend ist in der Rundenpause und nicht alle verbundenen Spieler sind bereit
- **WHEN** der Raum-Admin die nächste Runde startet
- **THEN** beginnt die nächste Runde sofort

#### Scenario: Abwesende halten nicht auf
- **GIVEN** ein Abend ist in der Rundenpause und ein Spieler ist getrennt
- **WHEN** alle verbundenen Spieler ihre Bereitschaft erklärt haben
- **THEN** beginnt die nächste Runde, ohne auf den getrennten Spieler zu warten

### Requirement: Ergebnis des Abends
Das System SHALL nach der letzten Runde das Ergebnis zeigen: den Endstand beider Teams und das Team mit den meisten Punkten als Sieger. Bei Punktgleichheit SHALL es ein Unentschieden ausweisen.

#### Scenario: Ein Team gewinnt
- **GIVEN** die letzte Runde der Playlist läuft
- **WHEN** sie endet und ein Team mehr Punkte hat als das andere
- **THEN** sehen alle Teilnehmer den Endstand und dieses Team als Sieger

#### Scenario: Gleichstand
- **GIVEN** die letzte Runde der Playlist läuft
- **WHEN** sie endet und beide Teams gleich viele Punkte haben
- **THEN** sehen alle Teilnehmer den Endstand und ein Unentschieden

### Requirement: Neuer Abend im selben Raum
Das System SHALL dem Raum-Admin erlauben, vom Ergebnis zurück in die Lobby zu gehen. Spieler, Teams und Playlist bleiben erhalten, der Punktestand wird beim nächsten Start zurückgesetzt.

#### Scenario: Revanche
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** sind alle Teilnehmer wieder in der Lobby desselben Raums
- **AND** Teams und Playlist sind unverändert

### Requirement: Zeitlimits laufen von selbst
Das System SHALL alle Zeitlimits selbst überwachen und nach deren Ablauf den Ablauf ohne menschlichen Moderator fortsetzen. Allen Teilnehmern SHALL die verbleibende Zeit übereinstimmend angezeigt werden, unabhängig von der Uhr ihres Geräts.

#### Scenario: Zeit läuft ab
- **GIVEN** in einer Runde läuft ein Zeitlimit für einen bestimmten Spieler
- **WHEN** das Zeitlimit abläuft, ohne dass dieser Spieler gehandelt hat
- **THEN** geht das Spiel von selbst weiter, so wie es der Rundentyp für diesen Fall vorsieht

#### Scenario: Falsch gestellte Geräteuhr
- **GIVEN** die Uhr eines Handys geht mehrere Minuten falsch
- **WHEN** in einer Runde ein Zeitlimit läuft
- **THEN** zeigt dieses Handy dieselbe verbleibende Zeit wie alle anderen Geräte

### Requirement: Anhalten und Fortsetzen
Das System SHALL dem Raum-Admin erlauben, einen laufenden Abend anzuhalten und fortzusetzen, in einer Runde ebenso wie in der Rundenpause. Solange das Spiel angehalten ist, stehen alle Zeitlimits still, und kein Spieler kann eine Spielaktion ausführen oder seine Bereitschaft erklären.

#### Scenario: Anhalten hält die Zeit an
- **GIVEN** in einer Runde läuft ein Zeitlimit mit 12 verbleibenden Sekunden
- **WHEN** der Raum-Admin das Spiel anhält und später fortsetzt
- **THEN** läuft das Zeitlimit mit 12 Sekunden weiter

#### Scenario: Aktion bei angehaltenem Spiel
- **GIVEN** der Raum-Admin hat den Abend angehalten
- **WHEN** ein Spieler buzzert oder eine Antwort abschickt
- **THEN** wird die Aktion nicht gewertet
- **AND** er sieht, dass das Spiel angehalten ist

#### Scenario: Fortsetzen durch Nicht-Admin
- **GIVEN** der Abend ist angehalten
- **WHEN** ein Spieler ohne die Rolle Raum-Admin fortsetzen will
- **THEN** wird das abgelehnt
- **AND** das Spiel bleibt angehalten

### Requirement: Automatisches Anhalten bei fehlendem Team
Das System SHALL einen laufenden Abend von selbst anhalten, sobald bei einem der beiden Teams kein Spieler mehr verbunden ist, in einer Runde ebenso wie in der Rundenpause. Allen Teilnehmern SHALL der Grund angezeigt werden. Das Spiel geht erst weiter, wenn der Raum-Admin fortsetzt; er darf das auch dann, wenn das Team weiterhin fehlt.

#### Scenario: Letzter Spieler eines Teams fällt aus
- **GIVEN** in einem laufenden Abend ist bei einem Team genau ein Spieler verbunden
- **WHEN** dieser Spieler die Verbindung verliert
- **THEN** hält das Spiel von selbst an und alle Zeitlimits stehen still
- **AND** alle Teilnehmer sehen, dass das Spiel angehalten ist, weil ein Team fehlt

#### Scenario: Team kehrt zurück
- **GIVEN** das Spiel ist angehalten, weil ein Team fehlte, und ein Spieler dieses Teams ist wieder verbunden
- **WHEN** der Raum-Admin fortsetzt
- **THEN** läuft das Spiel mit der verbliebenen Restzeit weiter

#### Scenario: Rückkehr allein setzt nicht fort
- **GIVEN** das Spiel ist angehalten, weil ein Team fehlte
- **WHEN** ein Spieler dieses Teams wieder verbunden ist
- **THEN** bleibt das Spiel angehalten, bis der Raum-Admin fortsetzt

#### Scenario: Raum-Admin setzt ohne das fehlende Team fort
- **GIVEN** das Spiel ist angehalten, weil ein Team fehlt, und dieses Team ist weiterhin ohne verbundenen Spieler
- **WHEN** der Raum-Admin trotz des Hinweises auf das fehlende Team fortsetzt
- **THEN** läuft das Spiel weiter
- **AND** es hält nicht erneut aus demselben Grund an, solange sich die Lage dieses Teams nicht ändert

### Requirement: Raum-Admin greift in den Ablauf ein
Das System SHALL dem Raum-Admin erlauben, die laufende Runde ohne Wertung zu überspringen und den Punktestand eines Teams während eines laufenden Abends zu korrigieren, indem er einen ganzzahligen Betrag ungleich 0 dazugibt oder abzieht. Der Punktestand MUST danach zwischen 0 und 99 999 liegen. Jeder Eingriff SHALL für alle Teilnehmer sichtbar sein; eine Korrektur SHALL allen Teilnehmern, auch den Zuschaueransichten, im Moment der Korrektur mit Team und Betrag angezeigt werden.

#### Scenario: Runde überspringen
- **GIVEN** eine Runde läuft, die nicht die letzte der Playlist ist
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** endet die Runde ohne Punkte für ein Team
- **AND** der Ablauf geht mit der Rundenpause weiter

#### Scenario: Letzte Runde überspringen
- **GIVEN** die letzte Runde der Playlist läuft
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** endet die Runde ohne Punkte für ein Team
- **AND** alle Teilnehmer sehen das Ergebnis des Abends

#### Scenario: Punktestand korrigieren
- **GIVEN** ein Abend läuft und Team Rot steht bei 120 Punkten
- **WHEN** der Raum-Admin Rot um +20 korrigiert
- **THEN** sehen alle Teilnehmer Rot bei 140 Punkten
- **AND** alle Teilnehmer sehen den Hinweis „Punkte korrigiert: Rot +20“

#### Scenario: Punkte abziehen
- **GIVEN** ein Abend läuft und Team Blau steht bei 120 Punkten
- **WHEN** der Raum-Admin Blau um −20 korrigiert
- **THEN** sehen alle Teilnehmer Blau bei 100 Punkten
- **AND** alle Teilnehmer sehen den Hinweis „Punkte korrigiert: Blau −20“

#### Scenario: Korrektur am Fernseher
- **GIVEN** eine Zuschaueransicht ist mit einem laufenden Abend verbunden
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigiert
- **THEN** zeigt die Zuschaueransicht den neuen Punktestand und den Hinweis auf die Korrektur mit Team und Betrag

#### Scenario: Hinweis kommt nach Neuladen nicht wieder
- **GIVEN** der Raum-Admin hat den Punktestand korrigiert und alle haben den Hinweis gesehen
- **WHEN** ein Teilnehmer die Seite neu lädt oder sich neu verbindet
- **THEN** sieht er den korrigierten Punktestand
- **BUT** der Hinweis auf die Korrektur erscheint nicht erneut

#### Scenario: Korrektur bei angehaltenem Spiel
- **GIVEN** der Abend ist angehalten
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigiert
- **THEN** gilt die Korrektur
- **AND** das Spiel bleibt angehalten

#### Scenario: Punktestand außerhalb des Bereichs
- **GIVEN** ein Abend läuft und ein Team steht bei 120 Punkten
- **WHEN** der Raum-Admin dieses Team um −121 oder um +99 880 korrigieren will
- **THEN** wird die Korrektur abgelehnt
- **AND** das Team steht weiter bei 120 Punkten

#### Scenario: Korrektur um 0
- **GIVEN** ein Abend läuft
- **WHEN** der Raum-Admin ein Team um 0 Punkte korrigieren will
- **THEN** wird die Korrektur abgelehnt
- **AND** niemand sieht einen Hinweis auf eine Korrektur

#### Scenario: Korrektur außerhalb des Abends
- **GIVEN** ein Raum ist in der Lobby oder zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin den Punktestand eines Teams korrigieren will
- **THEN** wird die Korrektur abgelehnt

#### Scenario: Eingriff durch Nicht-Admin
- **GIVEN** ein Abend läuft
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, das Spiel anzuhalten, eine Runde zu überspringen oder Punkte zu korrigieren
- **THEN** wird die Aktion abgelehnt
- **AND** das Spiel bleibt unverändert

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends und am Einstellungsmenü spielbar wird. Ein Rundentyp bestimmt, wer gerade handeln darf, was jeder Empfänger sieht, welche Einstellungen er hat und wie viele Punkte jedes Team am Ende der Runde erhält. Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **GIVEN** ein weiterer Rundentyp wurde bereitgestellt
- **WHEN** der Raum-Admin im Einstellungsmenü die Auswahl der Rundentypen öffnet
- **THEN** kann er den neuen Rundentyp in die Playlist aufnehmen
- **AND** im Abschnitt Spiele erscheint für diesen Eintrag das Formular des neuen Rundentyps

#### Scenario: Gemischte Playlist
- **GIVEN** eine Playlist mit Runden zweier verschiedener Rundentypen
- **WHEN** der Abend gespielt wird
- **THEN** zählen die Punkte aller Runden in denselben Punktestand der beiden Teams

#### Scenario: Nur erlaubte Spieler handeln
- **GIVEN** in einer Runde erlaubt der Rundentyp einem bestimmten Spieler gerade keine Aktion
- **WHEN** dieser Spieler dennoch eine Aktion ausführt
- **THEN** wird die Aktion nicht gewertet

### Requirement: Verdeckte Inhalte bleiben verdeckt
Das System MUST Inhalte, die ein Rundentyp als verdeckt führt, keinem Spieler und keiner Zuschaueransicht übermitteln, bevor der Rundentyp sie aufdeckt. Das gilt auch für den Raum-Admin, weil er selbst mitspielt. Verdeckt heißt: bis zum Aufdecken sieht es niemand; Inhalte, die ein Rundentyp nur einem Team zeigt, sind davon getrennt und gehen nur an dieses Team.

#### Scenario: Kein Blick hinter die Kulissen
- **GIVEN** in einer Runde gibt es eine Lösung, die im Spiel noch verdeckt ist
- **WHEN** ein Spieler oder der Raum-Admin die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin weder diese Lösung noch ihre Punktzahl

#### Scenario: Aufdecken
- **GIVEN** in einer Runde gibt es einen verdeckten Inhalt
- **WHEN** der Rundentyp diesen Inhalt aufdeckt
- **THEN** sehen ihn alle Teilnehmer gleichzeitig

### Requirement: Testrunde zur Prüfung der Plattform
Das System SHALL eine minimale Testrunde bereitstellen, in der das Team des Spielers, der zuerst buzzert, eine feste Punktzahl erhält. Sie dient der Prüfung des Ablaufs und SHALL nur auswählbar sein, solange sie eingeschaltet ist, ob vom Hauptadmin im Admin-Bereich oder als Startwert in der Server-Konfiguration. Ein Umschalten SHALL ohne Neustart des Servers gelten.

#### Scenario: Erster Buzzer gewinnt
- **GIVEN** eine Testrunde läuft und niemand hat gebuzzert
- **WHEN** zwei Spieler verschiedener Teams kurz nacheinander buzzern
- **THEN** erhält nur das Team des ersten Spielers die Punkte
- **AND** alle Teilnehmer sehen, wer zuerst war, und die Runde endet

#### Scenario: Niemand buzzert
- **GIVEN** eine Testrunde läuft und niemand hat gebuzzert
- **WHEN** das Zeitlimit der Runde abläuft
- **THEN** endet die Runde ohne Punkte

#### Scenario: Im Normalbetrieb ausgeblendet
- **GIVEN** die Testrunde ist nicht eingeschaltet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint die Testrunde dort nicht

#### Scenario: Im laufenden Betrieb eingeschaltet
- **GIVEN** die Testrunde ist nicht eingeschaltet
- **WHEN** der Hauptadmin sie im Admin-Bereich einschaltet
- **THEN** kann der Raum-Admin die Testrunde ohne Neustart des Servers in die Playlist aufnehmen

### Requirement: Rundentypen bringen ihre Einstellungen mit
Das System SHALL von jedem Rundentyp verlangen, dass er seine Einstellungen selbst mitbringt: sinnvolle Standardwerte, eine Prüfung, welche Einstellungen erlaubt sind, mit verständlicher Meldung bei Ablehnung, und ein Formular zum Einstellen. Zeitlimits einer Runde SHALL zu diesen Einstellungen gehören, wenn der Rundentyp sie einstellbar macht.

#### Scenario: Standardwerte sind spielbar
- **GIVEN** ein Rundentyp ist bereitgestellt
- **WHEN** der Raum-Admin ihn mit den Standardeinstellungen in die Playlist aufnimmt und den Abend startet
- **THEN** lässt sich die Runde ohne weitere Einstellung spielen

#### Scenario: Rundentyp lehnt Einstellungen ab
- **GIVEN** ein Rundentyp erlaubt für eine Einstellung nur bestimmte Werte
- **WHEN** jemand für einen Eintrag dieses Rundentyps einen anderen Wert übermittelt, auch am Formular vorbei
- **THEN** wird die Änderung mit der Meldung des Rundentyps abgelehnt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Einstellungen je Playlist-Eintrag
Das System SHALL dem Raum-Admin erlauben, die Einstellungen eines Playlist-Eintrags in der Lobby jederzeit zu ändern. Die Einstellungen gelten nur für diesen Eintrag und werden mit seinem Rundentyp geprüft. Mit dem Start des Abends SHALL die Einstellungen aller Einträge bis zur Rückkehr in die Lobby feststehen, damit sich die Regeln einer Runde nicht ändern.

#### Scenario: Einstellungen ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat einen Eintrag mit Standardeinstellungen
- **WHEN** der Raum-Admin für diesen Eintrag erlaubte neue Einstellungen übernimmt
- **THEN** wird die Runde dieses Eintrags mit den neuen Einstellungen gespielt
- **AND** alle Teilnehmer sehen die geänderte Kurzbeschreibung in der Playlist

#### Scenario: Unbekannter Eintrag
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat zwei Einträge
- **WHEN** der Raum-Admin Einstellungen für einen dritten Eintrag übermittelt
- **THEN** wird die Änderung abgelehnt
- **AND** die Playlist bleibt unverändert

#### Scenario: Änderung während des Abends
- **GIVEN** der Abend ist gestartet und eine spätere Runde ist noch nicht gespielt
- **WHEN** der Raum-Admin die Einstellungen dieser Runde ändern will
- **THEN** wird die Änderung abgelehnt
- **AND** die Runde wird mit ihren bisherigen Einstellungen gespielt

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Einstellungen eines Eintrags ändern will
- **THEN** wird die Änderung abgelehnt

#### Scenario: Einstellungen bleiben für den nächsten Abend
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends, dessen Runden geänderte Einstellungen hatten
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** hat jeder Eintrag der Playlist weiterhin seine geänderten Einstellungen

### Requirement: Eingaben in einer Runde
Das System SHALL einem Rundentyp erlauben, getippten Text oder eine angetippte Auswahl als Eingabe eines Spielers zu empfangen und mit eigener Meldung abzulehnen. Dem Spieler, der gerade antworten darf, SHALL das Handy ein Antwortfeld anbieten. Leere Eingaben und Eingaben über 200 Zeichen SHALL die Plattform selbst mit Meldung ablehnen, ohne sie zu werten.

#### Scenario: Antwortfeld für den Spieler, der antworten darf
- **GIVEN** in einer Runde darf gerade nur Anna eine Antwort tippen
- **WHEN** Anna und Ben ihre Handys ansehen
- **THEN** sieht Anna ein Antwortfeld mit „Abschicken“
- **BUT** Ben sieht keines

#### Scenario: Leere oder überlange Eingabe
- **GIVEN** Anna darf in einer Runde gerade eine Antwort tippen
- **WHEN** sie nur Leerzeichen oder mehr als 200 Zeichen abschickt
- **THEN** wird die Eingabe mit einer Meldung abgelehnt, ohne gewertet zu werden
- **AND** Anna darf weiter antworten, und ihr getippter Text steht noch im Feld

#### Scenario: Rundentyp lehnt Eingabe ab
- **GIVEN** ein Rundentyp erlaubt Antworten nur bis 80 Zeichen, und Anna darf gerade antworten
- **WHEN** Anna 90 Zeichen abschickt
- **THEN** sieht sie die Meldung des Rundentyps
- **AND** die Eingabe wird nicht gewertet

#### Scenario: Testrunde ohne Antwortfeld
- **GIVEN** eine Testrunde läuft
- **WHEN** ein Spieler sein Handy ansieht
- **THEN** sieht er den Buzzer
- **BUT** kein Antwortfeld

### Requirement: Aktionen nur für den Raum-Admin
Das System SHALL einem Rundentyp erlauben, eine Aktion nur dem Raum-Admin zu erlauben. Eine solche Aktion SHALL niemandem sonst angeboten oder abgenommen werden, im angehaltenen Spiel auch dem Raum-Admin nicht, und SHALL den Raum-Admin nicht als „am Zug“ ausweisen.

#### Scenario: Aktion nur für den Raum-Admin
- **GIVEN** in einer Runde ist gerade eine Aktion möglich, die der Rundentyp nur dem Raum-Admin erlaubt
- **WHEN** ein anderer Spieler diese Aktion ausführt
- **THEN** wird die Aktion abgelehnt und nicht gewertet
- **AND** nur dem Raum-Admin wird die Aktion angeboten
- **BUT** der Raum-Admin erscheint deswegen nicht als „am Zug“

#### Scenario: Raum-Admin-Aktion im angehaltenen Spiel
- **GIVEN** eine Aktion nur für den Raum-Admin ist gerade möglich
- **WHEN** der Raum-Admin den Abend anhält und die Aktion ausführen will
- **THEN** wird sie ihm nicht angeboten und nicht gewertet

### Requirement: Zeit der Runde für Fristen und Weiterschalten
Das System SHALL einem Rundentyp erlauben, Fristen ab einem Ereignis zu setzen, deren angezeigte Restzeit Pausen und Neustarts von selbst berücksichtigt, und zu selbst gewählten Zeitpunkten ohne Zutun eines Spielers weiterzuschalten. Für ein solches Weiterschalten SHALL keine Restzeit angezeigt werden; im angehaltenen Spiel SHALL es ausbleiben und sich um die Dauer des Anhaltens verschieben.

#### Scenario: Frist nach einer Pause
- **GIVEN** der Abend war in der laufenden Runde eine Minute lang angehalten
- **AND** der Rundentyp gibt einem Spieler ab seiner Aktion 20 Sekunden Zeit
- **WHEN** der Spieler nach dem Fortsetzen handelt
- **THEN** sehen alle Teilnehmer 20 Sekunden Restzeit für diesen Spieler

#### Scenario: Weiterschalten ohne angezeigte Restzeit
- **GIVEN** in einer Runde schaltet der Rundentyp nach 3 Sekunden von selbst zum nächsten Schritt, ohne dass jemand handeln muss
- **WHEN** die 3 Sekunden um sind
- **THEN** sehen alle Teilnehmer den nächsten Schritt
- **BUT** für diese 3 Sekunden wurde keine Restzeit angezeigt

#### Scenario: Weiterschalten im angehaltenen Spiel
- **GIVEN** ein Rundentyp will in 3 Sekunden von selbst weiterschalten
- **WHEN** der Raum-Admin den Abend vorher für eine Minute anhält und dann fortsetzt
- **THEN** schaltet die Runde während des Anhaltens nicht weiter
- **AND** sie schaltet weiter, wenn nach dem Fortsetzen die verbliebene Zeit um ist

### Requirement: Entfernte Spieler in der Runde
Das System SHALL einem Rundentyp mitteilen, dass der Raum-Admin einen Spieler der laufenden Runde entfernt hat, damit der Rundentyp ihn nicht mehr drannimmt. War der Entfernte am Zug und gibt der Rundentyp den Zug nicht selbst weiter, SHALL die Zeit dieses Spielers wie bisher als abgelaufen gelten.

#### Scenario: Entfernter Spieler kommt nicht mehr dran
- **GIVEN** in einer Runde sind die Spieler eines Teams reihum dran, und Ben ist noch nicht dran gewesen
- **WHEN** der Raum-Admin Ben aus dem Raum entfernt
- **THEN** kommt Ben in dieser Runde nicht mehr dran
- **AND** die Runde geht mit den übrigen Spielern weiter

#### Scenario: Spieler am Zug wird entfernt
- **GIVEN** Ben ist in einer Runde gerade allein am Zug, und der Rundentyp gibt den Zug beim Entfernen nicht selbst weiter
- **WHEN** der Raum-Admin Ben aus dem Raum entfernt
- **THEN** geht die Runde weiter, wie es der Rundentyp für abgelaufene Zeit vorsieht

### Requirement: Auswahlwerte für Einstellungsformulare
Das System SHALL einem Rundentyp erlauben, seinem Einstellungsformular Auswahlwerte mitzugeben, die nur der Server kennt, etwa die Kategorien eines Katalogs, und Einstellungen auch gegen solche Daten zu prüfen.

#### Scenario: Auswahlwerte des Rundentyps im Formular
- **GIVEN** ein Rundentyp bietet für eine Einstellung Werte an, die nur der Server kennt
- **WHEN** der Raum-Admin das Formular eines Eintrags dieses Rundentyps im Abschnitt Spiele öffnet
- **THEN** kann er unter genau diesen Werten wählen

#### Scenario: Wert, den der Server nicht kennt
- **GIVEN** ein Rundentyp bietet für eine Einstellung nur Werte an, die der Server kennt
- **WHEN** jemand für einen Eintrag dieses Rundentyps einen anderen Wert übermittelt, auch am Formular vorbei
- **THEN** wird die Änderung mit der Meldung des Rundentyps abgelehnt
- **AND** der Eintrag behält seine bisherigen Einstellungen

### Requirement: Nur angebotene Rundentypen kommen neu in die Playlist
Das System MUST das Hinzufügen eines Playlist-Eintrags ablehnen, wenn sein Rundentyp gerade nicht zur Auswahl angeboten wird, auch wenn die Anfrage am Formular vorbei kommt. Der Raum-Admin SHALL dann eine verständliche Meldung sehen, und die Playlist bleibt unverändert.

#### Scenario: Rundentyp wurde gerade abgeschaltet
- **GIVEN** ein Raum ist in der Lobby, und die Testrunde ist ausgeschaltet
- **WHEN** der Raum-Admin trotzdem eine Testrunde hinzufügen will, etwa aus einer veralteten Ansicht
- **THEN** wird das mit der Meldung abgelehnt, dass dieser Rundentyp gerade nicht angeboten wird
- **AND** die Playlist bleibt unverändert

### Requirement: Bestehende Einträge abgeschalteter Rundentypen bleiben
Das System SHALL Playlist-Einträge eines Rundentyps, der nach dem Hinzufügen abgeschaltet wurde, in der Playlist behalten. Sie SHALL sich wie jeder andere Eintrag entfernen, umsortieren, einstellen und mit einem Multiplikator versehen lassen und beim Abend an ihrer Stelle gespielt werden, eine Testrunde wie gewohnt.

#### Scenario: Testrunde nach dem Abschalten gespielt
- **GIVEN** die Playlist eines Raums enthält eine Testrunde
- **AND** der Hauptadmin hat die Testrunde danach ausgeschaltet
- **WHEN** der Abend gestartet wird und die Testrunde an der Reihe ist
- **THEN** wird die Testrunde wie gewohnt gespielt und vergibt ihre Punkte

#### Scenario: Eintrag bleibt bedienbar
- **GIVEN** ein Raum ist in der Lobby, und seine Playlist enthält eine Runde „Filmplakate“
- **AND** der TMDB-Schlüssel wurde danach entfernt
- **WHEN** der Raum-Admin den Eintrag an eine andere Stelle verschiebt und danach entfernt
- **THEN** wird beides wie bei jedem anderen Eintrag übernommen

#### Scenario: Abschalten während des Abends
- **GIVEN** ein Abend läuft, und eine spätere Runde der Playlist ist eine Testrunde
- **WHEN** der Hauptadmin die Testrunde ausschaltet
- **THEN** bleibt die Playlist des Abends unverändert
- **AND** die Testrunde wird an ihrer Stelle gespielt

### Requirement: Räume mit abgeschalteten Rundentypen überstehen einen Neustart
Das System SHALL einen Raum, dessen Playlist einen abgeschalteten Rundentyp enthält, nach einem Neustart des Servers wie jeden anderen Raum wiederherstellen. Sein Code SHALL gültig bleiben, und seine Spieler SHALL auf ihre Plätze zurückkehren.

#### Scenario: Neustart mit ausgeschalteter Testrunde
- **GIVEN** ein Raum hat eine Testrunde in der Playlist, und die Testrunde ist ausgeschaltet
- **WHEN** der Server neu startet
- **THEN** ist der Raum unter seinem Code erreichbar
- **AND** seine Spieler kehren auf ihre Plätze zurück
- **AND** die Testrunde steht weiter in der Playlist

#### Scenario: Neustart ohne TMDB-Schlüssel
- **GIVEN** ein Raum hat eine Runde „Filmplakate“ in der Playlist, und es ist kein TMDB-Schlüssel eingerichtet
- **WHEN** der Server neu startet
- **THEN** ist der Raum unter seinem Code erreichbar
- **AND** die Runde „Filmplakate“ steht weiter in der Playlist
