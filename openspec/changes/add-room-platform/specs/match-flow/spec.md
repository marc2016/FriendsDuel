# Spec Delta

## Purpose

Der Ablauf eines Abends führt zwei Teams von der Lobby durch eine frei zusammengestellte Playlist aus Runden bis zum Sieger und legt fest, was Rundentypen der Plattform liefern müssen, damit sie darin mitspielen können.

## ADDED Requirements

### Requirement: Playlist zusammenstellen
Das System SHALL dem Raum-Admin in der Lobby erlauben, eine Playlist aus Runden zusammenzustellen: Einträge hinzufügen, entfernen und umsortieren. Jeder Eintrag besteht aus einem Rundentyp, dessen Einstellungen und einem Multiplikator.

#### Scenario: Eintrag hinzufügen
- **WHEN** der Raum-Admin in der Lobby einen Rundentyp auswählt und zur Playlist hinzufügt
- **THEN** erscheint der Eintrag am Ende der Playlist, und alle Teilnehmer sehen die neue Abfolge

#### Scenario: Reihenfolge ändern
- **WHEN** der Raum-Admin in der Lobby einen Eintrag an eine andere Stelle verschiebt
- **THEN** sehen alle Teilnehmer die Playlist in der neuen Reihenfolge

#### Scenario: Änderung durch Nicht-Admin
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung während des Abends
- **WHEN** der Raum-Admin versucht, die Playlist zu ändern, nachdem der Abend gestartet ist
- **THEN** wird die Änderung abgelehnt

### Requirement: Multiplikator je Eintrag
Das System SHALL für jeden Playlist-Eintrag einen ganzzahligen Multiplikator von 1 bis 5 führen, der beim Hinzufügen 1 beträgt. Die Punkte, die eine Runde ergibt, werden mit dem Multiplikator ihres Eintrags vervielfacht, bevor sie dem Punktestand gutgeschrieben werden.

#### Scenario: Runde zählt dreifach
- **WHEN** eine Runde mit Multiplikator 3 endet und einem Team 40 Punkte zuspricht
- **THEN** steigt der Punktestand dieses Teams um 120

#### Scenario: Multiplikator ist angekündigt
- **WHEN** eine Runde mit einem Multiplikator größer als 1 bevorsteht oder läuft
- **THEN** sehen alle Teilnehmer, wie oft diese Runde zählt

#### Scenario: Ungültiger Multiplikator
- **WHEN** der Raum-Admin einen Multiplikator außerhalb von 1 bis 5 eingibt
- **THEN** wird die Eingabe abgelehnt, und der bisherige Wert bleibt bestehen

### Requirement: Abend starten
Das System SHALL dem Raum-Admin erlauben, den Abend aus der Lobby zu starten, sobald die Playlist mindestens einen Eintrag enthält und die Mindestbesetzung der Teams erfüllt ist. Mit dem Start stehen beide Teams bei 0 Punkten.

#### Scenario: Erfolgreicher Start
- **WHEN** der Raum-Admin den Abend startet und Playlist und Teams die Bedingungen erfüllen
- **THEN** beginnt für alle Teilnehmer die erste Runde der Playlist

#### Scenario: Leere Playlist
- **WHEN** der Raum-Admin den Abend mit leerer Playlist starten will
- **THEN** startet der Abend nicht, und er sieht den Hinweis, dass mindestens eine Runde nötig ist

### Requirement: Runden laufen in der Reihenfolge der Playlist
Das System SHALL die Einträge der Playlist nacheinander als Runden spielen. Allen Teilnehmern SHALL jederzeit sichtbar sein, welche Runde von wie vielen läuft und wie der Punktestand beider Teams ist.

#### Scenario: Fortschritt ist sichtbar
- **WHEN** die dritte von fünf Runden läuft
- **THEN** sehen alle Teilnehmer „Runde 3 von 5“ und den aktuellen Punktestand beider Teams

### Requirement: Pause zwischen den Runden
Das System SHALL nach jeder Runde außer der letzten eine Pause ohne Zeitlimit einlegen, die zeigt, was als Nächstes kommt. Die nächste Runde beginnt, sobald alle verbundenen Spieler ihre Bereitschaft erklärt haben oder der Raum-Admin sie startet.

#### Scenario: Alle sind bereit
- **WHEN** in der Pause der letzte verbundene Spieler seine Bereitschaft erklärt
- **THEN** beginnt die nächste Runde

#### Scenario: Raum-Admin wartet nicht
- **WHEN** der Raum-Admin in der Pause die nächste Runde startet, obwohl noch nicht alle bereit sind
- **THEN** beginnt die nächste Runde sofort

#### Scenario: Abwesende halten nicht auf
- **WHEN** alle verbundenen Spieler bereit sind und ein getrennter Spieler nicht
- **THEN** beginnt die nächste Runde, ohne auf den getrennten Spieler zu warten

### Requirement: Ergebnis des Abends
Das System SHALL nach der letzten Runde das Ergebnis zeigen: den Endstand beider Teams und das Team mit den meisten Punkten als Sieger. Bei Punktgleichheit SHALL es ein Unentschieden ausweisen.

#### Scenario: Ein Team gewinnt
- **WHEN** die letzte Runde endet und ein Team mehr Punkte hat
- **THEN** sehen alle Teilnehmer den Endstand und dieses Team als Sieger

#### Scenario: Gleichstand
- **WHEN** die letzte Runde endet und beide Teams gleich viele Punkte haben
- **THEN** sehen alle Teilnehmer den Endstand und ein Unentschieden

### Requirement: Neuer Abend im selben Raum
Das System SHALL dem Raum-Admin erlauben, vom Ergebnis zurück in die Lobby zu gehen. Spieler, Teams und Playlist bleiben erhalten, der Punktestand wird beim nächsten Start zurückgesetzt.

#### Scenario: Revanche
- **WHEN** der Raum-Admin nach dem Ergebnis einen neuen Abend vorbereitet
- **THEN** sind alle Teilnehmer wieder in der Lobby desselben Raums, mit denselben Teams und derselben Playlist

### Requirement: Zeitlimits laufen von selbst
Das System SHALL alle Zeitlimits selbst überwachen und nach deren Ablauf den Ablauf ohne menschlichen Moderator fortsetzen. Allen Teilnehmern SHALL die verbleibende Zeit übereinstimmend angezeigt werden, unabhängig von der Uhr ihres Geräts.

#### Scenario: Zeit läuft ab
- **WHEN** ein Zeitlimit abläuft, ohne dass der erwartete Spieler gehandelt hat
- **THEN** geht das Spiel von selbst weiter, so wie es der Rundentyp für diesen Fall vorsieht

#### Scenario: Falsch gestellte Geräteuhr
- **WHEN** die Uhr eines Handys mehrere Minuten falsch geht
- **THEN** zeigt dieses Handy dieselbe verbleibende Zeit wie alle anderen Geräte

### Requirement: Pausieren und Fortsetzen
Das System SHALL dem Raum-Admin erlauben, den Abend jederzeit zu pausieren und fortzusetzen. Während der Pause stehen alle Zeitlimits still, und kein Spieler kann eine Spielaktion ausführen.

#### Scenario: Pause hält die Zeit an
- **WHEN** der Raum-Admin bei 12 verbleibenden Sekunden pausiert und später fortsetzt
- **THEN** läuft das Zeitlimit mit 12 Sekunden weiter

#### Scenario: Aktion während der Pause
- **WHEN** ein Spieler während einer Pause buzzert oder eine Antwort abschickt
- **THEN** wird die Aktion nicht gewertet, und er sieht, dass das Spiel pausiert ist

### Requirement: Raum-Admin greift in den Ablauf ein
Das System SHALL dem Raum-Admin erlauben, die laufende Runde ohne Wertung zu überspringen und den Punktestand eines Teams auf einen Wert von 0 bis 99 999 zu setzen. Jeder Eingriff SHALL für alle Teilnehmer sichtbar sein.

#### Scenario: Runde überspringen
- **WHEN** der Raum-Admin die laufende Runde überspringt
- **THEN** endet die Runde ohne Punkte für ein Team, und der Ablauf geht mit der Pause oder dem Ergebnis weiter

#### Scenario: Punktestand korrigieren
- **WHEN** der Raum-Admin den Punktestand eines Teams auf einen gültigen Wert setzt
- **THEN** sehen alle Teilnehmer den neuen Punktestand

#### Scenario: Eingriff durch Nicht-Admin
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, zu pausieren, zu überspringen oder Punkte zu setzen
- **THEN** wird die Aktion abgelehnt, und das Spiel bleibt unverändert

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends spielbar wird. Ein Rundentyp bestimmt, wer gerade handeln darf, was jeder Empfänger sieht und wie viele Punkte jedes Team am Ende der Runde erhält. Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **WHEN** ein weiterer Rundentyp bereitgestellt wird
- **THEN** kann der Raum-Admin ihn in die Playlist aufnehmen, und er läuft zwischen anderen Rundentypen mit demselben Punktestand

#### Scenario: Gemischte Playlist
- **WHEN** eine Playlist Runden verschiedener Rundentypen enthält
- **THEN** zählen die Punkte aller Runden in denselben Punktestand der beiden Teams

#### Scenario: Nur erlaubte Spieler handeln
- **WHEN** ein Spieler eine Aktion ausführt, die ihm der Rundentyp in diesem Moment nicht erlaubt
- **THEN** wird die Aktion nicht gewertet

### Requirement: Verdeckte Inhalte bleiben verdeckt
Das System MUST Inhalte, die ein Rundentyp als verdeckt führt, keinem Spieler und keiner Zuschaueransicht übermitteln, bevor der Rundentyp sie aufdeckt. Das gilt auch für den Raum-Admin, weil er selbst mitspielt.

#### Scenario: Kein Blick hinter die Kulissen
- **WHEN** ein Spieler oder der Raum-Admin die Daten untersucht, die sein Gerät während einer Runde empfängt
- **THEN** findet er darin keine Lösung und keine Punktzahl, die im Spiel noch verdeckt ist

#### Scenario: Aufdecken
- **WHEN** der Rundentyp einen verdeckten Inhalt aufdeckt
- **THEN** sehen ihn alle Teilnehmer gleichzeitig

### Requirement: Testrunde zur Prüfung der Plattform
Das System SHALL eine minimale Testrunde bereitstellen, in der das Team des Spielers, der zuerst buzzert, eine feste Punktzahl erhält. Sie dient der Prüfung des Ablaufs und SHALL nur auswählbar sein, wenn der Betreiber sie in der Server-Konfiguration einschaltet.

#### Scenario: Erster Buzzer gewinnt
- **WHEN** in einer Testrunde zwei Spieler kurz nacheinander buzzern
- **THEN** erhält nur das Team des ersten Spielers die Punkte, alle Teilnehmer sehen, wer zuerst war, und die Runde endet

#### Scenario: Niemand buzzert
- **WHEN** das Zeitlimit einer Testrunde abläuft, ohne dass jemand buzzert
- **THEN** endet die Runde ohne Punkte

#### Scenario: Im Normalbetrieb ausgeblendet
- **WHEN** die Testrunde in der Server-Konfiguration nicht eingeschaltet ist
- **THEN** erscheint sie nicht in der Auswahl der Rundentypen
