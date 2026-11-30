# match-flow Specification

## Purpose

Der Ablauf eines Abends führt zwei Teams von der Lobby durch eine frei zusammengestellte Playlist aus Runden bis zum Sieger und legt fest, was Rundentypen der Plattform liefern müssen, damit sie darin mitspielen können.

## Requirements

### Requirement: Playlist zusammenstellen
Das System SHALL dem Raum-Admin in der Lobby erlauben, eine Playlist aus Runden zusammenzustellen: Einträge hinzufügen, entfernen und umsortieren. Jeder Eintrag besteht aus einem Rundentyp, dessen Einstellungen und einem Multiplikator.

#### Scenario: Eintrag hinzufügen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp auswählt und zur Playlist hinzufügt
- **THEN** erscheint der Eintrag am Ende der Playlist
- **AND** alle Teilnehmer sehen die neue Abfolge

#### Scenario: Eintrag entfernen
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat zwei Einträge
- **WHEN** der Raum-Admin einen Eintrag entfernt
- **THEN** sehen alle Teilnehmer die Playlist mit dem verbleibenden Eintrag

#### Scenario: Reihenfolge ändern
- **GIVEN** ein Raum ist in der Lobby und die Playlist hat mehrere Einträge
- **WHEN** der Raum-Admin einen Eintrag an eine andere Stelle verschiebt
- **THEN** sehen alle Teilnehmer die Playlist in der neuen Reihenfolge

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
Das System SHALL dem Raum-Admin erlauben, die laufende Runde ohne Wertung zu überspringen und den Punktestand eines Teams auf einen Wert von 0 bis 99 999 zu setzen. Jeder Eingriff SHALL für alle Teilnehmer sichtbar sein.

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
- **GIVEN** ein Abend läuft und ein Team steht bei 120 Punkten
- **WHEN** der Raum-Admin den Punktestand dieses Teams auf 100 setzt
- **THEN** sehen alle Teilnehmer dieses Team bei 100 Punkten

#### Scenario: Punktestand außerhalb des Bereichs
- **GIVEN** ein Abend läuft und ein Team steht bei 120 Punkten
- **WHEN** der Raum-Admin einen Wert unter 0 oder über 99 999 setzen will
- **THEN** wird die Eingabe abgelehnt
- **AND** das Team steht weiter bei 120 Punkten

#### Scenario: Eingriff durch Nicht-Admin
- **GIVEN** ein Abend läuft
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, das Spiel anzuhalten, eine Runde zu überspringen oder Punkte zu setzen
- **THEN** wird die Aktion abgelehnt
- **AND** das Spiel bleibt unverändert

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends spielbar wird. Ein Rundentyp bestimmt, wer gerade handeln darf, was jeder Empfänger sieht und wie viele Punkte jedes Team am Ende der Runde erhält. Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **GIVEN** ein weiterer Rundentyp wurde bereitgestellt
- **WHEN** der Raum-Admin in der Lobby die Auswahl der Rundentypen öffnet
- **THEN** kann er den neuen Rundentyp in die Playlist aufnehmen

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
Das System SHALL eine minimale Testrunde bereitstellen, in der das Team des Spielers, der zuerst buzzert, eine feste Punktzahl erhält. Sie dient der Prüfung des Ablaufs und SHALL nur auswählbar sein, wenn der Betreiber sie in der Server-Konfiguration einschaltet.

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
- **GIVEN** die Testrunde ist in der Server-Konfiguration nicht eingeschaltet
- **WHEN** der Raum-Admin die Auswahl der Rundentypen öffnet
- **THEN** erscheint die Testrunde dort nicht
