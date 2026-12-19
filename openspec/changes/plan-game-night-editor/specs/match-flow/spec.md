# Spec Delta

## Purpose

Der Abend spielt seine Einträge entweder in der festen Reihenfolge, die der Raum-Admin angeordnet hat, oder in der Reihenfolge, die ein Glücksrad vor jedem Spiel bestimmt, und zeigt die Spiele entweder vorab oder hält sie bis zu ihrem Beginn als Überraschung verdeckt.

Begriffe in dieser Spec: **Reihenfolge** und **Vorschau** sind die Einstellungen des Abends aus `room-settings`. Das **Glücksrad** ist ein Rad mit einem Feld je noch nicht gespieltem Eintrag. Der **Vorspann** ist der kurze Abschnitt unmittelbar vor einer Runde, in dem das Glücksrad dreht und stehen bleibt oder das nächste Spiel enthüllt wird; er gehört zur Rundenpause, vor dem ersten Spiel folgt er direkt auf den Start. Ein Eintrag ist **begonnen**, sobald seine Runde gestartet ist, auch wenn sie danach übersprungen wurde. Als Beispiel dient eine Playlist aus „Umfragebrett“, „Filmplakate“ und „Testrunde“.

## ADDED Requirements

### Requirement: Glücksrad bestimmt das nächste Spiel
Das System SHALL bei der Reihenfolge „Glücksrad“ vor jedem Spiel ein Glücksrad mit einem Feld je noch nicht begonnenem Eintrag zeigen und als Nächstes den Eintrag spielen, auf dem es stehen bleibt. Jedes Feld SHALL gleich wahrscheinlich sein, unabhängig von Multiplikator und Rundentyp. Ein begonnener Eintrag SHALL das Rad verlassen. Das Ergebnis SHALL allein der Server aus dem Zufall des Abends bestimmen, bevor das Rad sich dreht; kein Gerät SHALL es beeinflussen können.

#### Scenario: Gespieltes Spiel verlässt das Rad
- **GIVEN** ein Abend mit „Glücksrad“ und drei Einträgen, und „Filmplakate“ wurde als Runde 1 gespielt
- **WHEN** die Rundenpause beginnt
- **THEN** zeigt das Glücksrad nur noch „Umfragebrett“ und „Testrunde“

#### Scenario: Jedes Feld gleich wahrscheinlich
- **GIVEN** eine Playlist aus „Umfragebrett“ mit Multiplikator 5 und „Testrunde“ mit Multiplikator 1
- **WHEN** viele Abende mit „Glücksrad“ und verschiedenem Zufall gestartet werden
- **THEN** landet das erste Rad etwa gleich oft auf jedem der beiden Einträge

#### Scenario: Gleicher Zufall, gleicher Abend
- **GIVEN** zwei Abende mit derselben Playlist, „Glücksrad“ und demselben Zufall des Abends
- **WHEN** beide gespielt werden
- **THEN** spielen beide die Einträge in derselben Reihenfolge

#### Scenario: Ergebnis steht nicht vorher fest
- **GIVEN** ein Abend mit „Glücksrad“ ist in der Rundenpause, und das Rad hat sich noch nicht gedreht
- **WHEN** ein Spieler oder der Raum-Admin die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin nicht, auf welchem Eintrag das Rad landen wird

#### Scenario: Übersprungene Runde
- **GIVEN** ein Abend mit „Glücksrad“ und drei Einträgen, Runde 1 läuft
- **WHEN** der Raum-Admin die Runde überspringt
- **THEN** folgt die Rundenpause mit einem Rad aus den beiden übrigen Einträgen

### Requirement: Wann das Glücksrad dreht
Das System SHALL das Glücksrad mit dem Start des Abends drehen und danach in jeder Rundenpause, sobald alle verbundenen Spieler bereit sind oder der Raum-Admin „Rad drehen“ wählt. Es SHALL 5 Sekunden drehen; danach ist das gelandete Spiel 3 Sekunden groß zu sehen, dann beginnt seine Runde. Ist nur noch ein Eintrag übrig, SHALL das Drehen entfallen und nur die Enthüllung laufen. Anhalten SHALL das Rad anhalten.

#### Scenario: Erstes Spiel per Glücksrad
- **GIVEN** ein Raum in der Lobby mit „Glücksrad“, drei Einträgen und erfüllten Startbedingungen
- **WHEN** der Raum-Admin den Abend startet
- **THEN** sehen alle Teilnehmer ein Glücksrad mit drei Feldern, das sich 5 Sekunden dreht
- **AND** nach dem Stehenbleiben und 3 Sekunden Enthüllung beginnt die Runde des gelandeten Eintrags als „Runde 1 von 3“

#### Scenario: Raum-Admin dreht
- **GIVEN** ein Abend mit „Glücksrad“ ist in der Rundenpause, und nicht alle verbundenen Spieler sind bereit
- **WHEN** der Raum-Admin „Rad drehen“ wählt
- **THEN** dreht sich das Rad für alle Teilnehmer sofort

#### Scenario: Alle sind bereit
- **GIVEN** ein Abend mit „Glücksrad“ ist in der Rundenpause, und alle verbundenen Spieler bis auf einen sind bereit
- **WHEN** dieser letzte Spieler seine Bereitschaft erklärt
- **THEN** dreht sich das Rad

#### Scenario: Letztes Spiel ohne Drehen
- **GIVEN** ein Abend mit „Glücksrad“ und drei Einträgen ist nach Runde 2 in der Rundenpause
- **WHEN** alle verbundenen Spieler bereit sind
- **THEN** dreht sich kein Rad
- **AND** alle sehen 3 Sekunden lang den letzten Eintrag, dann beginnt „Runde 3 von 3“

#### Scenario: Drehen während des Drehens
- **GIVEN** das Glücksrad dreht sich gerade
- **WHEN** der Raum-Admin erneut „Rad drehen“ oder „Nächste Runde starten“ wählt oder ein Spieler seine Bereitschaft erklärt
- **THEN** ändert das nichts am Ergebnis und an der Zeit, bis die Runde beginnt

#### Scenario: Anhalten während des Drehens
- **GIVEN** das Glücksrad dreht sich seit 2 Sekunden
- **WHEN** der Raum-Admin den Abend anhält und nach einer Minute fortsetzt
- **THEN** steht das Rad während des Anhaltens still
- **AND** nach dem Fortsetzen dreht es die restlichen 3 Sekunden weiter und landet auf demselben Eintrag

### Requirement: Glücksrad auf allen Geräten gleich
Das System SHALL das Glücksrad in beiden Spielmodi auf der Zuschaueransicht groß und auf jedem Gerät der Spieler zeigen. Alle Geräte SHALL dieselben Felder in derselben Anordnung zeigen und das Rad zur selben Zeit auf demselben Feld stehen bleiben lassen, unabhängig von der Uhr des Geräts. Wer während des Drehens neu lädt oder sich neu verbindet, SHALL das Rad in seinem aktuellen Zustand sehen.

#### Scenario: Am Tisch
- **GIVEN** eine Zuschaueransicht und zwei Handys sind mit einem Abend mit „Glücksrad“ verbunden
- **WHEN** das Rad sich dreht
- **THEN** zeigt die Zuschaueransicht das Rad groß und die Handys zeigen es kleiner
- **AND** alle bleiben zur selben Zeit auf demselben Feld stehen

#### Scenario: Falsch gestellte Geräteuhr
- **GIVEN** die Uhr eines Handys geht mehrere Minuten falsch
- **WHEN** das Rad sich dreht
- **THEN** bleibt es auf diesem Handy zur selben Zeit stehen wie auf allen anderen Geräten

#### Scenario: Neu laden während des Drehens
- **GIVEN** das Rad dreht sich seit 3 Sekunden
- **WHEN** ein Spieler die Seite neu lädt
- **THEN** sieht er das Rad sich weiterdrehen und zur selben Zeit wie alle anderen auf demselben Feld stehen bleiben

#### Scenario: Neustart des Servers während des Drehens
- **GIVEN** das Rad dreht sich
- **WHEN** der Server neu startet
- **THEN** beginnt nach dem Neustart die Runde des Eintrags, auf dem das Rad gelandet ist

### Requirement: Überraschung hält die Spiele verdeckt
Das System MUST bei der Vorschau „Überraschung“ Rundentyp und Einstellungen eines noch nicht begonnenen Eintrags keinem Spieler außer dem Raum-Admin und keiner Zuschaueransicht übermitteln, in Lobby, Rundenpause und Vorspann. Von solchen Einträgen SHALL nur Stelle bzw. Feld und Multiplikator als verdeckte Karte zu sehen sein. Ein Eintrag SHALL für alle aufgedeckt sein, sobald er begonnen ist; nach der Rückkehr in die Lobby ist wieder alles verdeckt.

#### Scenario: Kein Blick auf verdeckte Spiele
- **GIVEN** ein Raum mit „Überraschung“ ist in der Lobby oder in der Rundenpause
- **WHEN** ein Spieler ohne die Rolle Raum-Admin die Daten untersucht, die sein Gerät empfängt
- **THEN** findet er darin weder Rundentyp noch Einstellungen eines noch nicht begonnenen Eintrags

#### Scenario: Rundenpause bei Überraschung
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Überraschung“ ist nach Runde 1 von 3 in der Rundenpause, und Runde 2 hat Multiplikator 2
- **WHEN** ein Spieler die Rundenpause ansieht
- **THEN** sieht er als Nächstes „Spiel 2 von 3“ als verdeckte Karte mit Multiplikator 2

#### Scenario: Glücksrad mit verdeckten Feldern
- **GIVEN** ein Abend mit „Glücksrad“ und „Überraschung“ ist in der Rundenpause mit zwei offenen Einträgen
- **WHEN** das Rad sich dreht
- **THEN** zeigen alle Geräte außer dem des Raum-Admins zwei verdeckte Felder
- **AND** erst wenn das Rad stehen bleibt, sehen alle das gelandete Spiel

#### Scenario: Gespielte Runden sind aufgedeckt
- **GIVEN** ein Abend mit „Überraschung“, in dem Runde 1 „Umfragebrett“ war
- **WHEN** ein Spieler in der Rundenpause die Übersicht des Abends ansieht
- **THEN** sieht er Runde 1 als „Umfragebrett“ und die übrigen Einträge verdeckt

#### Scenario: Zurück in der Lobby
- **GIVEN** ein Abend mit „Überraschung“ zeigt das Ergebnis
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** sehen die anderen Teilnehmer in der Lobby wieder nur verdeckte Karten

### Requirement: Raum-Admin sieht die verdeckten Spiele
Das System SHALL dem Raum-Admin bei der Vorschau „Überraschung“ alle Einträge offen zeigen, weil er den Abend zusammenstellt. Geht die Rolle Raum-Admin über, SHALL der neue Raum-Admin die Einträge offen erhalten und der frühere nur noch verdeckte Karten.

#### Scenario: Raum-Admin sieht alles
- **GIVEN** ein Abend mit „Überraschung“ ist in der Rundenpause
- **WHEN** der Raum-Admin die Rundenpause und den Abschnitt Playlist ansieht
- **THEN** sieht er alle Einträge offen

#### Scenario: Rolle geht bei Überraschung über
- **GIVEN** ein Raum mit „Überraschung“, und Anna ist Raum-Admin
- **WHEN** Anna die Rolle an Ben übergibt
- **THEN** erhält Bens Gerät die Einträge offen
- **AND** Annas Gerät erhält nur noch verdeckte Karten

### Requirement: Nächstes Spiel wird enthüllt
Das System SHALL bei der Vorschau „Überraschung“ vor jeder Runde allen Teilnehmern 3 Sekunden lang das Spiel enthüllen, auf der Zuschaueransicht groß und auf jedem Gerät der Spieler, mit Cover, sofern vorhanden, Name, Kurzbeschreibung und Multiplikator; beim Glücksrad sind das die 3 Sekunden nach dem Stehenbleiben. Die Zeitlimits der Runde SHALL erst danach beginnen. Bei „Zeigen“ und „Feste Reihenfolge“ SHALL die Runde wie bisher ohne Enthüllung beginnen.

#### Scenario: Enthüllung in fester Reihenfolge
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Überraschung“ ist in der Rundenpause, und als Nächstes kommt „Filmplakate“
- **WHEN** alle verbundenen Spieler bereit sind
- **THEN** sehen alle Teilnehmer 3 Sekunden lang „Nächstes Spiel: Filmplakate“ mit Cover und Kurzbeschreibung
- **AND** danach beginnt die Runde mit ihren vollen Zeitlimits

#### Scenario: Enthüllung beim Start
- **GIVEN** ein Raum mit „Feste Reihenfolge“ und „Überraschung“ ist in der Lobby
- **WHEN** der Raum-Admin den Abend startet
- **THEN** sehen alle Teilnehmer zuerst die Enthüllung des ersten Spiels, dann beginnt Runde 1

#### Scenario: Ohne Überraschung keine Enthüllung
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Zeigen“ ist in der Rundenpause
- **WHEN** der Raum-Admin die nächste Runde startet
- **THEN** beginnt die nächste Runde sofort, wie bisher

## MODIFIED Requirements

### Requirement: Playlist zusammenstellen
Das System SHALL dem Raum-Admin in der Lobby erlauben, eine Playlist aus Runden zusammenzustellen: Einträge am Ende oder an einer gewählten Stelle hinzufügen, entfernen und umsortieren. Jeder Eintrag besteht aus einem Rundentyp, dessen Einstellungen und einem Multiplikator. Ein neuer Eintrag erhält die Standardeinstellungen seines Rundentyps.

#### Scenario: Eintrag hinzufügen
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** der Raum-Admin einen Rundentyp auswählt und zur Playlist hinzufügt, ohne eine Stelle zu wählen
- **THEN** erscheint der Eintrag am Ende der Playlist
- **AND** alle Teilnehmer sehen die neue Abfolge, so weit die Vorschau sie zeigt

#### Scenario: Eintrag an einer Stelle einfügen
- **GIVEN** ein Raum ist in der Lobby, und die Playlist lautet „Umfragebrett“, „Testrunde“
- **WHEN** der Raum-Admin „Filmplakate“ an der zweiten Stelle einfügt
- **THEN** lautet die Playlist „Umfragebrett“, „Filmplakate“, „Testrunde“

#### Scenario: Ungültige Stelle
- **GIVEN** ein Raum ist in der Lobby, und die Playlist hat zwei Einträge
- **WHEN** ein Eintrag an der fünften Stelle eingefügt werden soll
- **THEN** wird die Änderung abgelehnt
- **AND** die Playlist bleibt unverändert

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
- **THEN** sehen alle Teilnehmer die Playlist in der neuen Reihenfolge, so weit die Vorschau sie zeigt
- **AND** jeder Eintrag behält seine Einstellungen und seinen Multiplikator

#### Scenario: Änderung durch Nicht-Admin
- **GIVEN** ein Raum ist in der Lobby
- **WHEN** ein Spieler ohne die Rolle Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

#### Scenario: Änderung während des Abends
- **GIVEN** der Abend ist gestartet
- **WHEN** der Raum-Admin versucht, die Playlist zu ändern
- **THEN** wird die Änderung abgelehnt

### Requirement: Abend starten
Das System SHALL dem Raum-Admin erlauben, den Abend aus der Lobby zu starten, sobald die Playlist mindestens einen Eintrag enthält und die Mindestbesetzung der Teams erfüllt ist. Mit dem Start stehen beide Teams bei 0 Punkten. Bei „Feste Reihenfolge“ und „Zeigen“ SHALL sofort die erste Runde der Playlist beginnen; bei „Glücksrad“ oder „Überraschung“ SHALL zuerst der Vorspann des ersten Spiels laufen.

#### Scenario: Erfolgreicher Start
- **GIVEN** ein Raum in der Lobby mit „Feste Reihenfolge“, „Zeigen“, mindestens einem Playlist-Eintrag und mindestens einem verbundenen Spieler je Team
- **WHEN** der Raum-Admin den Abend startet
- **THEN** beginnt für alle Teilnehmer die erste Runde der Playlist
- **AND** beide Teams stehen bei 0 Punkten

#### Scenario: Start mit Vorspann
- **GIVEN** ein Raum in der Lobby mit „Glücksrad“, der alle Startbedingungen erfüllt
- **WHEN** der Raum-Admin den Abend startet
- **THEN** sehen alle Teilnehmer das Glücksrad für das erste Spiel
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
Das System SHALL die Einträge der Playlist nacheinander als Runden spielen, jeden genau einmal: bei „Feste Reihenfolge“ in der Reihenfolge der Playlist, beim „Glücksrad“ in der Reihenfolge, die das Glücksrad bestimmt. Allen Teilnehmern SHALL jederzeit sichtbar sein, welche Runde von wie vielen läuft und wie der Punktestand beider Teams ist.

#### Scenario: Fortschritt ist sichtbar
- **GIVEN** ein Abend mit einer Playlist aus fünf Einträgen
- **WHEN** die dritte Runde läuft
- **THEN** sehen alle Teilnehmer „Runde 3 von 5“ und den aktuellen Punktestand beider Teams

#### Scenario: Feste Reihenfolge
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und der Playlist „Umfragebrett“, „Filmplakate“, „Testrunde“
- **WHEN** der Abend gespielt wird
- **THEN** sind die Runden 1 bis 3 „Umfragebrett“, „Filmplakate“ und „Testrunde“

#### Scenario: Glücksrad spielt jeden Eintrag einmal
- **GIVEN** ein Abend mit „Glücksrad“ und einer Playlist aus drei Einträgen
- **WHEN** der Abend bis zum Ergebnis gespielt wird
- **THEN** wurde jeder Eintrag genau einmal gespielt, mit seinen Einstellungen und seinem Multiplikator

### Requirement: Rundenpause
Das System SHALL nach jeder Runde außer der letzten eine Rundenpause ohne Zeitlimit einlegen, die zeigt, was als Nächstes kommt, so weit die Vorschau es zeigt, beim Glücksrad das Rad. Sie endet, sobald alle verbundenen Spieler bereit sind oder der Raum-Admin die nächste Runde startet bzw. „Rad drehen“ wählt. Bei „Glücksrad“ oder „Überraschung“ SHALL dann der Vorspann laufen, sonst beginnt die nächste Runde sofort.

#### Scenario: Alle sind bereit
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Zeigen“ ist in der Rundenpause und alle verbundenen Spieler bis auf einen sind bereit
- **WHEN** dieser letzte Spieler seine Bereitschaft erklärt
- **THEN** beginnt die nächste Runde

#### Scenario: Raum-Admin wartet nicht
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Zeigen“ ist in der Rundenpause und nicht alle verbundenen Spieler sind bereit
- **WHEN** der Raum-Admin die nächste Runde startet
- **THEN** beginnt die nächste Runde sofort

#### Scenario: Abwesende halten nicht auf
- **GIVEN** ein Abend ist in der Rundenpause und ein Spieler ist getrennt
- **WHEN** alle verbundenen Spieler ihre Bereitschaft erklärt haben
- **THEN** endet die Rundenpause, ohne auf den getrennten Spieler zu warten

#### Scenario: Rundenpause zeigt das Nächste
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Zeigen“ ist in der Rundenpause, und als Nächstes kommt „Filmplakate“ mit Multiplikator 2
- **WHEN** ein Teilnehmer die Rundenpause ansieht
- **THEN** sieht er als Nächstes „Filmplakate“ mit Multiplikator 2

#### Scenario: Rundenpause mit Vorspann
- **GIVEN** ein Abend mit „Feste Reihenfolge“ und „Überraschung“ ist in der Rundenpause
- **WHEN** der Raum-Admin die nächste Runde startet
- **THEN** läuft zuerst die Enthüllung des nächsten Spiels
- **AND** danach beginnt die nächste Runde

### Requirement: Neuer Abend im selben Raum
Das System SHALL dem Raum-Admin erlauben, vom Ergebnis zurück in die Lobby zu gehen. Spieler, Teams, Playlist sowie Reihenfolge und Vorschau bleiben erhalten, der Punktestand wird beim nächsten Start zurückgesetzt. Ein neuer Abend mit Glücksrad SHALL seine Reihenfolge neu auslosen.

#### Scenario: Revanche
- **GIVEN** ein Raum zeigt das Ergebnis eines Abends
- **WHEN** der Raum-Admin einen neuen Abend vorbereitet
- **THEN** sind alle Teilnehmer wieder in der Lobby desselben Raums
- **AND** Teams, Playlist, Reihenfolge und Vorschau sind unverändert

#### Scenario: Glücksrad lost neu
- **GIVEN** ein Raum mit „Glücksrad“ hat einen Abend gespielt und ist zurück in der Lobby
- **WHEN** der Raum-Admin einen neuen Abend startet
- **THEN** dreht sich das Rad wieder mit allen Einträgen der Playlist

### Requirement: Vertrag für Rundentypen
Das System SHALL Rundentypen über einen einheitlichen Vertrag einbinden, sodass ein neuer Rundentyp ohne Änderung am Ablauf des Abends und am Editor spielbar wird. Ein Rundentyp bestimmt, wer gerade handeln darf, was jeder Empfänger sieht, welche Einstellungen er hat und wie viele Punkte jedes Team am Ende der Runde erhält. Punktestand, Multiplikator, Zeitüberwachung und Reihenfolge der Runden, auch das Glücksrad und das Verdecken bei Überraschung, SHALL allein die Plattform führen.

#### Scenario: Neuer Rundentyp erscheint in der Auswahl
- **GIVEN** ein weiterer Rundentyp wurde bereitgestellt
- **WHEN** der Raum-Admin den Editor öffnet
- **THEN** kann er den neuen Rundentyp aus der Spielebibliothek in den Abend aufnehmen
- **AND** im Editor erscheint für diesen Eintrag das Formular des neuen Rundentyps

#### Scenario: Gemischte Playlist
- **GIVEN** eine Playlist mit Runden zweier verschiedener Rundentypen
- **WHEN** der Abend gespielt wird
- **THEN** zählen die Punkte aller Runden in denselben Punktestand der beiden Teams

#### Scenario: Nur erlaubte Spieler handeln
- **GIVEN** in einer Runde erlaubt der Rundentyp einem bestimmten Spieler gerade keine Aktion
- **WHEN** dieser Spieler dennoch eine Aktion ausführt
- **THEN** wird die Aktion nicht gewertet

### Requirement: Auswahlwerte für Einstellungsformulare
Das System SHALL einem Rundentyp erlauben, seinem Einstellungsformular Auswahlwerte mitzugeben, die nur der Server kennt, etwa die Kategorien eines Katalogs, und Einstellungen auch gegen solche Daten zu prüfen.

#### Scenario: Auswahlwerte des Rundentyps im Formular
- **GIVEN** ein Rundentyp bietet für eine Einstellung Werte an, die nur der Server kennt
- **WHEN** der Raum-Admin im Editor einen Eintrag dieses Rundentyps öffnet
- **THEN** kann er unter genau diesen Werten wählen

#### Scenario: Wert, den der Server nicht kennt
- **GIVEN** ein Rundentyp bietet für eine Einstellung nur Werte an, die der Server kennt
- **WHEN** jemand für einen Eintrag dieses Rundentyps einen anderen Wert übermittelt, auch am Formular vorbei
- **THEN** wird die Änderung mit der Meldung des Rundentyps abgelehnt
- **AND** der Eintrag behält seine bisherigen Einstellungen
